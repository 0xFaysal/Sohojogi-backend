/**
 * Admin Controller
 * Handles HTTP requests for admin authentication and platform management
 */

const AdminService = require("./admin.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

const adminController = {
    // ============================
    // AUTHENTICATION
    // ============================

    /**
     * @route   POST /api/v1/admin/login
     * @desc    Admin login - Step 1 (credentials)
     * @access  Public
     */
    login: asyncHandler(async (req, res) => {
        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers["user-agent"];
        // Pass device info (if provided) to service
        const deviceInfo = req.body.device_info || null;

        // Note: AdminService.login signature currently only takes (loginData, ip, userAgent)
        // Ideally we should update AdminService to accept device info if we want to store it on "immediate" login
        // But for Admin, step 2 (verifyOtp) is almost always mandatory and that handles session creation/device info.
        // Assuming strict 2FA for admin, verifyOtp handles the session.

        const result = await AdminService.login(req.body, ip, userAgent);
        return new ApiResponse(200, "2FA code sent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/admin/verify-otp
     * @desc    Admin login - Step 2 (Verify OTP)
     * @access  Public
     */
    verifyOtp: asyncHandler(async (req, res) => {
        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers["user-agent"];
        const deviceInfo = req.body.device_info || null;

        // Ensure standard body params are used
        const {otp, purpose, identifier} = req.body;
        // Fallback or explicit mapping from old names if frontend not updated immediately (but aim is consistency)
        // Admin previously sent 'admin_id' and 'otp_code'
        const id = identifier || req.body.admin_id;
        const code = otp || req.body.otp_code;

        // Pass device info to service's verifyOtp. Note: AdminService.verifyOtp signature should support it.
        // Checking usage: AdminService.verifyOtp({identifier, otp, purpose}, ip, userAgent)
        // It might not be accepting deviceInfo yet. I better check AdminService.verifyOtp signature.

        const result = await AdminService.verifyOtp(
            {identifier: id, otp: code, purpose},
            ip,
            userAgent,
        );

        // Set refresh token in HTTP-only cookie
        res.cookie("admin_refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 2 * 60 * 60 * 1000, // 2 hours
        });

        return new ApiResponse(200, "Login successful", result).send(res);
    }),

    /**
     * @route   POST /api/v1/admin/resend-otp
     */
    resendOtp: asyncHandler(async (req, res) => {
        const {identifier} = req.body; // or admin_id
        const id = identifier || req.body.admin_id;
        const result = await AdminService.resendOtp(id);
        return new ApiResponse(200, "OTP resent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/admin/refresh
     * @desc    Refresh access token
     * @access  Public (with valid refresh token)
     */
    refreshToken: asyncHandler(async (req, res) => {
        const refreshToken =
            req.cookies.admin_refresh_token || req.body.refresh_token;

        if (!refreshToken) {
            throw new Error("Refresh token required");
        }

        const result = await AdminService.refreshToken(refreshToken);
        return new ApiResponse(200, "Token refreshed", result).send(res);
    }),

    /**
     * @route   POST /api/v1/admin/logout
     * @desc    Logout admin
     * @access  Private (Admin)
     */
    logout: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const refreshToken =
            req.cookies.admin_refresh_token || req.body.refresh_token;
        const ip = req.ip || req.connection.remoteAddress;

        await AdminService.logout(adminId, refreshToken, ip);

        res.clearCookie("admin_refresh_token");
        return new ApiResponse(200, "Logged out successfully", null).send(res);
    }),

    /**
     * @route   POST /api/v1/admin/change-password
     * @desc    Change password
     * @access  Private (Admin)
     */
    changePassword: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.changePassword(adminId, req.body, ip);

        res.clearCookie("admin_refresh_token");
        return new ApiResponse(200, "Password changed", result).send(res);
    }),

    /**
     * @route   GET /api/v1/admin/me
     * @desc    Get admin profile
     * @access  Private (Admin)
     */
    getProfile: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const result = await AdminService.getProfile(adminId);
        return new ApiResponse(200, "Profile retrieved", result).send(res);
    }),

    /**
     * @route   GET /api/v1/admin/audit-logs
     * @desc    Get admin's own audit logs
     * @access  Private (Admin)
     */
    getAuditLogs: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const result = await AdminService.getAuditLogs(adminId, page, limit);
        return new ApiResponse(200, "Audit logs retrieved", result).send(res);
    }),

    // ============================
    // ADMIN MANAGEMENT (Super Admin)
    // ============================

    /**
     * @route   POST /api/v1/admin/admins
     * @desc    Create new admin
     * @access  Private (Super Admin)
     */
    createAdmin: asyncHandler(async (req, res) => {
        const createdBy = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.createAdmin(req.body, createdBy, ip);
        return new ApiResponse(201, "Admin created", result).send(res);
    }),

    /**
     * @route   GET /api/v1/admin/admins
     * @desc    Get all admins
     * @access  Private (Super Admin)
     */
    getAdminList: asyncHandler(async (req, res) => {
        const role = req.admin.role;
        const result = await AdminService.getAdminList(role);
        return new ApiResponse(200, "Admins retrieved", result).send(res);
    }),

    /**
     * @route   PUT /api/v1/admin/admins/:adminId
     * @desc    Update admin
     * @access  Private (Super Admin)
     */
    updateAdmin: asyncHandler(async (req, res) => {
        const {adminId} = req.params;
        const updatedBy = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.updateAdmin(
            adminId,
            req.body,
            updatedBy,
            ip,
        );
        return new ApiResponse(200, "Admin updated", result).send(res);
    }),

    // ============================
    // SESSION MANAGEMENT
    // ============================

    /**
     * @route   GET /api/v1/admin/sessions
     * @desc    Get admin's active sessions
     * @access  Private (Admin)
     */
    getSessions: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const result = await AdminService.getSessions(adminId);
        return new ApiResponse(200, "Sessions retrieved", result).send(res);
    }),

    /**
     * @route   DELETE /api/v1/admin/sessions/:sessionId
     * @desc    Revoke a specific session
     * @access  Private (Admin)
     */
    revokeSession: asyncHandler(async (req, res) => {
        const {sessionId} = req.params;
        const adminId = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.revokeSession(adminId, sessionId, ip);
        return new ApiResponse(200, "Session revoked", result).send(res);
    }),

    // ============================
    // SHOP APPROVAL
    // ============================

    /**
     * @route   GET /api/v1/admin/shops/pending
     * @desc    Get pending shop approvals
     * @access  Private (Admin, Moderator)
     */
    getPendingShops: asyncHandler(async (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const result = await AdminService.getPendingShops(page, limit);
        return new ApiResponse(200, "Pending shops retrieved", result).send(
            res,
        );
    }),

    /**
     * @route   POST /api/v1/admin/shops/:shopId/approve
     * @desc    Approve or reject shop
     * @access  Private (Admin, Moderator)
     */
    approveShop: asyncHandler(async (req, res) => {
        const {shopId} = req.params;
        const {action, rejection_reason} = req.body;
        const adminId = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.approveShop(
            shopId,
            action,
            rejection_reason,
            adminId,
            ip,
        );
        return new ApiResponse(
            200,
            `Shop ${action.toLowerCase()}d`,
            result,
        ).send(res);
    }),

    // ============================
    // BANK MANAGEMENT
    // ============================

    /**
     * @route   POST /api/v1/admin/banks
     * @desc    Create new bank
     * @access  Private (Super Admin)
     */
    createBank: asyncHandler(async (req, res) => {
        const adminId = req.admin.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await AdminService.createBank(req.body, adminId, ip);
        return new ApiResponse(201, "Bank created", result).send(res);
    }),

    // ============================
    // DASHBOARD
    // ============================

    /**
     * @route   GET /api/v1/admin/dashboard
     * @desc    Get dashboard statistics
     * @access  Private (Admin)
     */
    getDashboardStats: asyncHandler(async (req, res) => {
        const result = await AdminService.getDashboardStats();
        return new ApiResponse(200, "Dashboard stats retrieved", result).send(
            res,
        );
    }),
};

module.exports = adminController;
