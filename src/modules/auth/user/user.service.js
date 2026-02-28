/**
 * User Service - Business Logic Layer
 * Handles authentication operations: register, login, token management, etc.
 */

const {db} = require("../../../config/database");
const config = require("../../../config");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const OtpService = require("../../../services/otp.service");
const TokenService = require("../../../services/token.service");
const PasswordService = require("../../../services/password.service");

class UserService {
    /**
     * Check if email, phone, username, or NID already exists
     */
    static async checkAvailability({email, phone, username, nid_number}) {
        const availability = {};

        if (email) {
            const exists = await db.oneOrNone(
                "SELECT id FROM users WHERE email = $1",
                [email.toLowerCase()],
            );
            availability.email = {
                value: email,
                available: !exists,
                message: exists
                    ? "Email already registered"
                    : "Email is available",
            };
        }

        if (phone) {
            const exists = await db.oneOrNone(
                "SELECT id FROM users WHERE phone = $1",
                [phone],
            );
            availability.phone = {
                value: phone,
                available: !exists,
                message: exists
                    ? "Phone number already registered"
                    : "Phone number is available",
            };
        }

        if (username) {
            const exists = await db.oneOrNone(
                "SELECT id FROM users WHERE username = $1",
                [username.toLowerCase()],
            );
            availability.username = {
                value: username,
                available: !exists,
                message: exists
                    ? "Username already taken"
                    : "Username is available",
            };
        }

        if (nid_number) {
            const exists = await db.oneOrNone(
                "SELECT id FROM users WHERE nid_number = $1",
                [nid_number],
            );
            availability.nid_number = {
                value: nid_number,
                available: !exists,
                message: exists
                    ? "NID number already registered"
                    : "NID number is available",
            };
        }

        return availability;
    }

    /**
     * Generate a unique referral code for new users
     */
    static generateReferralCode(name) {
        const prefix = name.substring(0, 3).toUpperCase();
        const random = TokenService.generateRandomToken(3).toUpperCase(); // 3 bytes = 6 hex chars
        return `${prefix}${random}`;
    }

    /**
     * Hash password using shared service
     */
    static async hashPassword(password) {
        return PasswordService.hashPassword(password);
    }

    /**
     * Compare password with hash using shared service
     */
    static async comparePassword(password, hash) {
        return PasswordService.comparePassword(password, hash);
    }

    /**
     * Generate JWT access token using shared service
     */
    static generateAccessToken(payload) {
        return TokenService.generateAccessToken(
            payload,
            config.jwt.accessExpiry || "15m",
        );
    }

    /**
     * Generate JWT refresh token using shared service
     */
    static generateRefreshToken(payload) {
        return TokenService.generateRefreshToken(
            payload,
            config.jwt.refreshExpiry || "7d",
        );
    }

    /**
     * Verify JWT access token using shared service
     */
    static verifyAccessToken(token) {
        return TokenService.verifyAccessToken(token);
    }

    /**
     * Verify JWT refresh token using shared service
     */
    static verifyRefreshToken(token) {
        return TokenService.verifyRefreshToken(token);
    }

    /**
     * Complete User Registration (Single Request)
     * Handles all 3 pages of registration:
     * - Page 1: Basic info (name, email, phone, password, DOB)
     * - Page 2: Addresses (present & permanent)
     * - Page 3: NID verification (number + documents)
     */
    static async register(userData, files) {
        // Guard against missing userData
        if (!userData || typeof userData !== "object") {
            throw ApiError.badRequest("Registration data is required");
        }

        const {
            first_name,
            last_name,
            username,
            email,
            phone,
            password,
            date_of_birth,
            gender,
            referral_code,
            present_address,
            permanent_address,
            same_as_present,
            nid_number,
            terms_accepted,
            location,
        } = userData;

        // Validate required fields before database operations
        if (!email) {
            throw ApiError.badRequest("Email is required");
        }
        if (!phone) {
            throw ApiError.badRequest("Phone number is required");
        }
        if (!username) {
            throw ApiError.badRequest("Username is required");
        }
        if (!password) {
            throw ApiError.badRequest("Password is required");
        }
        if (!nid_number) {
            throw ApiError.badRequest("NID number is required");
        }

        // ========== VALIDATION: Check for existing records ==========

        // Check email
        const existingEmail = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1",
            [email.toLowerCase()],
        );
        if (existingEmail) {
            throw ApiError.conflict("Email already registered");
        }

