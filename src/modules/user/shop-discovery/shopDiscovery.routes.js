/**
 * Shop Discovery Routes
 * =====================
 * All shop discovery related endpoints with proper middleware
 *
 * Route Groups:
 * 1. Public Routes (optional auth) - Shop browsing, search, details
 * 2. Protected Routes (auth required) - Favorites, reviews, relationships
 *
 * Features Covered:
 * - U-SHP-001: Browse Partner Shops
 * - U-SHP-002: Shop Search
 * - U-SHP-004: Shop Details
 * - U-SHP-005: Shop Categories
 * - U-SHP-006: Favorite Shops
 * - U-SHP-007: Give Shop Review
 * - U-SHP-008: View Shop Reviews
 * - U-SHP-009: Shop Contact Info
 * - U-SHP-010: Shop Credit Policy
 * - U-SHP-011: Nearby Shops
 */

const express = require("express");
const {authenticate, optionalAuth} = require("../../../middlewares/auth");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const shopDiscoveryController = require("./shopDiscovery.controller");

const router = express.Router();

/**
 * ==========================================
 * PUBLIC ROUTES (with optional authentication)
 * These routes work for both authenticated and anonymous users
 * Authenticated users get additional features like favorite status
 * ==========================================
 */

/**
 * GET /api/v1/user/shops/categories
 * U-SHP-005: Get all shop categories/types
 * Public - no auth required
 */
router.get(
    "/categories",
    generalLimiter,
    shopDiscoveryController.getCategories,
);

/**
 * GET /api/v1/user/shops/categories/:typeId
 * Get shops by category
 * Public with optional auth for favorite status
 */
router.get(
    "/categories/:typeId",
    optionalAuth,
    generalLimiter,
    shopDiscoveryController.getShopsByCategory,
);

/**
 * GET /api/v1/user/shops/search
 * U-SHP-002: Search shops
 * Public with optional auth for favorite status
 */
router.get(
    "/search",
    optionalAuth,
    generalLimiter,
    shopDiscoveryController.searchShops,
);

/**
 * GET /api/v1/user/shops/nearby
 * U-SHP-011: Get nearby shops
 * Public with optional auth for favorite status
 */
router.get(
    "/nearby",
    optionalAuth,
    generalLimiter,
    shopDiscoveryController.getNearbyShops,
);

/**
 * GET /api/v1/user/shops/favorites
 * U-SHP-006: Get user's favorite shops
 * Protected - auth required
 */
router.get(
    "/favorites",
    authenticate,
    generalLimiter,
    shopDiscoveryController.getFavorites,
);

/**
 * GET /api/v1/user/shops
 * U-SHP-001: Browse partner shops
 * Public with optional auth for favorite status
 */
router.get("/", optionalAuth, generalLimiter, shopDiscoveryController.getShops);

/**
 * GET /api/v1/user/shops/:shopId
 * U-SHP-004: Get shop details
 * Public with optional auth for favorite status and user relationship
 */
router.get(
    "/:shopId",
    optionalAuth,
    generalLimiter,
    shopDiscoveryController.getShopDetails,
);

/**
 * GET /api/v1/user/shops/:shopId/credit-policy
 * U-SHP-010: Get shop credit policy
 * Public - anyone can see credit requirements
 */
router.get(
    "/:shopId/credit-policy",
    generalLimiter,
    shopDiscoveryController.getShopCreditPolicy,
);

/**
 * GET /api/v1/user/shops/:shopId/contact
 * U-SHP-009: Get shop contact info
 * Public
 */
router.get(
    "/:shopId/contact",
    generalLimiter,
    shopDiscoveryController.getShopContact,
);

/**
 * GET /api/v1/user/shops/:shopId/reviews
 * U-SHP-008: View shop reviews
 * Public
 */
router.get(
    "/:shopId/reviews",
    generalLimiter,
    shopDiscoveryController.getShopReviews,
);

/**
 * ==========================================
 * PROTECTED ROUTES (authentication required)
 * ==========================================
 */

/**
 * GET /api/v1/user/shops/:shopId/relationship
 * Get user's relationship with shop (customer status, due balance, etc.)
 * Protected - user must be authenticated
 */
router.get(
    "/:shopId/relationship",
    authenticate,
    generalLimiter,
    shopDiscoveryController.getUserShopRelationship,
);

/**
 * POST /api/v1/user/shops/:shopId/favorite
 * U-SHP-006: Add shop to favorites
 * Protected - user must be authenticated
 */
router.post(
    "/:shopId/favorite",
    authenticate,
    generalLimiter,
    shopDiscoveryController.addToFavorites,
);

/**
 * PATCH /api/v1/user/shops/:shopId/favorite
 * Update favorite shop details (nickname, notes)
 * Protected - user must be authenticated
 */
router.patch(
    "/:shopId/favorite",
    authenticate,
    generalLimiter,
    shopDiscoveryController.updateFavorite,
);

/**
 * DELETE /api/v1/user/shops/:shopId/favorite
 * Remove shop from favorites
 * Protected - user must be authenticated
 */
router.delete(
    "/:shopId/favorite",
    authenticate,
    generalLimiter,
    shopDiscoveryController.removeFromFavorites,
);

/**
 * POST /api/v1/user/shops/:shopId/reviews
 * U-SHP-007: Give shop review
 * Protected - user must be authenticated
 * Uses strict limiter to prevent spam
 */
router.post(
    "/:shopId/reviews",
    authenticate,
    strictLimiter,
    shopDiscoveryController.createReview,
);

/**
 * ==========================================
 * REVIEW MANAGEMENT ROUTES
 * These are mounted separately for user's own reviews
 * ==========================================
 */

/**
 * PATCH /api/v1/user/reviews/:reviewId
 * Update user's review
 * Protected - user must be authenticated
 */
router.patch(
    "/reviews/:reviewId",
    authenticate,
    generalLimiter,
    shopDiscoveryController.updateReview,
);

/**
 * DELETE /api/v1/user/reviews/:reviewId
 * Delete user's review
 * Protected - user must be authenticated
 */
router.delete(
    "/reviews/:reviewId",
    authenticate,
    generalLimiter,
    shopDiscoveryController.deleteReview,
);

module.exports = router;
