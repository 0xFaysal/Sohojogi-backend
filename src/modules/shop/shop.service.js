/**
 * Shop Authentication Service
 * Business logic for shop registration, login, staff management
 */

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { db } = require("../../config/database");
const config = require("../../config");
const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/logger");
const emailService = require("../../services/email.service");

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
     * Generate OTP code (6 digits)
     */
    static generateOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Hash password using bcrypt
     */
    static async hashPassword(password) {
        const saltRounds = parseInt(config.bcrypt.saltRounds) || 12;
        return bcrypt.hash(password, saltRounds);
    }

    /**
     * Compare password with hash
     */
    static async comparePassword(password, hash) {
        return bcrypt.compare(password, hash);
    }

    /**
     * Generate JWT access token for shop
     */
    static generateAccessToken(payload) {
        return jwt.sign(
            { ...payload, entity_type: "SHOP" },
            config.jwt.accessSecret,
            { expiresIn: "30m" } // Shorter for shops
        );
    }

    /**
     * Generate JWT refresh token for shop
     */
    static generateRefreshToken(payload) {
        return jwt.sign(
            { ...payload, entity_type: "SHOP" },
            config.jwt.refreshSecret,
            { expiresIn: `${SHOP_SESSION_HOURS}h` }
        );
    }

    /**
     * Generate secure reset token
     */
    static generateResetToken() {
        return crypto.randomBytes(32).toString("hex");
    }

    /**
     * Hash reset token for storage
     */
    static hashToken(token) {
        return crypto.createHash("sha256").update(token).digest("hex");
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
        } = shopData;

        // Validate required fields
        if (!business_email) throw ApiError.badRequest("Business email is required");
        if (!business_phone) throw ApiError.badRequest("Business phone is required");
        if (!owner_username) throw ApiError.badRequest("Owner username is required");
        if (!tin_number) throw ApiError.badRequest("TIN number is required");
        if (!trade_license_number) throw ApiError.badRequest("Trade license number is required");

        // ========== VALIDATION: Lookup owner by USERNAME ==========
        const owner = await db.oneOrNone(
            `SELECT id, email, first_name, last_name, nid_number, 
                    email_verified, phone_verified, status
             FROM users WHERE LOWER(username) = LOWER($1)`,
            [owner_username]
        );

        if (!owner) {
            throw ApiError.notFound(`User with username "${owner_username}" not found. Please register as a user first.`);
        }

        if (!owner.email_verified) {
            throw ApiError.badRequest("Owner must verify their email before registering a shop");
        }

        if (owner.status !== "ACTIVE") {
            throw ApiError.forbidden("Owner account is not active");
        }

        // ========== VALIDATION: Check for duplicates ==========

        // Check business email
        const existingEmail = await db.oneOrNone(
            "SELECT id FROM shops WHERE business_email = $1",
            [business_email.toLowerCase()]
        );
        if (existingEmail) {
            throw ApiError.conflict("Business email already registered");
        }

        // Check business phone
        const existingPhone = await db.oneOrNone(
            "SELECT id FROM shops WHERE business_phone = $1",
            [business_phone]
        );
        if (existingPhone) {
            throw ApiError.conflict("Business phone already registered");
        }

        // Check TIN number
        const existingTin = await db.oneOrNone(
            "SELECT id FROM shops WHERE tin_number = $1",
            [tin_number]
        );
        if (existingTin) {
            throw ApiError.conflict("TIN number already registered to another shop");
        }

        // Check trade license
        const existingLicense = await db.oneOrNone(
            "SELECT id FROM shops WHERE trade_license_number = $1",
            [trade_license_number]
        );
        if (existingLicense) {
            throw ApiError.conflict("Trade license already registered");
        }

        // Check if user already owns a shop (one shop per user initially)
        const existingOwnership = await db.oneOrNone(
            "SELECT id FROM shops WHERE owner_id = $1",
            [owner.id]
        );
        if (existingOwnership) {
            throw ApiError.conflict("You already own a shop. Contact support to register additional shops.");
        }

        // ========== VALIDATE SHOP TYPE ==========
        const shopType = await db.oneOrNone(
            "SELECT id, name FROM shop_types WHERE id = $1 AND is_active = true",
            [shop_type_id]
        );
        if (!shopType) {
            throw ApiError.badRequest("Invalid or inactive shop type");
        }

        // ========== VALIDATE LOCATION ==========
        // Parse address if it's a string
        let parsedAddress = shop_address;
        if (typeof shop_address === "string") {
            try {
                parsedAddress = JSON.parse(shop_address);
            } catch (e) {
                throw ApiError.badRequest("Invalid shop address format");
            }
        }

        const LocationService = require("../location/location.service");
        await LocationService.validateLocationHierarchy(
            parsedAddress.division_id,
            parsedAddress.district_id,
            parsedAddress.thana_id,
            parsedAddress.post_office_id
        );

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
            const qrCode = crypto.randomUUID(); // Will be replaced with actual QR generation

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
                ]
            );

            // Create shop address using polymorphic addresses table
            await t.one(
                `INSERT INTO addresses (
                    entity_type, entity_id,
                    division_id, district_id, thana_id, post_office_id, 
                    detailed_address
                ) VALUES ('SHOP', $1, $2, $3, $4, $5, $6)
                RETURNING id`,
                [
                    newShop.id,
                    parsedAddress.division_id,
                    parsedAddress.district_id,
                    parsedAddress.thana_id,
                    parsedAddress.post_office_id || null,
                    parsedAddress.detailed_address,
                ]
            );

            // Store documents in shop_documents table
            const tradeLicenseFile = files.trade_license_doc[0];
            const tinCertFile = files.tin_certificate_doc[0];

            await t.none(
                `INSERT INTO shop_documents (shop_id, document_type, file_path, file_size, mime_type)
                 VALUES ($1, 'TRADE_LICENSE', $2, $3, $4)`,
                [newShop.id, tradeLicenseFile.path.replace(/\\/g, "/"), tradeLicenseFile.size, tradeLicenseFile.mimetype]
            );

            await t.none(
                `INSERT INTO shop_documents (shop_id, document_type, file_path, file_size, mime_type)
                 VALUES ($1, 'TIN_CERTIFICATE', $2, $3, $4)`,
                [newShop.id, tinCertFile.path.replace(/\\/g, "/"), tinCertFile.size, tinCertFile.mimetype]
            );

            // Generate email verification OTP
            const otpCode = this.generateOtp();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            await t.none(
                `INSERT INTO otp_verifications (entity_type, entity_id, otp_code, otp_type, sent_to, expires_at)
                 VALUES ('SHOP', $1, $2, 'EMAIL_VERIFY', $3, $4)`,
                [newShop.id, otpCode, business_email.toLowerCase(), otpExpiry]
            );

            // Send verification email
            try {
                await emailService.sendOtp(business_email, otpCode, "REGISTRATION", shop_name);
            } catch (emailError) {
                logger.error(`Failed to send shop registration OTP: ${emailError.message}`);
            }

            return newShop;
        });

        logger.info(`Shop registered: ${shop.id} - ${shop.shop_name} by owner: ${owner_username}`);

        return {
            message: "Shop registered successfully. Please verify your email and wait for admin approval.",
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
            [shopId]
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
                message = "Your shop is under admin review. Please wait for approval";
                break;
            case "ACTIVE":
                nextAction = "READY";
                message = "Your shop has been approved and is active";
                canLogin = true;
                break;
            case "REJECTED":
                nextAction = "CONTACT_SUPPORT";
                message = `Your shop registration was rejected. Reason: ${shop.rejection_reason || "Not specified"}`;
                break;
            case "SUSPENDED":
                nextAction = "CONTACT_SUPPORT";
                message = "Your shop has been suspended. Please contact support";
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
        const shopType = await db.oneOrNone("SELECT type_name FROM shop_types WHERE id = $1", [shopTypeId]);
        const prefix = shopType ? shopType.type_name.substring(0, 3).toUpperCase() : "SHP";
        const random = crypto.randomBytes(3).toString("hex").toUpperCase();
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
        const { identifier, password, device_info } = loginData;

        // Find shop by email or phone
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, business_email, business_phone, password_hash,
                    status, is_email_verified, failed_login_attempts, locked_until
             FROM shops 
             WHERE (business_email = $1 OR business_phone = $1)`,
            [identifier.toLowerCase()]
        );

        if (!shop) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (shop.locked_until && new Date(shop.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(shop.locked_until) - new Date()) / 60000
            );
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(password, shop.password_hash);
        if (!isValidPassword) {
            // Increment failed attempts
            await db.none(
                `UPDATE shops 
                 SET failed_login_attempts = failed_login_attempts + 1,
                     locked_until = CASE 
                         WHEN failed_login_attempts + 1 >= $2 
                         THEN NOW() + INTERVAL '${SHOP_LOCKOUT_MINUTES} minutes'
                         ELSE locked_until 
                     END
                 WHERE id = $1`,
                [shop.id, SHOP_MAX_FAILED_ATTEMPTS]
            );
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check shop status
        if (shop.status === "PENDING") {
            throw ApiError.forbidden(
                "Your shop is pending admin approval. Please wait for verification."
            );
        }

        if (shop.status === "SUSPENDED") {
            throw ApiError.forbidden(
                "Your shop has been suspended. Please contact support."
            );
        }

        if (shop.status === "REJECTED") {
            throw ApiError.forbidden(
                "Your shop registration was rejected. Please contact support."
            );
        }

        if (shop.status !== "ACTIVE") {
            throw ApiError.forbidden("Your shop account is not active");
        }

        if (!shop.is_email_verified) {
            throw ApiError.forbidden("Please verify your email first");
        }

        // Reset failed attempts on successful password
        await db.none(
            "UPDATE shops SET failed_login_attempts = 0, locked_until = NULL WHERE id = $1",
            [shop.id]
        );

        // Generate and send 2FA OTP
        const otpCode = this.generateOtp();
        const otpExpiry = new Date(Date.now() + SHOP_2FA_EXPIRY_MINUTES * 60 * 1000);

        await db.none(
            `INSERT INTO shop_otps (shop_id, otp_code, otp_type, expires_at)
             VALUES ($1, $2, 'LOGIN_2FA', $3)
             ON CONFLICT (shop_id, otp_type) 
             DO UPDATE SET otp_code = $2, expires_at = $3, attempts = 0, created_at = NOW()`,
            [shop.id, otpCode, otpExpiry]
        );

        // Send OTP email
        await emailService.sendOtp(shop.business_email, otpCode, "LOGIN", shop.shop_name);

        logger.info(`Shop login 2FA sent: ${shop.id}`);

        return {
            message: "2FA code sent to your email",
            shop_id: shop.id,
            requires_2fa: true,
            otp_expires_in: SHOP_2FA_EXPIRY_MINUTES * 60, // seconds
        };
    }

    /**
     * Shop Login - Step 2: Verify 2FA and create session
     */
    static async verify2FA(verifyData, ip, userAgent) {
        const { shop_id, otp_code } = verifyData;

        // Get shop
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, business_email, status, owner_id
             FROM shops WHERE id = $1 AND status = 'ACTIVE'`,
            [shop_id]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found or not active");
        }

        // Verify OTP
        const otp = await db.oneOrNone(
            `SELECT id, otp_code, attempts, expires_at
             FROM shop_otps 
             WHERE shop_id = $1 AND otp_type = 'LOGIN_2FA' AND is_used = false
             ORDER BY created_at DESC LIMIT 1`,
            [shop_id]
        );

        if (!otp) {
            throw ApiError.badRequest("No pending 2FA verification. Please login again.");
        }

        if (otp.attempts >= 3) {
            throw ApiError.forbidden("Too many attempts. Please login again.");
        }

        if (new Date(otp.expires_at) < new Date()) {
            throw ApiError.badRequest("2FA code expired. Please login again.");
        }

        if (otp.otp_code !== otp_code) {
            await db.none(
                "UPDATE shop_otps SET attempts = attempts + 1 WHERE id = $1",
                [otp.id]
            );
            throw ApiError.badRequest("Invalid 2FA code");
        }

        // Mark OTP as used
        await db.none("UPDATE shop_otps SET is_used = true WHERE id = $1", [otp.id]);

        // Create session
        const sessionToken = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + SHOP_SESSION_HOURS * 60 * 60 * 1000);

        await db.none(
            `INSERT INTO shop_sessions (shop_id, session_token, ip_address, user_agent, expires_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [shop_id, this.hashToken(sessionToken), ip, userAgent, expiresAt]
        );

        // Generate tokens
        const tokenPayload = {
            shop_id: shop.id,
            owner_id: shop.owner_id,
            shop_name: shop.shop_name,
        };

        const accessToken = this.generateAccessToken(tokenPayload);
        const refreshToken = this.generateRefreshToken(tokenPayload);

        // Update last login
        await db.none(
            "UPDATE shops SET last_login = NOW(), login_count = COALESCE(login_count, 0) + 1 WHERE id = $1",
            [shop_id]
        );

        logger.info(`Shop logged in: ${shop_id}`);

        return {
            message: "Login successful",
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 1800, // 30 minutes
            shop: {
                id: shop.id,
                shop_name: shop.shop_name,
                business_email: shop.business_email,
            },
        };
    }

    // ============================
    // SHOP EMAIL VERIFICATION
    // ============================

    /**
     * Verify shop email with OTP
     */
    static async verifyEmail(shopId, otpCode) {
        const shop = await db.oneOrNone(
            "SELECT id, business_email, is_email_verified FROM shops WHERE id = $1",
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.is_email_verified) {
            throw ApiError.badRequest("Email already verified");
        }

        // Verify OTP
        const otp = await db.oneOrNone(
            `SELECT id, otp_code, attempts, expires_at
             FROM shop_otps 
             WHERE shop_id = $1 AND otp_type = 'EMAIL_VERIFY' AND is_used = false
             ORDER BY created_at DESC LIMIT 1`,
            [shopId]
        );

        if (!otp) {
            throw ApiError.badRequest("No pending verification. Please request a new OTP.");
        }

        if (otp.attempts >= 5) {
            throw ApiError.forbidden("Too many attempts. Please request a new OTP.");
        }

        if (new Date(otp.expires_at) < new Date()) {
            throw ApiError.badRequest("OTP expired. Please request a new one.");
        }

        if (otp.otp_code !== otpCode) {
            await db.none(
                "UPDATE shop_otps SET attempts = attempts + 1 WHERE id = $1",
                [otp.id]
            );
            throw ApiError.badRequest("Invalid OTP code");
        }

        // Mark OTP as used and verify email
        await db.tx(async (t) => {
            await t.none("UPDATE shop_otps SET is_used = true WHERE id = $1", [otp.id]);
            await t.none("UPDATE shops SET is_email_verified = true WHERE id = $1", [shopId]);
        });

        logger.info(`Shop email verified: ${shopId}`);

        return {
            message: "Email verified successfully. Please wait for admin approval.",
            status: "PENDING_APPROVAL",
        };
    }

    /**
     * Resend OTP to shop
     */
    static async resendOtp(shopId, purpose) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, business_email, is_email_verified, status FROM shops WHERE id = $1",
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        // Validate purpose
        if (purpose === "REGISTRATION" && shop.is_email_verified) {
            throw ApiError.badRequest("Email already verified");
        }

        // Rate limit: Max 3 OTPs per hour
        const recentOtps = await db.one(
            `SELECT COUNT(*) as count FROM shop_otps 
             WHERE shop_id = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
            [shopId]
        );

        if (parseInt(recentOtps.count) >= 3) {
            throw ApiError.tooManyRequests("Too many OTP requests. Try again later.");
        }

        const otpType = purpose === "LOGIN" ? "LOGIN_2FA" : "EMAIL_VERIFY";
        const otpCode = this.generateOtp();
        const expiryMinutes = purpose === "LOGIN" ? SHOP_2FA_EXPIRY_MINUTES : 10;
        const otpExpiry = new Date(Date.now() + expiryMinutes * 60 * 1000);

        await db.none(
            `INSERT INTO shop_otps (shop_id, otp_code, otp_type, expires_at)
             VALUES ($1, $2, $3, $4)`,
            [shopId, otpCode, otpType, otpExpiry]
        );

        await emailService.sendOtp(shop.business_email, otpCode, purpose, shop.shop_name);

        return {
            message: "OTP sent successfully",
            expires_in: expiryMinutes * 60,
        };
    }

    // ============================
    // PASSWORD MANAGEMENT
    // ============================

    /**
     * Forgot password - send reset link
     */
    static async forgotPassword(email) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, business_email, status FROM shops WHERE business_email = $1",
            [email.toLowerCase()]
        );

        // Always return success to prevent email enumeration
        if (!shop) {
            return {
                message: "If a shop with that email exists, a reset link has been sent.",
            };
        }

        // Generate reset token and OTP
        const resetToken = this.generateResetToken();
        const hashedToken = this.hashToken(resetToken);
        const otpCode = this.generateOtp();
        const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        await db.tx(async (t) => {
            // Store reset token
            await t.none(
                `INSERT INTO shop_password_resets (shop_id, token_hash, otp_code, expires_at)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (shop_id) 
                 DO UPDATE SET token_hash = $2, otp_code = $3, expires_at = $4, attempts = 0, created_at = NOW()`,
                [shop.id, hashedToken, otpCode, expiry]
            );
        });

        // Send reset email with token and OTP
        await emailService.sendPasswordReset(
            shop.business_email,
            resetToken,
            otpCode,
            shop.shop_name
        );

        logger.info(`Shop password reset requested: ${shop.id}`);

        return {
            message: "If a shop with that email exists, a reset link has been sent.",
            token: resetToken, // In production, this should be sent via email only
        };
    }

    /**
     * Reset password with token and OTP
     */
    static async resetPassword(resetData) {
        const { token, otp_code, new_password } = resetData;

        const hashedToken = this.hashToken(token);

        const reset = await db.oneOrNone(
            `SELECT pr.id, pr.shop_id, pr.otp_code, pr.attempts, pr.expires_at, s.shop_name
             FROM shop_password_resets pr
             JOIN shops s ON s.id = pr.shop_id
             WHERE pr.token_hash = $1 AND pr.is_used = false`,
            [hashedToken]
        );

        if (!reset) {
            throw ApiError.badRequest("Invalid or expired reset token");
        }

        if (reset.attempts >= 3) {
            throw ApiError.forbidden("Too many attempts. Please request a new reset link.");
        }

        if (new Date(reset.expires_at) < new Date()) {
            throw ApiError.badRequest("Reset token expired. Please request a new one.");
        }

        if (reset.otp_code !== otp_code) {
            await db.none(
                "UPDATE shop_password_resets SET attempts = attempts + 1 WHERE id = $1",
                [reset.id]
            );
            throw ApiError.badRequest("Invalid OTP code");
        }

        // Update password
        const hashedPassword = await this.hashPassword(new_password);

        await db.tx(async (t) => {
            await t.none("UPDATE shops SET password_hash = $1 WHERE id = $2", [
                hashedPassword,
                reset.shop_id,
            ]);
            await t.none("UPDATE shop_password_resets SET is_used = true WHERE id = $1", [
                reset.id,
            ]);
            // Invalidate all sessions
            await t.none("DELETE FROM shop_sessions WHERE shop_id = $1", [reset.shop_id]);
        });

        logger.info(`Shop password reset completed: ${reset.shop_id}`);

        return {
            message: "Password reset successful. Please login with your new password.",
        };
    }

    /**
     * Change password (authenticated)
     */
    static async changePassword(shopId, passwordData) {
        const { current_password, new_password } = passwordData;

        const shop = await db.oneOrNone(
            "SELECT id, password_hash FROM shops WHERE id = $1",
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        const isValidPassword = await this.comparePassword(current_password, shop.password_hash);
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
    // SHOP STAFF MANAGEMENT
    // ============================

    /**
     * Add staff to shop
     */
    static async addStaff(shopId, staffData) {
        const { user_id, role, permissions, max_due_amount } = staffData;

        // Verify shop exists and is active
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, status FROM shops WHERE id = $1",
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status !== "ACTIVE") {
            throw ApiError.forbidden("Shop is not active");
        }

        // Verify user exists and is active
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, is_active, is_email_verified
             FROM users WHERE id = $1`,
            [user_id]
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (!user.is_active || !user.is_email_verified) {
            throw ApiError.badRequest("User must be active and verified to be added as staff");
        }

        // Check if user is already staff at this shop
        const existingStaff = await db.oneOrNone(
            "SELECT id FROM shop_staff WHERE shop_id = $1 AND user_id = $2",
            [shopId, user_id]
        );

        if (existingStaff) {
            throw ApiError.conflict("User is already staff at this shop");
        }

        // Set default permissions based on role
        const defaultPermissions = {
            MANAGER: {
                can_create_due: true,
                can_receive_payment: true,
                can_view_reports: true,
                can_manage_inventory: true,
                can_manage_customers: true,
            },
            CASHIER: {
                can_create_due: true,
                can_receive_payment: true,
                can_view_reports: false,
                can_manage_inventory: false,
                can_manage_customers: false,
            },
            STAFF: {
                can_create_due: false,
                can_receive_payment: false,
                can_view_reports: false,
                can_manage_inventory: false,
                can_manage_customers: false,
            },
        };

        const finalPermissions = permissions || defaultPermissions[role];

        const staff = await db.one(
            `INSERT INTO shop_staff (
                shop_id, user_id, role, permissions, max_due_amount, is_active
            ) VALUES ($1, $2, $3, $4, $5, true)
            RETURNING id, role, permissions, max_due_amount, created_at`,
            [
                shopId,
                user_id,
                role,
                JSON.stringify(finalPermissions),
                max_due_amount || null,
            ]
        );

        logger.info(`Staff added to shop: ${staff.id} -> ${shopId}`);

        return {
            message: "Staff added successfully",
            staff: {
                id: staff.id,
                user_id: user_id,
                user_name: `${user.first_name} ${user.last_name}`,
                role: staff.role,
                permissions: finalPermissions,
                max_due_amount: staff.max_due_amount,
            },
        };
    }

    /**
     * Update staff permissions
     */
    static async updateStaff(shopId, staffId, updateData) {
        const staff = await db.oneOrNone(
            "SELECT id, user_id, role, permissions FROM shop_staff WHERE id = $1 AND shop_id = $2",
            [staffId, shopId]
        );

        if (!staff) {
            throw ApiError.notFound("Staff not found");
        }

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (updateData.role) {
            updates.push(`role = $${paramIndex++}`);
            values.push(updateData.role);
        }

        if (updateData.permissions) {
            updates.push(`permissions = $${paramIndex++}`);
            values.push(JSON.stringify(updateData.permissions));
        }

        if (updateData.max_due_amount !== undefined) {
            updates.push(`max_due_amount = $${paramIndex++}`);
            values.push(updateData.max_due_amount);
        }

        if (updateData.is_active !== undefined) {
            updates.push(`is_active = $${paramIndex++}`);
            values.push(updateData.is_active);
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No updates provided");
        }

        updates.push(`updated_at = NOW()`);
        values.push(staffId, shopId);

        const updatedStaff = await db.one(
            `UPDATE shop_staff SET ${updates.join(", ")} 
             WHERE id = $${paramIndex++} AND shop_id = $${paramIndex}
             RETURNING id, role, permissions, max_due_amount, is_active`,
            values
        );

        logger.info(`Staff updated: ${staffId}`);

        return {
            message: "Staff updated successfully",
            staff: updatedStaff,
        };
    }

    /**
     * Remove staff from shop
     */
    static async removeStaff(shopId, staffId) {
        const result = await db.result(
            "DELETE FROM shop_staff WHERE id = $1 AND shop_id = $2",
            [staffId, shopId]
        );

        if (result.rowCount === 0) {
            throw ApiError.notFound("Staff not found");
        }

        // Invalidate staff sessions
        await db.none(
            "DELETE FROM shop_staff_sessions WHERE staff_id = $1",
            [staffId]
        );

        logger.info(`Staff removed: ${staffId} from shop ${shopId}`);

        return {
            message: "Staff removed successfully",
        };
    }

    /**
     * Get all staff for a shop
     */
    static async getStaffList(shopId) {
        const staff = await db.manyOrNone(
            `SELECT ss.id, ss.user_id, ss.role, ss.permissions, ss.max_due_amount, 
                    ss.is_active, ss.created_at,
                    u.first_name, u.last_name, u.email, u.phone
             FROM shop_staff ss
             JOIN users u ON u.id = ss.user_id
             WHERE ss.shop_id = $1
             ORDER BY ss.created_at DESC`,
            [shopId]
        );

        return {
            count: staff.length,
            staff: staff.map((s) => ({
                id: s.id,
                user_id: s.user_id,
                name: `${s.first_name} ${s.last_name}`,
                email: s.email,
                phone: s.phone,
                role: s.role,
                permissions: s.permissions,
                max_due_amount: s.max_due_amount,
                is_active: s.is_active,
                joined_at: s.created_at,
            })),
        };
    }

    // ============================
    // SHOP STAFF LOGIN
    // ============================

    /**
     * Staff login - uses user credentials but for shop access
     */
    static async staffLogin(loginData, ip, userAgent) {
        const { user_identifier, password, shop_id, device_info } = loginData;

        // Find user
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, password_hash, is_active, is_email_verified
             FROM users 
             WHERE (email = $1 OR phone = $1 OR username = $1)`,
            [user_identifier.toLowerCase()]
        );

        if (!user) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Verify password
        const isValidPassword = await this.comparePassword(password, user.password_hash);
        if (!isValidPassword) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        if (!user.is_active || !user.is_email_verified) {
            throw ApiError.forbidden("Your user account is not active or verified");
        }

        // Check if user is staff at this shop
        const staff = await db.oneOrNone(
            `SELECT ss.id, ss.role, ss.permissions, ss.max_due_amount, ss.is_active,
                    s.shop_name, s.status as shop_status
             FROM shop_staff ss
             JOIN shops s ON s.id = ss.shop_id
             WHERE ss.user_id = $1 AND ss.shop_id = $2`,
            [user.id, shop_id]
        );

        if (!staff) {
            throw ApiError.forbidden("You are not staff at this shop");
        }

        if (!staff.is_active) {
            throw ApiError.forbidden("Your staff account has been deactivated");
        }

        if (staff.shop_status !== "ACTIVE") {
            throw ApiError.forbidden("This shop is not currently active");
        }

        // Create staff session
        const sessionToken = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + SHOP_SESSION_HOURS * 60 * 60 * 1000);

        await db.none(
            `INSERT INTO shop_staff_sessions (staff_id, session_token, ip_address, user_agent, expires_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [staff.id, this.hashToken(sessionToken), ip, userAgent, expiresAt]
        );

        // Generate tokens
        const tokenPayload = {
            staff_id: staff.id,
            user_id: user.id,
            shop_id: shop_id,
            role: staff.role,
            permissions: staff.permissions,
        };

        const accessToken = jwt.sign(
            { ...tokenPayload, entity_type: "SHOP_STAFF" },
            config.jwt.accessSecret,
            { expiresIn: "30m" }
        );

        const refreshToken = jwt.sign(
            { ...tokenPayload, entity_type: "SHOP_STAFF" },
            config.jwt.refreshSecret,
            { expiresIn: `${SHOP_SESSION_HOURS}h` }
        );

        logger.info(`Staff logged in: ${staff.id} at shop ${shop_id}`);

        return {
            message: "Staff login successful",
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 1800,
            staff: {
                id: staff.id,
                user_id: user.id,
                name: `${user.first_name} ${user.last_name}`,
                role: staff.role,
                permissions: staff.permissions,
                shop_name: staff.shop_name,
            },
        };
    }

    // ============================
    // TOKEN REFRESH
    // ============================

    /**
     * Refresh shop tokens
     */
    static async refreshToken(refreshToken) {
        try {
            const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

            if (decoded.entity_type !== "SHOP" && decoded.entity_type !== "SHOP_STAFF") {
                throw ApiError.unauthorized("Invalid token type");
            }

            if (decoded.entity_type === "SHOP") {
                const shop = await db.oneOrNone(
                    "SELECT id, shop_name, status FROM shops WHERE id = $1 AND status = 'ACTIVE'",
                    [decoded.shop_id]
                );

                if (!shop) {
                    throw ApiError.unauthorized("Shop not found or inactive");
                }

                const accessToken = this.generateAccessToken({
                    shop_id: shop.id,
                    owner_id: decoded.owner_id,
                    shop_name: shop.shop_name,
                });

                return {
                    access_token: accessToken,
                    token_type: "Bearer",
                    expires_in: 1800,
                };
            } else {
                // SHOP_STAFF
                const staff = await db.oneOrNone(
                    `SELECT ss.id, ss.role, ss.permissions, ss.is_active, s.shop_name, s.status
                     FROM shop_staff ss
                     JOIN shops s ON s.id = ss.shop_id
                     WHERE ss.id = $1 AND ss.is_active = true AND s.status = 'ACTIVE'`,
                    [decoded.staff_id]
                );

                if (!staff) {
                    throw ApiError.unauthorized("Staff not found or inactive");
                }

                const accessToken = jwt.sign(
                    {
                        staff_id: staff.id,
                        user_id: decoded.user_id,
                        shop_id: decoded.shop_id,
                        role: staff.role,
                        permissions: staff.permissions,
                        entity_type: "SHOP_STAFF",
                    },
                    config.jwt.accessSecret,
                    { expiresIn: "30m" }
                );

                return {
                    access_token: accessToken,
                    token_type: "Bearer",
                    expires_in: 1800,
                };
            }
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Refresh token expired");
            }
            throw ApiError.unauthorized("Invalid refresh token");
        }
    }

    // ============================
    // LOGOUT
    // ============================

    /**
     * Logout shop
     */
    static async logout(shopId, sessionToken) {
        await db.none(
            "DELETE FROM shop_sessions WHERE shop_id = $1 AND session_token = $2",
            [shopId, this.hashToken(sessionToken)]
        );

        return {
            message: "Logged out successfully",
        };
    }

    /**
     * Logout staff
     */
    static async logoutStaff(staffId, sessionToken) {
        await db.none(
            "DELETE FROM shop_staff_sessions WHERE staff_id = $1 AND session_token = $2",
            [staffId, this.hashToken(sessionToken)]
        );

        return {
            message: "Logged out successfully",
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
            `SELECT s.id, s.shop_name, s.business_email, s.business_phone,
                    s.description, s.status, s.is_email_verified,
                    s.credit_score, s.total_due_given, s.total_due_received,
                    s.total_customers, s.created_at, s.last_login,
                    st.name as shop_type,
                    u.first_name as owner_first_name, u.last_name as owner_last_name
             FROM shops s
             JOIN shop_types st ON st.id = s.shop_type_id
             JOIN users u ON u.id = s.owner_id
             WHERE s.id = $1`,
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        return {
            shop: {
                id: shop.id,
                shop_name: shop.shop_name,
                shop_type: shop.shop_type,
                business_email: shop.business_email,
                business_phone: shop.business_phone,
                description: shop.description,
                status: shop.status,
                is_email_verified: shop.is_email_verified,
                credit_score: shop.credit_score,
                stats: {
                    total_due_given: shop.total_due_given,
                    total_due_received: shop.total_due_received,
                    total_customers: shop.total_customers,
                },
                owner: {
                    name: `${shop.owner_first_name} ${shop.owner_last_name}`,
                },
                created_at: shop.created_at,
                last_login: shop.last_login,
            },
        };
    }
}

module.exports = ShopService;