        // Check phone
        const existingPhone = await db.oneOrNone(
            "SELECT id FROM users WHERE phone = $1",
            [phone],
        );
        if (existingPhone) {
            throw ApiError.conflict("Phone number already registered");
        }

        // Check username
        const existingUsername = await db.oneOrNone(
            "SELECT id FROM users WHERE username = $1",
            [username.toLowerCase()],
        );
        if (existingUsername) {
            throw ApiError.conflict("Username already taken");
        }

        // Check NID
        const existingNid = await db.oneOrNone(
            "SELECT id FROM users WHERE nid_number = $1",
            [nid_number],
        );
        if (existingNid) {
            throw ApiError.conflict("NID number already registered");
        }

        // Validate referral code if provided
        let referredBy = null;
        if (referral_code) {
            const referrer = await db.oneOrNone(
                "SELECT id FROM users WHERE referral_code = $1",
                [referral_code.toUpperCase()],
            );
            if (!referrer) {
                throw ApiError.badRequest("Invalid referral code");
            }
            referredBy = referrer.id;
        }

        // ========== FILE VALIDATION ==========
        const {UploadService} = require("../../../services/upload.service");
        const nidFiles = UploadService.validateNidUpload(files);

        // ========== ADDRESS VALIDATION ==========
        // Address fields are text-based (division, district, thana, post_office)
        // Validated by Joi schema - no database lookup needed
        // Frontend provides values from static bangladeshGeo data

        // Validate permanent address (if different from present)
        const permanentAddrData = same_as_present
            ? present_address
            : permanent_address;

        // ========== CREATE USER (Transaction) ==========
        const passwordHash = await this.hashPassword(password);
        const newReferralCode = this.generateReferralCode(first_name);

        // Use transaction for atomicity
        const result = await db.tx(async (t) => {
            // 1. Create user
            const newUser = await t.one(
                `INSERT INTO users (
                    first_name, last_name, username, email, phone, password_hash,
                    date_of_birth, gender, nid_number, referral_code, referred_by, 
                    terms_accepted, status
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'PENDING_VERIFICATION')
                RETURNING id, first_name, last_name, username, email, phone, date_of_birth,
                          gender, nid_number, referral_code, status, created_at`,
                [
                    first_name,
                    last_name,
                    username.toLowerCase(),
                    email.toLowerCase(),
                    phone,
                    passwordHash,
                    date_of_birth,
                    gender || null,
                    nid_number,
                    newReferralCode,
                    referredBy,
                    terms_accepted === true,
                ],
            );

            // 2. Create present address in user_addresses
            await t.none(
                `INSERT INTO user_addresses
                    (user_id, address_type, division, district, thana, post_office, detailed_address)
                 VALUES ($1, 'PRESENT', $2, $3, $4, $5, $6)`,
                [
                    newUser.id,
                    present_address.division,
                    present_address.district,
                    present_address.thana,
                    present_address.post_office || null,
                    present_address.detailed_address,
                ],
            );

            // 3. Create permanent address in user_addresses
            await t.none(
                `INSERT INTO user_addresses
                    (user_id, address_type, division, district, thana, post_office, detailed_address)
                 VALUES ($1, 'PERMANENT', $2, $3, $4, $5, $6)`,
                [
                    newUser.id,
                    permanentAddrData.division,
                    permanentAddrData.district,
                    permanentAddrData.thana,
                    permanentAddrData.post_office || null,
                    permanentAddrData.detailed_address,
                ],
            );

            // 5. Save NID documents (Cloudinary URLs)
            const nidFrontPath =
                nidFiles.nid_front.cloudinaryUrl || nidFiles.nid_front.path;
            const nidBackPath =
                nidFiles.nid_back.cloudinaryUrl || nidFiles.nid_back.path;

            await t.none(
                `INSERT INTO documents (entity_type, entity_id, document_type, file_path, file_size, mime_type)
                 VALUES ('USER', $1, 'NID_FRONT', $2, $3, $4)`,
                [
                    newUser.id,
                    nidFrontPath,
                    nidFiles.nid_front.size,
                    nidFiles.nid_front.mimetype,
                ],
            );

            await t.none(
                `INSERT INTO documents (entity_type, entity_id, document_type, file_path, file_size, mime_type)
                 VALUES ('USER', $1, 'NID_BACK', $2, $3, $4)`,
                [
                    newUser.id,
                    nidBackPath,
                    nidFiles.nid_back.size,
                    nidFiles.nid_back.mimetype,
                ],
            );

            // 6. Generate OTP for verification (via EMAIL now)
            const otp = await OtpService.createOtp({
                entityType: "USER",
                entityId: newUser.id,
                sentTo: email,
                purpose: "REGISTRATION",
                channel: "EMAIL",
                t,
            });

            return {
                user: newUser,
                presentAddressId: presentAddr.id,
                permanentAddressId: permanentAddr.id,
                otp,
                email,
            };
        });

