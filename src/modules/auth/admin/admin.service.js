/**
 * Admin Authentication Service
 * Business logic for admin login and platform management
 * Note: Admins are pre-created by SUPER_ADMIN only
 */

const {db} = require("../../../config/database");
const config = require("../../../config");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const OtpService = require("../../../services/otp.service");
const TokenService = require("../../../services/token.service");
const PasswordService = require("../../../services/password.service");

// Security constants - Strictest for admins per Project_idea.md
const ADMIN_2FA_EXPIRY_MINUTES = 2; // 2 min (strictest)
const ADMIN_SESSION_HOURS = 2; // 2 hours (shortest)
const ADMIN_MAX_FAILED_ATTEMPTS = 3;
const ADMIN_LOCKOUT_MINUTES = 120; // 2 hour lockout

// Admin roles
const ADMIN_ROLES = {
    SUPER_ADMIN: "SUPER_ADMIN", // Full system access
    ADMIN: "ADMIN", // Manage shops, banks, disputes
    MODERATOR: "MODERATOR", // View-only + approve shops
};

class AdminService {
    // ============================
    // UTILITY METHODS
    // ============================

    static async hashPassword(password) {
        return PasswordService.hashPassword(password, 14); // Higher security for admins
    }

    static async comparePassword(password, hash) {
        return PasswordService.comparePassword(password, hash);
    }

    static generateAccessToken(payload) {
        return TokenService.generateAccessToken(
            {...payload, entity_type: "ADMIN"},
            "10m"
        );
    }

    static generateRefreshToken(payload) {
        return TokenService.generateRefreshToken(
            {...payload, entity_type: "ADMIN"},
            `${ADMIN_SESSION_HOURS}h`
        );
    }

    static hashToken(token) {
        return TokenService.hashToken(token);
    }

    // ============================
    // ADMIN LOGIN
    // ============================

    /**
     * Admin Login - Step 1: Validate credentials
     */
    static async login(loginData, ip, userAgent) {
        const {email, password, device_info} = loginData;

        // Find admin by email only (no phone login for admins)
        const admin = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, password_hash, role,
                    is_active, failed_login_attempts, lockout_until
             FROM admins WHERE email = $1`,
            [email.toLowerCase()]
        );

        if (!admin) {
            // Log failed attempt for security monitoring
            await this.logSecurityEvent(
                null,
                "LOGIN_FAILED_UNKNOWN_EMAIL",
                ip,
                {email}
            );
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (admin.lockout_until && new Date(admin.lockout_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(admin.lockout_until) - new Date()) / 60000
            );
            await this.logSecurityEvent(admin.id, "LOGIN_BLOCKED_LOCKOUT", ip);
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(
            password,
            admin.password_hash
        );
        if (!isValidPassword) {
            await db.none(
                `UPDATE admins 
                 SET failed_login_attempts = failed_login_attempts + 1,
                     lockout_until = CASE 
                         WHEN failed_login_attempts + 1 >= $2 
                         THEN NOW() + INTERVAL '${ADMIN_LOCKOUT_MINUTES} minutes'
                         ELSE lockout_until 
                     END
                 WHERE id = $1`,
                [admin.id, ADMIN_MAX_FAILED_ATTEMPTS]
            );

            await this.logSecurityEvent(
                admin.id,
                "LOGIN_FAILED_WRONG_PASSWORD",
                ip
            );
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if admin is active
        if (!admin.is_active) {
            await this.logSecurityEvent(admin.id, "LOGIN_BLOCKED_INACTIVE", ip);
            throw ApiError.forbidden(
                "Account is deactivated. Contact super admin."
            );
        }

        // Reset failed attempts
        await db.none(
            "UPDATE admins SET failed_login_attempts = 0, lockout_until = NULL WHERE id = $1",
            [admin.id]
        );

        // Generate and send 2FA OTP using OtpService (Strict 2 min expiry)
        const sendResult = await OtpService.sendOtp({
            entityType: "ADMIN",
            entityId: admin.id,
            sentTo: admin.email,
            purpose: "LOGIN_2FA",
            channel: "EMAIL",
            name: `${admin.first_name} ${admin.last_name}`,
            expiryMinutes: ADMIN_2FA_EXPIRY_MINUTES,
        });

        await this.logSecurityEvent(admin.id, "LOGIN_2FA_SENT", ip);

        logger.info(`Admin login 2FA sent: ${admin.id} (${admin.role})`);

        return {
            message: "2FA code sent to your email",
            admin_id: admin.id,
            requires_2fa: true,
            otp_expires_in: sendResult.expires_in,
        };
    }

    /**
     * Admin Login - Step 2: Verify OTP
     * Renamed from verify2FA to verifyOtp for consistency
     */
    static async verifyOtp(verifyData, ip, userAgent) {
        const {identifier, otp, purpose} = verifyData;
        const admin_id = identifier; // Admin service identifier is admin_id

        const admin = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, role, permissions, is_active
             FROM admins WHERE id = $1 AND is_active = true`, // status is usually ACTIVE, but schema has status VARCHAR
            [admin_id]
        );

