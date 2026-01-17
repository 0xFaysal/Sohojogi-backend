/**
 * OTP Service - Shared Logic for OTP Generation, Sending, and Verification
 * Used by User, Shop, Bank, and Admin modules
 */

const {db} = require("../config/database");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const emailService = require("./email.service");
const crypto = require("crypto");

class OtpService {
    /**
     * Generate OTP code (6 digits)
     */
    static generateOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Map purpose to otp_type for database compatibility
     */
    static purposeToOtpType(purpose) {
        const mapping = {
            REGISTRATION: "EMAIL_VERIFY", // Defaulting registration to email verify
            LOGIN: "LOGIN_2FA",
            PASSWORD_RESET: "PASSWORD_RESET",
            PHONE_CHANGE: "PHONE_VERIFY",
            EMAIL_CHANGE: "EMAIL_VERIFY",
            ACCOUNT_DELETION: "EMAIL_VERIFY",
            "2FA": "LOGIN_2FA",
            LOGIN_2FA: "LOGIN_2FA",
        };
        return mapping[purpose] || "EMAIL_VERIFY";
    }

    /**
     * Create OTP record in database (supports transaction)
     */
    static async createOtp({
        entityType,
        entityId,
        sentTo,
        purpose,
        channel,
        t,
        expiryMinutes,
    }) {
        const dbConn = t || db; // Use existing transaction or global db
        const otpType = this.purposeToOtpType(purpose);

        // 1. Invalidate previous OTPs for this purpose
        await dbConn.none(
            `UPDATE otp_verifications 
             SET is_used = TRUE 
             WHERE entity_type = $1 AND entity_id = $2 AND purpose = $3 AND is_used = FALSE`,
            [entityType, entityId, purpose],
        );

        // 2. Generate new OTP
        const otpCode = this.generateOtp();

        // Determine expiry
        let finalExpiry = expiryMinutes;
        if (!finalExpiry) {
            finalExpiry = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
            if (purpose === "LOGIN" || purpose === "LOGIN_2FA") finalExpiry = 5;
        }

        // 3. Insert new OTP
        // Fixed: Added purpose column insert and fixed parameter count
        await dbConn.none(
            `INSERT INTO otp_verifications (
                entity_type, entity_id, otp_code, otp_type, sent_to, expires_at, purpose, channel
            ) VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '${finalExpiry} minutes', $6, $7)`,
            [
                entityType,
                entityId,
                otpCode,
                otpType,
                sentTo,
                purpose,
                channel || "EMAIL",
            ],
        );

        return otpCode;
    }

    /**
     * Send OTP via Email/SMS
     * Wraps creation and sending
     */
    static async sendOtp({
        entityType,
        entityId,
        sentTo,
        purpose,
        channel = "EMAIL",
        name,
        t,
        expiryMinutes,
    }) {
        const otpType = this.purposeToOtpType(purpose);

        // Rate limiting check (3 OTPs per hour)
        // Only run this check if not inside a registration transaction (new users don't have history)
        if (purpose !== "REGISTRATION") {
            const recentOtps = await db.one(
                `SELECT COUNT(*) as count FROM otp_verifications
                 WHERE entity_type = $1 AND entity_id = $2 AND otp_type = $3
                 AND created_at > NOW() - INTERVAL '1 hour'`,
                [entityType, entityId, otpType],
            );

            if (
                parseInt(recentOtps.count) >=
                (parseInt(process.env.OTP_MAX_ATTEMPTS) || 5)
            ) {
                throw ApiError.tooManyRequests(
                    "Too many OTP requests. Please try again later.",
                );
            }
        }

        // Create OTP in DB
        const otpCode = await this.createOtp({
            entityType,
            entityId,
            sentTo,
            purpose,
            channel,
            t,
            expiryMinutes,
        });

        // Send Email
        if (channel === "EMAIL") {
            try {
                // Determine email template based on purpose
                if (purpose === "PASSWORD_RESET") {
                    await emailService.sendOtpEmail(
                        sentTo,
                        otpCode,
                        purpose,
                        name || "User",
                    );
                } else {
                    await emailService.sendOtpEmail(
                        sentTo,
                        otpCode,
                        purpose,
                        name || "User",
                    );
                }
                logger.info(
                    `OTP email sent to ${sentTo} (Purpose: ${purpose})`,
                );
            } catch (emailError) {
                logger.error(`Failed to send OTP email: ${emailError.message}`);
                // We don't throw here to avoid rolling back transactions if email service fails temporarily
                // The user can request "Resend OTP"
            }
        }

        // TODO: Add SMS integration here

        return {
            sent: true,
            channel,
            message: `OTP sent to your ${channel === "SMS" ? "phone" : "email"}`,
            expires_in: (otpType === "LOGIN_2FA" ? 5 : 10) * 60,
        };
    }

    /**
     * Verify OTP Code
     */
    static async verifyOtp({entityType, entityId, otpCode, purpose}) {
        const otpType = this.purposeToOtpType(purpose);

        // Find valid OTP
        // Fixed: SELECT id instead of otp_id
        const otpRecord = await db.oneOrNone(
            `SELECT id, otp_code, attempts, expires_at, otp_type,
                    (expires_at < NOW()) as is_expired
             FROM otp_verifications
             WHERE entity_type = $1 
               AND entity_id = $2 
               AND (purpose = $3 OR otp_type = $4) -- Flexible check
               AND is_used = FALSE
             ORDER BY created_at DESC
             LIMIT 1`,
            [entityType, entityId, purpose, otpType],
        );

        if (!otpRecord) {
            throw ApiError.badRequest("No pending OTP verification found");
        }

        if (otpRecord.is_expired) {
            throw ApiError.badRequest(
                "OTP has expired. Please request a new one.",
            );
        }

        // Global rate limit (security)
        const totalFailedAttempts = await db.one(
            `SELECT COALESCE(SUM(attempts), 0) as total_attempts 
             FROM otp_verifications 
             WHERE entity_id = $1 AND otp_type = $2 
               AND created_at > NOW() - INTERVAL '1 hour'`,
            [entityId, otpType],
        );

        const maxTotalAttempts =
            (parseInt(process.env.OTP_MAX_ATTEMPTS) || 5) * 3;
        if (parseInt(totalFailedAttempts.total_attempts) >= maxTotalAttempts) {
            throw ApiError.tooManyRequests(
                "Too many failed attempts. Try again in 1 hour.",
            );
        }

        // Specific OTP rate limit
        const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS) || 5;
        if (otpRecord.attempts >= maxAttempts) {
            throw ApiError.tooManyRequests(
                "Maximum OTP attempts exceeded. Please request a new OTP.",
            );
        }

        // Verify code (Time-safe)
        const otpMatches = crypto.timingSafeEqual(
            Buffer.from(otpRecord.otp_code.toString()),
            Buffer.from(otpCode.toString()),
        );

        if (!otpMatches) {
            // Increment attempts
            await db.none(
                "UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1",
                [otpRecord.id],
            );
            logger.warn(`Failed OTP attempt for ${entityType} ${entityId}`);
            throw ApiError.badRequest("Invalid OTP code");
        }

        // Mark verified
        await db.none(
            "UPDATE otp_verifications SET is_used = TRUE WHERE id = $1",
            [otpRecord.id],
        );

        return {
            verified: true,
            otpRecord,
        };
    }
}

module.exports = OtpService;
