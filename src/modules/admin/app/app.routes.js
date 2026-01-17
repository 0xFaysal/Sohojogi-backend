/**
 * Admin Content & App Management Routes
 * ======================================
 * Route definitions for content and app management
 *
 * Access Control:
 * - A-APP-001: Manage FAQ [M] - Super Admin & Admin
 * - A-APP-002: Manage Help Articles [M] - Super Admin & Admin
 * - A-APP-003: Terms & Conditions [M] - Super Admin only
 * - A-APP-004: Privacy Policy [M] - Super Admin only
 * - A-APP-005: App Banner Management [L] - Super Admin & Admin
 * - A-APP-006: Shop Categories [M] - Super Admin & Admin
 * - A-APP-007: Area/Location Data [M] - Super Admin & Admin
 * - A-APP-008: Push Notification Config [M] - Super Admin only
 * - A-APP-009: Feature Flags [M] - Super Admin only
 */

const express = require("express");
const router = express.Router();

const appController = require("./app.controller");
const validation = require("./app.validation");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const validate = require("../../../middlewares/validate");

// All routes require admin authentication
router.use(authenticateAdmin);

/**
 * ==========================================
 * FAQ ROUTES (A-APP-001)
 * Super Admin & Admin access
 * ==========================================
 */
router.get(
    "/faqs",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getFAQsSchema, "query"),
    appController.getFAQs,
);

router.get(
    "/faqs/:faqId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.faqIdSchema, "params"),
    appController.getFAQById,
);

router.post(
    "/faqs",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createFAQSchema),
    appController.createFAQ,
);

router.patch(
    "/faqs/:faqId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.faqIdSchema, "params"),
    validate(validation.updateFAQSchema),
    appController.updateFAQ,
);

router.delete(
    "/faqs/:faqId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.faqIdSchema, "params"),
    appController.deleteFAQ,
);

router.post(
    "/faqs/reorder",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.reorderFAQsSchema),
    appController.reorderFAQs,
);

/**
 * ==========================================
 * HELP ARTICLES ROUTES (A-APP-002)
 * Super Admin & Admin access
 * ==========================================
 */
router.get(
    "/help-articles",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getHelpArticlesSchema, "query"),
    appController.getHelpArticles,
);

router.post(
    "/help-articles",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createHelpArticleSchema),
    appController.createHelpArticle,
);

router.patch(
    "/help-articles/:articleId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.articleIdSchema, "params"),
    validate(validation.updateHelpArticleSchema),
    appController.updateHelpArticle,
);

router.delete(
    "/help-articles/:articleId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.articleIdSchema, "params"),
    appController.deleteHelpArticle,
);

/**
 * ==========================================
 * LEGAL DOCUMENTS ROUTES (A-APP-003 & A-APP-004)
 * Super Admin only for update
 * ==========================================
 */
router.get(
    "/legal/:documentType",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getLegalDocumentSchema, "params"),
    appController.getLegalDocument,
);

router.put(
    "/legal/:documentType",
    requireSuperAdmin,
    validate(validation.getLegalDocumentSchema, "params"),
    validate(validation.updateLegalDocumentSchema),
    appController.updateLegalDocument,
);

/**
 * ==========================================
 * BANNER ROUTES (A-APP-005)
 * Super Admin & Admin access
 * ==========================================
 */
router.get(
    "/banners",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getBannersSchema, "query"),
    appController.getBanners,
);

router.post(
    "/banners",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createBannerSchema),
    appController.createBanner,
);

router.patch(
    "/banners/:bannerId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.bannerIdSchema, "params"),
    validate(validation.updateBannerSchema),
    appController.updateBanner,
);

router.delete(
    "/banners/:bannerId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.bannerIdSchema, "params"),
    appController.deleteBanner,
);

/**
 * ==========================================
 * SHOP TYPES/CATEGORIES ROUTES (A-APP-006)
 * Super Admin & Admin access
 * ==========================================
 */
router.get(
    "/shop-types",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getShopTypesSchema, "query"),
    appController.getShopTypes,
);

router.post(
    "/shop-types",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createShopTypeSchema),
    appController.createShopType,
);

router.patch(
    "/shop-types/:shopTypeId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.shopTypeIdSchema, "params"),
    validate(validation.updateShopTypeSchema),
    appController.updateShopType,
);

router.delete(
    "/shop-types/:shopTypeId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.shopTypeIdSchema, "params"),
    appController.deleteShopType,
);

/**
 * ==========================================
 * LOCATION DATA ROUTES (A-APP-007)
 * Super Admin & Admin access
 * ==========================================
 */
router.get(
    "/locations/divisions",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getDivisionsSchema, "query"),
    appController.getDivisions,
);

router.get(
    "/locations/districts",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getDistrictsSchema, "query"),
    appController.getDistricts,
);

router.get(
    "/locations/thanas",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(validation.getThanasSchema, "query"),
    appController.getThanas,
);

router.post(
    "/locations/divisions",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createDivisionSchema),
    appController.createDivision,
);

router.post(
    "/locations/districts",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createDistrictSchema),
    appController.createDistrict,
);

router.post(
    "/locations/thanas",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.createThanaSchema),
    appController.createThana,
);

router.patch(
    "/locations/:locationType/:locationId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.locationParamsSchema, "params"),
    validate(validation.updateLocationSchema),
    appController.updateLocation,
);

/**
 * ==========================================
 * PUSH NOTIFICATION CONFIG ROUTES (A-APP-008)
 * Super Admin only
 * ==========================================
 */
router.get(
    "/push-notification-config",
    requireSuperAdmin,
    appController.getPushNotificationConfig,
);

router.patch(
    "/push-notification-config",
    requireSuperAdmin,
    validate(validation.updatePushNotificationConfigSchema),
    appController.updatePushNotificationConfig,
);

/**
 * ==========================================
 * FEATURE FLAGS ROUTES (A-APP-009)
 * Super Admin only
 * ==========================================
 */
router.get(
    "/feature-flags",
    requireSuperAdmin,
    validate(validation.getFeatureFlagsSchema, "query"),
    appController.getFeatureFlags,
);

router.post(
    "/feature-flags",
    requireSuperAdmin,
    validate(validation.createFeatureFlagSchema),
    appController.createFeatureFlag,
);

router.patch(
    "/feature-flags/:flagId",
    requireSuperAdmin,
    validate(validation.flagIdSchema, "params"),
    validate(validation.updateFeatureFlagSchema),
    appController.updateFeatureFlag,
);

router.post(
    "/feature-flags/:flagId/toggle",
    requireSuperAdmin,
    validate(validation.flagIdSchema, "params"),
    appController.toggleFeatureFlag,
);

router.delete(
    "/feature-flags/:flagId",
    requireSuperAdmin,
    validate(validation.flagIdSchema, "params"),
    appController.deleteFeatureFlag,
);

/**
 * ==========================================
 * APP VERSIONS ROUTES
 * Super Admin only
 * ==========================================
 */
router.get(
    "/app-versions",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(validation.getAppVersionsSchema, "query"),
    appController.getAppVersions,
);

router.post(
    "/app-versions",
    requireSuperAdmin,
    validate(validation.createAppVersionSchema),
    appController.createAppVersion,
);

router.patch(
    "/app-versions/:versionId",
    requireSuperAdmin,
    validate(validation.versionIdSchema, "params"),
    validate(validation.updateAppVersionSchema),
    appController.updateAppVersion,
);

module.exports = router;