        // Actually schema has 'status' column, default 'ACTIVE'
        // Let's use status check if possible, matching schema
        // But for now, ensuring ID check is enough if status check was done in login step

        if (!admin) {
            throw ApiError.notFound("Admin not found or inactive");
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "ADMIN",
            entityId: admin_id,
            otpCode: otp,
            purpose: purpose || "LOGIN_2FA",
        });

        // Create session
        const sessionToken = TokenService.generateRandomToken(32);
        const hashedSessionToken = this.hashToken(sessionToken);
        const expiresAt = new Date(
            Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000
        );

        await db.none(
            `INSERT INTO admin_sessions (id, admin_id, ip_address, user_agent, expires_at)
             VALUES ($1, $2, $3, $4, $5)`,
            [hashedSessionToken, admin_id, ip, userAgent, expiresAt]
        );

        // Generate tokens
        const tokenPayload = {
            admin_id: admin.id,
            email: admin.email,
            role: admin.role,
            name: `${admin.first_name} ${admin.last_name}`,
        };

        const accessToken = this.generateAccessToken(tokenPayload);
        const refreshToken = this.generateRefreshToken(tokenPayload);

        // Update last login
        await db.none(
            "UPDATE admins SET last_login = NOW(), login_count = COALESCE(login_count, 0) + 1 WHERE id = $1",
            [admin_id]
        );

        await this.logSecurityEvent(admin_id, "LOGIN_SUCCESS", ip);

        logger.info(`Admin logged in: ${admin_id} (${admin.role})`);

        return {
            verified: true,
            message: "Login successful",
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 600, // 10 minutes
            admin: {
                id: admin.id,
                name: `${admin.first_name} ${admin.last_name}`,
                email: admin.email,
                role: admin.role,
            },
        };
    }

    /**
     * Resend OTP
     */
    static async resendOtp(identifier, purpose = "LOGIN") {
        const admin = await db.oneOrNone(
            `SELECT id, first_name, last_name, email FROM admins WHERE id = $1`,
            [identifier]
        );
        if (!admin) throw ApiError.notFound("Admin not found");

        const sendResult = await OtpService.sendOtp({
            entityType: "ADMIN",
            entityId: admin.id,
            sentTo: admin.email,
            purpose: "LOGIN_2FA", // Admin mainly uses this
            channel: "EMAIL",
            name: `${admin.first_name} ${admin.last_name}`,
            expiryMinutes: ADMIN_2FA_EXPIRY_MINUTES,
        });

        return {
            sent: true,
            message: "OTP resent successfully",
            expires_in: sendResult.expires_in,
        };
    }

    // ============================
    // SECURITY LOGGING
    // ============================

    static async logSecurityEvent(adminId, eventType, ip, details = null) {
        try {
            await db.none(
                `INSERT INTO admin_audit_logs (admin_id, action_type, target_type, ip_address, description, created_at)
                 VALUES ($1, $2, 'SYSTEM', $3, $4, NOW())`,
                [
                    adminId,
                    eventType.substring(0, 15), // Truncate to match VARCHAR(15)
                    ip,
                    details ? JSON.stringify(details) : null,
                ]
            );
        } catch (error) {
            logger.error("Failed to log admin security event:", error);
        }
    }

    // ============================
    // PASSWORD MANAGEMENT
    // ============================

    static async changePassword(adminId, passwordData, ip) {
        const {current_password, new_password} = passwordData;

        const admin = await db.oneOrNone(
            "SELECT id, password_hash FROM admins WHERE id = $1",
            [adminId]
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found");
        }

        const isValidPassword = await this.comparePassword(
            current_password,
            admin.password_hash
        );
        if (!isValidPassword) {
            throw ApiError.unauthorized("Current password is incorrect");
        }

        const hashedPassword = await this.hashPassword(new_password);

        await db.tx(async (t) => {
            await t.none("UPDATE admins SET password_hash = $1 WHERE id = $2", [
                hashedPassword,
                adminId,
            ]);
            // Invalidate all sessions for security
            await t.none("DELETE FROM admin_sessions WHERE admin_id = $1", [
                adminId,
            ]);
        });

        await this.logSecurityEvent(adminId, "PASSWORD_CHANGED", ip);

        logger.info(`Admin password changed: ${adminId}`);

        return {
            message: "Password changed successfully. Please login again.",
        };
    }

    // ============================
    // TOKEN REFRESH
    // ============================

    static async refreshToken(refreshToken) {
        // Verify using shared service
        const decoded = TokenService.verifyRefreshToken(refreshToken);

        if (decoded.entity_type !== "ADMIN") {
            throw ApiError.unauthorized("Invalid token type");
        }

        const admin = await db.oneOrNone(
            "SELECT id, first_name, last_name, email, role, is_active FROM admins WHERE id = $1",
            [decoded.admin_id]
        );

        if (!admin) {
            throw ApiError.unauthorized("Admin not found");
        }

        if (!admin.is_active) {
            throw ApiError.forbidden("Admin account is deactivated");
        }

        const accessToken = this.generateAccessToken({
            admin_id: admin.id,
            email: admin.email,
            role: admin.role,
            name: `${admin.first_name} ${admin.last_name}`,
        });

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 600, // 10 minutes
        };
    }

    // ============================
    // LOGOUT
    // ============================

    static async logout(adminId, refreshToken, ip) {
        // Invalidate all sessions for this admin
        await db.none(
            "UPDATE admin_sessions SET is_active = FALSE WHERE admin_id = $1",
            [adminId]
        );

        await this.logSecurityEvent(adminId, "LOGOUT", ip);

        return {message: "Logged out successfully"};
    }

    // ============================
    // SESSION MANAGEMENT
    // ============================

    /**
     * Get all active sessions for an admin
     */
    static async getSessions(adminId) {
        const sessions = await db.manyOrNone(
            `SELECT id, device_info, ip_address, user_agent, created_at, last_activity
             FROM admin_sessions
             WHERE admin_id = $1 AND is_active = TRUE AND expires_at > NOW()
             ORDER BY last_activity DESC`,
            [adminId]
        );

        return {sessions};
    }

    /**
     * Revoke a specific session
     */
    static async revokeSession(adminId, sessionId, ip) {
        const result = await db.result(
            "DELETE FROM admin_sessions WHERE id = $1 AND admin_id = $2",
            [sessionId, adminId]
        );

        if (result.rowCount === 0) {
            throw ApiError.notFound("Session not found");
        }

        await this.logSecurityEvent(adminId, "SESSION_REVOKED", ip, {
            session_id: sessionId,
        });

        return {message: "Session revoked successfully"};
    }

    // ============================
    // ADMIN MANAGEMENT (Super Admin Only)
    // ============================

    /**
     * Create new admin (SUPER_ADMIN only)
     */
    static async createAdmin(adminData, createdBy, ip) {
        const {first_name, last_name, email, phone, role, password} = adminData;

        // Check if email exists
        const existing = await db.oneOrNone(
            "SELECT id FROM admins WHERE email = $1",
            [email.toLowerCase()]
        );

        if (existing) {
            throw ApiError.conflict("Email already registered");
        }

        const hashedPassword = await this.hashPassword(password);

        const newAdmin = await db.one(
            `INSERT INTO admins (first_name, last_name, email, phone, role, password_hash, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, first_name, last_name, email, role, created_at`,
            [
                first_name,
                last_name,
                email.toLowerCase(),
                phone,
                role,
                hashedPassword,
                createdBy,
            ]
        );

        await this.logSecurityEvent(createdBy, "ADMIN_CREATED", ip, {
            new_admin_id: newAdmin.id,
            role,
        });

        logger.info(
            `New admin created: ${newAdmin.id} (${role}) by ${createdBy}`
        );

        return {
            message: "Admin created successfully",
            admin: newAdmin,
        };
    }

    /**
     * Get all admins (SUPER_ADMIN only)
     */
    static async getAdminList(requestingAdminRole) {
        if (requestingAdminRole !== ADMIN_ROLES.SUPER_ADMIN) {
            throw ApiError.forbidden("Only super admins can view admin list");
        }

        const admins = await db.manyOrNone(
            `SELECT id, first_name, last_name, email, phone, role, is_active, 
                    last_login, login_count, created_at
             FROM admins ORDER BY created_at DESC`
        );

        return {admins};
    }

    /**
     * Update admin (SUPER_ADMIN only)
     */
    static async updateAdmin(adminId, updateData, updatedBy, ip) {
        const admin = await db.oneOrNone(
            "SELECT id, role FROM admins WHERE id = $1",
            [adminId]
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found");
        }

        // Prevent modifying self's role or active status
        if (
            adminId === updatedBy &&
            (updateData.role || updateData.is_active !== undefined)
        ) {
            throw ApiError.forbidden(
                "Cannot modify your own role or active status"
            );
        }

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (updateData.first_name) {
            updates.push(`first_name = $${paramIndex++}`);
            values.push(updateData.first_name);
        }
        if (updateData.last_name) {
            updates.push(`last_name = $${paramIndex++}`);
            values.push(updateData.last_name);
        }
        if (updateData.phone) {
            updates.push(`phone = $${paramIndex++}`);
            values.push(updateData.phone);
        }
        if (updateData.role) {
            updates.push(`role = $${paramIndex++}`);
            values.push(updateData.role);
        }
        if (updateData.is_active !== undefined) {
            updates.push(`is_active = $${paramIndex++}`);
            values.push(updateData.is_active);
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No updates provided");
        }

        updates.push(`updated_at = NOW()`);
        values.push(adminId);

        const updatedAdmin = await db.one(
            `UPDATE admins SET ${updates.join(", ")} 
             WHERE id = $${paramIndex}
             RETURNING id, first_name, last_name, email, role, is_active`,
            values
        );

        await this.logSecurityEvent(updatedBy, "ADMIN_UPDATED", ip, {
            target_admin_id: adminId,
            updates: updateData,
        });

        return {
            message: "Admin updated successfully",
            admin: updatedAdmin,
        };
    }

    // ============================
    // SHOP APPROVAL
    // ============================

    /**
     * Get pending shop approvals
     */
    static async getPendingShops(page = 1, limit = 20) {
        const offset = (page - 1) * limit;

        const shops = await db.manyOrNone(
            `SELECT s.id, s.shop_name, s.shop_email, s.shop_phone, 
                    s.trade_license_no, s.status, s.created_at,
                    st.type_name as shop_type,
                    u.first_name as owner_first_name, u.last_name as owner_last_name
             FROM shops s
             JOIN shop_types st ON st.id = s.shop_type_id
             JOIN users u ON u.id = s.owner_id
             WHERE s.status = 'EMAIL_VERIFIED' AND s.email_verified = true
             ORDER BY s.created_at ASC
             LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        const total = await db.one(
            "SELECT COUNT(*) as count FROM shops WHERE status = 'EMAIL_VERIFIED' AND email_verified = true"
        );

        return {
            shops,
            pagination: {
                page,
                limit,
                total: parseInt(total.count),
                pages: Math.ceil(parseInt(total.count) / limit),
            },
        };
    }

    /**
     * Approve or reject shop
     */
    static async approveShop(shopId, action, rejectionReason, adminId, ip) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, owner_id, status FROM shops WHERE id = $1",
            [shopId]
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status !== "EMAIL_VERIFIED") {
            throw ApiError.badRequest(
                `Shop is already ${shop.status.toLowerCase()}`
            );
        }

        const newStatus = action === "APPROVE" ? "ACTIVE" : "REJECTED";

        await db.tx(async (t) => {
            await t.none(
                `UPDATE shops SET 
                    status = $1, 
                    approved_by = $2, 
                    approved_at = NOW(),
                    rejection_reason = $3
                 WHERE id = $4`,
                [newStatus, adminId, rejectionReason || null, shopId]
            );

            // Create notification for shop owner
            await t.none(
                `INSERT INTO notifications (user_id, type, title, message)
                 VALUES ($1, 'SHOP_STATUS', $2, $3)`,
                [
                    shop.owner_id,
                    action === "APPROVE"
                        ? "Shop Approved!"
                        : "Shop Registration Rejected",
                    action === "APPROVE"
                        ? `Your shop "${shop.shop_name}" has been approved. You can now login and start using SOHOJOGI!`
                        : `Your shop "${shop.shop_name}" registration was rejected. Reason: ${rejectionReason}`,
                ]
            );
        });

        // Send email notification
        if (action === "APPROVE") {
            await emailService.sendShopApproved(
                shop.shop_email,
                shop.shop_name
            );
        } else {
            await emailService.sendShopRejected(
                shop.shop_email,
                shop.shop_name,
                rejectionReason
            );
        }

        await this.logSecurityEvent(adminId, `SHOP_${action}D`, ip, {
            shop_id: shopId,
            shop_name: shop.shop_name,
        });

        logger.info(
            `Shop ${action.toLowerCase()}d: ${shopId} by admin ${adminId}`
        );

        return {
            message: `Shop ${action.toLowerCase()}d successfully`,
            shop: {
                id: shopId,
                shop_name: shop.shop_name,
                status: newStatus,
            },
        };
    }

    // ============================
    // BANK CREATION
    // ============================

    /**
     * Create bank (SUPER_ADMIN only)
     */
    static async createBank(bankData, adminId, ip) {
        const {
            bank_name,
            bank_code,
            bank_email,
            bank_phone,
            password,
            website,
            description,
            min_loan_amount,
            max_loan_amount,
            interest_rate,
            processing_fee,
            late_payment_fee,
            min_credit_score,
        } = bankData;

        // Check if bank code or email exists
        const existingCode = await db.oneOrNone(
            "SELECT id FROM banks WHERE bank_code = $1",
            [bank_code.toUpperCase()]
        );
        if (existingCode) {
            throw ApiError.conflict("Bank code already exists");
        }

        const existingEmail = await db.oneOrNone(
            "SELECT id FROM banks WHERE bank_email = $1",
            [bank_email.toLowerCase()]
        );
        if (existingEmail) {
            throw ApiError.conflict("Bank email already registered");
        }

        const hashedPassword = await this.hashPassword(password);

        const bank = await db.one(
            `INSERT INTO banks (
                bank_name, bank_code, bank_email, bank_phone, password_hash,
                website, description, status,
                min_loan_amount, max_loan_amount, interest_rate,
                processing_fee, late_payment_fee, min_credit_score,
                created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'ACTIVE', $8, $9, $10, $11, $12, $13, $14)
            RETURNING id, bank_name, bank_code, bank_email, status, created_at`,
            [
                bank_name,
                bank_code.toUpperCase(),
                bank_email.toLowerCase(),
                bank_phone,
                hashedPassword,
                website || null,
                description || null,
                min_loan_amount,
                max_loan_amount,
                interest_rate,
                processing_fee || 0,
                late_payment_fee || 0,
                min_credit_score || 300,
                adminId,
            ]
        );

        await this.logSecurityEvent(adminId, "BANK_CREATED", ip, {
            bank_id: bank.id,
            bank_name,
        });

        // Send welcome email to bank with credentials
        await emailService.sendBankWelcome(bank_email, bank_name, password);

        logger.info(`Bank created: ${bank.id} by admin ${adminId}`);

        return {
            message: "Bank created successfully",
            bank,
        };
    }

    // ============================
    // ADMIN PROFILE
    // ============================

    static async getProfile(adminId) {
        const admin = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, phone, role, 
                    is_active, last_login, login_count, created_at
             FROM admins WHERE id = $1`,
            [adminId]
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found");
        }

        return {admin};
    }

    /**
     * Get admin audit logs
     */
    static async getAuditLogs(adminId, page = 1, limit = 50) {
        const offset = (page - 1) * limit;

        const logs = await db.manyOrNone(
            `SELECT action_type as event_type, ip_address, description as details, created_at
             FROM admin_audit_logs 
             WHERE admin_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [adminId, limit, offset]
        );

        const total = await db.one(
            "SELECT COUNT(*) as count FROM admin_audit_logs WHERE admin_id = $1",
            [adminId]
        );

        return {
            logs,
            pagination: {
                page,
                limit,
                total: parseInt(total.count),
                pages: Math.ceil(parseInt(total.count) / limit),
            },
        };
    }

    /**
     * Get platform dashboard stats
     */
    static async getDashboardStats() {
        const stats = await db.one(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE is_active = true) as total_users,
                (SELECT COUNT(*) FROM shops WHERE status = 'ACTIVE') as active_shops,
                (SELECT COUNT(*) FROM shops WHERE status = 'PENDING') as pending_shops,
                (SELECT COUNT(*) FROM banks WHERE status = 'ACTIVE') as active_banks,
                (SELECT COUNT(*) FROM due_records WHERE status = 'PENDING') as pending_dues,
                (SELECT COALESCE(SUM(amount), 0) FROM due_records WHERE status = 'PENDING') as total_pending_amount,
                (SELECT COUNT(*) FROM loan_applications WHERE status = 'PENDING') as pending_loans
        `);

        return {stats};
    }
}

module.exports = AdminService;
