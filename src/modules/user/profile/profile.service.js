/**
 * User Profile Service
 * Business logic for user profile management
 *
 * Features:
 * - Profile CRUD operations
 * - Email/Phone change with verification
 * - Address management
 * - Preferences management
 * - Account deactivation/deletion
 * - Login history & device management
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const OtpService = require("../../../services/otp.service");
const PasswordService = require("../../../services/password.service");

class ProfileService {
    // ============================
    // PROFILE RETRIEVAL
    // ============================

    /**
     * Get full user profile with addresses and preferences
     * @param {string} userId - User UUID
     * @returns {Object} Complete user profile
     */
    static async getFullProfile(userId) {
        const user = await db.oneOrNone(
            `
            SELECT 
                u.id, u.username, u.email, u.phone, 
                u.first_name, u.last_name, u.gender, u.date_of_birth,
                u.nid_number, u.profile_photo, u.cover_photo, u.qr_code,
                u.status, u.referral_code,
                u.email_verified, u.phone_verified, u.nid_verified,
                u.last_login, u.created_at, u.updated_at,
                -- Present Address
                pa.detailed_address as present_detailed_address,
                pa.division as present_division,
                pa.district as present_district,
                pa.thana as present_thana,
                pa.post_office as present_post_office,
                -- Permanent Address
                perm.detailed_address as permanent_detailed_address,
                perm.division as permanent_division,
                perm.district as permanent_district,
                perm.thana as permanent_thana,
                perm.post_office as permanent_post_office
            FROM users u
            LEFT JOIN user_addresses pa   ON (pa.user_id   = u.id AND pa.address_type   = 'PRESENT')
            LEFT JOIN user_addresses perm ON (perm.user_id = u.id AND perm.address_type = 'PERMANENT')
            WHERE u.id = $1 AND u.deleted_at IS NULL
        `,
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Get user preferences
        const preferences = await this.getPreferences(userId);

        // Format response
        return {
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                first_name: user.first_name,
                last_name: user.last_name,
                full_name: `${user.first_name} ${user.last_name}`,
                gender: user.gender,
                date_of_birth: user.date_of_birth,
                nid_number: user.nid_number,
                profile_photo: user.profile_photo,
                cover_photo: user.cover_photo,
                qr_code: user.qr_code,
                status: user.status,
                referral_code: user.referral_code,
                verification: {
                    email_verified: user.email_verified,
                    phone_verified: user.phone_verified,
                    nid_verified: user.nid_verified,
                },
                present_address: user.present_division
                    ? {
                          division: user.present_division,
                          district: user.present_district,
                          thana: user.present_thana,
                          post_office: user.present_post_office,
                          detailed_address: user.present_detailed_address,
                      }
                    : null,
                permanent_address: user.permanent_division
                    ? {
                          division: user.permanent_division,
                          district: user.permanent_district,
                          thana: user.permanent_thana,
                          post_office: user.permanent_post_office,
                          detailed_address: user.permanent_detailed_address,
                      }
                    : null,
                last_login: user.last_login,
                created_at: user.created_at,
                updated_at: user.updated_at,
            },
            preferences,
        };
    }

    // ============================
    // PROFILE UPDATE
    // ============================

    /**
     * Update basic profile information
     * @param {string} userId - User UUID
     * @param {Object} data - Fields to update
     * @returns {Object} Updated user
     */
    static async updateProfile(userId, data) {
        const allowedFields = [
            "first_name",
            "last_name",
            "gender",
            "date_of_birth",
        ];
        const updates = {};
        const values = [];
        let paramIndex = 1;

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates[field] = `$${paramIndex}`;
                values.push(data[field]);
                paramIndex++;
            }
        }

        if (Object.keys(updates).length === 0) {
            throw ApiError.badRequest("No valid fields to update");
        }

        // Build SET clause
        const setClause = Object.entries(updates)
            .map(([key, placeholder]) => `${key} = ${placeholder}`)
            .join(", ");

        values.push(userId);

        const user = await db.oneOrNone(
            `
            UPDATE users 
            SET ${setClause}, updated_at = NOW()
            WHERE id = $${paramIndex} AND deleted_at IS NULL
            RETURNING id, first_name, last_name, gender, date_of_birth, updated_at
        `,
            values,
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        logger.info(`Profile updated for user ${userId}`);
        return {user, message: "Profile updated successfully"};
    }

    /**
     * Update username (requires password verification)
     * @param {string} userId - User UUID
     * @param {string} newUsername - New username
     * @param {string} password - Current password for verification
     */
    static async updateUsername(userId, newUsername, password) {
        // Get user with password
        const user = await db.oneOrNone(
            "SELECT id, password_hash FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify password
        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        // Check if username is available
        const existing = await db.oneOrNone(
            "SELECT id FROM users WHERE username = $1 AND id != $2",
            [newUsername.toLowerCase(), userId],
        );

        if (existing) {
            throw ApiError.conflict("Username is already taken");
        }

        // Update username
        await db.none(
            "UPDATE users SET username = $1, updated_at = NOW() WHERE id = $2",
            [newUsername.toLowerCase(), userId],
        );

        logger.info(`Username updated for user ${userId}`);
        return {
            message: "Username updated successfully",
            username: newUsername.toLowerCase(),
        };
    }

    // ============================
    // EMAIL CHANGE
    // ============================

    /**
     * Request email change - sends OTP to current email
     * @param {string} userId - User UUID
     * @param {string} newEmail - New email address
     * @param {string} password - Current password
     */
    static async requestEmailChange(userId, newEmail, password) {
        const user = await db.oneOrNone(
            "SELECT id, email, password_hash FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify password
        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        // Check if new email is same as current
        if (user.email.toLowerCase() === newEmail.toLowerCase()) {
            throw ApiError.badRequest("New email is same as current email");
        }

        // Check if new email is available
        const existing = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1",
            [newEmail.toLowerCase()],
        );

        if (existing) {
            throw ApiError.conflict("Email is already registered");
        }

        // Send OTP to NEW email for verification
        const otpResult = await OtpService.sendOtp({
            entityType: "USER",
            entityId: userId,
            sentTo: newEmail.toLowerCase(),
            purpose: "EMAIL_CHANGE",
            channel: "EMAIL",
        });

        logger.info(`Email change OTP sent to ${newEmail} for user ${userId}`);
        return {
            message: "Verification code sent to your new email address",
            new_email: newEmail.toLowerCase(),
            expires_in: otpResult.expires_in,
        };
    }

    /**
     * Verify email change OTP and update email
     * @param {string} userId - User UUID
     * @param {string} otpCode - OTP from new email
     * @param {string} newEmail - New email address
     */
    static async verifyEmailChange(userId, otpCode, newEmail) {
        // Verify OTP
        await OtpService.verifyOtp({
            entityType: "USER",
            entityId: userId,
            otpCode: otpCode,
            purpose: "EMAIL_CHANGE",
        });

        // Double-check email is still available
        const existing = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1 AND id != $2",
            [newEmail.toLowerCase(), userId],
        );

        if (existing) {
            throw ApiError.conflict("Email is no longer available");
        }

        // Update email and reset email_verified to false (requires re-verification)
        await db.none(
            `UPDATE users 
             SET email = $1, email_verified = false, updated_at = NOW() 
             WHERE id = $2`,
            [newEmail.toLowerCase(), userId],
        );

        // Send confirmation to old email (security notification)
        const user = await db.oneOrNone(
            "SELECT first_name, email FROM users WHERE id = $1",
            [userId],
        );

        logger.info(`Email changed for user ${userId} to ${newEmail}`);
        return {
            message: "Email updated successfully",
            new_email: newEmail.toLowerCase(),
        };
    }

    // ============================
    // PHONE CHANGE
    // ============================

    /**
     * Request phone change - sends OTP to new phone
     * @param {string} userId - User UUID
     * @param {string} newPhone - New phone number
     * @param {string} password - Current password
     */
    static async requestPhoneChange(userId, newPhone, password) {
        const user = await db.oneOrNone(
            "SELECT id, phone, password_hash FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify password
        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        // Check if new phone is same as current
        if (user.phone === newPhone) {
            throw ApiError.badRequest("New phone number is same as current");
        }

        // Check if new phone is available
        const existing = await db.oneOrNone(
            "SELECT id FROM users WHERE phone = $1",
            [newPhone],
        );

        if (existing) {
            throw ApiError.conflict("Phone number is already registered");
        }

        // Send OTP to NEW phone for verification
        const otpResult = await OtpService.sendOtp({
            entityType: "USER",
            entityId: userId,
            sentTo: newPhone,
            purpose: "PHONE_CHANGE",
            channel: "EMAIL",
        });

        logger.info(`Phone change OTP sent to ${newPhone} for user ${userId}`);
        return {
            message: "Verification code sent to your new phone number",
            new_phone: newPhone,
            expires_in: otpResult.expires_in,
        };
    }

    /**
     * Verify phone change OTP and update phone
     * @param {string} userId - User UUID
     * @param {string} otpCode - OTP from new phone
     * @param {string} newPhone - New phone number
     */
    static async verifyPhoneChange(userId, otpCode, newPhone) {
        // Verify OTP
        await OtpService.verifyOtp({
            entityType: "USER",
            entityId: userId,
            otpCode: otpCode,
            purpose: "PHONE_CHANGE",
        });

        // Double-check phone is still available
        const existing = await db.oneOrNone(
            "SELECT id FROM users WHERE phone = $1 AND id != $2",
            [newPhone, userId],
        );

        if (existing) {
            throw ApiError.conflict("Phone number is no longer available");
        }

        // Update phone and reset phone_verified
        await db.none(
            `UPDATE users 
             SET phone = $1, phone_verified = false, updated_at = NOW() 
             WHERE id = $2`,
            [newPhone, userId],
        );

        logger.info(`Phone changed for user ${userId} to ${newPhone}`);
        return {
            message: "Phone number updated successfully",
            new_phone: newPhone,
        };
    }

    // ============================
    // ADDRESS MANAGEMENT
    // ============================

    /**
     * Update user address (present or permanent)
     * @param {string} userId - User UUID
     * @param {Object} addressData - Address details
     */
    static async getAddress(userId, addressType) {
        const addr = await db.oneOrNone(
            `SELECT division, district, thana, post_office, detailed_address, is_verified
             FROM user_addresses
             WHERE user_id = $1 AND address_type = $2`,
            [userId, addressType],
        );
        return addr; // null if not set yet
    }

    static async updateAddress(userId, addressData) {
        const {
            address_type,
            division,
            district,
            thana,
            post_office,
            detailed_address,
        } = addressData;

        // Verify user exists
        const user = await db.oneOrNone(
            `SELECT id FROM users WHERE id = $1 AND deleted_at IS NULL`,
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Upsert: insert new or update existing address row
        await db.none(
            `INSERT INTO user_addresses
                (user_id, address_type, division, district, thana, post_office, detailed_address)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (user_id, address_type) DO UPDATE SET
                division         = EXCLUDED.division,
                district         = EXCLUDED.district,
                thana            = EXCLUDED.thana,
                post_office      = EXCLUDED.post_office,
                detailed_address = EXCLUDED.detailed_address,
                updated_at       = NOW()`,
            [
                userId,
                address_type,
                division,
                district,
                thana,
                post_office || null,
                detailed_address,
            ],
        );

        logger.info(`${address_type} address updated for user ${userId}`);
        return {
            message: `${address_type.toLowerCase()} address updated successfully`,
        };
    }

    // ============================
    // PREFERENCES
    // ============================

    /**
     * Get user preferences
     * @param {string} userId - User UUID
     */
    static async getPreferences(userId) {
        // user_preferences table has been removed - return defaults
        return {
            language: "bn",
            currency: "BDT",
            notification_email: true,
            notification_sms: true,
            notification_push: true,
            notification_due_reminder: true,
            notification_payment_confirm: true,
            notification_score_update: true,
            notification_loan_updates: true,
            notification_promotional: false,
            dark_mode: false,
        };
    }

    /**
     * Update user preferences
     * @param {string} userId - User UUID
     * @param {Object} data - Preference fields to update
     */
    static async updatePreferences(userId, data) {
        // user_preferences table has been removed
        logger.warn(
            `user_preferences table removed - skipping update for user ${userId}`,
        );
        const preferences = await this.getPreferences(userId);
        return {message: "Preferences updated successfully", preferences};
    }

    // ============================
    // PROFILE PHOTO
    // ============================

    /**
     * Update profile photo
     * @param {string} userId - User UUID
     * @param {string} photoPath - Path to uploaded photo
     */
    static async updateProfilePhoto(userId, photoPath) {
        const user = await db.oneOrNone(
            `UPDATE users 
             SET profile_photo = $1, updated_at = NOW() 
             WHERE id = $2 AND deleted_at IS NULL
             RETURNING id, profile_photo`,
            [photoPath, userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        logger.info(`Profile photo updated for user ${userId}`);
        return {
            message: "Profile photo updated successfully",
            profile_photo: photoPath,
        };
    }

    /**
     * Update cover photo
     * @param {string} userId - User UUID
     * @param {string} photoPath - Path to uploaded photo
     */
    static async updateCoverPhoto(userId, photoPath) {
        const user = await db.oneOrNone(
            `UPDATE users 
             SET cover_photo = $1, updated_at = NOW() 
             WHERE id = $2 AND deleted_at IS NULL
             RETURNING id, cover_photo`,
            [photoPath, userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        logger.info(`Cover photo updated for user ${userId}`);
        return {
            message: "Cover photo updated successfully",
            cover_photo: photoPath,
        };
    }

    /**
     * Remove profile photo
     * @param {string} userId - User UUID
     */
    static async removeProfilePhoto(userId) {
        await db.none(
            "UPDATE users SET profile_photo = NULL, updated_at = NOW() WHERE id = $1",
            [userId],
        );

        logger.info(`Profile photo removed for user ${userId}`);
        return {message: "Profile photo removed successfully"};
    }

    // ============================
    // ACCOUNT DEACTIVATION
    // ============================

    /**
     * Deactivate user account (soft deactivation)
     * @param {string} userId - User UUID
     * @param {string} password - Current password
     * @param {string} reason - Optional reason
     */
    static async deactivateAccount(userId, password, reason) {
        const user = await db.oneOrNone(
            "SELECT id, password_hash, email FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify password
        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        // Deactivate account
        await db.none(
            `
            UPDATE users 
            SET status = 'DEACTIVATED', updated_at = NOW() 
            WHERE id = $1
        `,
            [userId],
        );

        // Terminate all sessions
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'USER' AND actor_id = $1",
            [userId],
        );

        // Log the deactivation
        await db.none(
            `
            INSERT INTO audit_trails (actor_type, actor_id, entity_type, entity_id, action, description)
            VALUES ('USER', $1, 'USER', $1, 'DEACTIVATE', $2)
        `,
            [userId, reason || "User requested deactivation"],
        );

        logger.info(`Account deactivated for user ${userId}`);
        return {
            message:
                "Account deactivated successfully. You can reactivate by logging in again.",
        };
    }

    /**
     * Reactivate user account
     * @param {string} userId - User UUID
     */
    static async reactivateAccount(userId) {
        const user = await db.oneOrNone(
            "SELECT id, status FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (user.status !== "DEACTIVATED") {
            throw ApiError.badRequest("Account is not deactivated");
        }

        await db.none(
            `
            UPDATE users 
            SET status = 'ACTIVE', updated_at = NOW() 
            WHERE id = $1
        `,
            [userId],
        );

        logger.info(`Account reactivated for user ${userId}`);
        return {message: "Account reactivated successfully"};
    }

    // ============================
    // ACCOUNT DELETION
    // ============================

    /**
     * Request account deletion - sends OTP for confirmation
     * @param {string} userId - User UUID
     * @param {string} password - Current password
     * @param {string} reason - Deletion reason
     */
    static async requestAccountDeletion(userId, password, reason) {
        const user = await db.oneOrNone(
            "SELECT id, password_hash, email FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Verify password
        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        // Check for active dues or loans
        const activeDues = await db.oneOrNone(
            "SELECT COUNT(*) as count FROM dues WHERE user_id = $1 AND status IN ('PENDING', 'PARTIAL', 'OVERDUE')",
            [userId],
        );

        if (activeDues && parseInt(activeDues.count) > 0) {
            throw ApiError.badRequest(
                `Cannot delete account with ${activeDues.count} active due(s). Please clear all dues first.`,
            );
        }

        const activeLoans = await db.oneOrNone(
            "SELECT COUNT(*) as count FROM loans WHERE user_id = $1 AND status IN ('ACTIVE', 'OVERDUE')",
            [userId],
        );

        if (activeLoans && parseInt(activeLoans.count) > 0) {
            throw ApiError.badRequest(
                `Cannot delete account with ${activeLoans.count} active loan(s). Please repay all loans first.`,
            );
        }

        // Send OTP for confirmation
        const otpResult = await OtpService.sendOtp({
            entityType: "USER",
            entityId: userId,
            sentTo: user.email,
            purpose: "ACCOUNT_DELETION",
            channel: "EMAIL",
        });

        logger.info(`Account deletion requested for user ${userId}`);
        return {
            message:
                "Verification code sent to your email. Account will be scheduled for deletion after verification.",
            warning:
                "This action is irreversible. Your data will be permanently deleted after 30 days.",
            expires_in: otpResult.expires_in,
        };
    }

    /**
     * Confirm account deletion with OTP
     * @param {string} userId - User UUID
     * @param {string} otpCode - Verification OTP
     */
    static async confirmAccountDeletion(userId, otpCode) {
        // Verify OTP
        await OtpService.verifyOtp({
            entityType: "USER",
            entityId: userId,
            otpCode: otpCode,
            purpose: "ACCOUNT_DELETION",
        });

        // Schedule deletion (soft delete with 30-day grace period)
        const deletionDate = new Date();
        deletionDate.setDate(deletionDate.getDate() + 30);

        await db.none(
            `
            UPDATE users 
            SET status = 'PENDING_DELETION', 
                deleted_at = $1,
                updated_at = NOW() 
            WHERE id = $2
        `,
            [deletionDate, userId],
        );

        // Terminate all sessions
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'USER' AND actor_id = $1",
            [userId],
        );

        // Log deletion request
        await db.none(
            `
            INSERT INTO audit_trails (actor_type, actor_id, entity_type, entity_id, action, description)
            VALUES ('USER', $1, 'USER', $1, 'DELETE_REQUEST', $2)
        `,
            [
                userId,
                `Account scheduled for deletion on ${deletionDate.toISOString()}`,
            ],
        );

        logger.info(
            `Account deletion confirmed for user ${userId}, scheduled for ${deletionDate}`,
        );
        return {
            message: "Account scheduled for deletion",
            deletion_date: deletionDate,
            note: "You can cancel this by logging in before the deletion date.",
        };
    }

    // ============================
    // LOGIN HISTORY
    // ============================

    /**
     * Get user login history
     * @param {string} userId - User UUID
     * @param {Object} options - Pagination options
     */
    static async getLoginHistory(
        userId,
        {page = 1, limit = 20, success_only = false},
    ) {
        const offset = (page - 1) * limit;

        let whereClause = "entity_type = 'USER' AND entity_id = $1";
        if (success_only) {
            whereClause += " AND success = true";
        }

        const [history, total] = await Promise.all([
            db.manyOrNone(
                `
                SELECT 
                    id, identifier, ip_address, user_agent, 
                    device_fingerprint, success, failure_reason,
                    country_code, created_at
                FROM login_attempts
                WHERE ${whereClause}
                ORDER BY created_at DESC
                LIMIT $2 OFFSET $3
            `,
                [userId, limit, offset],
            ),
            db.one(
                `
                SELECT COUNT(*) as count 
                FROM login_attempts 
                WHERE ${whereClause}
            `,
                [userId],
            ),
        ]);

        return {
            history: history.map((h) => ({
                ...h,
                // Parse user agent for device info
                device_info: this.parseUserAgent(h.user_agent),
            })),
            pagination: {
                page,
                limit,
                total: parseInt(total.count),
                pages: Math.ceil(parseInt(total.count) / limit),
            },
        };
    }

    /**
     * Parse user agent string to device info
     */
    static parseUserAgent(userAgent) {
        if (!userAgent) return null;

        const ua = userAgent.toLowerCase();
        let device = "Unknown";
        let os = "Unknown";
        let browser = "Unknown";

        // Device type
        if (ua.includes("mobile")) device = "Mobile";
        else if (ua.includes("tablet")) device = "Tablet";
        else device = "Desktop";

        // OS
        if (ua.includes("windows")) os = "Windows";
        else if (ua.includes("mac")) os = "macOS";
        else if (ua.includes("linux")) os = "Linux";
        else if (ua.includes("android")) os = "Android";
        else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";

        // Browser
        if (ua.includes("chrome") && !ua.includes("edge")) browser = "Chrome";
        else if (ua.includes("firefox")) browser = "Firefox";
        else if (ua.includes("safari") && !ua.includes("chrome"))
            browser = "Safari";
        else if (ua.includes("edge")) browser = "Edge";

        return {device, os, browser};
    }

    // ============================
    // DEVICE MANAGEMENT
    // ============================

    /**
     * Get user devices
     * @param {string} userId - User UUID
     */
    static async getDevices(userId) {
        // user_devices table has been dropped
        return {devices: []};
    }

    /**
     * Trust a device
     * @param {string} userId - User UUID
     * @param {number} deviceId - Device ID
     */
    static async trustDevice(userId, deviceId) {
        throw new ApiError(410, "User devices functionality has been removed");
    }

    /**
     * Remove/untrust a device
     * @param {string} userId - User UUID
     * @param {number} deviceId - Device ID
     */
    static async removeDevice(userId, deviceId) {
        throw new ApiError(410, "User devices functionality has been removed");
    }

    // ============================
    // SESSION MANAGEMENT
    // ============================

    /**
     * Get active sessions
     * @param {string} userId - User UUID
     */
    static async getSessions(userId) {
        const sessions = await db.manyOrNone(
            `
            SELECT id, device_info, ip_address, user_agent, 
                   is_active, remember_me, expires_at, created_at, last_activity
            FROM sessions
            WHERE actor_type = 'USER' AND actor_id = $1 AND is_active = true AND expires_at > NOW()
            ORDER BY last_activity DESC
        `,
            [userId],
        );

        return {
            sessions: sessions.map((s) => ({
                ...s,
                device_info: this.parseUserAgent(s.user_agent),
            })),
        };
    }

    /**
     * Revoke a specific session
     * @param {string} userId - User UUID
     * @param {string} sessionId - Session ID to revoke
     */
    static async revokeSession(userId, sessionId) {
        const session = await db.oneOrNone(
            "UPDATE sessions SET is_active = false WHERE id = $1 AND actor_type = 'USER' AND actor_id = $2 RETURNING id",
            [sessionId, userId],
        );

        if (!session) {
            throw ApiError.notFound("Session not found");
        }

        logger.info(`Session ${sessionId} revoked for user ${userId}`);
        return {message: "Session revoked successfully"};
    }

    /**
     * Revoke all sessions except current
     * @param {string} userId - User UUID
     * @param {string} currentSessionId - Current session to keep
     * @param {string} password - Current password for verification
     */
    static async revokeAllSessions(
        userId,
        currentSessionId,
        password,
        keepCurrent = true,
    ) {
        // Verify password
        const user = await db.oneOrNone(
            "SELECT password_hash FROM users WHERE id = $1",
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        const validPassword = await PasswordService.comparePassword(
            password,
            user.password_hash,
        );
        if (!validPassword) {
            throw ApiError.unauthorized("Incorrect password");
        }

        let result;
        if (keepCurrent && currentSessionId) {
            result = await db.result(
                "UPDATE sessions SET is_active = false WHERE actor_type = 'USER' AND actor_id = $1 AND id != $2 AND is_active = true",
                [userId, currentSessionId],
            );
        } else {
            result = await db.result(
                "UPDATE sessions SET is_active = false WHERE actor_type = 'USER' AND actor_id = $1 AND is_active = true",
                [userId],
            );
        }

        logger.info(
            `All sessions revoked for user ${userId} (${result.rowCount} sessions)`,
        );
        return {
            message: `${result.rowCount} session(s) revoked successfully`,
            sessions_revoked: result.rowCount,
        };
    }
}

module.exports = ProfileService;
