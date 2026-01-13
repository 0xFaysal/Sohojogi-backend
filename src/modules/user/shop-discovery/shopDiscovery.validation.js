/**
 * Shop Discovery Validation Schemas
 * ==================================
 * Joi validation schemas for all shop discovery endpoints
 * 
 * Validates:
 * - Query parameters for listings/search
 * - Path parameters (shop IDs, review IDs)
 * - Request bodies for favorites and reviews
 */

const Joi = require('joi');

/**
 * Common validation patterns
 */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * ==========================================
 * PARAMETER VALIDATIONS
 * ==========================================
 */

/**
 * Shop ID path parameter
 */
const shopIdParam = Joi.object({
  shopId: Joi.string()
    .pattern(UUID_PATTERN)
    .required()
    .messages({
      'string.pattern.base': 'Invalid shop ID format',
      'any.required': 'Shop ID is required'
    })
});

/**
 * Category/Type ID path parameter
 */
const categoryIdParam = Joi.object({
  typeId: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Category ID must be a number',
      'number.positive': 'Category ID must be positive',
      'any.required': 'Category ID is required'
    })
});

/**
 * Review ID path parameter
 */
const reviewIdParam = Joi.object({
  reviewId: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Review ID must be a number',
      'number.positive': 'Review ID must be positive',
      'any.required': 'Review ID is required'
    })
});

/**
 * ==========================================
 * QUERY VALIDATIONS
 * ==========================================
 */

/**
 * Basic pagination
 */
const pagination = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': 'Page must be at least 1'
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100'
    })
});

/**
 * GET /api/v1/user/shops - Browse shops
 */
const getShops = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  
  // Filter by shop type/category
  shopTypeId: Joi.number()
    .integer()
    .positive()
    .messages({
      'number.positive': 'Shop type ID must be positive'
    }),
  
  // Location filters
  divisionId: Joi.number().integer().positive(),
  districtId: Joi.number().integer().positive(),
  thanaId: Joi.number().integer().positive(),
  
  // Rating filter
  minRating: Joi.number()
    .min(1)
    .max(5)
    .messages({
      'number.min': 'Minimum rating must be at least 1',
      'number.max': 'Maximum rating cannot exceed 5'
    }),
  
  // Sorting
  sortBy: Joi.string()
    .valid('created_at', 'shop_name', 'rating', 'review_count')
    .default('created_at')
    .messages({
      'any.only': 'Sort by must be one of: created_at, shop_name, rating, review_count'
    }),
  sortOrder: Joi.string()
    .valid('ASC', 'DESC', 'asc', 'desc')
    .default('DESC')
    .messages({
      'any.only': 'Sort order must be ASC or DESC'
    })
});

/**
 * GET /api/v1/user/shops/search - Search shops
 */
const searchShops = Joi.object({
  query: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Search query must be at least 2 characters',
      'string.max': 'Search query cannot exceed 100 characters',
      'any.required': 'Search query is required'
    }),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  shopTypeId: Joi.number().integer().positive(),
  divisionId: Joi.number().integer().positive(),
  districtId: Joi.number().integer().positive(),
  thanaId: Joi.number().integer().positive(),
  minRating: Joi.number().min(1).max(5),
  sortBy: Joi.string().valid('created_at', 'shop_name', 'rating', 'review_count').default('rating'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
});

/**
 * GET /api/v1/user/shops/nearby - Nearby shops
 */
const getNearbyShops = Joi.object({
  latitude: Joi.number()
    .min(-90)
    .max(90)
    .required()
    .messages({
      'number.min': 'Latitude must be between -90 and 90',
      'number.max': 'Latitude must be between -90 and 90',
      'any.required': 'Latitude is required'
    }),
  longitude: Joi.number()
    .min(-180)
    .max(180)
    .required()
    .messages({
      'number.min': 'Longitude must be between -180 and 180',
      'number.max': 'Longitude must be between -180 and 180',
      'any.required': 'Longitude is required'
    }),
  radius: Joi.number()
    .min(0.5)
    .max(50)
    .default(5)
    .messages({
      'number.min': 'Radius must be at least 0.5 km',
      'number.max': 'Radius cannot exceed 50 km'
    }),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  shopTypeId: Joi.number().integer().positive(),
  minRating: Joi.number().min(1).max(5)
});

/**
 * GET /api/v1/user/shops/:shopId/reviews - Get reviews
 */
const getReviews = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  minRating: Joi.number().min(1).max(5),
  maxRating: Joi.number().min(1).max(5),
  sortBy: Joi.string()
    .valid('created_at', 'rating')
    .default('created_at'),
  sortOrder: Joi.string()
    .valid('ASC', 'DESC', 'asc', 'desc')
    .default('DESC')
}).custom((value, helpers) => {
  // Validate minRating <= maxRating if both provided
  if (value.minRating && value.maxRating && value.minRating > value.maxRating) {
    return helpers.error('custom.ratingRange');
  }
  return value;
}).messages({
  'custom.ratingRange': 'Minimum rating cannot be greater than maximum rating'
});

/**
 * ==========================================
 * BODY VALIDATIONS
 * ==========================================
 */

/**
 * POST /api/v1/user/shops/:shopId/favorite - Add to favorites
 */
const addFavorite = Joi.object({
  nickname: Joi.string()
    .max(50)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Nickname cannot exceed 50 characters'
    }),
  notes: Joi.string()
    .max(500)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Notes cannot exceed 500 characters'
    })
});

/**
 * PATCH /api/v1/user/shops/:shopId/favorite - Update favorite
 */
const updateFavorite = Joi.object({
  nickname: Joi.string()
    .max(50)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Nickname cannot exceed 50 characters'
    }),
  notes: Joi.string()
    .max(500)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Notes cannot exceed 500 characters'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

/**
 * POST /api/v1/user/shops/:shopId/reviews - Create review
 */
const createReview = Joi.object({
  rating: Joi.number()
    .min(1)
    .max(5)
    .precision(1)
    .required()
    .messages({
      'number.min': 'Rating must be at least 1',
      'number.max': 'Rating cannot exceed 5',
      'any.required': 'Rating is required'
    }),
  review_text: Joi.string()
    .max(2000)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Review text cannot exceed 2000 characters'
    }),
  is_anonymous: Joi.boolean()
    .default(false),
  due_id: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .messages({
      'number.positive': 'Due ID must be positive'
    })
});

/**
 * PATCH /api/v1/user/reviews/:reviewId - Update review
 */
const updateReview = Joi.object({
  rating: Joi.number()
    .min(1)
    .max(5)
    .precision(1)
    .messages({
      'number.min': 'Rating must be at least 1',
      'number.max': 'Rating cannot exceed 5'
    }),
  review_text: Joi.string()
    .max(2000)
    .trim()
    .allow(null, '')
    .messages({
      'string.max': 'Review text cannot exceed 2000 characters'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

module.exports = {
  // Parameters
  shopIdParam,
  categoryIdParam,
  reviewIdParam,
  
  // Queries
  pagination,
  getShops,
  searchShops,
  getNearbyShops,
  getReviews,
  
  // Bodies
  addFavorite,
  updateFavorite,
  createReview,
  updateReview
};
