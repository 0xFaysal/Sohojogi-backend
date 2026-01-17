/**
 * Admin Shop Management Routes
 * ============================
 * Routes for platform shop management by admins
 *
 * Note: These routes supplement the existing shop approval routes
 * in auth/admin/admin.routes.js
 *
 * Features:
 * - A-SHP-001: View Shops [H]
 * - A-SHP-002: Shop Details [H]
 * - A-SHP-003: Edit Shop [M]
 * - A-SHP-004: Suspend Shop [H]
 * - A-SHP-005: Unsuspend Shop [M]
 * - A-SHP-006: Delete Shop [L]
 * - A-SHP-007: Shop Activity Log [M]
 * - A-SHP-008: Shop Statistics [H]
 */

const express = require("express");
const router = express.Router();
const shopsController = require("./shops.controller");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const {
    getShopsSchema,
    getShopDetailsSchema,
    updateShopSchema,
    suspendShopSchema,
    unsuspendShopSchema,
    deleteShopSchema,
    getShopActivitySchema,
    getShopStatsSchema,
    forceLogoutShopSchema,
} = require("./shops.validation");

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// SHOP STATISTICS (Dashboard)
// ============================

/**
 * @route   GET /api/v1/admin/shops/manage/stats
 * @desc    Get shop statistics for dashboard
 * @access  Admin, Moderator
 */
router.get(
    "/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopStatsSchema),
    shopsController.getShopStats,
);

/**
 * @route   GET /api/v1/admin/shops/manage/list
 * @desc    Get paginated list of all shops with filters
 * @access  Admin, Moderator
 */
router.get(
    "/list",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopsSchema),
    shopsController.getShops,
);

// ============================
// SHOP DETAILS & MANAGEMENT
// ============================

/**
 * @route   GET /api/v1/admin/shops/manage/:shopId/details
 * @desc    Get detailed shop information
 * @access  Admin, Moderator
 */
router.get(
    "/:shopId/details",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopDetailsSchema),
    shopsController.getShopDetails,
);

/**
 * @route   GET /api/v1/admin/shops/manage/:shopId/activity
 * @desc    Get shop activity log
 * @access  Admin, Moderator
 */
router.get(
    "/:shopId/activity",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopActivitySchema),
    shopsController.getShopActivity,
);

/**
 * @route   PUT /api/v1/admin/shops/manage/:shopId
 * @desc    Update shop information
 * @access  Super Admin, Admin
 */
router.put(
    "/:shopId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(updateShopSchema),
    shopsController.updateShop,
);

// ============================
// SHOP ACTIONS
// ============================

/**
 * @route   POST /api/v1/admin/shops/manage/:shopId/suspend
 * @desc    Suspend shop
 * @access  Super Admin, Admin
 */
router.post(
    "/:shopId/suspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(suspendShopSchema),
    shopsController.suspendShop,
);

/**
 * @route   POST /api/v1/admin/shops/manage/:shopId/unsuspend
 * @desc    Unsuspend shop
 * @access  Super Admin, Admin
 */
router.post(
    "/:shopId/unsuspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(unsuspendShopSchema),
    shopsController.unsuspendShop,
);

/**
 * @route   POST /api/v1/admin/shops/manage/:shopId/force-logout
 * @desc    Force logout shop from all sessions
 * @access  Super Admin, Admin
 */
router.post(
    "/:shopId/force-logout",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(forceLogoutShopSchema),
    shopsController.forceLogoutShop,
);

// ============================
// SHOP DELETION (Super Admin Only)
// ============================

/**
 * @route   DELETE /api/v1/admin/shops/manage/:shopId
 * @desc    Delete shop (soft delete)
 * @access  Super Admin only
 */
router.delete(
    "/:shopId",
    requireSuperAdmin,
    generalLimiter,
    validate(deleteShopSchema),
    shopsController.deleteShop,
);

module.exports = router;
