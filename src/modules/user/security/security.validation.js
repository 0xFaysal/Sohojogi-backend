/**
 * User Security Validation Schemas
 * =================================
 * Joi validation schemas for security endpoints
 */

const Joi = require('joi');

const securityValidation = {
  /**
   * ==========================================
   * PIN LOCK (U-SEC-003)
   * ==========================================
   */

  setPin: Joi.object({
    pin: Joi.string()
      .pattern(/^\d{4,6}$/)
      .required()
      .messages({
        'any.required': 'PIN is required',
        'string.pattern.base': 'PIN must be 4-6 digits'
      })
  }),

  verifyPin: Joi.object({
    pin: Joi.string()
      .pattern(/^\d{4,6}$/)
      .required()
      .messages({
        'any.required': 'PIN is required',
        'string.pattern.base': 'PIN must be 4-6 digits'
      })
  }),

  changePin: Joi.object({
    currentPin: Joi.string()
      .pattern(/^\d{4,6}$/)
      .required()
      .messages({
        'any.required': 'Current PIN is required',
        'string.pattern.base': 'PIN must be 4-6 digits'
      }),
    newPin: Joi.string()
      .pattern(/^\d{4,6}$/)
      .required()
      .invalid(Joi.ref('currentPin'))
      .messages({
        'any.required': 'New PIN is required',
        'string.pattern.base': 'PIN must be 4-6 digits',
        'any.invalid': 'New PIN must be different from current PIN'
      })
  }),

  removePin: Joi.object({
    pin: Joi.string()
      .pattern(/^\d{4,6}$/)
      .required()
      .messages({
        'any.required': 'PIN is required to remove',
        'string.pattern.base': 'PIN must be 4-6 digits'
      })
  }),


  /**
   * ==========================================
   * LOGIN ALERTS (U-SEC-005)
   * ==========================================
   */

  updateLoginAlerts: Joi.object({
    enabled: Joi.boolean().optional(),
    email: Joi.boolean().optional(),
    push: Joi.boolean().optional(),
    sms: Joi.boolean().optional()
  }).min(1).messages({
    'object.min': 'At least one setting must be provided'
  }),

  alertsQuery: Joi.object({
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    alertType: Joi.string()
      .valid('BRUTE_FORCE', 'NEW_DEVICE', 'NEW_LOCATION', 'SUSPICIOUS_TRANSACTION', 
             'ACCOUNT_TAKEOVER', 'MULTIPLE_FAILED_OTP', 'IP_BLACKLISTED', 'UNUSUAL_ACTIVITY')
      .optional(),
    severity: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').optional(),
    resolved: Joi.boolean().optional()
  }),


  /**
   * ==========================================
   * PRIVACY SETTINGS (U-SEC-006)
   * ==========================================
   */

  updatePrivacySettings: Joi.object({
    profileVisibility: Joi.string().valid('PUBLIC', 'PRIVATE', 'SHOPS_ONLY').optional(),
    showCreditScore: Joi.boolean().optional(),
    showTransactionHistory: Joi.boolean().optional(),
    allowShopSearch: Joi.boolean().optional(),
    showInLeaderboard: Joi.boolean().optional(),
    dataSharing: Joi.object({
      analytics: Joi.boolean().optional(),
      partners: Joi.boolean().optional()
    }).optional()
  }).min(1).messages({
    'object.min': 'At least one setting must be provided'
  }),


  /**
   * ==========================================
   * DOWNLOAD DATA (U-SEC-007)
   * ==========================================
   */

  requestDataDownload: Joi.object({
    dataTypes: Joi.array()
      .items(Joi.string().valid('PROFILE', 'TRANSACTIONS', 'CREDIT_HISTORY', 'PAYMENTS', 'DEVICES', 'ACTIVITY'))
      .min(1)
      .optional()
  }),


  /**
   * ==========================================
   * QR PRIVACY (U-SEC-008)
   * ==========================================
   */

  updateQRSettings: Joi.object({
    enabled: Joi.boolean().optional(),
    showName: Joi.boolean().optional(),
    showPhone: Joi.boolean().optional(),
    showPhoto: Joi.boolean().optional(),
    requirePin: Joi.boolean().optional()
  }).min(1).messages({
    'object.min': 'At least one QR setting must be provided'
  }),


  /**
   * ==========================================
   * BLOCK SHOPS (U-SEC-009)
   * ==========================================
   */

  blockShop: Joi.object({
    shopId: Joi.number().integer().positive().required()
      .messages({ 'any.required': 'Shop ID is required' }),
    reason: Joi.string().max(500).optional()
  }),

  shopId: Joi.object({
    shopId: Joi.number().integer().positive().required()
      .messages({ 'any.required': 'Shop ID is required' })
  }),


  /**
   * ==========================================
   * ACTIVITY LOG (U-SEC-010)
   * ==========================================
   */

  activityLogQuery: Joi.object({
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    activityType: Joi.string().max(50).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional()
  }),


  /**
   * ==========================================
   * COMMON
   * ==========================================
   */

  paginationQuery: Joi.object({
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  })
};

module.exports = securityValidation;
