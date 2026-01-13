/**
 * Shop Discovery Controller
 * =========================
 * HTTP request handlers for shop discovery endpoints
 * Handles validation, service calls, and response formatting
 * 
 * Features (U-SHP-*):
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

const shopDiscoveryService = require('./shopDiscovery.service');
const shopDiscoveryValidation = require('./shopDiscovery.validation');
const { asyncHandler } = require('../../../utils/asyncHandler');
const ApiResponse = require('../../../utils/ApiResponse');
const ApiError = require('../../../utils/ApiError');
const logger = require('../../../utils/logger');

/**
 * ==========================================
 * SHOP LISTING & SEARCH
 * ==========================================
 */

/**
 * GET /api/v1/user/shops
 * U-SHP-001: Browse Partner Shops
 */
exports.getShops = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.getShops.validate(req.query);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const { page = 1, limit = 20, ...filters } = value;
  const offset = (page - 1) * limit;
  const userId = req.user?.id || null;

  const result = await shopDiscoveryService.getShops(filters, limit, offset, userId);

  return ApiResponse.success(
    {
      shops: result.shops,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
        hasMore: offset + result.shops.length < result.total
      }
    },
    'Shops retrieved successfully'
  ).send(res);
});

/**
 * GET /api/v1/user/shops/search
 * U-SHP-002: Shop Search
 */
exports.searchShops = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.searchShops.validate(req.query);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const { query: searchQuery, page = 1, limit = 20, ...filters } = value;
  const offset = (page - 1) * limit;
  const userId = req.user?.id || null;

  if (!searchQuery || searchQuery.trim().length < 2) {
    throw ApiError.badRequest('Search query must be at least 2 characters');
  }

  const result = await shopDiscoveryService.searchShops(
    searchQuery.trim(),
    filters,
    limit,
    offset,
    userId
  );

  return ApiResponse.success(
    {
      query: searchQuery,
      shops: result.shops,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
        hasMore: offset + result.shops.length < result.total
      }
    },
    'Search results retrieved successfully'
  ).send(res);
});

/**
 * GET /api/v1/user/shops/nearby
 * U-SHP-011: Nearby Shops
 */
exports.getNearbyShops = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.getNearbyShops.validate(req.query);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const { latitude, longitude, radius = 5, page = 1, limit = 20, ...filters } = value;
  const offset = (page - 1) * limit;
  const userId = req.user?.id || null;

  const result = await shopDiscoveryService.getNearbyShops(
    latitude,
    longitude,
    radius,
    filters,
    limit,
    offset,
    userId
  );

  return ApiResponse.success(
    {
      ...result,
      pagination: {
        page,
        limit
      }
    },
    'Nearby shops retrieved successfully'
  ).send(res);
});

/**
 * GET /api/v1/user/shops/:shopId
 * U-SHP-004: Shop Details
 */
exports.getShopDetails = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const userId = req.user?.id || null;
  const shop = await shopDiscoveryService.getShopDetails(value.shopId, userId);

  return ApiResponse.success(shop, 'Shop details retrieved successfully').send(res);
});

/**
 * GET /api/v1/user/shops/:shopId/credit-policy
 * U-SHP-010: Shop Credit Policy
 */
exports.getShopCreditPolicy = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const policy = await shopDiscoveryService.getShopCreditPolicy(value.shopId);

  return ApiResponse.success(policy, 'Credit policy retrieved successfully').send(res);
});

/**
 * GET /api/v1/user/shops/:shopId/contact
 * U-SHP-009: Shop Contact Info
 */
exports.getShopContact = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  // Shop details already include contact info, extract only relevant fields
  const shop = await shopDiscoveryService.getShopDetails(value.shopId);

  const contactInfo = {
    shop_id: shop.id,
    shop_name: shop.shop_name,
    phone: shop.shop_phone,
    email: shop.shop_email,
    address: {
      detailed: shop.detailed_address,
      thana: shop.thana_name,
      district: shop.district_name,
      division: shop.division_name,
      postal_code: shop.postal_code
    },
    location: shop.latitude && shop.longitude ? {
      latitude: shop.latitude,
      longitude: shop.longitude
    } : null,
    working_hours: shop.working_hours
  };

  return ApiResponse.success(contactInfo, 'Contact info retrieved successfully').send(res);
});

/**
 * GET /api/v1/user/shops/:shopId/relationship
 * Get user's relationship with shop (customer status)
 */
exports.getUserShopRelationship = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const relationship = await shopDiscoveryService.getUserShopRelationship(
    req.user.id,
    value.shopId
  );

  return ApiResponse.success(relationship, 'Relationship retrieved successfully').send(res);
});

/**
 * ==========================================
 * SHOP CATEGORIES
 * ==========================================
 */

/**
 * GET /api/v1/user/shops/categories
 * U-SHP-005: Shop Categories
 */
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await shopDiscoveryService.getShopCategories();

  return ApiResponse.success(
    { categories },
    'Categories retrieved successfully'
  ).send(res);
});

/**
 * GET /api/v1/user/shops/categories/:typeId
 * Get shops by category
 */
