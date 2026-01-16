/**
 * Common Feedback Validation Schemas
 * ===================================
 * Joi validation schemas for feedback endpoints
 */

const Joi = require('joi');

/**
 * ==========================================
 * FEEDBACK SUBMISSION VALIDATIONS
 * ==========================================
 */

const submitFeedback = Joi.object({
  category: Joi.string()
    .valid(
      'BUG_REPORT', 
      'FEATURE_REQUEST', 
      'GENERAL', 
      'USABILITY', 
      'PERFORMANCE',
      'SUGGESTION',
      'COMPLAINT',
      'APPRECIATION'
    )
    .required()
    .messages({
      'any.only': 'Invalid feedback category',
      'any.required': 'Category is required'
    }),
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .messages({
      'number.min': 'Rating must be between 1 and 5',
      'number.max': 'Rating must be between 1 and 5'
    }),
  title: Joi.string()
    .trim()
    .min(3)
    .max(200)
    .required()
    .messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 200 characters',
      'any.required': 'Title is required'
    }),
  description: Joi.string()
    .trim()
    .min(10)
    .max(5000)
    .required()
    .messages({
      'string.min': 'Description must be at least 10 characters',
      'string.max': 'Description cannot exceed 5000 characters',
      'any.required': 'Description is required'
    }),
  app_version: Joi.string()
    .max(50)
    .allow(null),
  device_info: Joi.object({
    platform: Joi.string().max(50),
    os_version: Joi.string().max(50),
    device_model: Joi.string().max(100),
    screen_size: Joi.string().max(50)
  }).allow(null)
});

/**
 * ==========================================
 * QUERY VALIDATIONS
 * ==========================================
 */

const feedbackListQuery = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(20)
});

const adminFeedbackQuery = Joi.object({
  category: Joi.string()
    .valid(
      'BUG_REPORT', 
      'FEATURE_REQUEST', 
      'GENERAL', 
      'USABILITY', 
      'PERFORMANCE',
      'SUGGESTION',
      'COMPLAINT',
      'APPRECIATION'
    ),
  status: Joi.string()
    .valid('PENDING', 'REVIEWED', 'RESPONDED', 'RESOLVED', 'DISMISSED'),
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5),
  submitterType: Joi.string()
    .valid('USER', 'SHOP', 'BANK'),
  sortBy: Joi.string()
    .valid('created_at', 'rating', 'status', 'category')
    .default('created_at'),
  sortOrder: Joi.string()
    .valid('ASC', 'DESC', 'asc', 'desc')
    .default('DESC'),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
});

/**
 * ==========================================
 * ADMIN RESPONSE VALIDATION
 * ==========================================
 */

const respondToFeedback = Joi.object({
  response: Joi.string()
    .trim()
    .min(5)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Response must be at least 5 characters',
      'string.max': 'Response cannot exceed 2000 characters',
      'any.required': 'Response is required'
    }),
  status: Joi.string()
    .valid('REVIEWED', 'RESPONDED', 'RESOLVED', 'DISMISSED')
    .default('RESPONDED')
});

/**
 * ==========================================
 * PARAM VALIDATIONS
 * ==========================================
 */

const feedbackIdParam = Joi.object({
  feedbackId: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Invalid feedback ID',
      'any.required': 'Feedback ID is required'
    })
});

module.exports = {
  submitFeedback,
  feedbackListQuery,
  adminFeedbackQuery,
  respondToFeedback,
  feedbackIdParam
};