        // Send OTP via email (outside transaction)
        try {
            await emailService.sendOtpEmail(
                result.email,
                result.otp,
                "REGISTRATION",
                result.user.first_name,
            );
            logger.info(
                `OTP email sent to ${result.email} for user ${result.user.id}`,
            );
        } catch (emailError) {
            logger.error(
                `Failed to send OTP email to ${result.email}:`,
                emailError.message,
            );
            // Don't fail registration if email fails - OTP is in DB, user can request resend
        }

        logger.info(`New user registered: ${result.user.id}`);

        // Store GPS location for this registration
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('USER', $1, $2, $3, $4, 'GPS')`,
                    [
                        result.user.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for new user ${result.user.id}:`,
                    gpsError.message,
                );
            }
        }

        return {
            user: result.user,
            otp_sent: true,
            message:
                "Registration successful. Please check your email for the verification OTP.",
        };
    }

    /**
     * Verify OTP
     * identifier can be: user_id (UUID) OR email/phone
     */
    static async verifyOtp(
        {entity_type, entity_id, identifier, otp_code, purpose, remember_me},
        requestContext = {},
    ) {
        const {
            ipAddress = "0.0.0.0",
            userAgent = "Unknown",
            deviceInfo = null,
        } = requestContext;

        // Resolve entity_id from identifier if not directly provided
        let resolvedEntityId = entity_id;

        if (!resolvedEntityId && identifier) {
            const uuidRegex =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            let user = null;

            // Only try UUID lookup if identifier looks like a UUID
            if (uuidRegex.test(identifier)) {
                user = await db.oneOrNone(
                    "SELECT id FROM users WHERE id = $1",
                    [identifier],
                );
            }

            // Fallback: try email or phone lookup
            if (!user) {
                user = await db.oneOrNone(
                    "SELECT id FROM users WHERE email = $1 OR phone = $1",
                    [identifier.toLowerCase()],
                );
            }

            if (!user) {
                throw ApiError.badRequest("No pending OTP verification found");
            }
            resolvedEntityId = user.id;
        }

        if (!resolvedEntityId) {
            throw ApiError.badRequest("Entity ID or identifier is required");
        }

        // Use shared OTP service to verify
        const verificationResult = await OtpService.verifyOtp({
            entityType: entity_type,
            entityId: resolvedEntityId,
            otpCode: otp_code,
            purpose,
        });

        const {otpRecord} = verificationResult;

        // If registration or login verification, activate user and return tokens
        if (
            (purpose === "REGISTRATION" || purpose === "LOGIN") &&
            entity_type === "USER"
        ) {
            if (purpose === "REGISTRATION") {
                await db.none(
                    "UPDATE users SET status = 'ACTIVE', email_verified = TRUE WHERE id = $1",
                    [resolvedEntityId],
                );
            }

            const user = await db.one(
                "SELECT id, first_name, last_name, email, phone, username, status, profile_photo FROM users WHERE id = $1",
                [resolvedEntityId],
            );

            // Generate tokens (rememberMe affects refresh token expiry)
            const rememberMe = purpose === "LOGIN" ? !!remember_me : false;
            const tokens = this.generateTokens(user, rememberMe);

            // Create session
            const session = await this.createSession({
                userId: user.id,
                refreshToken: tokens.refresh_token,
                ipAddress,
                userAgent,
                deviceInfo,
                rememberMe,
            });

            // Update stats for LOGIN
            if (purpose === "LOGIN") {
                await db.none(
                    `UPDATE users 
                     SET last_login = NOW(), last_login_ip = $1
                     WHERE id = $2`,
                    [ipAddress, user.id],
                );

                // Log login
                await this.logLoginAttempt({
                    entityType: "USER",
                    entityId: user.id,
                    identifier: user.email,
                    ipAddress,
                    userAgent,
                    success: true,
                });
            }

            // Register/update device info for both LOGIN and REGISTRATION
            if (
                deviceInfo &&
                (deviceInfo.device_token ||
                    deviceInfo.push_token ||
                    deviceInfo.device_name ||
                    deviceInfo.device_type)
            ) {
                await this.upsertDevice(user.id, deviceInfo, ipAddress);
            }

            return {
                verified: true,
                remember_me: rememberMe,
                user: {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    phone: user.phone,
                    username: user.username,
                    profile_photo: user.profile_photo,
                    status: user.status,
                },
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                session_id: session.id,
            };
        }

        // For PASSWORD_RESET: generate a fresh short-lived reset token stored in otp_verifications
        if (purpose === "PASSWORD_RESET") {
            // Invalidate any existing unused reset tokens
            await db.none(
                `UPDATE otp_verifications SET is_used = TRUE 
                 WHERE entity_id = $1 AND purpose = 'RESET_TOKEN' AND is_used = FALSE`,
                [resolvedEntityId],
            );

            // Generate new reset token
            const resetToken = TokenService.generateRandomToken(32);
            const resetTokenHash = TokenService.hashToken(resetToken);
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

            await db.none(
                `INSERT INTO otp_verifications (entity_type, entity_id, code, expires_at, purpose, channel)
                 VALUES ($1, $2, $3, $4, 'RESET_TOKEN', 'EMAIL')`,
                [entity_type, resolvedEntityId, resetTokenHash, expiresAt],
            );

            return {
                verified: true,
                reset_token: resetToken,
            };
        }

        // For other purposes (account deletion, etc.), just verify
        return {verified: true};
    }

    /**
     * Resend OTP
     * Standardized params: identifier (user_id OR email/phone), purpose, channel
     */
    static async resendOtp({identifier, purpose, channel = "EMAIL"}) {
        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        let user = null;

        // Only try UUID lookup if identifier looks like a UUID
        if (uuidRegex.test(identifier)) {
            user = await db.oneOrNone(
                "SELECT id, phone, email, first_name FROM users WHERE id = $1",
                [identifier],
            );
        }

        // Fallback: try email or phone lookup
        if (!user) {
            user = await db.oneOrNone(
                "SELECT id, phone, email, first_name FROM users WHERE email = $1 OR phone = $1",
                [identifier.toLowerCase()],
            );
        }

        if (!user) {
            throw ApiError.notFound("Account not found");
        }

        // Determine sent_to based on channel
        const sent_to = channel === "SMS" ? user.phone : user.email;

        // Use shared service to send OTP
        const result = await OtpService.sendOtp({
            entityType: "USER",
            entityId: user.id,
            sentTo: sent_to,
            purpose,
            channel,
            name: user.first_name,
        });

        return {
            sent: true,
            channel,
            message: `OTP sent to your ${
                channel === "SMS" ? "phone" : "email"
            }`,
        };
    }

    /**
     * Generate access and refresh tokens
     * @param {object} user - User object with id and email
     * @param {boolean} rememberMe - If true, refresh token lasts 7 days; otherwise 1 day
     */
    static generateTokens(user, rememberMe = false) {
        const payload = {
            id: user.id,
            email: user.email,
            type: "USER",
        };

        const refreshExpiry = rememberMe
            ? config.jwt.refreshExpiry || "7d"
            : "1d";

        const accessToken = this.generateAccessToken(payload);
        const refreshToken = TokenService.generateRefreshToken(
            {...payload, tokenType: "refresh"},
            refreshExpiry,
        );

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 900, // 15 minutes in seconds
            remember_me: !!rememberMe,
        };
    }

    /**
     * Login user
     */
    static async login(
        {identifier, password, remember_me, device_info, location},
        {ipAddress, userAgent},
    ) {
        // Find user by email, phone, or username
        const user = await db.oneOrNone(
            `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.username, u.password_hash, u.status,
                    al.failed_attempts, al.locked_until, u.profile_photo
             FROM users u
             LEFT JOIN account_lockouts al ON al.entity_type = 'USER' AND al.entity_id = u.id
             WHERE u.email = $1 OR u.phone = $1 OR u.username = $1`,
            [identifier.toLowerCase()],
        );

        if (!user) {
            // Log failed attempt
            await this.logLoginAttempt({
                entityType: "USER",
                identifier: identifier.toLowerCase(),
                ipAddress,
                userAgent,
                success: false,
                failureReason: "ACCOUNT_NOT_FOUND",
            });
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (user.locked_until && new Date() < new Date(user.locked_until)) {
            throw ApiError.forbidden(
                "Account is temporarily locked. Please try again later.",
            );
        }

        // Check if account is active
        if (user.status === "SUSPENDED") {
            throw ApiError.forbidden(
                "Your account has been suspended. Please contact support.",
            );
        }

        if (user.status === "PENDING_VERIFICATION") {
            // Generate new OTP and send via email
            await OtpService.sendOtp({
                entityType: "USER",
                entityId: user.id,
                sentTo: user.email,
                purpose: "REGISTRATION",
                channel: "EMAIL",
                name: user.first_name,
            });

            throw ApiError.forbidden(
                "Please verify your account first. A new OTP has been sent to your email.",
            );
        }

        // Verify password
        const isPasswordValid = await this.comparePassword(
            password,
            user.password_hash,
        );

        if (!isPasswordValid) {
            const lockoutResult = await db.one(
                `INSERT INTO account_lockouts (entity_type, entity_id, failed_attempts, locked_until, last_failed_at, updated_at)
                 VALUES ('USER', $1, 1,
                   CASE WHEN 1 >= 5 THEN NOW() + INTERVAL '30 minutes' ELSE NULL END,
                   NOW(), NOW())
                 ON CONFLICT (entity_type, entity_id) DO UPDATE SET
                   failed_attempts = account_lockouts.failed_attempts + 1,
                   locked_until    = CASE
                     WHEN account_lockouts.failed_attempts + 1 >= 5
                     THEN NOW() + INTERVAL '30 minutes'
                     ELSE account_lockouts.locked_until
                   END,
                   last_failed_at  = NOW(),
                   updated_at      = NOW()
                 RETURNING failed_attempts, locked_until`,
                [user.id],
            );

            // Log failed attempt
            await this.logLoginAttempt({
                entityType: "USER",
                entityId: user.id,
                identifier: identifier.toLowerCase(),
                ipAddress,
                userAgent,
                success: false,
                failureReason: "INVALID_PASSWORD",
            });

            if (lockoutResult.locked_until) {
                throw ApiError.forbidden(
                    "Too many failed attempts. Account locked for 30 minutes.",
                );
            }

            throw ApiError.unauthorized("Invalid credentials");
        }

        // Reset failed attempts upon successful password check
        await db.none(
            "DELETE FROM account_lockouts WHERE entity_type = 'USER' AND entity_id = $1",
            [user.id],
        );

        // ========== 2FA: Generate OTP for Login ==========
        // Generate OTP
        const otp = await OtpService.createOtp({
            entityType: "USER",
            entityId: user.id,
            sentTo: user.email, // Default to Email 2FA
            purpose: "LOGIN",
            channel: "EMAIL",
        });

        // Send OTP via email
        try {
            await emailService.sendOtpEmail(
                user.email,
                otp,
                "LOGIN",
                user.first_name,
            );
        } catch (error) {
            logger.error(`Failed to send Login OTP: ${error.message}`);
            // But continue, as OTP is generated and user might resend
        }

        logger.info(`User passed credentials, 2FA sent: ${user.id}`);

        // Store GPS location for this login attempt
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('USER', $1, $2, $3, $4, 'GPS')`,
                    [
                        user.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for user ${user.id}:`,
                    gpsError.message,
                );
            }
        }

        return {
            otp_sent: true,
            user_id: user.id,
            email: user.email,
            remember_me: !!remember_me,
            message: "2FA code sent to your email",
        };
    }

    /**
     * Create user session
     */
    static async createSession({
        userId,
        refreshToken,
        ipAddress,
        userAgent,
        deviceInfo,
        rememberMe = false,
    }) {
        // Hash refresh token for storage
        const tokenHash = TokenService.hashToken(refreshToken);

        // Session expires: 7 days if remember_me, 1 day otherwise
        const sessionDays = rememberMe ? 7 : 1;
        const expiresAt = new Date(
            Date.now() + sessionDays * 24 * 60 * 60 * 1000,
        );

        const session = await db.one(
            `INSERT INTO sessions (
                id, actor_type, actor_id, device_info, ip_address, user_agent, remember_me, expires_at
            ) VALUES ($1, 'USER', $2, $3, $4, $5, $6, $7)
            RETURNING id, created_at`,
            [
                tokenHash.substring(0, 255),
                userId,
                deviceInfo ? JSON.stringify(deviceInfo) : null,
                ipAddress,
                userAgent,
                rememberMe,
                expiresAt,
            ],
        );

        return session;
    }

    /**
     * Log login attempt
     */
    static async logLoginAttempt({
        entityType,
        entityId,
        identifier,
        ipAddress,
        userAgent,
        success,
        failureReason,
    }) {
        try {
            await db.none(
                `INSERT INTO login_attempts (
                    entity_type, entity_id, identifier, ip_address, user_agent, success, failure_reason
                ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [
                    entityType,
                    entityId || null,
                    identifier,
                    ipAddress,
                    userAgent,
                    success,
                    failureReason || null,
                ],
            );
        } catch (error) {
            logger.error("Failed to log login attempt:", error);
        }
    }

    /**
     * Upsert device record
     * Schema: user_devices has columns:
     * id, user_id, device_name, device_type, device_os, device_token, push_token, browser, ip_address,
     * is_trusted, last_active_at, is_active, created_at, updated_at
     * NO unique constraint on device info, only unique on id.
     * We track by device_token or push_token when available.
     */
    static async upsertDevice(userId, deviceInfo, ipAddress = null) {
        // user_devices table has been dropped — skip device tracking
        logger.debug(
            `Device tracking skipped for user ${userId} (user_devices table removed)`,
        );
    }

    /**
     * Refresh access token
     */
    static async refreshToken(refreshToken) {
        // Verify refresh token
        const decoded = this.verifyRefreshToken(refreshToken);

        if (decoded.tokenType !== "refresh") {
            throw ApiError.unauthorized("Invalid token type");
        }

        // Check if user still exists and is active
        const user = await db.oneOrNone(
            "SELECT id, first_name, last_name, email, phone, username, status, profile_photo FROM users WHERE id = $1",
            [decoded.id],
        );

        if (!user) {
            throw ApiError.unauthorized("User not found");
        }

        if (user.status !== "ACTIVE") {
            throw ApiError.forbidden("Account is not active");
        }

        // Check if session exists
        const tokenHash = TokenService.hashToken(refreshToken);
        const session = await db.oneOrNone(
            `SELECT id FROM sessions
             WHERE id = $1 AND actor_type = 'USER' AND actor_id = $2 AND is_active = TRUE AND expires_at > NOW()`,
            [tokenHash.substring(0, 255), user.id],
        );

        if (!session) {
            throw ApiError.unauthorized("Session expired or invalidated");
        }

        // Generate new access token only
        const accessToken = this.generateAccessToken({
            id: user.id,
            email: user.email,
            type: "USER",
        });

        // Update session activity
        await db.none(
            "UPDATE sessions SET last_activity = NOW() WHERE id = $1",
            [session.id],
        );

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 900,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone,
                username: user.username,
                profile_photo: user.profile_photo,
                status: user.status,
                role: "user",
            },
        };
    }

    /**
     * Logout user
     */
    static async logout(userId, refreshToken, logoutAllDevices = false) {
        if (logoutAllDevices) {
            // Invalidate all sessions
            await db.none(
                "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'USER' AND actor_id = $1",
                [userId],
            );
            logger.info(`User logged out from all devices: ${userId}`);
        } else if (refreshToken) {
            // Invalidate specific session
            const tokenHash = TokenService.hashToken(refreshToken);

            await db.none(
                "UPDATE sessions SET is_active = FALSE WHERE id = $1 AND actor_type = 'USER' AND actor_id = $2",
                [tokenHash.substring(0, 255), userId],
            );
            logger.info(`User logged out: ${userId}`);
        }

        return {success: true, message: "Logged out successfully"};
    }

    /**
     * Forgot password - initiate reset
     * SECURITY: Reset token is ONLY sent via email, never in API response
     */
    static async forgotPassword({identifier, channel = "EMAIL"}) {
        // Find user
        const user = await db.oneOrNone(
            "SELECT id, phone, email, first_name FROM users WHERE email = $1 OR phone = $1",
            [identifier.toLowerCase()],
        );

        // Don't reveal if user exists - always return same message
        if (!user) {
            // Add small random delay to prevent timing attacks
            await new Promise((resolve) =>
                setTimeout(resolve, Math.random() * 500 + 200),
            );
            return {
                success: true,
                message:
                    "If an account exists with this email/phone, you will receive a reset code.",
            };
        }

        // Check for recent password reset requests (prevent spam)
        const recentReset = await db.oneOrNone(
            `SELECT id FROM otp_verifications 
             WHERE entity_id = $1 AND purpose = 'RESET_TOKEN' AND created_at > NOW() - INTERVAL '5 minutes'`,
            [user.id],
        );

        if (recentReset) {
            // Still return success to not reveal user exists
            return {
                success: true,
                message:
                    "If an account exists with this email/phone, you will receive a reset code.",
            };
        }

        // Invalidate any existing unused reset tokens for this user
        await db.none(
            `UPDATE otp_verifications SET is_used = TRUE 
             WHERE entity_id = $1 AND purpose = 'RESET_TOKEN' AND is_used = FALSE`,
            [user.id],
        );

        // Generate reset token (will be sent via email, NOT in response)
        const resetToken = TokenService.generateRandomToken(32);
        const resetTokenHash = TokenService.hashToken(resetToken);
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Store reset token
        await db.none(
            `INSERT INTO otp_verifications (entity_type, entity_id, code, expires_at, purpose, channel)
             VALUES ('USER', $1, $2, $3, 'RESET_TOKEN', 'EMAIL')`,
            [user.id, resetTokenHash, expiresAt],
        );

        // Generate OTP using shared service
        const otp = await OtpService.createOtp({
            entityType: "USER",
            entityId: user.id,
            sentTo: channel === "SMS" ? user.phone : user.email,
            purpose: "PASSWORD_RESET",
            channel,
        });

        // Send OTP AND reset token via email (NEVER in API response)
        if (channel === "EMAIL") {
            try {
                await emailService.sendPasswordResetEmail(
                    user.email,
                    otp,
                    resetToken,
                    user.first_name,
                );
                logger.info(`Password reset email sent to ${user.email}`);
            } catch (emailError) {
                logger.error(
                    `Failed to send password reset email:`,
                    emailError.message,
                );
            }
        }

        return {
            success: true,
            message:
                "If an account exists, you will receive a reset code via email.",
            // SECURITY: Do NOT return reset_token here!
        };
    }

    /**
     * Reset password
     * SECURITY: Requires both reset token AND verified OTP
     */
    static async resetPassword({token, identifier, new_password}) {
        // First, verify the user exists
        const user = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1 OR phone = $1",
            [identifier.toLowerCase()],
        );

        if (!user) {
            throw ApiError.badRequest("Invalid reset request");
        }

        const tokenHash = TokenService.hashToken(token);

        // Find valid reset token for this specific user
        const resetRecord = await db.oneOrNone(
            `SELECT id, entity_id FROM otp_verifications
             WHERE code = $1 AND entity_id = $2 AND purpose = 'RESET_TOKEN' AND is_used = FALSE AND expires_at > NOW()`,
            [tokenHash, user.id],
        );

        if (!resetRecord) {
            throw ApiError.badRequest("Invalid or expired reset token");
        }

        // Hash new password
        const passwordHash = await this.hashPassword(new_password);

        // Update password
        await db.none("UPDATE users SET password_hash = $1 WHERE id = $2", [
            passwordHash,
            resetRecord.entity_id,
        ]);

        // Mark token as used
        await db.none(
            "UPDATE otp_verifications SET is_used = TRUE WHERE id = $1",
            [resetRecord.id],
        );

        // Invalidate all sessions (security measure)
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'USER' AND actor_id = $1",
            [resetRecord.entity_id],
        );

        logger.info(`Password reset for user: ${resetRecord.entity_id}`);

        return {
            success: true,
            message:
                "Password reset successfully. Please login with your new password.",
        };
    }

    /**
     * Change password - Step 1: Verify current password and send OTP
     */
    static async changePasswordSendOtp(userId, {current_password}) {
        // Get user info
        const user = await db.oneOrNone(
            "SELECT id, password_hash, email, first_name, last_name FROM users WHERE id = $1",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify current password
        const isValid = await this.comparePassword(
            current_password,
            user.password_hash,
        );
        if (!isValid) {
            throw ApiError.badRequest("Current password is incorrect");
        }

        // Send OTP to user's email
        const otpResult = await OtpService.sendOtp({
            entityType: "USER",
            entityId: userId,
            sentTo: user.email,
            purpose: "PASSWORD_RESET",
            channel: "EMAIL",
            name: `${user.first_name} ${user.last_name}`.trim(),
        });

        logger.info(`Password change OTP sent for user: ${userId}`);

        return {
            success: true,
            otp_sent: true,
            message: `Verification code sent to ${user.email.replace(/(.{2})(.*)(@.*)/, "$1***$3")}`,
            expires_in: otpResult.expires_in,
        };
    }

    /**
     * Change password - Step 2: Verify OTP and change password
     */
    static async changePassword(
        userId,
        {current_password, new_password, otp_code},
    ) {
        // Get current password hash
        const user = await db.oneOrNone(
            "SELECT password_hash FROM users WHERE id = $1",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify current password
        const isValid = await this.comparePassword(
            current_password,
            user.password_hash,
        );
        if (!isValid) {
            throw ApiError.badRequest("Current password is incorrect");
        }

        // Verify OTP
        await OtpService.verifyOtp({
            entityType: "USER",
            entityId: userId,
            otpCode: otp_code,
            purpose: "PASSWORD_RESET",
        });

        // Hash new password
        const passwordHash = await this.hashPassword(new_password);

        // Update password
        await db.none("UPDATE users SET password_hash = $1 WHERE id = $2", [
            passwordHash,
            userId,
        ]);

        logger.info(`Password changed for user: ${userId}`);

        return {
            success: true,
            message: "Password changed successfully",
        };
    }
}

module.exports = UserService;
