/**
 * Bank Authentication Service
 * Business logic for bank login and management
 * Note: Banks are created by SUPER_ADMIN only
 */

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { db } = require("../../../config/database");
const config = require("../../../config");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");

// Security constants - Stricter for banks per Project_idea.md
const BANK_2FA_EXPIRY_MINUTES = 3; // 3 min (vs 5 min for shops)
const BANK_SESSION_HOURS = 4; // 4 hours (vs 8 for shops)
const BANK_MAX_FAILED_ATTEMPTS = 3; // 3 attempts (vs 5 for shops)
const BANK_LOCKOUT_MINUTES = 60; // 1 hour lockout

class BankService {
    // ============================
    // UTILITY METHODS
    // ============================

    static generateOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    static async hashPassword(password) {
        const saltRounds = parseInt(config.bcrypt.saltRounds) || 12;
        return bcrypt.hash(password, saltRounds);
    }

    static async comparePassword(password, hash) {
        return bcrypt.compare(password, hash);
    }

    static generateAccessToken(payload) {
        return jwt.sign(
            { ...payload, entity_type: "BANK" },
            config.jwt.accessSecret,
            { expiresIn: "15m" } // Shorter for banks
        );
    }

    static generateRefreshToken(payload) {
        return jwt.sign(
            { ...payload, entity_type: "BANK" },
            config.jwt.refreshSecret,
            { expiresIn: `${BANK_SESSION_HOURS}h` }
        );
    }

    static generateResetToken() {
        return crypto.randomBytes(32).toString("hex");
    }

    static hashToken(token) {
        return crypto.createHash("sha256").update(token).digest("hex");
    }

    // ============================
    // BANK LOGIN
    // ============================

