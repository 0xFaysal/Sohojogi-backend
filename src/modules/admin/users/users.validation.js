/**
 * Admin User Management Validation Schemas
 * =========================================
 * Joi validation schemas for admin user management endpoints
 */

const Joi = require('joi');

// Common schemas
const userIdSchema = Joi.object({
  userId: Joi.string().uuid().required().messages({
    'string.uuid': 'Invalid user ID format',
    'any.required': 'User ID is required'
  })
});

const paginationSchema = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().valid('created_at', 'name', 'credit_score', 'total_dues', 'last_activity').default('created_at'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc')
};

/**
 * A-USR-001: Get Users List
 */
const getUsersSchema = {
  query: Joi.object({
    ...paginationSchema,
    search: Joi.string().max(100).allow('').optional(),
    status: Joi.string().valid('active', 'suspended', 'inactive', 'deleted').optional(),
    verified: Joi.boolean().optional(),
    nidVerified: Joi.boolean().optional(),
    creditScoreMin: Joi.number().integer().min(0).max(900).optional(),
    creditScoreMax: Joi.number().integer().min(0).max(900).optional(),
    hasActiveDues: Joi.boolean().optional(),
    hasActiveLoans: Joi.boolean().optional(),
    registeredFrom: Joi.date().iso().optional(),
    registeredTo: Joi.date().iso().optional(),
    lastActiveFrom: Joi.date().iso().optional(),
    lastActiveTo: Joi.date().iso().optional()
  })
};

/**
 * A-USR-002: Get User Details
 */
const getUserDetailsSchema = {
  params: userIdSchema
};

/**
 * A-USR-003: Create User
 */
const createUserSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required'
    }),
    phone: Joi.string().pattern(/^01[3-9]\d{8}$/).required().messages({
      'string.pattern.base': 'Phone number must be a valid Bangladeshi mobile number',
      'any.required': 'Phone number is required'
    }),
    email: Joi.string().email().allow('', null).optional(),
    nid: Joi.string().pattern(/^\d{10}$|^\d{13}$|^\d{17}$/).allow('', null).optional().messages({
      'string.pattern.base': 'NID must be 10, 13, or 17 digits'
    }),
    dateOfBirth: Joi.date().iso().max('now').optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    address: Joi.object({
      street: Joi.string().max(255).optional(),
      area: Joi.string().max(100).optional(),
      city: Joi.string().max(100).optional(),
      district: Joi.string().max(100).optional(),
      division: Joi.string().max(100).optional(),
      postalCode: Joi.string().max(10).optional()
    }).optional(),
    sendWelcomeEmail: Joi.boolean().default(true),
    sendPasswordSms: Joi.boolean().default(true),
    notes: Joi.string().max(500).allow('').optional()
  })
};

/**
 * A-USR-004: Update User
 */
const updateUserSchema = {
  params: userIdSchema,
  body: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    email: Joi.string().email().allow('', null).optional(),
    nid: Joi.string().pattern(/^\d{10}$|^\d{13}$|^\d{17}$/).allow('', null).optional(),
    dateOfBirth: Joi.date().iso().max('now').optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    address: Joi.object({
      street: Joi.string().max(255).optional(),
      area: Joi.string().max(100).optional(),
      city: Joi.string().max(100).optional(),
      district: Joi.string().max(100).optional(),
      division: Joi.string().max(100).optional(),
      postalCode: Joi.string().max(10).optional()
    }).optional(),
    profilePhoto: Joi.string().uri().allow('', null).optional(),
    tier: Joi.string().valid('FREE', 'PRO', 'ENTERPRISE').optional(),
    notes: Joi.string().max(500).allow('').optional()
  }).min(1).messages({
    'object.min': 'At least one field is required to update'
  })
};

/**
 * A-USR-005: Reset User Password
 */
const resetPasswordSchema = {
  params: userIdSchema,
  body: Joi.object({
    sendEmail: Joi.boolean().default(true),
    sendSms: Joi.boolean().default(true)
  })
};

/**
 * A-USR-006: Force Logout
 */
const forceLogoutSchema = {
  params: userIdSchema
};

/**
 * A-USR-007: Delete User
 */
const deleteUserSchema = {
  params: userIdSchema,
  body: Joi.object({
    reason: Joi.string().min(10).max(500).required().messages({
      'string.min': 'Deletion reason must be at least 10 characters',
      'string.max': 'Deletion reason cannot exceed 500 characters',
      'any.required': 'Deletion reason is required'
    }),
    forceDelete: Joi.boolean().default(false).description('Force delete even with active dues/loans (SUPER_ADMIN only)')
  })
};

/**
 * A-USR-008: Verify NID
 */
const verifyNIDSchema = {
  params: userIdSchema,
  body: Joi.object({
    verified: Joi.boolean().required().messages({
      'any.required': 'Verification status is required'
    }),
    notes: Joi.string().max(500).allow('').optional()
  })
};

/**
 * A-USR-009: Suspend User
 */
const suspendUserSchema = {
  params: userIdSchema,
  body: Joi.object({
    reason: Joi.string().min(10).max(500).required().messages({
      'string.min': 'Suspension reason must be at least 10 characters',
      'string.max': 'Suspension reason cannot exceed 500 characters',
      'any.required': 'Suspension reason is required'
    }),
    durationDays: Joi.number().integer().min(0).max(365).default(0).messages({
      'number.min': 'Duration must be a positive number',
      'number.max': 'Duration cannot exceed 365 days'
    }),
    notifyUser: Joi.boolean().default(true)
  })
};

/**
 * A-USR-010: Unsuspend User
 */
const unsuspendUserSchema = {
  params: userIdSchema,
  body: Joi.object({
    notes: Joi.string().max(500).allow('').optional(),
    notifyUser: Joi.boolean().default(true)
  })
};

/**
 * Get User Activity
 */
const getUserActivitySchema = {
  params: userIdSchema,
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    action: Joi.string().valid(
      'login', 'logout', 'profile_update', 'password_change',
      'due_created', 'due_paid', 'loan_applied', 'payment_made',
      'shop_linked', 'shop_unlinked', 'report_viewed'
    ).optional(),
    dateFrom: Joi.date().iso().optional(),
    dateTo: Joi.date().iso().optional()
  })
};

/**
 * Get User Stats
 */
const getUserStatsSchema = {
  query: Joi.object({
    period: Joi.string().valid('today', 'week', 'month', 'year', 'all').default('month')
  })
};

module.exports = {
  getUsersSchema,
  getUserDetailsSchema,
  createUserSchema,
  updateUserSchema,
  resetPasswordSchema,
  forceLogoutSchema,
  deleteUserSchema,
  verifyNIDSchema,
  suspendUserSchema,
  unsuspendUserSchema,
  getUserActivitySchema,
  getUserStatsSchema
};
