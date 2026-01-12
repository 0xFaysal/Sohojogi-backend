/**
 * User Service - Business Logic Layer
 * Handles authentication operations: register, login, token management, etc.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { db } = require('../../../config/database');
const config = require('../../../config');
const ApiError = require('../../../utils/ApiError');
const logger = require('../../../utils/logger');
const emailService = require("../../../services/email.service");

class UserService {
    /**
     * Check if email, phone, username, or NID already exists
     */
    static async checkAvailability({email, phone, username, nid_number}) {
        const availability = {};

        if (email) {
            const exists = await db.oneOrNone(
                "SELECT id FROM users WHERE email = $1",
                [email.toLowerCase()]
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
                [phone]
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
                [username.toLowerCase()]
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
                [nid_number]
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
        const random = crypto.randomBytes(3).toString("hex").toUpperCase();
        return `${prefix}${random}`;
    }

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
     * Map purpose to otp_type for database compatibility
     * purpose: REGISTRATION, LOGIN, PASSWORD_RESET, PHONE_CHANGE, EMAIL_CHANGE, 2FA
     * otp_type: EMAIL_VERIFY, PHONE_VERIFY, LOGIN_2FA, PASSWORD_RESET
     */
    static purposeToOtpType(purpose) {
        const mapping = {
            REGISTRATION: "PHONE_VERIFY",
            LOGIN: "LOGIN_2FA",
            PASSWORD_RESET: "PASSWORD_RESET",
            PHONE_CHANGE: "PHONE_VERIFY",
            EMAIL_CHANGE: "EMAIL_VERIFY",
            "2FA": "LOGIN_2FA",
        };
        return mapping[purpose] || "PHONE_VERIFY";
    }

    /**
     * Generate JWT access token
     */
    static generateAccessToken(payload) {
        return jwt.sign(payload, config.jwt.accessSecret, {
            expiresIn: config.jwt.accessExpiry || "15m",
        });
    }

    /**
     * Generate JWT refresh token
     */
    static generateRefreshToken(payload) {
        return jwt.sign(payload, config.jwt.refreshSecret, {
            expiresIn: config.jwt.refreshExpiry || "7d",
        });
    }

    /**
     * Verify JWT access token
     */
    static verifyAccessToken(token) {
        try {
            return jwt.verify(token, config.jwt.accessSecret);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Access token expired");
            }
            throw ApiError.unauthorized("Invalid access token");
        }
    }

    /**
     * Verify JWT refresh token
     */
    static verifyRefreshToken(token) {
        try {
            return jwt.verify(token, config.jwt.refreshSecret);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Refresh token expired");
            }
            throw ApiError.unauthorized("Invalid refresh token");
        }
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
            [email.toLowerCase()]
        );
        if (existingEmail) {
            throw ApiError.conflict("Email already registered");
        }

        // Check phone
        const existingPhone = await db.oneOrNone(
            "SELECT id FROM users WHERE phone = $1",
            [phone]
        );
        if (existingPhone) {
            throw ApiError.conflict("Phone number already registered");
        }

        // Check username
        const existingUsername = await db.oneOrNone(
            "SELECT id FROM users WHERE username = $1",
            [username.toLowerCase()]
        );
        if (existingUsername) {
            throw ApiError.conflict("Username already taken");
        }

        // Check NID
        const existingNid = await db.oneOrNone(
            "SELECT id FROM users WHERE nid_number = $1",
            [nid_number]
        );
        if (existingNid) {
            throw ApiError.conflict("NID number already registered");
        }

        // Validate referral code if provided
        let referredBy = null;
        if (referral_code) {
            const referrer = await db.oneOrNone(
                "SELECT id FROM users WHERE referral_code = $1",
                [referral_code.toUpperCase()]
            );
            if (!referrer) {
                throw ApiError.badRequest("Invalid referral code");
            }
            referredBy = referrer.id;
        }

        // ========== FILE VALIDATION ==========
        const {UploadService} = require("../../../services/upload.service");
        const nidFiles = UploadService.validateNidUpload(files);

        // ========== LOCATION VALIDATION ==========
        const LocationService = require("../../location/location.service");

        // Validate present address hierarchy
        await LocationService.validateLocationHierarchy(
            present_address.division_id,
            present_address.district_id,
            present_address.thana_id,
            present_address.post_office_id
        );

        // Validate permanent address hierarchy (if different from present)
        const permanentAddrData = same_as_present
            ? present_address
            : permanent_address;
        if (!same_as_present) {
            await LocationService.validateLocationHierarchy(
                permanent_address.division_id,
                permanent_address.district_id,
                permanent_address.thana_id,
                permanent_address.post_office_id
            );
        }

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
                ]
            );

            // 2. Create present address
            const presentAddr = await t.one(
                `INSERT INTO addresses (
                    entity_type, entity_id, division_id, district_id, thana_id,
                    post_office_id, detailed_address
                ) VALUES ('USER_PRESENT', $1, $2, $3, $4, $5, $6)
                RETURNING id`,
                [
                    newUser.id,
                    present_address.division_id,
                    present_address.district_id,
                    present_address.thana_id,
                    present_address.post_office_id || null,
                    present_address.detailed_address,
                ]
            );

            // 3. Create permanent address
            const permanentAddr = await t.one(
                `INSERT INTO addresses (
                    entity_type, entity_id, division_id, district_id, thana_id,
                    post_office_id, detailed_address
                ) VALUES ('USER_PERMANENT', $1, $2, $3, $4, $5, $6)
                RETURNING id`,
                [
                    newUser.id,
                    permanentAddrData.division_id,
                    permanentAddrData.district_id,
                    permanentAddrData.thana_id,
                    permanentAddrData.post_office_id || null,
                    permanentAddrData.detailed_address,
                ]
            );

            // 4. Update user with address IDs
            await t.none(
                `UPDATE users SET present_address_id = $1, permanent_address_id = $2 WHERE id = $3`,
                [presentAddr.id, permanentAddr.id, newUser.id]
            );

            // 5. Save NID documents
            const nidFrontPath = nidFiles.nid_front.path.replace(/\\/g, "/");
            const nidBackPath = nidFiles.nid_back.path.replace(/\\/g, "/");

            await t.none(
                `INSERT INTO user_documents (user_id, document_type, file_path, file_size, mime_type)
                 VALUES ($1, 'NID_FRONT', $2, $3, $4)`,
                [
                    newUser.id,
                    nidFrontPath,
                    nidFiles.nid_front.size,
                    nidFiles.nid_front.mimetype,
                ]
            );

            await t.none(
                `INSERT INTO user_documents (user_id, document_type, file_path, file_size, mime_type)
                 VALUES ($1, 'NID_BACK', $2, $3, $4)`,
                [
                    newUser.id,
                    nidBackPath,
                    nidFiles.nid_back.size,
                    nidFiles.nid_back.mimetype,
                ]
            );

            // 6. Generate OTP for verification (via EMAIL now)
            const otp = this.generateOtp();
            const otpExpiryMinutes =
                parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

            await t.none(
                `INSERT INTO otp_verifications (
                    entity_type, entity_id, otp_code, otp_type, purpose, channel, sent_to, expires_at
                ) VALUES ('USER', $1, $2, 'EMAIL_VERIFY', 'REGISTRATION', 'EMAIL', $3, NOW() + INTERVAL '${otpExpiryMinutes} minutes')`,
                [newUser.id, otp, email]
            );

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
                result.user.first_name
            );
            logger.info(
                `OTP email sent to ${result.email} for user ${result.user.id}`
            );
        } catch (emailError) {
            logger.error(
                `Failed to send OTP email to ${result.email}:`,
                emailError.message
            );
            // Don't fail registration if email fails - OTP is in DB, user can request resend
        }

        logger.info(`New user registered: ${result.user.id}`);

        return {
            user: result.user,
            otp_sent: true,
            message:
                "Registration successful. Please check your email for the verification OTP.",
        };
    }

    /**
     * Verify OTP
     * For PASSWORD_RESET: can use identifier (email/phone) instead of entity_id
     */
    static async verifyOtp(
        {entity_type, entity_id, identifier, otp_code, purpose},
        requestContext = {}
    ) {
        const {
            ipAddress = "0.0.0.0",
            userAgent = "Unknown",
            deviceInfo = null,
        } = requestContext;

        // For PASSWORD_RESET, resolve entity_id from identifier if not provided
        let resolvedEntityId = entity_id;
        if (purpose === "PASSWORD_RESET" && !entity_id && identifier) {
            const user = await db.oneOrNone(
                "SELECT id FROM users WHERE email = $1 OR phone = $1",
                [identifier.toLowerCase()]
            );
            if (!user) {
                throw ApiError.badRequest("No pending OTP verification found");
            }
            resolvedEntityId = user.id;
        }

        if (!resolvedEntityId) {
            throw ApiError.badRequest("Entity ID or identifier is required");
        }

        // Max attempts from env (default: 5)
        const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS) || 5;

        // Find valid OTP - check expiration in SQL using NOW()
        const otpRecord = await db.oneOrNone(
            `SELECT id, otp_code, attempts, expires_at,otp_type
                    (expires_at < NOW()) as is_expired
             FROM otp_verifications
             WHERE entity_type = $1 
               AND entity_id = $2 
               AND purpose = $3
               AND is_verified = FALSE
             ORDER BY created_at DESC
             LIMIT 1`,
            [entity_type, resolvedEntityId, purpose]
        );

        if (!otpRecord) {
            throw ApiError.badRequest("No pending OTP verification found");
        }

        // Check if OTP expired (using database comparison)
        if (otpRecord.is_expired) {
            throw ApiError.badRequest(
                "OTP has expired. Please request a new one."
            );
        }

        // SECURITY: Check total failed attempts across ALL OTPs for this user in last hour
        // This prevents attackers from requesting new OTPs to bypass per-OTP attempt limits
        const totalFailedAttempts = await db.one(
            `SELECT COALESCE(SUM(attempts), 0) as total_attempts 
             FROM otp_verifications 
             WHERE entity_id = $1 AND purpose = $2 
               AND created_at > NOW() - INTERVAL '1 hour'`,
            [resolvedEntityId, purpose]
        );

        const maxTotalAttempts =
            (parseInt(process.env.OTP_MAX_ATTEMPTS) || 5) * 3; // 15 total attempts per hour
        if (parseInt(totalFailedAttempts.total_attempts) >= maxTotalAttempts) {
            throw ApiError.tooManyRequests(
                "Too many failed attempts. Your account is temporarily locked. Try again in 1 hour."
            );
        }

        // Check if max attempts exceeded for this specific OTP
        if (otpRecord.attempts >= maxAttempts) {
            throw ApiError.tooManyRequests(
                "Maximum OTP attempts exceeded. Please request a new OTP."
            );
        }

        // Increment attempts BEFORE checking (prevents timing attacks)
        await db.none(
            "UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1",
            [otpRecord.id]
        );

        // SECURITY: Use timing-safe comparison to prevent timing attacks
        const crypto = require("crypto");
        const otpMatches = crypto.timingSafeEqual(
            Buffer.from(otpRecord.otp_code),
            Buffer.from(otp_code)
        );

        if (!otpMatches) {
            // Log failed attempt for security monitoring
            logger.warn(
                `Failed OTP attempt for entity ${resolvedEntityId}, purpose: ${purpose}`
            );
            throw ApiError.badRequest("Invalid OTP code");
        }

        // Mark OTP as verified
        await db.none(
            "UPDATE otp_verifications SET is_verified = TRUE, verified_at = NOW() WHERE id = $1",
            [otpRecord.id]
        );

        // If registration verification, activate user
        if (
            purpose === "REGISTRATION" &&
            entity_type === "USER" &&
            otpRecord.otp_type === "EMAIL_VERIFY"
        ) {
            await db.none(
                "UPDATE users SET status = 'ACTIVE', email_verified = TRUE WHERE id = $1",
                [resolvedEntityId]
            );

            const user = await db.one(
                "SELECT id, first_name, last_name, email, phone, username, status FROM users WHERE id = $1",
                [resolvedEntityId]
            );

            // Generate tokens
            const tokens = this.generateTokens(user);

            // Create session
            await this.createSession({
                userId: user.id,
                refreshToken: tokens.refresh_token,
                ipAddress,
                userAgent,
                deviceInfo,
            });

            return {
                verified: true,
                user,
                ...tokens,
            };
        }

        return {verified: true};
    }

    /**
     * Resend OTP
     */
    static async resendOtp({entity_type, entity_id, purpose, channel}) {
        // Check if entity exists
        let entity;
        if (entity_type === "USER") {
            entity = await db.oneOrNone(
                "SELECT id, phone, email FROM users WHERE id = $1",
                [entity_id]
            );
        }

        if (!entity) {
            throw ApiError.notFound("Account not found");
        }

        // Determine sent_to based on channel
        const sent_to = channel === "SMS" ? entity.phone : entity.email;

        // Check rate limiting - max 3 OTPs per hour
        const recentOtps = await db.one(
            `SELECT COUNT(*) as count FROM otp_verifications
             WHERE entity_type = $1 AND entity_id = $2 AND purpose = $3
             AND created_at > NOW() - INTERVAL '1 hour'`,
            [entity_type, entity_id, purpose]
        );

        if (
            parseInt(recentOtps.count) >=
            (parseInt(process.env.OTP_MAX_ATTEMPTS) || 5)
        ) {
            throw ApiError.tooManyRequests(
                "Too many OTP requests. Please try again later."
            );
        }

        // Invalidate previous OTPs
        await db.none(
            `UPDATE otp_verifications 
             SET is_verified = TRUE 
             WHERE entity_type = $1 AND entity_id = $2 AND purpose = $3 AND is_verified = FALSE`,
            [entity_type, entity_id, purpose]
        );

        // Generate new OTP
        const otp = this.generateOtp();
        const otpExpiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

        await db.none(
            `INSERT INTO otp_verifications (
                entity_type, entity_id, otp_code, otp_type, purpose, channel, sent_to, expires_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW() + INTERVAL '${otpExpiryMinutes} minutes')`,
            [
                entity_type,
                entity_id,
                otp,
                this.purposeToOtpType(purpose),
                purpose,
                channel,
                sent_to,
            ]
        );

        // Send OTP via email
        if (channel === "EMAIL") {
            try {
                const userName = entity.first_name || "User";
                await emailService.sendOtpEmail(
                    sent_to,
                    otp,
                    purpose,
                    userName
                );
                logger.info(`OTP email sent to ${sent_to}`);
            } catch (emailError) {
                logger.error(`Failed to send OTP email:`, emailError.message);
            }
        }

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
     */
    static generateTokens(user) {
        const payload = {
            id: user.id,
            email: user.email,
            type: "USER",
        };

        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken({
            ...payload,
            tokenType: "refresh",
        });

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 900, // 15 minutes in seconds
        };
    }

    /**
     * Login user
     */
    static async login(
        {identifier, password, device_info},
        {ipAddress, userAgent}
    ) {
        // Find user by email or phone
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, phone, username, password_hash, status, 
                    failed_login_attempts, lockout_until, profile_photo
             FROM users 
             WHERE email = $1 OR phone = $1`,
            [identifier.toLowerCase()]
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
        if (user.lockout_until && new Date() < new Date(user.lockout_until)) {
            throw ApiError.forbidden(
                "Account is temporarily locked. Please try again later."
            );
        }

        // Check if account is active
        if (user.status === "SUSPENDED") {
            throw ApiError.forbidden(
                "Your account has been suspended. Please contact support."
            );
        }

        if (user.status === "PENDING_VERIFICATION") {
            // Generate new OTP and send via email
            const otp = this.generateOtp();
            const otpExpiryMinutes =
                parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

            await db.none(
                `INSERT INTO otp_verifications (
                    entity_type, entity_id, otp_code, otp_type, purpose, channel, sent_to, expires_at
                ) VALUES ('USER', $1, $2, 'EMAIL_VERIFY', 'REGISTRATION', 'EMAIL', $3, NOW() + INTERVAL '${otpExpiryMinutes} minutes')`,
                [user.id, otp, user.email]
            );

            // Send OTP via email
            try {
                await emailService.sendOtpEmail(
                    user.email,
                    otp,
                    "REGISTRATION",
                    user.first_name
                );
            } catch (emailError) {
                logger.error(`Failed to send OTP email:`, emailError.message);
            }

            throw ApiError.forbidden(
                "Please verify your account first. A new OTP has been sent to your email."
            );
        }

        // Verify password
        const isPasswordValid = await this.comparePassword(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            // Increment failed attempts
            const failedAttempts = (user.failed_login_attempts || 0) + 1;
            let lockoutUntil = null;

            // Lock account after 5 failed attempts for 30 minutes
            if (failedAttempts >= 5) {
                lockoutUntil = new Date(Date.now() + 30 * 60 * 1000);
            }

            await db.none(
                "UPDATE users SET failed_login_attempts = $1, lockout_until = $2 WHERE id = $3",
                [failedAttempts, lockoutUntil, user.id]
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

            if (lockoutUntil) {
                throw ApiError.forbidden(
                    "Too many failed attempts. Account locked for 30 minutes."
                );
            }

            throw ApiError.unauthorized("Invalid credentials");
        }

        // Reset failed attempts on successful login
        await db.none(
            `UPDATE users 
             SET failed_login_attempts = 0, lockout_until = NULL, 
                 last_login = NOW(), last_login_ip = $1
             WHERE id = $2`,
            [ipAddress, user.id]
        );

        // Generate tokens
        const tokens = this.generateTokens(user);

        // Create session
        const session = await this.createSession({
            userId: user.id,
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            ipAddress,
            userAgent,
            deviceInfo: device_info,
        });

        // Log successful login
        await this.logLoginAttempt({
            entityType: "USER",
            entityId: user.id,
            identifier: identifier.toLowerCase(),
            ipAddress,
            userAgent,
            success: true,
        });

        // Update or create device record
        if (device_info?.device_id) {
            await this.upsertDevice(user.id, device_info);
        }

        logger.info(`User logged in: ${user.id}`);

        return {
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
            ...tokens,
            session_id: session.id,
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
    }) {
        // Hash refresh token for storage
        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        // Session expires in 7 days (or refresh token expiry)
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        const session = await db.one(
            `INSERT INTO user_sessions (
                id, user_id, device_info, ip_address, user_agent, expires_at
            ) VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, created_at`,
            [
                tokenHash.substring(0, 255),
                userId,
                deviceInfo ? JSON.stringify(deviceInfo) : null,
                ipAddress,
                userAgent,
                expiresAt,
            ]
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
                ]
            );
        } catch (error) {
            logger.error("Failed to log login attempt:", error);
        }
    }

    /**
     * Upsert device record
     */
    static async upsertDevice(userId, deviceInfo) {
        try {
            await db.none(
                `INSERT INTO user_devices (
                    user_id, device_id, device_name, device_type, os, os_version, app_version, last_active
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
                ON CONFLICT (user_id, device_id) 
                DO UPDATE SET 
                    device_name = EXCLUDED.device_name,
                    os_version = EXCLUDED.os_version,
                    app_version = EXCLUDED.app_version,
                    last_active = NOW()`,
                [
                    userId,
                    deviceInfo.device_id,
                    deviceInfo.device_name || "Unknown Device",
                    deviceInfo.device_type || "OTHER",
                    deviceInfo.os || null,
                    deviceInfo.os_version || null,
                    deviceInfo.app_version || null,
                ]
            );
        } catch (error) {
            logger.error("Failed to upsert device:", error);
        }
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
            "SELECT id, first_name, last_name, email, phone, status FROM users WHERE id = $1",
            [decoded.id]
        );

        if (!user) {
            throw ApiError.unauthorized("User not found");
        }

        if (user.status !== "ACTIVE") {
            throw ApiError.forbidden("Account is not active");
        }

        // Check if session exists
        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");
        const session = await db.oneOrNone(
            `SELECT id FROM user_sessions 
             WHERE id = $1 AND user_id = $2 AND is_active = TRUE AND expires_at > NOW()`,
            [tokenHash.substring(0, 255), user.id]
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
            "UPDATE user_sessions SET last_activity = NOW() WHERE id = $1",
            [session.id]
        );

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 900,
        };
    }

    /**
     * Logout user
     */
    static async logout(userId, refreshToken, logoutAllDevices = false) {
        if (logoutAllDevices) {
            // Invalidate all sessions
            await db.none(
                "UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1",
                [userId]
            );
            logger.info(`User logged out from all devices: ${userId}`);
        } else if (refreshToken) {
            // Invalidate specific session
            const tokenHash = crypto
                .createHash("sha256")
                .update(refreshToken)
                .digest("hex");
            await db.none(
                "UPDATE user_sessions SET is_active = FALSE WHERE id = $1",
                [tokenHash.substring(0, 255)]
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
            [identifier.toLowerCase()]
        );

        // Don't reveal if user exists - always return same message
        if (!user) {
            // Add small random delay to prevent timing attacks
            await new Promise((resolve) =>
                setTimeout(resolve, Math.random() * 500 + 200)
            );
            return {
                success: true,
                message:
                    "If an account exists with this email/phone, you will receive a reset code.",
            };
        }

        // Check for recent password reset requests (prevent spam)
        const recentReset = await db.oneOrNone(
            `SELECT id FROM password_resets 
             WHERE entity_id = $1 AND created_at > NOW() - INTERVAL '5 minutes'`,
            [user.id]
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
            `UPDATE password_resets SET is_used = TRUE 
             WHERE entity_id = $1 AND is_used = FALSE`,
            [user.id]
        );

        // Generate reset token (will be sent via email, NOT in response)
        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Store reset token
        await db.none(
            `INSERT INTO password_resets (entity_type, entity_id, token, expires_at)
             VALUES ('USER', $1, $2, $3)`,
            [user.id, resetTokenHash, expiresAt]
        );

        // Generate OTP for verification
        const otp = this.generateOtp();
        const otpExpiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;

        // Invalidate previous OTPs for password reset
        await db.none(
            `UPDATE otp_verifications SET is_verified = TRUE 
             WHERE entity_id = $1 AND purpose = 'PASSWORD_RESET' AND is_verified = FALSE`,
            [user.id]
        );

        await db.none(
            `INSERT INTO otp_verifications (
                entity_type, entity_id, otp_code, otp_type, purpose, channel, sent_to, expires_at
            ) VALUES ('USER', $1, $2, 'PASSWORD_RESET', 'PASSWORD_RESET', $3, $4, NOW() + INTERVAL '${otpExpiryMinutes} minutes')`,
            [user.id, otp, channel, channel === "SMS" ? user.phone : user.email]
        );

        // Send OTP AND reset token via email (NEVER in API response)
        if (channel === "EMAIL") {
            try {
                await emailService.sendPasswordResetEmail(
                    user.email,
                    otp,
                    resetToken,
                    user.first_name
                );
                logger.info(`Password reset email sent to ${user.email}`);
            } catch (emailError) {
                logger.error(
                    `Failed to send password reset email:`,
                    emailError.message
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
    static async resetPassword({token, otp_code, identifier, new_password}) {
        // First, verify the user exists
        const user = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1 OR phone = $1",
            [identifier.toLowerCase()]
        );

        if (!user) {
            throw ApiError.badRequest("Invalid reset request");
        }

        // Verify OTP directly (no need for separate verify-otp call)
        const otpRecord = await db.oneOrNone(
            `SELECT id, otp_code, attempts, (expires_at < NOW()) as is_expired
             FROM otp_verifications
             WHERE entity_id = $1 
               AND purpose = 'PASSWORD_RESET' 
               AND is_verified = FALSE
             ORDER BY created_at DESC
             LIMIT 1`,
            [user.id]
        );

        if (!otpRecord) {
            throw ApiError.badRequest(
                "No pending password reset request. Please request a new one."
            );
        }

        if (otpRecord.is_expired) {
            throw ApiError.badRequest(
                "OTP has expired. Please request a new password reset."
            );
        }

        // Check max attempts
        const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS) || 5;
        if (otpRecord.attempts >= maxAttempts) {
            throw ApiError.tooManyRequests(
                "Too many failed attempts. Please request a new password reset."
            );
        }

        // Increment attempts before checking
        await db.none(
            "UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1",
            [otpRecord.id]
        );

        // Verify OTP matches
        if (otpRecord.otp_code !== otp_code) {
            throw ApiError.badRequest("Invalid OTP code");
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find valid reset token for this specific user
        const resetRecord = await db.oneOrNone(
            `SELECT id, entity_id FROM password_resets
             WHERE token = $1 AND entity_id = $2 AND is_used = FALSE AND expires_at > NOW()`,
            [tokenHash, user.id]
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
            "UPDATE password_resets SET is_used = TRUE WHERE id = $1",
            [resetRecord.id]
        );

        // Invalidate all sessions (security measure)
        await db.none(
            "UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1",
            [resetRecord.entity_id]
        );

        // Mark OTP as verified and then clean it up
        await db.none(
            "UPDATE otp_verifications SET is_verified = TRUE, verified_at = NOW() WHERE id = $1",
            [otpRecord.id]
        );

        // Delete the used OTP record
        await db.none("DELETE FROM otp_verifications WHERE id = $1", [
            otpRecord.id,
        ]);

        logger.info(`Password reset for user: ${resetRecord.entity_id}`);

        return {
            success: true,
            message:
                "Password reset successfully. Please login with your new password.",
        };
    }

    /**
     * Change password (authenticated)
     */
    static async changePassword(userId, {current_password, new_password}) {
        // Get current password hash
        const user = await db.oneOrNone(
            "SELECT password_hash FROM users WHERE id = $1",
            [userId]
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify current password
        const isValid = await this.comparePassword(
            current_password,
            user.password_hash
        );
        if (!isValid) {
            throw ApiError.badRequest("Current password is incorrect");
        }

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

    /**
     * Get current user profile
     */
    static async getMe(userId) {
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, phone, username, date_of_birth, gender,
                    profile_photo, cover_photo, status, email_verified, phone_verified,
                    referral_code, created_at
             FROM users WHERE id = $1`,
            [userId]
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        return user;
    }
}

module.exports = UserService;
