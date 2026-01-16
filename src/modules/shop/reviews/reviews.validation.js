/**
 * Shop Reviews Validation Schemas
 * =================================
 * Joi validation for review endpoints
 */

const Joi = require('joi');

/**
 * Get reviews list
 */
const getReviews = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
    rating: Joi.number().integer().min(1).max(5),
    has_response: Joi.boolean(),
    sort_by: Joi.string().valid('created_at', 'rating').default('created_at'),
    sort_order: Joi.string().valid('ASC', 'DESC').default('DESC'),
    search: Joi.string().max(100)
  })
};

/**
 * Review ID param
 */
const reviewIdParam = {
  params: Joi.object({
    reviewId: Joi.number().integer().positive().required()
  })
};

/**
 * Respond to review
 */
const respondToReview = {
  params: Joi.object({
    reviewId: Joi.number().integer().positive().required()
  }),
  body: Joi.object({
    response_text: Joi.string().min(10).max(1000).required()
      .messages({
        'string.min': 'Response must be at least 10 characters',
        'any.required': 'Response text is required'
      })
  })
};

/**
 * Report review
 */
const reportReview = {
  params: Joi.object({
    reviewId: Joi.number().integer().positive().required()
  }),
  body: Joi.object({
    reason: Joi.string().valid(
      'SPAM', 'INAPPROPRIATE', 'FAKE', 'HARASSMENT', 
      'IRRELEVANT', 'COMPETITOR', 'OTHER'
    ).required(),
    description: Joi.string().max(500).when('reason', {
      is: 'OTHER',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  })
};

/**
 * Review analytics query
 */
const analyticsQuery = {
  query: Joi.object({
    period: Joi.number().integer().min(7).max(365).default(30)
  })
};

module.exports = {
  getReviews,
  reviewIdParam,
  respondToReview,
  reportReview,
  analyticsQuery
};
