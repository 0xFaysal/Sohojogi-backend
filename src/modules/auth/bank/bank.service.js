/**
 * Bank Authentication Service
 * Business logic for bank login and management
 * Note: Banks are created by SUPER_ADMIN only
 */

const {db} = require("../../../config/database");
const config = require("../../../config");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const OtpService = require("../../../services/otp.service");
const TokenService = require("../../../services/token.service");
const PasswordService = require("../../../services/password.service");

// Security constants - Stricter for banks per Project_idea.md
const BANK_2FA_EXPIRY_MINUTES = 3; // 3 min (vs 5 min for shops)
const BANK_SESSION_HOURS = 4; // 4 hours (vs 8 for shops)
const BANK_MAX_FAILED_ATTEMPTS = 3; // 3 attempts (vs 5 for shops)
const BANK_LOCKOUT_MINUTES = 60; // 1 hour lockout

class BankService {
    // ============================
    // UTILITY METHODS
    // ============================

    static async hashPassword(password) {
        return PasswordService.hashPassword(password);
    }

    static async comparePassword(password, hash) {
        return PasswordService.comparePassword(password, hash);
    }

    static generateAccessToken(payload) {
        return TokenService.generateAccessToken(
            {...payload, entity_type: "BANK"},
            "15m",
        );
    }

    static generateRefreshToken(payload) {
        return TokenService.generateRefreshToken(
            {...payload, entity_type: "BANK"},
            `${BANK_SESSION_HOURS}h`,
        );
    }

    static generateResetToken() {
        return TokenService.generateRandomToken(32);
    }

    static hashToken(token) {
        return TokenService.hashToken(token);
    }

    // ============================
    // BANK LOGIN
    // ============================

