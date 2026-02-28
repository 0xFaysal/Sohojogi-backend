/**
 * Shop Authentication Service
 * Business logic for shop registration, login, staff management
 */

const {db} = require("../../../config/database");
const config = require("../../../config");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const OtpService = require("../../../services/otp.service");
const TokenService = require("../../../services/token.service");
const PasswordService = require("../../../services/password.service");

// Security constants based on Project_idea.md
const SHOP_2FA_EXPIRY_MINUTES = 5;
const SHOP_SESSION_HOURS = 8;
const SHOP_MAX_FAILED_ATTEMPTS = 5;
const SHOP_LOCKOUT_MINUTES = 30;

class ShopService {
    // ============================
    // UTILITY METHODS
    // ============================

    /**
     * Hash password using shared service
     */
    static async hashPassword(password) {
        return PasswordService.hashPassword(password);
    }

    /**
     * Compare password with hash
     */
    static async comparePassword(password, hash) {
        return PasswordService.comparePassword(password, hash);
    }

    /**
     * Generate JWT access token for shop
     */
    static generateAccessToken(payload) {
        return TokenService.generateAccessToken(
            {...payload, entity_type: "SHOP"},
            "30m",
        );
    }

    /**
     * Generate JWT refresh token for shop
     */
    static generateRefreshToken(payload) {
        return TokenService.generateRefreshToken(
            {...payload, entity_type: "SHOP"},
            `${SHOP_SESSION_HOURS}h`,
        );
    }

    /**
     * Generate secure reset token
     */
    static generateResetToken() {
        return TokenService.generateRandomToken(32);
    }

    /**
     * Hash reset token for storage
     */
    static hashToken(token) {
        return TokenService.hashToken(token);
    }

    // ============================
    // AVAILABILITY CHECK
    // ============================

    /**
     * Check if business_email, business_phone, tin_number, or trade_license_number already exists
     */
    static async checkAvailability({
        business_email,
        business_phone,
        tin_number,
        trade_license_number,
    }) {
        const availability = {};

        if (business_email) {
            const exists = await db.oneOrNone(
                "SELECT id FROM shops WHERE shop_email = $1",
                [business_email.toLowerCase()],
            );
            availability.business_email = {
                value: business_email,
                available: !exists,
                message: exists
                    ? "Business email already registered"
                    : "Business email is available",
            };
        }

        if (business_phone) {
            const exists = await db.oneOrNone(
                "SELECT id FROM shops WHERE shop_phone = $1",
                [business_phone],
            );
            availability.business_phone = {
                value: business_phone,
                available: !exists,
                message: exists
                    ? "Phone number already registered"
                    : "Phone number is available",
            };
        }

        if (tin_number) {
            const exists = await db.oneOrNone(
                "SELECT id FROM shops WHERE tin_number = $1",
                [tin_number],
            );
            availability.tin_number = {
                value: tin_number,
                available: !exists,
                message: exists
                    ? "TIN number already registered to another shop"
                    : "TIN number is available",
            };
        }

        if (trade_license_number) {
            const exists = await db.oneOrNone(
                "SELECT id FROM shops WHERE trade_license_no = $1",
                [trade_license_number],
            );
            availability.trade_license_number = {
                value: trade_license_number,
                available: !exists,
                message: exists
                    ? "Trade license already registered"
                    : "Trade license number is available",
            };
        }

        return availability;
    }

    // ============================
    // SHOP REGISTRATION
    // ============================

