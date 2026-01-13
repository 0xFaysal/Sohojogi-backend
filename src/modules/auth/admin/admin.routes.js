/**
 * Admin Routes
 * Defines all admin authentication and management endpoints
 */

const express = require("express");
const router = express.Router();
const adminController = require("./admin.controller");
const validate = require("../../../middlewares/validate");
const rateLimiter = require("../../../middlewares/rateLimiter");
const adminValidation = require("./admin.validation");
const { authenticateAdmin, requireRole, requireSuperAdmin } = require("../../../middlewares/adminAuth");

// ============================
// PUBLIC ROUTES (Strictest rate limiting)
// ============================

/**
 * @route   POST /api/v1/admin/login
 * @desc    Admin login - Step 1 (validate credentials, send 2FA)
 */
router.post(
    "/login",
    rateLimiter.strictLimiter,
    validate(adminValidation.login),
    adminController.login
);

/**
 * @route   POST /api/v1/admin/verify-otp
 * @desc    Admin login - Step 2 (Verify OTP)
 */
router.post(
    "/verify-otp",
    rateLimiter.strictLimiter,
    // validate(adminValidation.verifyOtp), // Assuming validation exists or is flexible
    adminController.verifyOtp
);

/**
 * @route   POST /api/v1/admin/resend-otp
 */
router.post(
    "/resend-otp",
    rateLimiter.strictLimiter,
    adminController.resendOtp
);

/*
 * Legacy: verify-2fa replaced by verify-otp
 */

/**
 * @route   POST /api/v1/admin/refresh-token
 * @desc    Refresh access token
 */
router.post(
    "/refresh-token",
    rateLimiter.generalLimiter,
    validate(adminValidation.refreshToken),
    adminController.refreshToken
);

// ============================
// PROTECTED ROUTES
// ============================

/**
 * @route   POST /api/v1/admin/logout
 * @desc    Logout admin
 */
router.post("/logout", authenticateAdmin, adminController.logout);

/**
 * @route   POST /api/v1/admin/change-password
 * @desc    Change password
 */
router.post(
    "/change-password",
    authenticateAdmin,
    validate(adminValidation.changePassword),
    adminController.changePassword
);

/**
 * @route   GET /api/v1/admin/me
 * @desc    Get admin profile
 */
router.get("/me", authenticateAdmin, adminController.getProfile);

/**
 * @route   GET /api/v1/admin/audit-logs
 * @desc    Get admin's own audit logs
 */
router.get("/audit-logs", authenticateAdmin, adminController.getAuditLogs);

/**
 * @route   GET /api/v1/admin/dashboard
 * @desc    Get dashboard statistics
 */
router.get("/dashboard", authenticateAdmin, adminController.getDashboardStats);

// ============================
// ADMIN MANAGEMENT (Super Admin Only)
// ============================

/**
 * @route   POST /api/v1/admin/admins
 * @desc    Create new admin
 */
router.post(
    "/admins",
    authenticateAdmin,
    requireSuperAdmin,
    validate(adminValidation.createAdmin),
    adminController.createAdmin
);

/**
 * @route   GET /api/v1/admin/admins
 * @desc    Get all admins
 */
router.get(
    "/admins",
    authenticateAdmin,
    requireSuperAdmin,
    adminController.getAdminList
);

/**
 * @route   PUT /api/v1/admin/admins/:adminId
 * @desc    Update admin
 */
router.put(
    "/admins/:adminId",
    authenticateAdmin,
    requireSuperAdmin,
    validate(adminValidation.updateAdmin),
    adminController.updateAdmin
);

// ============================
// SESSION MANAGEMENT
// ============================

/**
 * @route   GET /api/v1/admin/sessions
 * @desc    Get all active sessions for current admin
 */
router.get("/sessions", authenticateAdmin, adminController.getSessions);

/**
 * @route   DELETE /api/v1/admin/sessions/:sessionId
 * @desc    Revoke a specific session
 */
router.delete("/sessions/:sessionId", authenticateAdmin, adminController.revokeSession);

// ============================
// SHOP APPROVAL (Admin, Moderator)
// ============================

/**
 * @route   GET /api/v1/admin/shops/pending
 * @desc    Get pending shop approvals
 */
router.get(
    "/shops/pending",
    authenticateAdmin,
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    adminController.getPendingShops
);

/**
 * @route   POST /api/v1/admin/shops/:shopId/approve
 * @desc    Approve or reject shop
 */
router.post(
    "/shops/:shopId/approve",
    authenticateAdmin,
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(adminValidation.approveShop),
    adminController.approveShop
);

// ============================
// BANK MANAGEMENT (Super Admin Only)
// ============================

/**
 * @route   POST /api/v1/admin/banks
 * @desc    Create new bank
 */
router.post(
    "/banks",
    authenticateAdmin,
    requireSuperAdmin,
    validate(adminValidation.createBank),
    adminController.createBank
);

module.exports = router;