    /**
     * Bank Login - Step 1: Validate credentials
     * Returns 2FA requirement, sends OTP to email
     */
    static async login(loginData, ip) {
        const { identifier, password, device_info } = loginData;

        // Find bank by email or phone
        const bank = await db.oneOrNone(
            `SELECT id, bank_name, business_email, business_phone, password_hash,
                    status, failed_login_attempts, locked_until
             FROM banks 
             WHERE (business_email = $1 OR business_phone = $1)`,
            [identifier.toLowerCase()]
        );

        if (!bank) {
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (bank.locked_until && new Date(bank.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(bank.locked_until) - new Date()) / 60000
            );
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(password, bank.password_hash);
        if (!isValidPassword) {
            // Increment failed attempts with strict lockout
            await db.none(
                `UPDATE banks 
                 SET failed_login_attempts = failed_login_attempts + 1,
                     locked_until = CASE 
                         WHEN failed_login_attempts + 1 >= $2 
                         THEN NOW() + INTERVAL '${BANK_LOCKOUT_MINUTES} minutes'
                         ELSE locked_until 
                     END
                 WHERE id = $1`,
                [bank.id, BANK_MAX_FAILED_ATTEMPTS]
            );

            // Log failed attempt for security audit
            await this.logSecurityEvent(bank.id, "LOGIN_FAILED", ip);

            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check bank status
        if (bank.status !== "ACTIVE") {
            throw ApiError.forbidden("Bank account is not active. Please contact administrator.");
        }

        // Reset failed attempts on successful password
        await db.none(
            "UPDATE banks SET failed_login_attempts = 0, locked_until = NULL WHERE id = $1",
            [bank.id]
        );

        // Generate and send 2FA OTP
        const otpCode = this.generateOtp();
        const otpExpiry = new Date(Date.now() + BANK_2FA_EXPIRY_MINUTES * 60 * 1000);

        await db.none(
            `INSERT INTO bank_otps (bank_id, otp_code, otp_type, expires_at)
             VALUES ($1, $2, 'LOGIN_2FA', $3)
             ON CONFLICT (bank_id, otp_type) 
             DO UPDATE SET otp_code = $2, expires_at = $3, attempts = 0, created_at = NOW()`,
            [bank.id, otpCode, otpExpiry]
        );

        // Send OTP email
        await emailService.sendOtp(bank.business_email, otpCode, "LOGIN", bank.bank_name);

        logger.info(`Bank login 2FA sent: ${bank.id}`);

        return {
            message: "2FA code sent to your email",
            bank_id: bank.id,
            requires_2fa: true,
            otp_expires_in: BANK_2FA_EXPIRY_MINUTES * 60, // seconds
        };
    }

    /**
     * Bank Login - Step 2: Verify 2FA and create session
     */
    static async verify2FA(verifyData, ip, userAgent) {
        const { bank_id, otp_code } = verifyData;

        // Get bank
        const bank = await db.oneOrNone(
            `SELECT id, bank_name, business_email, status
             FROM banks WHERE id = $1 AND status = 'ACTIVE'`,
            [bank_id]
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found or not active");
        }

        // Verify OTP
        const otp = await db.oneOrNone(
            `SELECT id, otp_code, attempts, expires_at
             FROM bank_otps 
             WHERE bank_id = $1 AND otp_type = 'LOGIN_2FA' AND is_used = false
             ORDER BY created_at DESC LIMIT 1`,
            [bank_id]
        );

        if (!otp) {
            throw ApiError.badRequest("No pending 2FA verification. Please login again.");
        }

        if (otp.attempts >= 3) {
            await this.logSecurityEvent(bank_id, "2FA_MAX_ATTEMPTS", ip);
            throw ApiError.forbidden("Too many attempts. Please login again.");
        }

        if (new Date(otp.expires_at) < new Date()) {
            throw ApiError.badRequest("2FA code expired. Please login again.");
        }

        if (otp.otp_code !== otp_code) {
            await db.none(
                "UPDATE bank_otps SET attempts = attempts + 1 WHERE id = $1",
                [otp.id]
            );
            throw ApiError.badRequest("Invalid 2FA code");
        }

        // Mark OTP as used
        await db.none("UPDATE bank_otps SET is_used = true WHERE id = $1", [otp.id]);

        // Create session
        const sessionToken = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + BANK_SESSION_HOURS * 60 * 60 * 1000);

        await db.none(
            `INSERT INTO bank_sessions (bank_id, session_token, ip_address, user_agent, expires_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [bank_id, this.hashToken(sessionToken), ip, userAgent, expiresAt]
        );

        // Generate tokens
        const tokenPayload = {
            bank_id: bank.id,
            bank_name: bank.bank_name,
        };

        const accessToken = this.generateAccessToken(tokenPayload);
        const refreshToken = this.generateRefreshToken(tokenPayload);

        // Update last login
        await db.none(
            "UPDATE banks SET last_login = NOW(), login_count = COALESCE(login_count, 0) + 1 WHERE id = $1",
            [bank_id]
        );

        // Log successful login
        await this.logSecurityEvent(bank_id, "LOGIN_SUCCESS", ip);

        logger.info(`Bank logged in: ${bank_id}`);

        return {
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
     * Log security events for audit trail
     */
    static async logSecurityEvent(bankId, eventType, ip, details = null) {
        try {
            await db.none(
                `INSERT INTO bank_audit_logs (bank_id, event_type, ip_address, details)
                 VALUES ($1, $2, $3, $4)`,
                [bankId, eventType, ip, details ? JSON.stringify(details) : null]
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
            "SELECT id, bank_name, business_email, status FROM banks WHERE business_email = $1",
            [email.toLowerCase()]
        );

        // Always return success to prevent email enumeration
        if (!bank) {
            return {
                message: "If a bank with that email exists, a reset link has been sent.",
            };
        }

        // Generate reset token and OTP
        const resetToken = this.generateResetToken();
        const hashedToken = this.hashToken(resetToken);
        const otpCode = this.generateOtp();
        const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes (shorter for banks)

        await db.none(
            `INSERT INTO bank_password_resets (bank_id, token_hash, otp_code, expires_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (bank_id) 
             DO UPDATE SET token_hash = $2, otp_code = $3, expires_at = $4, attempts = 0, created_at = NOW()`,
            [bank.id, hashedToken, otpCode, expiry]
        );

        // Send reset email with token and OTP
        await emailService.sendPasswordReset(
            bank.business_email,
            resetToken,
            otpCode,
            bank.bank_name
        );

        logger.info(`Bank password reset requested: ${bank.id}`);

        return {
            message: "If a bank with that email exists, a reset link has been sent.",
        };
    }

    /**
     * Reset password with token and OTP
     */
    static async resetPassword(resetData) {
        const { token, otp_code, new_password } = resetData;

        const hashedToken = this.hashToken(token);

        const reset = await db.oneOrNone(
            `SELECT pr.id, pr.bank_id, pr.otp_code, pr.attempts, pr.expires_at, b.bank_name
             FROM bank_password_resets pr
             JOIN banks b ON b.id = pr.bank_id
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
                "UPDATE bank_password_resets SET attempts = attempts + 1 WHERE id = $1",
                [reset.id]
            );
            throw ApiError.badRequest("Invalid OTP code");
        }

        // Update password
        const hashedPassword = await this.hashPassword(new_password);

        await db.tx(async (t) => {
            await t.none("UPDATE banks SET password_hash = $1 WHERE id = $2", [
                hashedPassword,
                reset.bank_id,
            ]);
            await t.none("UPDATE bank_password_resets SET is_used = true WHERE id = $1", [
                reset.id,
            ]);
            // Invalidate all sessions
            await t.none("DELETE FROM bank_sessions WHERE bank_id = $1", [reset.bank_id]);
        });

        // Log password change
        await this.logSecurityEvent(reset.bank_id, "PASSWORD_RESET", null);

        logger.info(`Bank password reset completed: ${reset.bank_id}`);

        return {
            message: "Password reset successful. Please login with your new password.",
        };
    }

    /**
     * Change password (authenticated)
     */
    static async changePassword(bankId, passwordData, ip) {
        const { current_password, new_password } = passwordData;

        const bank = await db.oneOrNone(
            "SELECT id, password_hash FROM banks WHERE id = $1",
            [bankId]
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        const isValidPassword = await this.comparePassword(current_password, bank.password_hash);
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
        try {
            const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

            if (decoded.entity_type !== "BANK") {
                throw ApiError.unauthorized("Invalid token type");
            }

            const bank = await db.oneOrNone(
                "SELECT id, bank_name, status FROM banks WHERE id = $1 AND status = 'ACTIVE'",
                [decoded.bank_id]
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
            };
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

    static async logout(bankId, sessionToken, ip) {
        await db.none(
            "DELETE FROM bank_sessions WHERE bank_id = $1 AND session_token = $2",
            [bankId, this.hashToken(sessionToken)]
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
            `SELECT id, bank_name, bank_code, business_email, business_phone,
                    website, description, status, logo_url,
                    min_loan_amount, max_loan_amount, interest_rate,
                    processing_fee, late_payment_fee, min_credit_score,
                    total_loans_disbursed, total_loan_amount, active_loans,
                    created_at, last_login
             FROM banks WHERE id = $1`,
            [bankId]
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        return {
            bank: {
                id: bank.id,
                bank_name: bank.bank_name,
                bank_code: bank.bank_code,
                business_email: bank.business_email,
                business_phone: bank.business_phone,
                website: bank.website,
                description: bank.description,
                status: bank.status,
                logo_url: bank.logo_url,
                loan_settings: {
                    min_loan_amount: bank.min_loan_amount,
                    max_loan_amount: bank.max_loan_amount,
                    interest_rate: bank.interest_rate,
                    processing_fee: bank.processing_fee,
                    late_payment_fee: bank.late_payment_fee,
                    min_credit_score: bank.min_credit_score,
                },
                stats: {
                    total_loans_disbursed: bank.total_loans_disbursed,
                    total_loan_amount: bank.total_loan_amount,
                    active_loans: bank.active_loans,
                },
                created_at: bank.created_at,
                last_login: bank.last_login,
            },
        };
    }

    /**
     * Get bank sessions for security review
     */
    static async getSessions(bankId) {
        const sessions = await db.manyOrNone(
            `SELECT id, ip_address, user_agent, created_at, expires_at, last_activity
             FROM bank_sessions 
             WHERE bank_id = $1 AND expires_at > NOW()
             ORDER BY created_at DESC`,
            [bankId]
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
            "DELETE FROM bank_sessions WHERE id = $1 AND bank_id = $2",
            [sessionId, bankId]
        );

        if (result.rowCount === 0) {
            throw ApiError.notFound("Session not found");
        }

        await this.logSecurityEvent(bankId, "SESSION_TERMINATED", ip, { sessionId });

        return {
            message: "Session terminated successfully",
        };
    }

    /**
     * Terminate all sessions except current
     */
    static async terminateAllSessions(bankId, currentSessionToken, ip) {
        await db.none(
            "DELETE FROM bank_sessions WHERE bank_id = $1 AND session_token != $2",
            [bankId, this.hashToken(currentSessionToken)]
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
            "SELECT id, bank_name, business_email, status FROM banks WHERE id = $1",
            [bankId]
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        if (bank.status !== "ACTIVE") {
            throw ApiError.forbidden("Bank account is not active");
        }

        // Rate limit: Max 3 OTPs per hour
        const recentOtps = await db.one(
            `SELECT COUNT(*) as count FROM bank_otps 
             WHERE bank_id = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
            [bankId]
        );

        if (parseInt(recentOtps.count) >= 3) {
            throw ApiError.tooManyRequests("Too many OTP requests. Try again later.");
        }

        const otpType = purpose === "LOGIN" ? "LOGIN_2FA" : "PASSWORD_RESET";
        const otpCode = this.generateOtp();
        const otpExpiry = new Date(Date.now() + BANK_2FA_EXPIRY_MINUTES * 60 * 1000);

        await db.none(
            `INSERT INTO bank_otps (bank_id, otp_code, otp_type, expires_at)
             VALUES ($1, $2, $3, $4)`,
            [bankId, otpCode, otpType, otpExpiry]
        );

        await emailService.sendOtp(bank.business_email, otpCode, purpose, bank.bank_name);

        return {
            message: "OTP sent successfully",
            expires_in: BANK_2FA_EXPIRY_MINUTES * 60,
        };
    }
}

module.exports = BankService;