    /**
     * Register a new shop
     * Following Project_idea.md flow:
     * - Page 1: Shop Name, Email, Password, Phone, Type, Address
     * - Page 2: Owner Username (lookup), TIN, Trade License, Document Uploads
     * - Email Verification → Pending Admin Approval
     */
    static async register(shopData, files) {
        if (!shopData || typeof shopData !== "object") {
            throw ApiError.badRequest("Shop registration data is required");
        }

        const {
            // Page 1: Shop Information
            shop_name,
            business_email,
            password,
            business_phone,
            shop_type_id,
            shop_address,
            // Page 2: Owner & Documents
            owner_username,
            tin_number,
            trade_license_number,
            terms_accepted,
            location,
        } = shopData;

        // Validate required fields
        if (!business_email)
            throw ApiError.badRequest("Business email is required");
        if (!business_phone)
            throw ApiError.badRequest("Business phone is required");
        if (!owner_username)
            throw ApiError.badRequest("Owner username is required");
        if (!tin_number) throw ApiError.badRequest("TIN number is required");
        if (!trade_license_number)
            throw ApiError.badRequest("Trade license number is required");

        // ========== VALIDATION: Lookup owner by USERNAME ==========
        const owner = await db.oneOrNone(
            `SELECT id, email, first_name, last_name, nid_number, 
                    email_verified, phone_verified, status
             FROM users WHERE LOWER(username) = LOWER($1)`,
            [owner_username],
        );

        if (!owner) {
            throw ApiError.notFound(
                `User with username "${owner_username}" not found. Please register as a user first.`,
            );
        }

        if (!owner.email_verified) {
            throw ApiError.badRequest(
                "Owner must verify their email before registering a shop",
            );
        }

        if (owner.status !== "ACTIVE") {
            throw ApiError.forbidden("Owner account is not active");
        }

        // ========== VALIDATION: Check for duplicates ==========

        // Check business email
        const existingEmail = await db.oneOrNone(
            "SELECT id FROM shops WHERE shop_email = $1",
            [business_email.toLowerCase()],
        );
        if (existingEmail) {
            throw ApiError.conflict("Business email already registered");
        }

        // Check business phone
        const existingPhone = await db.oneOrNone(
            "SELECT id FROM shops WHERE shop_phone = $1",
            [business_phone],
        );
        if (existingPhone) {
            throw ApiError.conflict("Business phone already registered");
        }

        // Check TIN number
        const existingTin = await db.oneOrNone(
            "SELECT id FROM shops WHERE tin_number = $1",
            [tin_number],
        );
        if (existingTin) {
            throw ApiError.conflict(
                "TIN number already registered to another shop",
            );
        }

        // Check trade license
        const existingLicense = await db.oneOrNone(
            "SELECT id FROM shops WHERE trade_license_no = $1",
            [trade_license_number],
        );
        if (existingLicense) {
            throw ApiError.conflict("Trade license already registered");
        }

        // Check if user already owns a shop (one shop per user initially)
        const existingOwnership = await db.oneOrNone(
            "SELECT id FROM shops WHERE owner_id = $1",
            [owner.id],
        );
        if (existingOwnership) {
            throw ApiError.conflict(
                "You already own a shop. Contact support to register additional shops.",
            );
        }

        // ========== VALIDATE SHOP TYPE ==========
        const shopType = await db.oneOrNone(
            "SELECT id, type_name FROM shop_types WHERE id = $1 AND is_active = true",
            [shop_type_id],
        );
        if (!shopType) {
            throw ApiError.badRequest("Invalid or inactive shop type");
        }

        // ========== VALIDATE ADDRESS ==========
        // Parse address if it's a string
        let parsedAddress = shop_address;
        if (typeof shop_address === "string") {
            try {
                parsedAddress = JSON.parse(shop_address);
            } catch (e) {
                throw ApiError.badRequest("Invalid shop address format");
            }
        }

        // Address fields are text-based (division, district, thana, post_office)
        // Validated by Joi schema - no database lookup needed

        // ========== FILE VALIDATION ==========
        // Required: trade_license_doc and tin_certificate_doc
        if (!files?.trade_license_doc?.[0]) {
            throw ApiError.badRequest("Trade license document is required");
        }
        if (!files?.tin_certificate_doc?.[0]) {
            throw ApiError.badRequest("TIN certificate document is required");
        }

        // ========== CREATE SHOP IN DATABASE ==========
        const hashedPassword = await this.hashPassword(password);
        const shopCode = await this.generateShopCode(shop_type_id);

        const shop = await db.tx(async (t) => {
            // Generate unique shop code
            const qrCode = TokenService.generateUuid(); // Will be replaced with actual QR generation

            // Create shop first (address comes after)
            const newShop = await t.one(
                `INSERT INTO shops (
                    shop_code, shop_name, shop_type_id, owner_id, 
                    shop_email, shop_phone, password_hash,
                    tin_number, trade_license_no,
                    qr_code, status,
                    email_verified
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'SUBMITTED', false)
                RETURNING id, shop_code, shop_name, shop_email, status, created_at`,
                [
                    shopCode,
                    shop_name,
                    shop_type_id,
                    owner.id,
                    business_email.toLowerCase(),
                    business_phone,
                    hashedPassword,
                    tin_number,
                    trade_license_number,
                    qrCode,
                ],
            );

            // Store address fields directly on the shops row
            await t.none(
                `UPDATE shops SET
                    address_division    = $1,
                    address_district    = $2,
                    address_thana       = $3,
                    address_post_office = $4,
                    address_details     = $5
                 WHERE id = $6`,
                [
                    parsedAddress.division,
                    parsedAddress.district,
                    parsedAddress.thana,
                    parsedAddress.post_office || null,
                    parsedAddress.detailed_address,
                    newShop.id,
                ],
            );

            // Store documents in shop_documents table
            const tradeLicenseFile = files.trade_license_doc[0];
            const tinCertFile = files.tin_certificate_doc[0];

            await t.none(
                `INSERT INTO documents (entity_type, entity_id, document_type, file_path, file_size, mime_type)
                 VALUES ('SHOP', $1, 'TRADE_LICENSE', $2, $3, $4)`,
                [
                    newShop.id,
                    tradeLicenseFile.cloudinaryUrl || tradeLicenseFile.path,
                    tradeLicenseFile.size,
                    tradeLicenseFile.mimetype,
                ],
            );

            await t.none(
                `INSERT INTO documents (entity_type, entity_id, document_type, file_path, file_size, mime_type)
                 VALUES ('SHOP', $1, 'TIN_CERTIFICATE', $2, $3, $4)`,
                [
                    newShop.id,
                    tinCertFile.cloudinaryUrl || tinCertFile.path,
                    tinCertFile.size,
                    tinCertFile.mimetype,
                ],
            );

            // Generate email verification OTP using shared logic (but passed 't' for transaction)
            const otpCode = await OtpService.createOtp({
                entityType: "SHOP",
                entityId: newShop.id,
                sentTo: business_email.toLowerCase(),
                purpose: "REGISTRATION",
                channel: "EMAIL",
                t,
            });

            // Send verification email
            try {
                // Email service uses 'REGISTRATION' purpose
                await emailService.sendOtp(
                    business_email,
                    otpCode,
                    "REGISTRATION",
                    shop_name,
                );
            } catch (emailError) {
                logger.error(
                    `Failed to send shop registration OTP: ${emailError.message}`,
                );
            }

            return newShop;
        });

        logger.info(
            `Shop registered: ${shop.id} - ${shop.shop_name} by owner: ${owner_username}`,
        );

        // Store GPS location for this registration
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('SHOP', $1, $2, $3, $4, 'GPS')`,
                    [
                        shop.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for shop ${shop.id}:`,
                    gpsError.message,
                );
            }
        }

        return {
            message:
                "Shop registered successfully. Please verify your email and wait for admin approval.",
            shop: {
                id: shop.id,
                shop_code: shop.shop_code,
                shop_name: shop.shop_name,
                email: shop.shop_email,
                status: shop.status,
            },
            owner: {
                username: owner_username,
                name: `${owner.first_name} ${owner.last_name}`,
            },
            next_step: "VERIFY_EMAIL",
            note: "After email verification, an admin will review and approve your shop registration (24-48 hours).",
        };
    }

    /**
     * Check shop registration status
     * Public endpoint - No authentication required
     * Users can check status using shop_id from registration response
     */
    static async checkRegistrationStatus(shopId) {
        const shop = await db.oneOrNone(
            `SELECT 
                id, 
                shop_code,
                shop_name, 
                shop_email,
                status,
                email_verified,
                rejection_reason,
                created_at,
                approved_at
             FROM shops 
             WHERE id = $1`,
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        // Determine next action based on status
        let nextAction = "";
        let message = "";
        let canLogin = false;

        switch (shop.status) {
            case "SUBMITTED":
                nextAction = "VERIFY_EMAIL";
                message = "Please verify your email to proceed";
                break;
            case "EMAIL_VERIFIED":
                nextAction = "AWAITING_ADMIN_REVIEW";
                message = "Your shop is pending admin review (24-48 hours)";
                break;
            case "PENDING":
                nextAction = "AWAITING_ADMIN_REVIEW";
                message =
                    "Your shop is under admin review. Please wait for approval";
                break;
            case "ACTIVE":
                nextAction = "READY";
                message = "Your shop has been approved and is active";
                canLogin = true;
                break;
            case "REJECTED":
                nextAction = "CONTACT_SUPPORT";
                message = `Your shop registration was rejected. Reason: ${
                    shop.rejection_reason || "Not specified"
                }`;
                break;
            case "SUSPENDED":
                nextAction = "CONTACT_SUPPORT";
                message =
                    "Your shop has been suspended. Please contact support";
                break;
            case "CLOSED":
                nextAction = "CONTACT_SUPPORT";
                message = "Your shop registration has been closed";
                break;
            default:
                nextAction = "UNKNOWN";
                message = "Unknown shop status";
        }

        return {
            shop: {
                id: shop.id,
                shop_code: shop.shop_code,
                shop_name: shop.shop_name,
                email: shop.shop_email,
                status: shop.status,
                email_verified: shop.email_verified,
                created_at: shop.created_at,
                approved_at: shop.approved_at,
            },
            status_info: {
                status: shop.status,
                message,
                next_action: nextAction,
                can_login: canLogin,
            },
            rejection_reason: shop.rejection_reason || null,
        };
    }

    /**
     * Generate unique shop code based on shop type
     * Format: ST-XXXXXX (where ST is shop type prefix)
     */
    static async generateShopCode(shopTypeId) {
        const shopType = await db.oneOrNone(
            "SELECT type_name FROM shop_types WHERE id = $1",
            [shopTypeId],
        );
        const prefix = shopType
            ? shopType.type_name.substring(0, 3).toUpperCase()
            : "SHP";
        const random = TokenService.generateRandomToken(3).toUpperCase();
        const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
        return `${prefix}-${random}${timestamp}`;
    }

    // ============================
    // SHOP LOGIN
    // ============================

    /**
     * Shop Login - Step 1: Validate credentials
     * Returns 2FA requirement, sends OTP to email
     */
    static async login(loginData, ip) {
        const {identifier, password, remember_me, device_info, location} =
            loginData;

        // Find shop by email or phone
        const shop = await db.oneOrNone(
            `SELECT s.id, s.shop_name, s.shop_email AS business_email, s.shop_phone AS business_phone, s.password_hash,
                    s.status, s.email_verified AS is_email_verified, al.failed_attempts, al.locked_until
             FROM shops s
             LEFT JOIN account_lockouts al ON al.entity_type = 'SHOP' AND al.entity_id = s.id
             WHERE (s.shop_email = $1 OR s.shop_phone = $1)`,
            [identifier.toLowerCase()],
        );

        if (!shop) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (shop.locked_until && new Date(shop.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(shop.locked_until) - new Date()) / 60000,
            );
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`,
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(
            password,
            shop.password_hash,
        );
        if (!isValidPassword) {
            // Increment failed attempts
            await db.none(
                `INSERT INTO account_lockouts (entity_type, entity_id, failed_attempts, locked_until, last_failed_at, updated_at)
                 VALUES ('SHOP', $1, 1,
                   CASE WHEN 1 >= $2 THEN NOW() + INTERVAL '${SHOP_LOCKOUT_MINUTES} minutes' ELSE NULL END,
                   NOW(), NOW())
                 ON CONFLICT (entity_type, entity_id) DO UPDATE SET
                   failed_attempts = account_lockouts.failed_attempts + 1,
                   locked_until    = CASE
                     WHEN account_lockouts.failed_attempts + 1 >= $2
                     THEN NOW() + INTERVAL '${SHOP_LOCKOUT_MINUTES} minutes'
                     ELSE account_lockouts.locked_until
                   END,
                   last_failed_at  = NOW(),
                   updated_at      = NOW()`,
                [shop.id, SHOP_MAX_FAILED_ATTEMPTS],
            );

            // Log failed login attempt
            await this.logLoginEvent(shop.id, "LOGIN_FAILED", ip, device_info, {
                reason: "Invalid password",
                attempt_count: (shop.failed_attempts || 0) + 1,
            });

            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check shop status
        if (shop.status === "PENDING") {
            throw ApiError.forbidden(
                "Your shop is pending admin approval. Please wait for verification.",
            );
        }

        if (shop.status === "SUSPENDED") {
            throw ApiError.forbidden(
                "Your shop has been suspended. Please contact support.",
            );
        }

        if (shop.status === "REJECTED") {
            throw ApiError.forbidden(
                "Your shop registration was rejected. Please contact support.",
            );
        }

        if (shop.status !== "APPROVED" && shop.status !== "ACTIVE") {
            throw ApiError.forbidden(
                "Your shop account is not approved yet. Please wait for email verification.",
            );
        }

        if (!shop.is_email_verified) {
            throw ApiError.forbidden("Please verify your email first");
        }

        // Reset failed attempts on successful password
        await db.none(
            "DELETE FROM account_lockouts WHERE entity_type = 'SHOP' AND entity_id = $1",
            [shop.id],
        );

        // Generate and send 2FA OTP using Shared Service
        const sendResult = await OtpService.sendOtp({
            entityType: "SHOP",
            entityId: shop.id,
            sentTo: shop.business_email,
            purpose: "LOGIN", // Maps to LOGIN_2FA
            channel: "EMAIL",
            name: shop.shop_name,
        });

        logger.info(`Shop login 2FA sent: ${shop.id}`);

        // Store GPS location for this login attempt
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('SHOP', $1, $2, $3, $4, 'GPS')`,
                    [
                        shop.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for shop ${shop.id}:`,
                    gpsError.message,
                );
            }
        }

        return {
            message: "2FA code sent to your email",
            shop_id: shop.id,
            email: shop.business_email,
            requires_2fa: true,
            otp_sent: true,
            remember_me: !!remember_me,
            otp_expires_in: sendResult.expires_in,
        };
    }

    /**
     * Common Verify OTP (Registration & Login)
     * Replaces verify2FA and verifyEmail
     */
    static async verifyOtp(verifyData, ip, userAgent) {
        const {identifier, otp, purpose, remember_me} = verifyData; // identifier can be shop_id

        if (!identifier || !otp || !purpose) {
            throw ApiError.badRequest(
                "Identifier, OTP, and Purpose are required",
            );
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "SHOP",
            entityId: identifier,
            otpCode: otp,
            purpose: purpose,
        });

        // HANDLE LOGIC BASED ON PURPOSE

        // CASE 1: REGISTRATION -> Update Status -> NO Login
        if (purpose === "REGISTRATION") {
            const shop = await db.oneOrNone(
                `SELECT id, shop_name, shop_email, status 
                 FROM shops WHERE id = $1`,
                [identifier],
            );

            if (!shop) throw ApiError.notFound("Shop not found");

            // Auto-approve shop after email verification so it can log in and appear in discovery
            await db.none(
                `UPDATE shops 
                 SET email_verified = true, 
                     status = CASE WHEN status IN ('SUBMITTED', 'EMAIL_VERIFIED') THEN 'APPROVED' ELSE status END
                 WHERE id = $1`,
                [identifier],
            );

            return {
                verified: true,
                message:
                    "Email verified successfully. Your shop is now active!",
                shop_status: "APPROVED",
            };
        }

        // CASE 2: LOGIN -> Generate Tokens
        if (purpose === "LOGIN") {
            // Get shop
            const shop = await db.oneOrNone(
                `SELECT id, shop_name, shop_email as business_email, status, owner_id
                FROM shops WHERE id = $1 AND status IN ('APPROVED', 'ACTIVE')`,
                [identifier],
            );

            if (!shop) {
                throw ApiError.notFound("Shop not found or not approved");
            }

            // Create session — remember_me: 7 days, otherwise 1 day
            const rememberMe = !!remember_me;
            const sessionToken = TokenService.generateRandomToken(32);
            const sessionDays = rememberMe ? 7 : 1;
            const expiresAt = new Date(
                Date.now() + sessionDays * 24 * 60 * 60 * 1000,
            );

            await db.none(
                `INSERT INTO sessions (id, actor_type, actor_id, ip_address, user_agent, expires_at)
                VALUES ($1, 'SHOP', $2, $3, $4, $5)`,
                [sessionToken, shop.id, ip, userAgent, expiresAt],
            );

            // Update last_login timestamp
            await db.none(`UPDATE shops SET last_login = NOW() WHERE id = $1`, [
                shop.id,
            ]);

            // Log successful login
            await this.logLoginEvent(shop.id, "LOGIN", ip, userAgent, {
                session_id: sessionToken,
                shop_name: shop.shop_name,
            });

            // Generate JWT tokens — refresh expiry depends on rememberMe
            const refreshExpiry = rememberMe ? "7d" : "1d";
            const accessToken = this.generateAccessToken({
                id: shop.id,
                role: "SHOP_OWNER",
                shop_name: shop.shop_name,
            });
            const refreshToken = TokenService.generateRefreshToken(
                {id: shop.id, session_token: sessionToken, entity_type: "SHOP"},
                refreshExpiry,
            );

            return {
                verified: true,
                message: "Login successful",
                remember_me: rememberMe,
                shop: {
                    id: shop.id,
                    name: shop.shop_name,
                    email: shop.business_email,
                },
                access_token: accessToken,
                refresh_token: refreshToken,
                session_id: sessionToken,
                expires_in: 1800, // 30m
            };
        }

        throw ApiError.badRequest("Invalid OTP Purpose");
    }

    /**
     * Resend OTP
     */
    static async resendOtp(shopId, purpose = "LOGIN") {
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, shop_email as business_email FROM shops WHERE id = $1`,
            [shopId],
        );

        if (!shop) throw ApiError.notFound("Shop not found");

        const sendResult = await OtpService.sendOtp({
            entityType: "SHOP",
            entityId: shop.id,
            sentTo: shop.business_email,
            purpose: purpose,
            channel: "EMAIL",
            name: shop.shop_name,
        });

        return {
            sent: true,
            message: "OTP resent to email",
            expires_in: sendResult.expires_in,
        };
    }

    /**
     * Logout - Invalidate session by refresh token
     */
    static async logout(shopId, refreshToken, ip = null, userAgent = null) {
        if (refreshToken) {
            // Invalidate all sessions for security (or specific session if tracked)
            await db.none(
                "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'SHOP' AND actor_id = $1",
                [shopId],
            );
        }

        // Log logout event
        await this.logLoginEvent(shopId, "LOGOUT", ip, userAgent, {});

        return {message: "Logged out successfully"};
    }

    /**
     * Get all active sessions for a shop
     */
    static async getSessions(shopId) {
        const sessions = await db.manyOrNone(
            `SELECT id, device_info, ip_address, user_agent, created_at, last_activity
             FROM sessions
             WHERE actor_type = 'SHOP' AND actor_id = $1 AND is_active = TRUE AND expires_at > NOW()
             ORDER BY last_activity DESC`,
            [shopId],
        );
        return {sessions};
    }

    /**
     * Revoke a specific session
     */
    static async revokeSession(shopId, sessionId) {
        const result = await db.result(
            "DELETE FROM sessions WHERE id = $1 AND actor_type = 'SHOP' AND actor_id = $2",
            [sessionId, shopId],
        );

        if (result.rowCount === 0) {
            throw ApiError.notFound("Session not found");
        }

        return {message: "Session revoked successfully"};
    }

    // ============================
    // PASSWORD MANAGEMENT
    // ============================

    /**
     * Forgot password - send reset link
     */
    static async forgotPassword(email) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, status FROM shops WHERE shop_email = $1",
            [email.toLowerCase()],
        );

        // Always return success to prevent email enumeration
        if (!shop) {
            await new Promise((r) => setTimeout(r, 500));
            return {
                message:
                    "If a shop with that email exists, a reset link has been sent.",
            };
        }

        // Generate reset token
        const resetToken = this.generateResetToken();
        const hashedToken = this.hashToken(resetToken);
        const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Invalidate old tokens
        await db.none(
            "UPDATE otp_verifications SET is_used = TRUE WHERE entity_type = 'SHOP' AND entity_id = $1 AND purpose = 'RESET_TOKEN'",
            [shop.id],
        );

        // Store token in otp_verifications
        await db.none(
            `INSERT INTO otp_verifications (entity_type, entity_id, code, expires_at, purpose, channel)
             VALUES ('SHOP', $1, $2, $3, 'RESET_TOKEN', 'EMAIL')`,
            [shop.id, hashedToken, expiry],
        );

        // Create OTP using OtpService (manual email for token+otp)
        const otpCode = await OtpService.createOtp({
            entityType: "SHOP",
            entityId: shop.id,
            sentTo: shop.shop_email,
            purpose: "PASSWORD_RESET",
            channel: "EMAIL",
        });

        // Send reset email with token and OTP
        await emailService.sendPasswordReset(
            shop.shop_email,
            resetToken,
            otpCode,
            shop.shop_name,
        );

        logger.info(`Shop password reset requested: ${shop.id}`);

        return {
            message:
                "If a shop with that email exists, a reset link has been sent.",
        };
    }

    /**
     * Reset password with token and OTP
     */
    static async resetPassword(resetData) {
        const {token, otp_code, new_password} = resetData;

        const hashedToken = this.hashToken(token);

        // Verify token in otp_verifications
        const reset = await db.oneOrNone(
            `SELECT id, entity_id as shop_id
             FROM otp_verifications
             WHERE code = $1 AND entity_type = 'SHOP' AND purpose = 'RESET_TOKEN' AND is_used = false AND expires_at > NOW()`,
            [hashedToken],
        );

        if (!reset) {
            throw ApiError.badRequest("Invalid or expired reset token");
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "SHOP",
            entityId: reset.shop_id,
            otpCode: otp_code,
            purpose: "PASSWORD_RESET",
        });

        // Update password
        const hashedPassword = await this.hashPassword(new_password);

        await db.tx(async (t) => {
            await t.none("UPDATE shops SET password_hash = $1 WHERE id = $2", [
                hashedPassword,
                reset.shop_id,
            ]);
            await t.none(
                "UPDATE otp_verifications SET is_used = true WHERE id = $1",
                [reset.id],
            );
            // Invalidate all sessions
            await t.none(
                "DELETE FROM sessions WHERE actor_type = 'SHOP' AND actor_id = $1",
                [reset.shop_id],
            );
        });

        logger.info(`Shop password reset completed: ${reset.shop_id}`);

        return {
            message:
                "Password reset successful. Please login with your new password.",
        };
    }

    /**
     * Change password (authenticated)
     */
    static async changePassword(shopId, passwordData) {
        const {current_password, new_password} = passwordData;

        const shop = await db.oneOrNone(
            "SELECT id, password_hash FROM shops WHERE id = $1",
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        const isValidPassword = await this.comparePassword(
            current_password,
            shop.password_hash,
        );
        if (!isValidPassword) {
            throw ApiError.unauthorized("Current password is incorrect");
        }

        const hashedPassword = await this.hashPassword(new_password);

        await db.none("UPDATE shops SET password_hash = $1 WHERE id = $2", [
            hashedPassword,
            shopId,
        ]);

        logger.info(`Shop password changed: ${shopId}`);

        return {
            message: "Password changed successfully",
        };
    }

    // ============================
    // TOKEN REFRESH
    // ============================

    /**
     * Refresh shop tokens
     */
    static async refreshToken(refreshToken) {
        // Verify using shared service (handles errors and checks secret)
        const decoded = TokenService.verifyRefreshToken(refreshToken);

        if (decoded.entity_type !== "SHOP") {
            throw ApiError.unauthorized("Invalid token type");
        }

        const shop = await db.oneOrNone(
            `SELECT id, shop_code, shop_name, shop_email, status
             FROM shops WHERE id = $1 AND status IN ('APPROVED', 'ACTIVE')`,
            [decoded.id],
        );

        if (!shop) {
            throw ApiError.unauthorized("Shop not found or not approved");
        }

        const accessToken = this.generateAccessToken({
            id: shop.id,
            role: "SHOP_OWNER",
            shop_name: shop.shop_name,
        });

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 1800,
            user: {
                id: shop.id,
                shop_code: shop.shop_code,
                name: shop.shop_name,
                email: shop.shop_email,
                status: shop.status,
                role: "shop",
            },
        };
    }

    // ============================
    // SHOP PROFILE
    // ============================

    /**
     * Get shop profile
     */
    static async getProfile(shopId) {
        const shop = await db.oneOrNone(
            `SELECT s.id, s.shop_code, s.shop_name, 
                    s.shop_email AS business_email, s.shop_phone AS business_phone,
                    s.status, s.email_verified as is_email_verified,
                    s.tin_number, s.trade_license_no,
                    s.created_at, s.last_login, s.approved_at,
                    st.type_name AS shop_type,
                    u.first_name AS owner_first_name, u.last_name AS owner_last_name
             FROM shops s
             JOIN shop_types st ON st.id = s.shop_type_id
             JOIN users u ON u.id = s.owner_id
             WHERE s.id = $1`,
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        return {
            shop: {
                id: shop.id,
                shop_code: shop.shop_code,
                shop_name: shop.shop_name,
                shop_type: shop.shop_type,
                business_email: shop.business_email,
                business_phone: shop.business_phone,
                status: shop.status,
                is_email_verified: shop.is_email_verified,
                tin_number: shop.tin_number,
                trade_license_no: shop.trade_license_no,
                owner: {
                    name: `${shop.owner_first_name} ${shop.owner_last_name}`,
                },
                created_at: shop.created_at,
                approved_at: shop.approved_at,
                last_login: shop.last_login,
            },
        };
    }

    // ============================
    // LOGIN LOGS (S-SEC-003)
    // ============================

    /**
     * Get login history for a shop
     * Uses audit_trails table to track login attempts
     * @param {string} shopId - Shop UUID
     * @param {object} filters - Filtering options
     * @param {number} limit - Results per page
     * @param {number} offset - Pagination offset
     */
    static async getLoginHistory(shopId, filters = {}, limit = 20, offset = 0) {
        const {startDate, endDate, status, sortOrder = "DESC"} = filters;

        const conditions = [
            `actor_type = 'SHOP'`,
            `actor_id = $1`,
            `action IN ('LOGIN', 'LOGIN_FAILED', 'LOGIN_2FA_SENT', 'LOGOUT', 'SESSION_EXPIRED')`,
        ];
        const params = [shopId];
        let paramIndex = 2;

        if (startDate) {
            conditions.push(`created_at >= $${paramIndex++}`);
            params.push(startDate);
        }

        if (endDate) {
            conditions.push(`created_at <= $${paramIndex++}`);
            params.push(endDate);
        }

        if (status === "SUCCESS") {
            conditions.push(`action = 'LOGIN'`);
        } else if (status === "FAILED") {
            conditions.push(`action = 'LOGIN_FAILED'`);
        }

        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        params.push(limit, offset);

        const query = `
            SELECT 
                id,
                action,
                ip_address,
                user_agent,
                new_values as details,
                created_at
            FROM audit_trails
            WHERE ${conditions.join(" AND ")}
            ORDER BY created_at ${order}
            LIMIT $${paramIndex++} OFFSET $${paramIndex}
        `;

        const countQuery = `
            SELECT COUNT(*) as total
            FROM audit_trails
            WHERE ${conditions.join(" AND ")}
        `;

        const countParams = params.slice(0, -2);

        const [logs, countResult] = await Promise.all([
            db.manyOrNone(query, params),
            db.one(countQuery, countParams),
        ]);

        // Parse device info from user_agent
        const parsedLogs = logs.map((log) => ({
            id: log.id,
            action: log.action,
            status:
                log.action === "LOGIN"
                    ? "SUCCESS"
                    : log.action === "LOGIN_FAILED"
                      ? "FAILED"
                      : log.action === "LOGOUT"
                        ? "LOGOUT"
                        : "OTHER",
            ip_address: log.ip_address,
            user_agent: log.user_agent,
            device: this._parseUserAgent(log.user_agent),
            details: log.details,
            created_at: log.created_at,
        }));

        return {
            login_history: parsedLogs,
            total: parseInt(countResult.total),
            page: Math.floor(offset / limit) + 1,
            pages: Math.ceil(parseInt(countResult.total) / limit),
        };
    }

    /**
     * Log a login event to audit_trails
     * @param {string} shopId - Shop UUID
     * @param {string} action - LOGIN, LOGIN_FAILED, LOGOUT, etc.
     * @param {string} ip - IP address
     * @param {string} userAgent - User agent string
     * @param {object} details - Additional details
     */
    static async logLoginEvent(shopId, action, ip, userAgent, details = {}) {
        try {
            await db.none(
                `INSERT INTO audit_trails 
                    (actor_type, actor_id, action, entity_type, entity_id, ip_address, user_agent, new_values)
                 VALUES ('SHOP', $1, $2, 'SHOP', $1, $3, $4, $5)`,
                [shopId, action, ip, userAgent, JSON.stringify(details)],
            );
        } catch (error) {
            logger.error("Failed to log login event:", error.message);
            // Don't throw - logging failure shouldn't break login flow
        }
    }

    /**
     * Get login statistics
     */
    static async getLoginStats(shopId) {
        const stats = await db.one(
            `SELECT 
                COUNT(*) FILTER (WHERE action = 'LOGIN') as successful_logins,
                COUNT(*) FILTER (WHERE action = 'LOGIN_FAILED') as failed_logins,
                COUNT(*) FILTER (WHERE action = 'LOGIN' AND created_at >= NOW() - INTERVAL '24 hours') as logins_last_24h,
                COUNT(*) FILTER (WHERE action = 'LOGIN' AND created_at >= NOW() - INTERVAL '7 days') as logins_last_7d,
                MAX(CASE WHEN action = 'LOGIN' THEN created_at END) as last_successful_login,
                MAX(CASE WHEN action = 'LOGIN_FAILED' THEN created_at END) as last_failed_login
             FROM audit_trails
             WHERE actor_type = 'SHOP' 
               AND actor_id = $1 
               AND action IN ('LOGIN', 'LOGIN_FAILED')`,
            [shopId],
        );

        return {
            successful_logins: parseInt(stats.successful_logins) || 0,
            failed_logins: parseInt(stats.failed_logins) || 0,
            logins_last_24h: parseInt(stats.logins_last_24h) || 0,
            logins_last_7d: parseInt(stats.logins_last_7d) || 0,
            last_successful_login: stats.last_successful_login,
            last_failed_login: stats.last_failed_login,
        };
    }

    /**
     * Parse user agent string to get device info
     */
    static _parseUserAgent(userAgent) {
        if (!userAgent)
            return {browser: "Unknown", os: "Unknown", device: "Unknown"};

        let browser = "Unknown";
        let os = "Unknown";
        let device = "Desktop";

        // Detect browser
        if (userAgent.includes("Firefox")) browser = "Firefox";
        else if (userAgent.includes("Chrome") && !userAgent.includes("Edge"))
            browser = "Chrome";
        else if (userAgent.includes("Safari") && !userAgent.includes("Chrome"))
            browser = "Safari";
        else if (userAgent.includes("Edge")) browser = "Edge";
        else if (userAgent.includes("MSIE") || userAgent.includes("Trident"))
            browser = "Internet Explorer";

        // Detect OS
        if (userAgent.includes("Windows")) os = "Windows";
        else if (userAgent.includes("Mac OS")) os = "macOS";
        else if (userAgent.includes("Linux")) os = "Linux";
        else if (userAgent.includes("Android")) os = "Android";
        else if (
            userAgent.includes("iOS") ||
            userAgent.includes("iPhone") ||
            userAgent.includes("iPad")
        )
            os = "iOS";

        // Detect device type
        if (
            userAgent.includes("Mobile") ||
            userAgent.includes("Android") ||
            userAgent.includes("iPhone")
        ) {
            device = "Mobile";
        } else if (userAgent.includes("Tablet") || userAgent.includes("iPad")) {
            device = "Tablet";
        }

        return {browser, os, device};
    }
}

module.exports = ShopService;
