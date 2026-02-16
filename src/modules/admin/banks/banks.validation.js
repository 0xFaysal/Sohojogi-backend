/**
 * Admin Bank Management Validation Schemas (Simplified)
 * ======================================================
 * Joi validation schemas for admin bank management endpoints
 * 
 * NOTE: System supports only ONE bank with minimal fields.
 * Removed: branch schemas, API key schemas, complex bank creation fields
 */

const Joi = require('joi');

// Bank status enum
const BANK_STATUS = ['ACTIVE', 'SUSPENDED', 'INACTIVE'];

// Loan status enum
const LOAN_STATUS = ['ACTIVE', 'PAID', 'OVERDUE', 'DEFAULTED', 'CLOSED'];

// Commission status enum
const COMMISSION_STATUS = ['PENDING', 'PAID', 'CANCELLED'];

/**
 * A-BNK-001: Get bank (single bank system - no pagination needed)
 */
const getBanksSchema = {
  query: Joi.object({})
};

/**
 * A-BNK-002: Create bank schema (simplified - minimal fields)
 */
const createBankSchema = {
  body: Joi.object({
    bankName: Joi.string().min(3).max(100).required()
      .messages({ 'any.required': 'Bank name is required' }),
    bankEmail: Joi.string().email().required()
      .messages({ 'any.required': 'Bank email is required' }),
    bankPhone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/).required()
      .messages({
        'any.required': 'Bank phone is required',
        'string.pattern.base': 'Invalid Bangladesh phone number format'
      }),
    bankLogo: Joi.string().uri().max(255),

    // Initial loan settings
    settings: Joi.object({
      defaultMinLoan: Joi.number().positive().default(3000),
      defaultMaxLoan: Joi.number().positive().min(Joi.ref('defaultMinLoan')).default(50000),
      defaultInterestRate: Joi.number().min(0).max(100).default(15),
      defaultTenureMonths: Joi.number().integer().min(1).max(120).default(12),
      defaultMinCreditScore: Joi.number().integer().min(0).max(1000).default(500),
      autoApproveEnabled: Joi.boolean().default(false)
    })
  })
};

/**
 * A-BNK-003: Get bank details schema
 */
const getBankDetailsSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
      .messages({ 'any.required': 'Bank ID is required' })
  })
};

/**
 * A-BNK-004: Update bank schema (simplified - only editable fields)
 */
const updateBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    bankName: Joi.string().min(3).max(100),
    bankEmail: Joi.string().email(),
    bankPhone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/),
    bankLogo: Joi.string().uri().max(255).allow(null, ''),
    settings: Joi.object({
      defaultMinLoan: Joi.number().positive(),
      defaultMaxLoan: Joi.number().positive(),
      defaultInterestRate: Joi.number().min(0).max(100),
      defaultTenureMonths: Joi.number().integer().min(1).max(120),
      defaultMinCreditScore: Joi.number().integer().min(0).max(1000),
      autoApproveEnabled: Joi.boolean(),
      autoApproveMaxAmount: Joi.number().positive(),
      autoApproveMinScore: Joi.number().integer().min(0).max(1000),
      notificationEmail: Joi.boolean(),
      notificationSms: Joi.boolean()
    })
  }).min(1).messages({
    'object.min': 'At least one field must be provided for update'
  })
};

/**
 * A-BNK-005: Get bank loan portfolio schema
 */
const getBankLoanPortfolioSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    status: Joi.string().valid(...LOAN_STATUS),
    sortBy: Joi.string().valid('created_at', 'principal_amount', 'outstanding_amount', 'status', 'start_date').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC'),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
  })
};

/**
 * A-BNK-006: Get bank commission schema
 */
const getBankCommissionSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    status: Joi.string().valid(...COMMISSION_STATUS),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
  })
};

/**
 * A-BNK-009: Suspend bank schema
 */
const suspendBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    reason: Joi.string().max(500).required()
      .messages({ 'any.required': 'Suspension reason is required' }),
    notifyBank: Joi.boolean().default(true)
  })
};

/**
 * A-BNK-010: Activate bank schema
 */
const activateBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    notifyBank: Joi.boolean().default(true)
  })
};

/**
 * A-BNK-011: Delete bank schema
 */
const deleteBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    reason: Joi.string().max(500).required()
      .messages({ 'any.required': 'Deletion reason is required' }),
    forceDelete: Joi.boolean().default(false)
  })
};

/**
 * A-BNK-012: Get bank activity schema
 */
const getBankActivitySchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(50),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
  })
};

/**
 * Force logout bank schema
 */
const forceLogoutBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  })
};

/**
 * Get bank stats schema
 */
const getBankStatsSchema = {
  query: Joi.object({})
};

module.exports = {
  getBanksSchema,
  createBankSchema,
  getBankDetailsSchema,
  updateBankSchema,
  getBankLoanPortfolioSchema,
  getBankCommissionSchema,
  suspendBankSchema,
  activateBankSchema,
  deleteBankSchema,
  getBankActivitySchema,
  forceLogoutBankSchema,
  getBankStatsSchema
};
