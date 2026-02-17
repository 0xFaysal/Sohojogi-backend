/**
 * Admin Shop Management Routes
 * ============================
 */

const express = require("express");
const router = express.Router();
const shopsController = require("./shops.controller");
const validate = require("../../../middlewares/validate");
const {validateMultiple} = require("../../../middlewares/validate");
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

// ── Stats ──
router.get(
    "/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopStatsSchema.query, "query"),
    shopsController.getShopStats,
);

// ── List ──
router.get(
    "/list",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopsSchema.query, "query"),
    shopsController.getShops,
);

// ── Details ──
router.get(
    "/:shopId/details",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getShopDetailsSchema.params, "params"),
    shopsController.getShopDetails,
);

// ── Activity ──
router.get(
    "/:shopId/activity",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validateMultiple(getShopActivitySchema),
    shopsController.getShopActivity,
);

// ── Update ──
router.put(
    "/:shopId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(updateShopSchema),
    shopsController.updateShop,
);

// ── Suspend ──
router.post(
    "/:shopId/suspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(suspendShopSchema),
    shopsController.suspendShop,
);

// ── Unsuspend ──
router.post(
    "/:shopId/unsuspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(unsuspendShopSchema),
    shopsController.unsuspendShop,
);

// ── Force logout ──
router.post(
    "/:shopId/force-logout",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(forceLogoutShopSchema.params, "params"),
    shopsController.forceLogoutShop,
);

// ── Delete ──
router.delete(
    "/:shopId",
    requireSuperAdmin,
    validateMultiple(deleteShopSchema),
    shopsController.deleteShop,
);

module.exports = router;
