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
                pa.id as present_address_id,
                pa.detailed_address as present_detailed_address,
                pdiv.id as present_division_id,
                pdiv.division_name as present_division,
                pdist.id as present_district_id,
                pdist.district_name as present_district,
                pth.id as present_thana_id,
                pth.thana_name as present_thana,
                -- Permanent Address
                perm.id as permanent_address_id,
                perm.detailed_address as permanent_detailed_address,
                permdiv.id as permanent_division_id,
                permdiv.division_name as permanent_division,
                permdist.id as permanent_district_id,
                permdist.district_name as permanent_district,
                permth.id as permanent_thana_id,
                permth.thana_name as permanent_thana
            FROM users u
            LEFT JOIN addresses pa ON u.present_address_id = pa.id
            LEFT JOIN divisions pdiv ON pa.division_id = pdiv.id
            LEFT JOIN districts pdist ON pa.district_id = pdist.id
            LEFT JOIN thanas pth ON pa.thana_id = pth.id
            LEFT JOIN addresses perm ON u.permanent_address_id = perm.id
            LEFT JOIN divisions permdiv ON perm.division_id = permdiv.id
            LEFT JOIN districts permdist ON perm.district_id = permdist.id
            LEFT JOIN thanas permth ON perm.thana_id = permth.id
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
                present_address: user.present_address_id
                    ? {
                          id: user.present_address_id,
                          division: {
                              id: user.present_division_id,
                              name: user.present_division,
                          },
                          district: {
                              id: user.present_district_id,
                              name: user.present_district,
                          },
                          thana: {
                              id: user.present_thana_id,
                              name: user.present_thana,
                          },
                          detailed_address: user.present_detailed_address,
                      }
                    : null,
                permanent_address: user.permanent_address_id
                    ? {
                          id: user.permanent_address_id,
                          division: {
                              id: user.permanent_division_id,
                              name: user.permanent_division,
                          },
                          district: {
                              id: user.permanent_district_id,
                              name: user.permanent_district,
                          },
                          thana: {
                              id: user.permanent_thana_id,
                              name: user.permanent_thana,
                          },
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
            channel: "SMS",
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
        const addressField =
            addressType === "PRESENT"
                ? "present_address_id"
                : "permanent_address_id";

        const user = await db.oneOrNone(
            `SELECT 
                u.${addressField} as address_id,
                a.id, a.division_id, a.district_id, a.thana_id, a.post_office_id, a.detailed_address,
                pdiv.division_name, pdist.district_name, pth.thana_name, po.post_office_name
            FROM users u
            LEFT JOIN addresses a ON u.${addressField} = a.id
            LEFT JOIN divisions pdiv ON a.division_id = pdiv.id
            LEFT JOIN districts pdist ON a.district_id = pdist.id
            LEFT JOIN thanas pth ON a.thana_id = pth.id
            LEFT JOIN post_offices po ON a.post_office_id = po.id
            WHERE u.id = $1 AND u.deleted_at IS NULL`,
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (!user.address_id) {
            return null; // User hasn't set this address type yet
        }

        return {
            id: user.address_id,
            division_id: user.division_id,
            district_id: user.district_id,
            thana_id: user.thana_id,
            post_office_id: user.post_office_id,
            detailed_address: user.detailed_address,
            division_name: user.division_name,
            district_name: user.district_name,
            thana_name: user.thana_name,
            post_office_name: user.post_office_name,
        };
    }

    static async updateAddress(userId, addressData) {
        const {
            address_type,
            division_id,
            district_id,
            thana_id,
            post_office_id,
            detailed_address,
        } = addressData;
        const addressField =
            address_type === "PRESENT"
                ? "present_address_id"
                : "permanent_address_id";

        // Validate location IDs exist
        const locationValid = await db.oneOrNone(
            `
            SELECT t.id 
            FROM thanas t
            JOIN districts d ON t.district_id = d.id
            JOIN divisions div ON d.division_id = div.id
            WHERE t.id = $1 AND d.id = $2 AND div.id = $3
        `,
            [thana_id, district_id, division_id],
        );

        if (!locationValid) {
            throw ApiError.badRequest(
                "Invalid location combination (division/district/thana mismatch)",
            );
        }

        return await db.tx(async (t) => {
            // Get user's current address ID
            const user = await t.oneOrNone(
                `SELECT ${addressField} as address_id FROM users WHERE id = $1 AND deleted_at IS NULL`,
                [userId],
            );

            if (!user) {
                throw ApiError.notFound("User not found");
            }

            let addressId;

            if (user.address_id) {
                // Update existing address
                await t.none(
                    `
                    UPDATE addresses 
                    SET division_id = $1, district_id = $2, thana_id = $3, 
                        post_office_id = $4, detailed_address = $5, updated_at = NOW()
                    WHERE id = $6
                `,
                    [
                        division_id,
                        district_id,
                        thana_id,
                        post_office_id || null,
                        detailed_address,
                        user.address_id,
                    ],
                );
                addressId = user.address_id;
            } else {
                // Create new address
                const newAddress = await t.one(
                    `
                    INSERT INTO addresses (entity_type, entity_id, division_id, district_id, thana_id, post_office_id, detailed_address)
                    VALUES ('USER', $1, $2, $3, $4, $5, $6)
                    RETURNING id
                `,
                    [
                        userId,
                        division_id,
                        district_id,
                        thana_id,
                        post_office_id || null,
                        detailed_address,
                    ],
                );

                addressId = newAddress.id;

                // Link address to user
                await t.none(
                    `UPDATE users SET ${addressField} = $1, updated_at = NOW() WHERE id = $2`,
                    [addressId, userId],
                );
            }

            logger.info(`${address_type} address updated for user ${userId}`);
            return {
                message: `${address_type.toLowerCase()} address updated successfully`,
                address_id: addressId,
            };
        });
    }

    // ============================
    // PREFERENCES
    // ============================

    /**
     * Get user preferences
     * @param {string} userId - User UUID
     */
    static async getPreferences(userId) {
        let preferences = await db.oneOrNone(
            "SELECT * FROM user_preferences WHERE user_id = $1",
            [userId],
        );

        if (!preferences) {
            // Create default preferences
            preferences = await db.one(
                `
                INSERT INTO user_preferences (user_id)
                VALUES ($1)
                RETURNING *
            `,
                [userId],
            );
        }

        // Remove internal fields
        delete preferences.id;
        delete preferences.user_id;
        delete preferences.created_at;
        delete preferences.updated_at;

        return preferences;
    }

    /**
     * Update user preferences
     * @param {string} userId - User UUID
     * @param {Object} data - Preference fields to update
     */
    static async updatePreferences(userId, data) {
        const allowedFields = [
            "language",
            "currency",
            "notification_email",
            "notification_sms",
            "notification_push",
            "notification_due_reminder",
            "notification_payment_confirm",
            "notification_score_update",
            "notification_loan_updates",
            "notification_promotional",
            "dark_mode",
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
            throw ApiError.badRequest("No valid preferences to update");
        }

        values.push(userId);

        // Upsert preferences
        const setClause = Object.entries(updates)
            .map(([key, placeholder]) => `${key} = ${placeholder}`)
            .join(", ");

        const updateClause = Object.entries(updates)
            .map(([key, placeholder]) => `${key} = EXCLUDED.${key}`)
            .join(", ");

        // First ensure preferences exist
        await db.none(
            `
            INSERT INTO user_preferences (user_id)
            VALUES ($1)
            ON CONFLICT (user_id) DO NOTHING
        `,
            [userId],
        );

        // Then update
        await db.none(
            `
            UPDATE user_preferences 
            SET ${setClause}, updated_at = NOW()
            WHERE user_id = $${paramIndex}
        `,
            values,
        );

        const preferences = await this.getPreferences(userId);

        logger.info(`Preferences updated for user ${userId}`);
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
            "UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1",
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
            "UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1",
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
        const devices = await db.manyOrNone(
            `
            SELECT id, device_name, device_type, device_os, browser,
                   ip_address, is_trusted, is_active, last_active_at, created_at
            FROM user_devices
            WHERE user_id = $1
            ORDER BY last_active_at DESC NULLS LAST
        `,
            [userId],
        );

        return {devices};
    }

    /**
     * Trust a device
     * @param {string} userId - User UUID
     * @param {number} deviceId - Device ID
     */
    static async trustDevice(userId, deviceId) {
        const device = await db.oneOrNone(
            "UPDATE user_devices SET is_trusted = true, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING id, device_name",
            [deviceId, userId],
        );

        if (!device) {
            throw ApiError.notFound("Device not found");
        }

        logger.info(`Device ${deviceId} trusted for user ${userId}`);
        return {message: `Device "${device.device_name}" is now trusted`};
    }

    /**
     * Remove/untrust a device
     * @param {string} userId - User UUID
     * @param {number} deviceId - Device ID
     */
    static async removeDevice(userId, deviceId) {
        const device = await db.oneOrNone(
            "DELETE FROM user_devices WHERE id = $1 AND user_id = $2 RETURNING id, device_name",
            [deviceId, userId],
        );

        if (!device) {
            throw ApiError.notFound("Device not found");
        }

        logger.info(`Device ${deviceId} removed for user ${userId}`);
        return {message: `Device "${device.device_name}" removed successfully`};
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
            FROM user_sessions
            WHERE user_id = $1 AND is_active = true AND expires_at > NOW()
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
            "UPDATE user_sessions SET is_active = false WHERE id = $1 AND user_id = $2 RETURNING id",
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
                "UPDATE user_sessions SET is_active = false WHERE user_id = $1 AND id != $2 AND is_active = true",
                [userId, currentSessionId],
            );
        } else {
            result = await db.result(
                "UPDATE user_sessions SET is_active = false WHERE user_id = $1 AND is_active = true",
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
