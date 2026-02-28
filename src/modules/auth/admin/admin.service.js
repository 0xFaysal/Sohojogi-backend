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
            "10m",
        );
    }

    static generateRefreshToken(payload) {
        return TokenService.generateRefreshToken(
            {...payload, entity_type: "ADMIN"},
            `${ADMIN_SESSION_HOURS}h`,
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
        const {email, password, device_info, location} = loginData;

        // Find admin by email only (no phone login for admins)
        const admin = await db.oneOrNone(
            `SELECT a.id, a.username, a.full_name, a.email, a.password_hash, a.role,
                    a.status, al.failed_attempts, al.locked_until
             FROM admins a
             LEFT JOIN account_lockouts al ON al.entity_type = 'ADMIN' AND al.entity_id = a.id
             WHERE a.email = $1`,
            [email.toLowerCase()],
        );

        if (!admin) {
            // Log failed attempt for security monitoring
            await this.logSecurityEvent(
                null,
                "LOGIN_FAILED_UNKNOWN_EMAIL",
                ip,
                {email},
            );
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if account is locked
        if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
            const remainingMinutes = Math.ceil(
                (new Date(admin.locked_until) - new Date()) / 60000,
            );
            await this.logSecurityEvent(admin.id, "LOGIN_BLOCKED_LOCKOUT", ip);
            throw ApiError.forbidden(
                `Account is locked. Try again in ${remainingMinutes} minutes.`,
            );
        }

        // Verify password
        const isValidPassword = await this.comparePassword(
            password,
            admin.password_hash,
        );
        if (!isValidPassword) {
            await db.none(
                `INSERT INTO account_lockouts (entity_type, entity_id, failed_attempts, locked_until, last_failed_at, updated_at)
                 VALUES ('ADMIN', $1, 1,
                   CASE WHEN 1 >= $2 THEN NOW() + INTERVAL '${ADMIN_LOCKOUT_MINUTES} minutes' ELSE NULL END,
                   NOW(), NOW())
                 ON CONFLICT (entity_type, entity_id) DO UPDATE SET
                   failed_attempts = account_lockouts.failed_attempts + 1,
                   locked_until    = CASE
                     WHEN account_lockouts.failed_attempts + 1 >= $2
                     THEN NOW() + INTERVAL '${ADMIN_LOCKOUT_MINUTES} minutes'
                     ELSE account_lockouts.locked_until
                   END,
                   last_failed_at  = NOW(),
                   updated_at      = NOW()`,
                [admin.id, ADMIN_MAX_FAILED_ATTEMPTS],
            );

            await this.logSecurityEvent(
                admin.id,
                "LOGIN_FAILED_WRONG_PASSWORD",
                ip,
            );
            throw ApiError.unauthorized("Invalid credentials");
        }

        // Check if admin is active
        if (admin.status !== "ACTIVE") {
            await this.logSecurityEvent(admin.id, "LOGIN_BLOCKED_INACTIVE", ip);
            throw ApiError.forbidden(
                "Account is deactivated. Contact super admin.",
            );
        }

        // Reset failed attempts
        await db.none(
            "DELETE FROM account_lockouts WHERE entity_type = 'ADMIN' AND entity_id = $1",
            [admin.id],
        );

        // Generate and send 2FA OTP using OtpService (Strict 2 min expiry)
        const sendResult = await OtpService.sendOtp({
            entityType: "ADMIN",
            entityId: admin.id,
            sentTo: admin.email,
            purpose: "2FA",
            channel: "EMAIL",
            name: admin.full_name,
            expiryMinutes: ADMIN_2FA_EXPIRY_MINUTES,
        });

        await this.logSecurityEvent(admin.id, "LOGIN_2FA_SENT", ip);

        logger.info(`Admin login 2FA sent: ${admin.id} (${admin.role})`);

        // Store GPS location for this login attempt
        if (
            location &&
            location.latitude !== undefined &&
            location.longitude !== undefined
        ) {
            try {
                await db.none(
                    `INSERT INTO gps_locations (actor_type, actor_id, latitude, longitude, accuracy, source)
                     VALUES ('ADMIN', $1, $2, $3, $4, 'GPS')`,
                    [
                        admin.id,
                        location.latitude,
                        location.longitude,
                        location.accuracy || null,
                    ],
                );
            } catch (gpsError) {
                logger.error(
                    `Failed to store GPS location for admin ${admin.id}:`,
                    gpsError.message,
                );
            }
        }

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
            `SELECT id, username, full_name, email, role, permissions, status
             FROM admins WHERE id = $1 AND status = 'ACTIVE'`,
            [admin_id],
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found or inactive");
        }

        // Verify OTP using shared service
        await OtpService.verifyOtp({
            entityType: "ADMIN",
            entityId: admin_id,
            otpCode: otp,
            purpose: purpose || "2FA",
        });

        // Create session
        const sessionToken = TokenService.generateRandomToken(32);
        const hashedSessionToken = this.hashToken(sessionToken);
        const expiresAt = new Date(
            Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000,
        );

        await db.none(
            `INSERT INTO sessions (id, actor_type, actor_id, ip_address, user_agent, expires_at)
             VALUES ($1, 'ADMIN', $2, $3, $4, $5)`,
            [hashedSessionToken, admin_id, ip, userAgent, expiresAt],
        );

        // Generate tokens
        const tokenPayload = {
            admin_id: admin.id,
            email: admin.email,
            role: admin.role,
            name: admin.full_name,
        };

        const accessToken = this.generateAccessToken(tokenPayload);
        const refreshToken = this.generateRefreshToken(tokenPayload);

        // Update last login
        await db.none("UPDATE admins SET last_login = NOW() WHERE id = $1", [
            admin_id,
        ]);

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
                name: admin.full_name,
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
            `SELECT id, full_name, email FROM admins WHERE id = $1`,
            [identifier],
        );
        if (!admin) throw ApiError.notFound("Admin not found");

        const sendResult = await OtpService.sendOtp({
            entityType: "ADMIN",
            entityId: admin.id,
            sentTo: admin.email,
            purpose: "2FA",
            channel: "EMAIL",
            name: admin.full_name,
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
                `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, ip_address, reason, created_at)
                 VALUES ('ADMIN', $1, $2, 'ADMIN', $3, $4, NOW())`,
                [
                    adminId,
                    eventType,
                    ip,
                    details ? JSON.stringify(details) : null,
                ],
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
            [adminId],
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found");
        }

        const isValidPassword = await this.comparePassword(
            current_password,
            admin.password_hash,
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
            await t.none(
                "DELETE FROM sessions WHERE actor_type = 'ADMIN' AND actor_id = $1",
                [adminId],
            );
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
            "SELECT id, full_name, email, role, status FROM admins WHERE id = $1",
            [decoded.admin_id],
        );

        if (!admin) {
            throw ApiError.unauthorized("Admin not found");
        }

        if (admin.status !== "ACTIVE") {
            throw ApiError.forbidden("Admin account is deactivated");
        }

        const accessToken = this.generateAccessToken({
            admin_id: admin.id,
            email: admin.email,
            role: admin.role,
            name: admin.full_name,
        });

        return {
            access_token: accessToken,
            token_type: "Bearer",
            expires_in: 600, // 10 minutes
            user: {
                id: admin.id,
                name: admin.full_name,
                email: admin.email,
                role: admin.role,
            },
        };
    }

    // ============================
    // LOGOUT
    // ============================

    static async logout(adminId, refreshToken, ip) {
        // Invalidate all sessions for this admin
        await db.none(
            "UPDATE sessions SET is_active = FALSE WHERE actor_type = 'ADMIN' AND actor_id = $1",
            [adminId],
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
             FROM sessions
             WHERE actor_type = 'ADMIN' AND actor_id = $1 AND is_active = TRUE AND expires_at > NOW()
             ORDER BY last_activity DESC`,
            [adminId],
        );

        return {sessions};
    }

    /**
     * Revoke a specific session
     */
    static async revokeSession(adminId, sessionId, ip) {
        const result = await db.result(
            "DELETE FROM sessions WHERE id = $1 AND actor_type = 'ADMIN' AND actor_id = $2",
            [sessionId, adminId],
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
        const {full_name, username, email, phone, role, password} = adminData;

        // Check if email exists
        const existing = await db.oneOrNone(
            "SELECT id FROM admins WHERE email = $1",
            [email.toLowerCase()],
        );

        if (existing) {
            throw ApiError.conflict("Email already registered");
        }

        // Check if username exists
        const existingUsername = await db.oneOrNone(
            "SELECT id FROM admins WHERE username = $1",
            [username.toLowerCase()],
        );

        if (existingUsername) {
            throw ApiError.conflict("Username already taken");
        }

        const hashedPassword = await this.hashPassword(password);

        const newAdmin = await db.one(
            `INSERT INTO admins (username, full_name, email, phone, role, password_hash, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, username, full_name, email, role, created_at`,
            [
                username.toLowerCase(),
                full_name,
                email.toLowerCase(),
                phone,
                role,
                hashedPassword,
                createdBy,
            ],
        );

        await this.logSecurityEvent(createdBy, "ADMIN_CREATED", ip, {
            new_admin_id: newAdmin.id,
            role,
        });

        logger.info(
            `New admin created: ${newAdmin.id} (${role}) by ${createdBy}`,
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
            `SELECT id, username, full_name, email, phone, role, status, 
                    last_login, created_at
             FROM admins ORDER BY created_at DESC`,
        );

        return {admins};
    }

    /**
     * Update admin (SUPER_ADMIN only)
     */
    static async updateAdmin(adminId, updateData, updatedBy, ip) {
        const admin = await db.oneOrNone(
            "SELECT id, role FROM admins WHERE id = $1",
            [adminId],
        );

        if (!admin) {
            throw ApiError.notFound("Admin not found");
        }

        // Prevent modifying self's role or active status
        if (
            adminId === updatedBy &&
            (updateData.role || updateData.status !== undefined)
        ) {
            throw ApiError.forbidden(
                "Cannot modify your own role or active status",
            );
        }

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (updateData.full_name) {
            updates.push(`full_name = $${paramIndex++}`);
            values.push(updateData.full_name);
        }
        if (updateData.phone) {
            updates.push(`phone = $${paramIndex++}`);
            values.push(updateData.phone);
        }
        if (updateData.role) {
            updates.push(`role = $${paramIndex++}`);
            values.push(updateData.role);
        }
        if (updateData.status) {
            updates.push(`status = $${paramIndex++}`);
            values.push(updateData.status);
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No updates provided");
        }

        updates.push(`updated_at = NOW()`);
        values.push(adminId);

        const updatedAdmin = await db.one(
            `UPDATE admins SET ${updates.join(", ")} 
             WHERE id = $${paramIndex}
             RETURNING id, username, full_name, email, role, status`,
            values,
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
            `SELECT s.id, s.shop_code, s.shop_name, s.shop_email, s.shop_phone, 
                    s.trade_license_no, s.tin_number, s.shop_logo, s.status, 
                    s.email_verified, s.created_at,
                    st.type_name as shop_type,
                    u.first_name as owner_first_name, u.last_name as owner_last_name,
                    u.email as owner_email, u.phone as owner_phone,
                    s.address_division AS division,
                    s.address_district AS district,
                    s.address_thana    AS thana
             FROM shops s
             JOIN shop_types st ON st.id = s.shop_type_id
             JOIN users u ON u.id = s.owner_id
             WHERE s.status = 'EMAIL_VERIFIED' AND s.email_verified = true
             ORDER BY s.created_at ASC
             LIMIT $1 OFFSET $2`,
            [limit, offset],
        );

        const total = await db.one(
            "SELECT COUNT(*) as count FROM shops WHERE status = 'EMAIL_VERIFIED' AND email_verified = true",
        );

        const formatted = shops.map((s) => ({
            ...s,
            owner_name: [s.owner_first_name, s.owner_last_name]
                .filter(Boolean)
                .join(" "),
        }));

        return {
            shops: formatted,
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
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status !== "EMAIL_VERIFIED") {
            throw ApiError.badRequest(
                `Shop is already ${shop.status.toLowerCase()}`,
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
                [newStatus, adminId, rejectionReason || null, shopId],
            );

            // Create notification for shop owner
            await t.none(
                `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
                 VALUES ('USER', $1, 'SHOP_STATUS', $2, $3, 'IN_APP')`,
                [
                    shop.owner_id,
                    action === "APPROVE"
                        ? "Shop Approved!"
                        : "Shop Registration Rejected",
                    action === "APPROVE"
                        ? `Your shop "${shop.shop_name}" has been approved. You can now login and start using SOHOJOGI!`
                        : `Your shop "${shop.shop_name}" registration was rejected. Reason: ${rejectionReason}`,
                ],
            );
        });

        // Send email notification
        if (action === "APPROVE") {
            await emailService.sendShopApproved(
                shop.shop_email,
                shop.shop_name,
            );
        } else {
            await emailService.sendShopRejected(
                shop.shop_email,
                shop.shop_name,
                rejectionReason,
            );
        }

        await this.logSecurityEvent(adminId, `SHOP_${action}D`, ip, {
            shop_id: shopId,
            shop_name: shop.shop_name,
        });

        logger.info(
            `Shop ${action.toLowerCase()}d: ${shopId} by admin ${adminId}`,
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
     * Create bank (SUPER_ADMIN only) - Single bank only
     */
    static async createBank(bankData, adminId, ip) {
        const {bank_name, bank_email, bank_phone, password} = bankData;

        // Check if a bank already exists (single bank system)
        const existingBank = await db.oneOrNone("SELECT id FROM banks LIMIT 1");
        if (existingBank) {
            throw ApiError.conflict(
                "A bank already exists in the system. Only one bank is allowed.",
            );
        }

        const existingEmail = await db.oneOrNone(
            "SELECT id FROM banks WHERE bank_email = $1",
            [bank_email.toLowerCase()],
        );
        if (existingEmail) {
            throw ApiError.conflict("Bank email already registered");
        }

        const hashedPassword = await this.hashPassword(password);

        const bank = await db.one(
            `INSERT INTO banks (
                bank_name, bank_email, bank_phone, password_hash, status
            ) VALUES ($1, $2, $3, $4, 'ACTIVE')
            RETURNING id, bank_name, bank_email, status, created_at`,
            [bank_name, bank_email.toLowerCase(), bank_phone, hashedPassword],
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
            `SELECT id, username, full_name, email, phone, role, 
                    status, last_login, created_at
             FROM admins WHERE id = $1`,
            [adminId],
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
            `SELECT action as event_type, entity_type, entity_id, ip_address, reason as details, created_at
             FROM audit_trails
             WHERE actor_type = 'ADMIN' AND actor_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [adminId, limit, offset],
        );

        const total = await db.one(
            "SELECT COUNT(*) as count FROM audit_trails WHERE actor_type = 'ADMIN' AND actor_id = $1",
            [adminId],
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