    /**
     * Bank Login - Step 1: Validate credentials
     * Returns 2FA requirement, sends OTP to email
     */
    static async login(loginData, ip) {
        const {identifier, password, device_info, location} = loginData;

        // Find bank by email or phone
        // Fixed: matching schema column names (bank_email, bank_phone)
        // Selecting 'bank_email as business_email' to maintain code compatibility
        const bank = await db.oneOrNone(
            `SELECT b.id, b.bank_name, b.bank_email AS business_email, b.bank_phone AS business_phone, b.password_hash,
                    b.status, al.failed_attempts, al.locked_until
             FROM banks b
             LEFT JOIN account_lockouts al ON al.entity_type = 'BANK' AND al.entity_id = b.id
             WHERE (b.bank_email = $1 OR b.bank_phone = $1)`,
            [identifier.toLowerCase()],
        );

        if (!bank) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (bank.locked_until && new Date(bank.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(bank.locked_until) - new Date()) / 60000,
            );
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`,
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(
            password,
            bank.password_hash,
        );
        if (!isValidPassword) {
            // Increment failed attempts with strict lockout
            await db.none(
                `INSERT INTO account_lockouts (entity_type, entity_id, failed_attempts, locked_until, last_failed_at, updated_at)
                 VALUES ('BANK', $1, 1,
                   CASE WHEN 1 >= $2 THEN NOW() + INTERVAL '${BANK_LOCKOUT_MINUTES} minutes' ELSE NULL END,
                   NOW(), NOW())
                 ON CONFLICT (entity_type, entity_id) DO UPDATE SET
                   failed_attempts = account_lockouts.failed_attempts + 1,
                   locked_until    = CASE
                     WHEN account_lockouts.failed_attempts + 1 >= $2
                     THEN NOW() + INTERVAL '${BANK_LOCKOUT_MINUTES} minutes'
                     ELSE account_lockouts.locked_until
                   END,
                   last_failed_at  = NOW(),
                   updated_at      = NOW()`,
                [bank.id, BANK_MAX_FAILED_ATTEMPTS],
            );

            // Log failed attempt for security audit
            await this.logSecurityEvent(bank.id, "LOGIN_FAILED", ip);

            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check bank status
        if (bank.status !== "ACTIVE") {
            throw ApiError.forbidden(
                "Bank account is not active. Please contact administrator.",
            );
        }

        // Reset failed attempts on successful password
        await db.none(
            "DELETE FROM account_lockouts WHERE entity_type = 'BANK' AND entity_id = $1",
            [bank.id],
        );

        // Generate and send 2FA OTP
        const sendResult = await OtpService.sendOtp({
            entityType: "BANK",
            entityId: bank.id,
            sentTo: bank.business_email,
            purpose: "LOGIN",
            channel: "EMAIL",
            name: bank.bank_name,
        });

        logger.info(`Bank login 2FA sent: ${bank.id}`);

        // Store GPS location for this login attempt
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('BANK', $1, $2, $3, $4, 'GPS')`,
                    [
                        bank.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for bank ${bank.id}:`,
                    gpsError.message,
                );
            }
        }

        return {
            message: "2FA code sent to your email",
            bank_id: bank.id,
            requires_2fa: true,
            otp_expires_in: sendResult.expires_in,
        };
    }

    /**
     * Bank Login - Step 2: Verify OTP
     * Renamed verify2FA to verifyOtp
     */
    static async verifyOtp(verifyData, ip, userAgent) {
        const {identifier, otp, purpose} = verifyData; // using identifier instead of bank_id
        const bank_id = identifier || verifyData.bank_id;

        const bank = await db.oneOrNone(
            `SELECT id, bank_name, bank_email as business_email, status
             FROM banks WHERE id = $1 AND status = 'ACTIVE'`,
            [bank_id],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found or not active");
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "BANK",
            entityId: bank_id,
            otpCode: otp,
            purpose: purpose || "LOGIN_2FA",
        });

        // Create session
        const sessionToken = TokenService.generateRandomToken(32);
        const hashedSessionToken = this.hashToken(sessionToken);
        const expiresAt = new Date(
            Date.now() + BANK_SESSION_HOURS * 60 * 60 * 1000,
        );

        await db.none(
            `INSERT INTO sessions (id, actor_type, actor_id, ip_address, user_agent, expires_at)
             VALUES ($1, 'BANK', $2, $3, $4, $5)`,
            [hashedSessionToken, bank_id, ip, userAgent, expiresAt],
        );

        // Generate tokens
        const tokenPayload = {
            bank_id: bank.id,
            bank_name: bank.bank_name,
        };

        const accessToken = this.generateAccessToken(tokenPayload);
        const refreshToken = this.generateRefreshToken(tokenPayload);

        // Update last login
        await db.none("UPDATE banks SET last_login = NOW() WHERE id = $1", [
            bank_id,
        ]);

        // Log successful login
        await this.logSecurityEvent(bank_id, "LOGIN_SUCCESS", ip);

        logger.info(`Bank logged in: ${bank_id}`);

        return {
            verified: true,
            message: "Login successful",
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 900, // 15 minutes
            bank: {
                id: bank.id,
                bank_name: bank.bank_name,
                business_email: bank.business_email,
            },
        };
    }

    // ============================
    // SECURITY LOGGING
    // ============================

    /**
     * Updated to use audit_trails table as bank_audit_logs does not exist in schema
     */
    static async logSecurityEvent(bankId, eventType, ip, details = null) {
        try {
            await db.none(
                `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, ip_address, reason, created_at)
                 VALUES ('BANK', $1, $2, 'BANK', $1, $3, $4, NOW())`,
                [
                    bankId,
                    eventType,
                    ip,
                    details ? JSON.stringify(details) : null,
                ],
            );
        } catch (error) {
            // Don't fail the main operation if logging fails
            logger.error("Failed to log security event:", error);
        }
    }

    // ============================
    // PASSWORD MANAGEMENT
    // ============================

    /**
     * Forgot password - send reset link
     */
    static async forgotPassword(email) {
        const bank = await db.oneOrNone(
            "SELECT id, bank_name, bank_email, status FROM banks WHERE bank_email = $1",
            [email.toLowerCase()],
        );

        // Always return success to prevent email enumeration
        if (!bank) {
            // Add artificial delay
            await new Promise((r) => setTimeout(r, 1000));
            return {
                message:
                    "If a bank with that email exists, a reset link has been sent.",
            };
        }

        // Generate reset token
        const resetToken = this.generateResetToken();
        const hashedToken = this.hashToken(resetToken);
        const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Invalid previous tokens
        await db.none(
            "UPDATE otp_verifications SET is_used = TRUE WHERE entity_type = 'BANK' AND entity_id = $1 AND purpose = 'RESET_TOKEN'",
            [bank.id],
        );

        // Store token in otp_verifications
        await db.none(
            `INSERT INTO otp_verifications (entity_type, entity_id, code, expires_at, purpose, channel)
             VALUES ('BANK', $1, $2, $3, 'RESET_TOKEN', 'EMAIL')`,
            [bank.id, hashedToken, expiry],
        );

        // Create OTP using shared service (without sending email yet)
        const otpCode = await OtpService.createOtp({
            entityType: "BANK",
            entityId: bank.id,
            sentTo: bank.bank_email,
            purpose: "PASSWORD_RESET",
            channel: "EMAIL",
        });

        // Send reset email with token and OTP
        await emailService.sendPasswordReset(
            bank.bank_email,
            resetToken,
            otpCode,
            bank.bank_name,
        );

        logger.info(`Bank password reset requested: ${bank.id}`);

        return {
            message:
                "If a bank with that email exists, a reset link has been sent.",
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
            `SELECT id, entity_id as bank_id
             FROM otp_verifications
             WHERE code = $1 AND entity_type = 'BANK' AND purpose = 'RESET_TOKEN' AND is_used = false AND expires_at > NOW()`,
            [hashedToken],
        );

        if (!reset) {
            throw ApiError.badRequest("Invalid or expired reset token");
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "BANK",
            entityId: reset.bank_id,
            otpCode: otp_code,
            purpose: "PASSWORD_RESET",
        });

        // Update password
        const hashedPassword = await this.hashPassword(new_password);

        await db.tx(async (t) => {
            await t.none("UPDATE banks SET password_hash = $1 WHERE id = $2", [
                hashedPassword,
                reset.bank_id,
            ]);
            await t.none(
                "UPDATE otp_verifications SET is_used = true WHERE id = $1",
                [reset.id],
            );
            // Invalidate all sessions
            await t.none(
                "DELETE FROM sessions WHERE actor_type = 'BANK' AND actor_id = $1",
                [reset.bank_id],
            );
        });

        // Log password change
        await this.logSecurityEvent(reset.bank_id, "PASSWORD_RESET", null);

        logger.info(`Bank password reset completed: ${reset.bank_id}`);

        return {
            message:
                "Password reset successful. Please login with your new password.",
        };
    }

    /**
     * Change password (authenticated)
     */
    static async changePassword(bankId, passwordData, ip) {
        const {current_password, new_password} = passwordData;

        const bank = await db.oneOrNone(
            "SELECT id, password_hash FROM banks WHERE id = $1",
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        const isValidPassword = await this.comparePassword(
            current_password,
            bank.password_hash,
        );
        if (!isValidPassword) {
            throw ApiError.unauthorized("Current password is incorrect");
        }

        const hashedPassword = await this.hashPassword(new_password);

        await db.none("UPDATE banks SET password_hash = $1 WHERE id = $2", [
            hashedPassword,
            bankId,
        ]);

        // Log password change
        await this.logSecurityEvent(bankId, "PASSWORD_CHANGED", ip);

        logger.info(`Bank password changed: ${bankId}`);

        return {
            message: "Password changed successfully",
        };
    }

    // ============================
    // TOKEN REFRESH
    // ============================

    static async refreshToken(refreshToken) {
        // Verify using shared service
        const decoded = TokenService.verifyRefreshToken(refreshToken);

        if (decoded.entity_type !== "BANK") {
            throw ApiError.unauthorized("Invalid token type");
        }

        const bank = await db.oneOrNone(
            "SELECT id, bank_name, bank_email as business_email, status FROM banks WHERE id = $1 AND status = 'ACTIVE'",
            [decoded.bank_id],
        );

        if (!bank) {
            throw ApiError.unauthorized("Bank not found or inactive");
        }

        const accessToken = this.generateAccessToken({
            bank_id: bank.id,
            bank_name: bank.bank_name,
        });

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 900, // 15 minutes
            bank: {
                id: bank.id,
                bank_name: bank.bank_name,
                business_email: bank.business_email,
                role: "bank",
            },
        };
    }

    // ============================
    // LOGOUT
    // ============================

    static async logout(bankId, refreshToken, ip) {
        // Invalidate all sessions for this bank
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'BANK' AND actor_id = $1",
            [bankId],
        );

        await this.logSecurityEvent(bankId, "LOGOUT", ip);

        return {
            message: "Logged out successfully",
        };
    }

    // ============================
    // BANK PROFILE
    // ============================

    static async getProfile(bankId) {
        const bank = await db.oneOrNone(
            `SELECT id, bank_name, bank_email, bank_phone, bank_logo, status,
                    email_verified, last_login, created_at
             FROM banks WHERE id = $1`,
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        // Get bank settings (now inlined into banks table)
        const settings = await db.oneOrNone(
            `SELECT default_min_loan, default_max_loan, default_interest_rate,
                    default_tenure_months, default_min_credit_score, auto_approve_enabled,
                    auto_approve_max_amount, auto_approve_min_score, notification_email,
                    blocked_chats
             FROM banks WHERE id = $1`,
            [bankId],
        );

        // Get loan stats
        const stats = await db.one(
            `
            SELECT 
                (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'ACTIVE') as active_loans,
                (SELECT COUNT(*) FROM loans WHERE bank_id = $1) as total_loans,
                (SELECT COALESCE(SUM(principal_amount), 0) FROM loans WHERE bank_id = $1) as total_disbursed,
                (SELECT COUNT(*) FROM loan_applications WHERE bank_id = $1 AND status = 'SUBMITTED') as pending_applications
        `,
            [bankId],
        );

        return {
            bank: {
                id: bank.id,
                bank_name: bank.bank_name,
                bank_email: bank.bank_email,
                bank_phone: bank.bank_phone,
                bank_logo: bank.bank_logo,
                status: bank.status,
                email_verified: bank.email_verified,
                created_at: bank.created_at,
                last_login: bank.last_login,
            },
            settings: settings || null,
            stats,
        };
    }

    /**
     * Get bank sessions for security review
     */
    static async getSessions(bankId) {
        const sessions = await db.manyOrNone(
            `SELECT id, ip_address, user_agent, created_at, expires_at, last_activity
             FROM sessions
             WHERE actor_type = 'BANK' AND actor_id = $1 AND expires_at > NOW()
             ORDER BY created_at DESC`,
            [bankId],
        );

        return {
            active_sessions: sessions.length,
            sessions: sessions.map((s) => ({
                id: s.id,
                ip_address: s.ip_address,
                user_agent: s.user_agent,
                created_at: s.created_at,
                expires_at: s.expires_at,
                last_activity: s.last_activity,
            })),
        };
    }

    /**
     * Terminate a specific session
     */
    static async terminateSession(bankId, sessionId, ip) {
        const result = await db.result(
            "DELETE FROM sessions WHERE id = $1 AND actor_type = 'BANK' AND actor_id = $2",
            [sessionId, bankId],
        );

        if (result.rowCount === 0) {
            throw ApiError.notFound("Session not found");
        }

        await this.logSecurityEvent(bankId, "SESSION_TERMINATED", ip, {
            sessionId,
        });

        return {
            message: "Session terminated successfully",
        };
    }

    /**
     * Terminate all sessions except current
     */
    static async terminateAllSessions(bankId, refreshToken, ip) {
        // Invalidate all sessions
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'BANK' AND actor_id = $1",
            [bankId],
        );

        await this.logSecurityEvent(bankId, "ALL_SESSIONS_TERMINATED", ip);

        return {
            message: "All other sessions terminated successfully",
        };
    }

    // ============================
    // RESEND OTP
    // ============================

    static async resendOtp(bankId, purpose) {
        const bank = await db.oneOrNone(
            "SELECT id, bank_name, bank_email as business_email, status FROM banks WHERE id = $1",
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        if (bank.status !== "ACTIVE") {
            throw ApiError.forbidden("Bank account is not active");
        }

        // Send OTP using shared service
        const sendResult = await OtpService.sendOtp({
            entityType: "BANK",
            entityId: bank.id,
            sentTo: bank.business_email,
            purpose: purpose || "LOGIN_2FA",
            channel: "EMAIL",
            name: bank.bank_name,
        });

        return {
            message: "OTP sent successfully",
            expires_in: sendResult.expires_in,
        };
    }
}

module.exports = BankService;