exports.getShopsByCategory = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.categoryIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: queryError, value: queryValue } = shopDiscoveryValidation.pagination.validate(req.query);
  if (queryError) {
    throw ApiError.badRequest(queryError.details[0].message);
  }

  const { page = 1, limit = 20 } = queryValue;
  const offset = (page - 1) * limit;
  const userId = req.user?.id || null;

  const result = await shopDiscoveryService.getShopsByCategory(
    paramValue.typeId,
    limit,
    offset,
    userId
  );

  return ApiResponse.success(
    {
      shops: result.shops,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
        hasMore: offset + result.shops.length < result.total
      }
    },
    'Shops by category retrieved successfully'
  ).send(res);
});

/**
 * ==========================================
 * FAVORITES MANAGEMENT
 * ==========================================
 */

/**
 * GET /api/v1/user/shops/favorites
 * U-SHP-006: Get favorite shops
 */
exports.getFavorites = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.pagination.validate(req.query);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  const { page = 1, limit = 50 } = value;
  const offset = (page - 1) * limit;

  const result = await shopDiscoveryService.getFavoriteShops(req.user.id, limit, offset);

  return ApiResponse.success(
    {
      favorites: result.favorites,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit)
      }
    },
    'Favorite shops retrieved successfully'
  ).send(res);
});

/**
 * POST /api/v1/user/shops/:shopId/favorite
 * U-SHP-006: Add to favorites
 */
exports.addToFavorites = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: bodyError, value: bodyValue } = shopDiscoveryValidation.addFavorite.validate(req.body);
  if (bodyError) {
    throw ApiError.badRequest(bodyError.details[0].message);
  }

  const result = await shopDiscoveryService.addToFavorites(
    req.user.id,
    paramValue.shopId,
    bodyValue.nickname,
    bodyValue.notes
  );

  return ApiResponse.created(result, 'Shop added to favorites').send(res);
});

/**
 * PATCH /api/v1/user/shops/:shopId/favorite
 * Update favorite details
 */
exports.updateFavorite = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: bodyError, value: bodyValue } = shopDiscoveryValidation.updateFavorite.validate(req.body);
  if (bodyError) {
    throw ApiError.badRequest(bodyError.details[0].message);
  }

  const result = await shopDiscoveryService.updateFavorite(
    req.user.id,
    paramValue.shopId,
    bodyValue
  );

  return ApiResponse.success(result, 'Favorite updated successfully').send(res);
});

/**
 * DELETE /api/v1/user/shops/:shopId/favorite
 * Remove from favorites
 */
exports.removeFromFavorites = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  await shopDiscoveryService.removeFromFavorites(req.user.id, value.shopId);

  return ApiResponse.success(null, 'Shop removed from favorites').send(res);
});

/**
 * ==========================================
 * REVIEWS
 * ==========================================
 */

/**
 * GET /api/v1/user/shops/:shopId/reviews
 * U-SHP-008: View Shop Reviews
 */
exports.getShopReviews = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: queryError, value: queryValue } = shopDiscoveryValidation.getReviews.validate(req.query);
  if (queryError) {
    throw ApiError.badRequest(queryError.details[0].message);
  }

  const { page = 1, limit = 20, ...filters } = queryValue;
  const offset = (page - 1) * limit;

  const result = await shopDiscoveryService.getShopReviews(
    paramValue.shopId,
    filters,
    limit,
    offset
  );

  return ApiResponse.success(
    {
      reviews: result.reviews,
      rating_distribution: result.rating_distribution,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit)
      }
    },
    'Reviews retrieved successfully'
  ).send(res);
});

/**
 * POST /api/v1/user/shops/:shopId/reviews
 * U-SHP-007: Give Shop Review
 */
exports.createReview = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.shopIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: bodyError, value: bodyValue } = shopDiscoveryValidation.createReview.validate(req.body);
  if (bodyError) {
    throw ApiError.badRequest(bodyError.details[0].message);
  }

  const review = await shopDiscoveryService.createReview(
    req.user.id,
    paramValue.shopId,
    bodyValue
  );

  return ApiResponse.created(review, 'Review submitted successfully').send(res);
});

/**
 * PATCH /api/v1/user/reviews/:reviewId
 * Update user's review
 */
exports.updateReview = asyncHandler(async (req, res) => {
  const { error: paramError, value: paramValue } = shopDiscoveryValidation.reviewIdParam.validate(req.params);
  if (paramError) {
    throw ApiError.badRequest(paramError.details[0].message);
  }

  const { error: bodyError, value: bodyValue } = shopDiscoveryValidation.updateReview.validate(req.body);
  if (bodyError) {
    throw ApiError.badRequest(bodyError.details[0].message);
  }

  const review = await shopDiscoveryService.updateReview(
    req.user.id,
    paramValue.reviewId,
    bodyValue
  );

  return ApiResponse.success(review, 'Review updated successfully').send(res);
});

/**
 * DELETE /api/v1/user/reviews/:reviewId
 * Delete user's review
 */
exports.deleteReview = asyncHandler(async (req, res) => {
  const { error, value } = shopDiscoveryValidation.reviewIdParam.validate(req.params);
  if (error) {
    throw ApiError.badRequest(error.details[0].message);
  }

  await shopDiscoveryService.deleteReview(req.user.id, value.reviewId);

  return ApiResponse.success(null, 'Review deleted successfully').send(res);
});
