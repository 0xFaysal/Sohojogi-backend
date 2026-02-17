/**
 * Admin User Management Service
 * ==============================
 * Business logic for admin management of platform users
 *
 * Features:
 * - A-USR-001: View Users [H]
 * - A-USR-002: User Details [H]
 * - A-USR-003: Create User [H]
 * - A-USR-004: Update User [M]
 * - A-USR-005: Reset Password [H]
 * - A-USR-006: Force Logout [M]
 * - A-USR-007: Delete User [L]
 * - A-USR-008: Verify NID [H]
 * - A-USR-009: Suspend User [H]
 * - A-USR-010: Unsuspend User [M]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const PasswordService = require("../../../services/password.service");
const emailService = require("../../../services/email.service");
const {generateCode, generateRandomString} = require("../../../utils/helpers");

class AdminUserService {
    /**
     * A-USR-001: Get paginated list of users with filters
     * @param {object} options - Query options
     * @returns {object} Users list with pagination
     */
    async getUsers(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            isVerified,
            creditScoreMin,
            creditScoreMax,
            sortBy = "created_at",
            sortOrder = "DESC",
            dateFrom,
            dateTo,
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        // Build WHERE conditions
        if (search) {
            conditions.push(`(
        u.first_name ILIKE $${paramIndex} OR 
        u.last_name ILIKE $${paramIndex} OR 
        u.email ILIKE $${paramIndex} OR 
        u.phone ILIKE $${paramIndex} OR 
        u.username ILIKE $${paramIndex} OR
        u.nid_number ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            conditions.push(`u.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (isVerified !== undefined) {
            if (isVerified === "nid") {
                conditions.push(`u.nid_verified = true`);
            } else if (isVerified === "email") {
                conditions.push(`u.email_verified = true`);
            } else if (isVerified === "phone") {
                conditions.push(`u.phone_verified = true`);
            } else if (isVerified === "all") {
                conditions.push(
                    `u.nid_verified = true AND u.email_verified = true AND u.phone_verified = true`,
                );
            } else if (isVerified === "none") {
                conditions.push(
                    `u.nid_verified = false AND u.email_verified = false AND u.phone_verified = false`,
                );
            }
        }

        if (creditScoreMin !== undefined) {
            conditions.push(`cs.score >= $${paramIndex}`);
            params.push(creditScoreMin);
            paramIndex++;
        }

        if (creditScoreMax !== undefined) {
            conditions.push(`cs.score <= $${paramIndex}`);
            params.push(creditScoreMax);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`u.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`u.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        // Exclude deleted users by default
        conditions.push(`u.deleted_at IS NULL`);

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort columns to prevent SQL injection
        const validSortColumns = [
            "created_at",
            "first_name",
            "last_name",
            "email",
            "status",
            "credit_score",
            "last_login",
        ];
        const safeSortBy = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeSortOrder =
            sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get users with credit score
        const users = await db.manyOrNone(
            `
      SELECT 
        u.id,
        u.username,
        u.email,
        u.phone,
        u.first_name,
        u.last_name,
        u.gender,
        u.profile_photo_url,
        u.status,
        u.nid_verified,
        u.email_verified,
        u.phone_verified,
        u.last_login,
        u.created_at,
        cs.score as credit_score,
        cs.tier as credit_tier,
        (SELECT COUNT(*) FROM dues WHERE user_id = u.id) as total_dues,
        (SELECT COUNT(*) FROM dues WHERE user_id = u.id AND status = 'ACTIVE') as active_dues,
        (SELECT COALESCE(SUM(current_amount), 0) FROM dues WHERE user_id = u.id AND status = 'ACTIVE') as pending_amount
      FROM users u
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      ${whereClause}
      ORDER BY ${safeSortBy === "credit_score" ? "cs.score" : "u." + safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        // Get total count
        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM users u
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }

    /**
     * A-USR-002: Get detailed user information
     * @param {string} userId - User UUID
     * @returns {object} Complete user profile
     */
    async getUserDetails(userId) {
        const user = await db.oneOrNone(
            `
      SELECT 
        u.*,
        cs.score as credit_score,
        cs.tier as credit_tier,
        cs.max_credit_limit,
        cs.updated_at as score_updated_at,
        pa.street_address as present_address_street,
        pa.area as present_address_area,
        pa.district as present_district,
        pa.division as present_division,
        pma.street_address as permanent_address_street,
        pma.area as permanent_address_area,
        pma.district as permanent_district,
        pma.division as permanent_division
      FROM users u
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      LEFT JOIN addresses pa ON u.present_address_id = pa.id
      LEFT JOIN addresses pma ON u.permanent_address_id = pma.id
      WHERE u.id = $1
    `,
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Get user statistics
        const stats = await db.one(
            `
      SELECT
        (SELECT COUNT(*) FROM dues WHERE user_id = $1) as total_dues,
        (SELECT COUNT(*) FROM dues WHERE user_id = $1 AND status = 'ACTIVE') as active_dues,
        (SELECT COUNT(*) FROM dues WHERE user_id = $1 AND status = 'PAID') as paid_dues,
        (SELECT COUNT(*) FROM dues WHERE user_id = $1 AND status = 'OVERDUE') as overdue_dues,
        (SELECT COALESCE(SUM(original_amount), 0) FROM dues WHERE user_id = $1) as total_due_amount,
        (SELECT COALESCE(SUM(paid_amount), 0) FROM dues WHERE user_id = $1) as total_paid_amount,
        (SELECT COALESCE(SUM(current_amount), 0) FROM dues WHERE user_id = $1 AND status IN ('ACTIVE', 'OVERDUE')) as outstanding_amount,
        (SELECT COUNT(*) FROM loans WHERE user_id = $1) as total_loans,
        (SELECT COUNT(*) FROM loans WHERE user_id = $1 AND status = 'ACTIVE') as active_loans,
        (SELECT COUNT(*) FROM user_sessions WHERE user_id = $1 AND is_active = true) as active_sessions,
        (SELECT COUNT(DISTINCT shop_id) FROM dues WHERE user_id = $1) as shops_used
    `,
            [userId],
        );

        // Get recent activity
        const recentActivity = await db.manyOrNone(
            `
      SELECT 'due' as type, d.id, d.original_amount as amount, d.status, d.created_at, s.shop_name
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      WHERE d.user_id = $1
      ORDER BY d.created_at DESC
      LIMIT 10
    `,
            [userId],
        );

        // Get user documents
        const documents = await db.manyOrNone(
            `
      SELECT id, document_type, file_path, verification_status, verified_at, rejection_reason, created_at
      FROM user_documents
      WHERE user_id = $1
      ORDER BY created_at DESC
    `,
            [userId],
        );

        // Get active sessions
        const sessions = await db.manyOrNone(
            `
      SELECT id, device_info, ip_address, user_agent, is_active, created_at, last_activity
      FROM user_sessions
      WHERE user_id = $1 AND is_active = true
      ORDER BY last_activity DESC
    `,
            [userId],
        );

        // Clean sensitive data
        delete user.password_hash;
        delete user.refresh_token;

        return {
            user,
            stats,
            recentActivity,
            documents,
            sessions,
        };
    }

    /**
     * A-USR-003: Create new user (admin-initiated)
     * @param {object} userData - User data
     * @param {string} adminId - Admin performing action
     * @returns {object} Created user
     */
    async createUser(userData, adminId) {
        const {
            email,
            phone,
            first_name,
            last_name,
            username,
            gender,
            date_of_birth,
            nid_number,
            send_welcome_email = true,
        } = userData;

        // Check for existing email
        const existingEmail = await db.oneOrNone(
            "SELECT id FROM users WHERE email = $1",
            [email.toLowerCase()],
        );
        if (existingEmail) {
            throw ApiError.conflict("Email already registered");
        }

        // Check for existing phone
        const existingPhone = await db.oneOrNone(
            "SELECT id FROM users WHERE phone = $1",
            [phone],
        );
        if (existingPhone) {
            throw ApiError.conflict("Phone number already registered");
        }

        // Check for existing username if provided
        if (username) {
            const existingUsername = await db.oneOrNone(
                "SELECT id FROM users WHERE username = $1",
                [username.toLowerCase()],
            );
            if (existingUsername) {
                throw ApiError.conflict("Username already taken");
            }
        }

        // Check NID if provided
        if (nid_number) {
            const existingNid = await db.oneOrNone(
                "SELECT id FROM users WHERE nid_number = $1",
                [nid_number],
            );
            if (existingNid) {
                throw ApiError.conflict("NID number already registered");
            }
        }

        // Generate temporary password
        const tempPassword = generateRandomString(12);
        const hashedPassword = await PasswordService.hashPassword(
            tempPassword,
            12,
        );

        // Generate referral code
        const referralCode = generateCode("REF", 8);

        // Generate QR code
        const qrCode = generateCode("QR", 20);

        const user = await db.one(
            `
      INSERT INTO users (
        email, phone, first_name, last_name, username, gender, date_of_birth,
        nid_number, password_hash, referral_code, qr_code, status,
        email_verified, phone_verified, terms_accepted, created_by_admin
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ACTIVE',
        true, true, true, $12
      ) RETURNING id, email, phone, first_name, last_name, username, status, created_at
    `,
            [
                email.toLowerCase(),
                phone,
                first_name,
                last_name,
                username?.toLowerCase() || null,
                gender || null,
                date_of_birth || null,
                nid_number || null,
                hashedPassword,
                referralCode,
                qrCode,
                adminId,
            ],
        );

        // Initialize credit score
        await db.none(
            `
      INSERT INTO credit_scores (user_id, score, tier, max_credit_limit)
      VALUES ($1, 300, 'POOR', 5000)
    `,
            [user.id],
        );

        // Create user preferences
        await db.none(
            `
      INSERT INTO user_preferences (user_id)
      VALUES ($1)
    `,
            [user.id],
        );

        // Send welcome email with temp password
        if (send_welcome_email) {
            try {
                await emailService.sendWelcomeEmail(
                    email,
                    first_name,
                    tempPassword,
                );
            } catch (error) {
                logger.error("Failed to send welcome email:", error);
            }
        }

        // Log admin action
        await this.logAdminAction(
            adminId,
            "CREATE_USER",
            "user",
            user.id,
            null,
            {
                email: user.email,
                phone: user.phone,
            },
        );

        logger.info(`Admin ${adminId} created user: ${user.id}`);

        return {
            user,
            temporaryPassword: send_welcome_email ? null : tempPassword,
        };
    }

    /**
     * A-USR-004: Update user information
     * @param {string} userId - User UUID
     * @param {object} updateData - Fields to update
     * @param {string} adminId - Admin performing action
     * @returns {object} Updated user
     */
    async updateUser(userId, updateData, adminId) {
        const user = await db.oneOrNone("SELECT * FROM users WHERE id = $1", [
            userId,
        ]);
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        const {
            first_name,
            last_name,
            username,
            gender,
            date_of_birth,
            nid_number,
            email_verified,
            phone_verified,
            nid_verified,
        } = updateData;

        const updates = [];
        const params = [];
        let paramIndex = 1;

        // Build dynamic update query
        if (first_name !== undefined) {
            updates.push(`first_name = $${paramIndex}`);
            params.push(first_name);
            paramIndex++;
        }

        if (last_name !== undefined) {
            updates.push(`last_name = $${paramIndex}`);
            params.push(last_name);
            paramIndex++;
        }

        if (username !== undefined) {
            // Check if username is taken
            const existing = await db.oneOrNone(
                "SELECT id FROM users WHERE username = $1 AND id != $2",
                [username.toLowerCase(), userId],
            );
            if (existing) {
                throw ApiError.conflict("Username already taken");
            }
            updates.push(`username = $${paramIndex}`);
            params.push(username.toLowerCase());
            paramIndex++;
        }

        if (gender !== undefined) {
            updates.push(`gender = $${paramIndex}`);
            params.push(gender);
            paramIndex++;
        }

        if (date_of_birth !== undefined) {
            updates.push(`date_of_birth = $${paramIndex}`);
            params.push(date_of_birth);
            paramIndex++;
        }

        if (nid_number !== undefined) {
            // Check if NID is taken
            const existing = await db.oneOrNone(
                "SELECT id FROM users WHERE nid_number = $1 AND id != $2",
                [nid_number, userId],
            );
            if (existing) {
                throw ApiError.conflict("NID already registered");
            }
            updates.push(`nid_number = $${paramIndex}`);
            params.push(nid_number);
            paramIndex++;
        }

        if (email_verified !== undefined) {
            updates.push(`email_verified = $${paramIndex}`);
            params.push(email_verified);
            paramIndex++;
        }

        if (phone_verified !== undefined) {
            updates.push(`phone_verified = $${paramIndex}`);
            params.push(phone_verified);
            paramIndex++;
        }

        if (nid_verified !== undefined) {
            updates.push(`nid_verified = $${paramIndex}`);
            params.push(nid_verified);
            paramIndex++;
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No fields to update");
        }

        updates.push(`updated_at = NOW()`);
        params.push(userId);

        const updatedUser = await db.one(
            `
      UPDATE users SET ${updates.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING id, email, phone, first_name, last_name, username, status, updated_at
    `,
            params,
        );

        // Log admin action
        await this.logAdminAction(
            adminId,
            "UPDATE_USER",
            "user",
            userId,
            user,
            updateData,
        );

        logger.info(`Admin ${adminId} updated user: ${userId}`);

        return {user: updatedUser};
    }

    /**
     * A-USR-005: Reset user password
     * @param {string} userId - User UUID
     * @param {string} adminId - Admin performing action
     * @param {boolean} sendEmail - Send password via email
     * @returns {object} Result with temp password
     */
    async resetUserPassword(userId, adminId, sendEmail = true) {
        const user = await db.oneOrNone(
            "SELECT id, email, first_name, status FROM users WHERE id = $1",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Generate new temporary password
        const tempPassword = generateRandomString(12);
        const hashedPassword = await PasswordService.hashPassword(
            tempPassword,
            12,
        );

        await db.none(
            `
      UPDATE users SET 
        password_hash = $1,
        password_changed_at = NOW(),
        must_change_password = true,
        updated_at = NOW()
      WHERE id = $2
    `,
            [hashedPassword, userId],
        );

        // Invalidate all sessions
        await db.none(
            `
      UPDATE user_sessions SET is_active = false, ended_at = NOW()
      WHERE user_id = $1 AND is_active = true
    `,
            [userId],
        );

        // Send password reset email
        if (sendEmail) {
            try {
                await emailService.sendPasswordReset(
                    user.email,
                    user.first_name,
                    tempPassword,
                );
            } catch (error) {
                logger.error("Failed to send password reset email:", error);
            }
        }

        // Log admin action
        await this.logAdminAction(
            adminId,
            "RESET_USER_PASSWORD",
            "user",
            userId,
        );

        logger.info(`Admin ${adminId} reset password for user: ${userId}`);

        return {
            message: "Password reset successfully",
            temporaryPassword: sendEmail ? null : tempPassword,
            emailSent: sendEmail,
        };
    }

    /**
     * A-USR-006: Force logout user (terminate all sessions)
     * @param {string} userId - User UUID
     * @param {string} adminId - Admin performing action
     * @returns {object} Result
     */
    async forceLogout(userId, adminId) {
        const user = await db.oneOrNone(
            "SELECT id, email FROM users WHERE id = $1",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        const result = await db.result(
            `
      UPDATE user_sessions SET is_active = false, ended_at = NOW()
      WHERE user_id = $1 AND is_active = true
    `,
            [userId],
        );

        // Log admin action
        await this.logAdminAction(
            adminId,
            "FORCE_LOGOUT_USER",
            "user",
            userId,
            null,
            {
                sessions_terminated: result.rowCount,
            },
        );

        logger.info(`Admin ${adminId} force logged out user: ${userId}`);

        return {
            message: "User logged out from all devices",
            sessionsTerminated: result.rowCount,
        };
    }

    /**
     * A-USR-007: Soft delete user
     * @param {string} userId - User UUID
     * @param {string} reason - Deletion reason
     * @param {string} adminId - Admin performing action
     * @returns {object} Result
     */
    async deleteUser(userId, reason, adminId) {
        const user = await db.oneOrNone(
            "SELECT id, email, phone, status FROM users WHERE id = $1 AND deleted_at IS NULL",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        // Check for active dues
        const activeDues = await db.one(
            "SELECT COUNT(*) as count FROM dues WHERE user_id = $1 AND status IN ($2, $3)",
            [userId, "ACTIVE", "OVERDUE"],
        );
        if (parseInt(activeDues.count) > 0) {
            throw ApiError.badRequest("Cannot delete user with active dues");
        }

        // Check for active loans
        const activeLoans = await db.one(
            "SELECT COUNT(*) as count FROM loans WHERE user_id = $1 AND status = $2",
            [userId, "ACTIVE"],
        );
        if (parseInt(activeLoans.count) > 0) {
            throw ApiError.badRequest("Cannot delete user with active loans");
        }

        await db.tx(async (t) => {
            // Soft delete user
            await t.none(
                `
        UPDATE users SET 
          deleted_at = NOW(),
          deleted_by = $2,
          deletion_reason = $3,
          status = 'DELETED',
          email = CONCAT(email, '_deleted_', $1),
          phone = CONCAT(phone, '_deleted_', $1)
        WHERE id = $1
      `,
                [userId, adminId, reason],
            );

            // Terminate all sessions
            await t.none(
                `
        UPDATE user_sessions SET is_active = false, ended_at = NOW()
        WHERE user_id = $1
      `,
                [userId],
            );
        });

        // Log admin action
        await this.logAdminAction(
            adminId,
            "DELETE_USER",
            "user",
            userId,
            user,
            {reason},
        );

        logger.info(`Admin ${adminId} deleted user: ${userId}`);

        return {message: "User deleted successfully"};
    }

    /**
     * A-USR-008: Verify user NID
     * @param {string} userId - User UUID
     * @param {boolean} verified - Verification result
     * @param {string} notes - Verification notes
     * @param {string} adminId - Admin performing action
     * @returns {object} Result
     */
    async verifyNID(userId, verified, notes, adminId) {
        const user = await db.oneOrNone(
            "SELECT id, email, first_name, nid_number, nid_verified FROM users WHERE id = $1",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (!user.nid_number) {
            throw ApiError.badRequest("User has not submitted NID");
        }

        await db.tx(async (t) => {
            // Update user NID verification status
            await t.none(
                `
        UPDATE users SET 
          nid_verified = $1,
          nid_verified_at = NOW(),
          nid_verified_by = $2,
          updated_at = NOW()
        WHERE id = $3
      `,
                [verified, adminId, userId],
            );

            // Update document status if exists
            await t.none(
                `
        UPDATE user_documents SET 
          verification_status = $1,
          verified_by = $2,
          verified_at = NOW(),
          rejection_reason = $3
        WHERE user_id = $4 AND document_type = 'NID'
      `,
                [
                    verified ? "VERIFIED" : "REJECTED",
                    adminId,
                    verified ? null : notes,
                    userId,
                ],
            );

            // Create notification
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message, data)
        VALUES ($1, 'NID_VERIFICATION', $2, $3, $4)
      `,
                [
                    userId,
                    verified ? "NID Verified!" : "NID Verification Failed",
                    verified
                        ? "Your NID has been verified successfully. You now have full access to all features."
                        : `Your NID verification was not successful. ${notes || "Please upload a clear image."}`,
                    JSON.stringify({verified, notes}),
                ],
            );

            // If verified, boost credit score
            if (verified) {
                await t.none(
                    `
          UPDATE credit_scores SET 
            score = LEAST(score + 50, 850),
            updated_at = NOW()
          WHERE user_id = $1
        `,
                    [userId],
                );
            }
        });

        // Send email notification
        try {
            if (verified) {
                await emailService.sendNIDVerified(user.email, user.first_name);
            } else {
                await emailService.sendNIDRejected(
                    user.email,
                    user.first_name,
                    notes,
                );
            }
        } catch (error) {
            logger.error("Failed to send NID verification email:", error);
        }

        // Log admin action
        await this.logAdminAction(adminId, "VERIFY_NID", "user", userId, null, {
            verified,
            notes,
        });

        logger.info(
            `Admin ${adminId} ${verified ? "verified" : "rejected"} NID for user: ${userId}`,
        );

        return {
            message: verified
                ? "NID verified successfully"
                : "NID verification rejected",
            verified,
        };
    }

    /**
     * A-USR-009: Suspend user
     * @param {string} userId - User UUID
     * @param {string} reason - Suspension reason
     * @param {number} durationDays - Suspension duration (0 = permanent)
     * @param {string} adminId - Admin performing action
     * @returns {object} Result
     */
    async suspendUser(userId, reason, durationDays, adminId) {
        const user = await db.oneOrNone(
            "SELECT id, email, first_name, status FROM users WHERE id = $1",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (user.status === "SUSPENDED") {
            throw ApiError.badRequest("User is already suspended");
        }

        const suspendedUntil =
            durationDays > 0
                ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000)
                : null;

        await db.tx(async (t) => {
            // Suspend user
            await t.none(
                `
        UPDATE users SET 
          status = 'SUSPENDED',
          suspension_reason = $2,
          suspended_at = NOW(),
          suspended_by = $3,
          suspended_until = $4,
          updated_at = NOW()
        WHERE id = $1
      `,
                [userId, reason, adminId, suspendedUntil],
            );

            // Terminate all sessions
            await t.none(
                `
        UPDATE user_sessions SET is_active = false, ended_at = NOW()
        WHERE user_id = $1 AND is_active = true
      `,
                [userId],
            );

            // Create notification
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message, data)
        VALUES ($1, 'ACCOUNT_SUSPENDED', 'Account Suspended', $2, $3)
      `,
                [
                    userId,
                    `Your account has been suspended. Reason: ${reason}`,
                    JSON.stringify({reason, suspended_until: suspendedUntil}),
                ],
            );
        });

        // Send email
        try {
            await emailService.sendAccountSuspended(
                user.email,
                user.first_name,
                reason,
                suspendedUntil,
            );
        } catch (error) {
            logger.error("Failed to send suspension email:", error);
        }

        // Log admin action
        await this.logAdminAction(
            adminId,
            "SUSPEND_USER",
            "user",
            userId,
            {status: user.status},
            {reason, durationDays},
        );

        logger.info(`Admin ${adminId} suspended user: ${userId}`);

        return {
            message: "User suspended successfully",
            suspendedUntil,
        };
    }

    /**
     * A-USR-010: Unsuspend user
     * @param {string} userId - User UUID
     * @param {string} adminId - Admin performing action
     * @returns {object} Result
     */
    async unsuspendUser(userId, adminId) {
        const user = await db.oneOrNone(
            "SELECT id, email, first_name, status FROM users WHERE id = $1",
            [userId],
        );
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        if (user.status !== "SUSPENDED") {
            throw ApiError.badRequest("User is not suspended");
        }

        await db.tx(async (t) => {
            // Unsuspend user
            await t.none(
                `
        UPDATE users SET 
          status = 'ACTIVE',
          suspension_reason = NULL,
          suspended_at = NULL,
          suspended_by = NULL,
          suspended_until = NULL,
          updated_at = NOW()
        WHERE id = $1
      `,
                [userId],
            );

            // Create notification
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message)
        VALUES ($1, 'ACCOUNT_REACTIVATED', 'Account Reactivated', 'Your account has been reactivated. You can now login and use the app.')
      `,
                [userId],
            );
        });

        // Send email
        try {
            await emailService.sendAccountReactivated(
                user.email,
                user.first_name,
            );
        } catch (error) {
            logger.error("Failed to send reactivation email:", error);
        }

        // Log admin action
        await this.logAdminAction(adminId, "UNSUSPEND_USER", "user", userId);

        logger.info(`Admin ${adminId} unsuspended user: ${userId}`);

        return {message: "User unsuspended successfully"};
    }

    /**
     * Get user activity timeline
     * @param {string} userId - User UUID
     * @param {object} options - Query options
     * @returns {object} Activity timeline
     */
    async getUserActivity(userId, options = {}) {
        const {page = 1, limit = 50, type} = options;
        const offset = (page - 1) * limit;

        const user = await db.oneOrNone("SELECT id FROM users WHERE id = $1", [
            userId,
        ]);
        if (!user) {
            throw ApiError.notFound("User not found");
        }

        let typeFilter = "";
        if (type) {
            typeFilter = `AND event_type = '${type}'`;
        }

        // Get unified activity from audit_trails
        const activities = await db.manyOrNone(
            `
      SELECT 
        id, event_type, description, metadata, ip_address, created_at
      FROM audit_trails
      WHERE entity_type = 'user' AND entity_id = $1 ${typeFilter}
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `,
            [userId, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM audit_trails
      WHERE entity_type = 'user' AND entity_id = $1 ${typeFilter}
    `,
            [userId],
        );

        return {
            activities,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.total),
                totalPages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get user statistics summary for admin dashboard
     * @returns {object} User statistics
     */
    async getUserStats() {
        const stats = await db.one(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL) as total_users,
        (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE' AND deleted_at IS NULL) as active_users,
        (SELECT COUNT(*) FROM users WHERE status = 'SUSPENDED' AND deleted_at IS NULL) as suspended_users,
        (SELECT COUNT(*) FROM users WHERE status = 'PENDING' AND deleted_at IS NULL) as pending_users,
        (SELECT COUNT(*) FROM users WHERE nid_verified = true AND deleted_at IS NULL) as nid_verified_users,
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '7 days' AND deleted_at IS NULL) as new_users_week,
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days' AND deleted_at IS NULL) as new_users_month,
        (SELECT COUNT(*) FROM users WHERE last_login >= NOW() - INTERVAL '24 hours') as active_today,
        (SELECT AVG(score) FROM credit_scores) as avg_credit_score
    `);

        // User growth over last 12 months
        const growth = await db.manyOrNone(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM users
      WHERE created_at >= NOW() - INTERVAL '12 months'
        AND deleted_at IS NULL
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month
    `);

        return {stats, growth};
    }

    /**
     * Log admin action for audit
     */
    async logAdminAction(
        adminId,
        action,
        targetType,
        targetId,
        oldValue = null,
        newValue = null,
    ) {
        try {
            await db.none(
                `
        INSERT INTO admin_audit_logs (admin_id, action_type, target_type, target_id, old_value, new_value)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
                [
                    adminId,
                    action,
                    targetType,
                    targetId,
                    oldValue ? JSON.stringify(oldValue) : null,
                    newValue ? JSON.stringify(newValue) : null,
                ],
            );
        } catch (error) {
            logger.error("Failed to log admin action:", error);
        }
    }
}

module.exports = new AdminUserService();
