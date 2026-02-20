/**
 * Admin Routes
 * Defines all admin authentication and management endpoints
 */

const express = require("express");
const router = express.Router();
const adminController = require("./admin.controller");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const adminValidation = require("./admin.validation");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");

// Import sub-module routes
const {
    usersRoutes,
    shopsRoutes,
    disputesRoutes,
    transactionsRoutes,
    settingsRoutes,
    reportsRoutes,
    banksRoutes,
    auditRoutes,
    revenueRoutes,
    communicationRoutes,
    appRoutes,
    loansRoutes,
    supportRoutes,
} = require("../../admin");

// ============================
// PUBLIC ROUTES (Strictest rate limiting)
// ============================

/**
 * @route   POST /api/v1/admin/login
 * @desc    Admin login - Step 1 (validate credentials, send 2FA)
 */
router.post(
    "/login",
    strictLimiter,
    validate(adminValidation.login),
    adminController.login,
);

/**
 * @route   POST /api/v1/admin/verify-otp
 * @desc    Admin login - Step 2 (Verify OTP)
 */
router.post(
    "/verify-otp",
    strictLimiter,
    // validate(adminValidation.verifyOtp), // Assuming validation exists or is flexible
    adminController.verifyOtp,
);

/**
 * @route   POST /api/v1/admin/resend-otp
 */
router.post("/resend-otp", strictLimiter, adminController.resendOtp);

/*
 * Legacy: verify-2fa replaced by verify-otp
 */

/**
 * @route   POST /api/v1/admin/refresh-token
 * @desc    Refresh access token
 */
router.post(
    "/refresh-token",
    generalLimiter,
    validate(adminValidation.refreshToken),
    adminController.refreshToken,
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
    adminController.changePassword,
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
    adminController.createAdmin,
);

/**
 * @route   GET /api/v1/admin/admins
 * @desc    Get all admins
 */
router.get(
    "/admins",
    authenticateAdmin,
    requireSuperAdmin,
    adminController.getAdminList,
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
    adminController.updateAdmin,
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
router.delete(
    "/sessions/:sessionId",
    authenticateAdmin,
    adminController.revokeSession,
);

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
    adminController.getPendingShops,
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
    adminController.approveShop,
);

// ============================
// BANK MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/banks/*
 * @desc    Bank management routes (list, details, create, update, suspend, activate, delete, etc.)
 * @note    Legacy single route replaced with comprehensive bank management module
 */
router.use("/banks", banksRoutes);

// ============================
// USER MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/users/*
 * @desc    User management routes (list, details, create, update, suspend, etc.)
 */
router.use("/users", usersRoutes);

// ============================
// SHOP MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/shops/manage/*
 * @desc    Shop management routes (list, details, update, suspend, etc.)
 */
router.use("/shops/manage", shopsRoutes);

// ============================
// DISPUTE MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/disputes/*
 * @desc    Dispute management routes (list, details, assign, resolve, etc.)
 */
router.use("/disputes", disputesRoutes);

// ============================
// TRANSACTION MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/transactions/*
 * @desc    Transaction management routes (list, details, cancel, refund, etc.)
 */
router.use("/transactions", transactionsRoutes);

// ============================
// SYSTEM SETTINGS SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/settings/*
 * @desc    System settings routes (settings, tiers, payments, audit logs, health)
 */
router.use("/settings", settingsRoutes);

// ============================
// REPORTS & ANALYTICS SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/reports/*
 * @desc    Platform reports and analytics (overview, revenue, growth, export)
 */
router.use("/reports", reportsRoutes);

// ============================
// AUDIT & SECURITY SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/audit/*
 * @desc    Audit logs, security alerts, blacklist, sessions, backup, DB health
 */
router.use("/audit", auditRoutes);

// ============================
// REVENUE & BILLING SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/revenue/*
 * @desc    Revenue management (subscriptions, commissions, invoices, refunds, forecast)
 */
router.use("/revenue", revenueRoutes);

// ============================
// COMMUNICATION SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/communication/*
 * @desc    Communication management (broadcast, targeted, email, sms, announcements, message history)
 */
router.use("/communication", communicationRoutes);

// ============================
// CONTENT & APP MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/app/*
 * @desc    Content & App management (FAQ, help articles, legal docs, banners, shop types, locations, push config, feature flags, app versions)
 */
router.use("/app", appRoutes);

// ============================
// LOAN MANAGEMENT SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/loans/*
 * @desc    Loan management (applications, active loans, products, EMI, repayments, disbursements)
 */
router.use("/loans", loansRoutes);

// ============================
// SUPPORT TICKET SUB-ROUTES
// ============================

/**
 * @route   /api/v1/admin/support/*
 * @desc    Support ticket management (tickets, replies, categories)
 */
router.use("/support", supportRoutes);

module.exports = router;
