/**
 * Admin Bank Management Validation Schemas
 * =========================================
 * Joi validation schemas for admin bank management endpoints
 * 
 * Features:
 * - A-BNK-001 to A-BNK-012: Bank Management validations
 */

const Joi = require('joi');

// Bank status enum
const BANK_STATUS = ['PENDING', 'ACTIVE', 'SUSPENDED', 'INACTIVE'];

// Loan status enum
const LOAN_STATUS = ['ACTIVE', 'PAID', 'OVERDUE', 'DEFAULTED', 'CLOSED'];

// Commission status enum
const COMMISSION_STATUS = ['PENDING', 'PAID', 'CANCELLED'];

// API permissions enum
const API_PERMISSIONS = ['read', 'write', 'admin', 'loans', 'applications', 'reports'];

/**
 * A-BNK-001: Get banks list schema
 */
const getBanksSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    search: Joi.string().max(100).trim(),
    status: Joi.string().valid(...BANK_STATUS),
    hasActiveLoans: Joi.boolean(),
    sortBy: Joi.string().valid('created_at', 'bank_name', 'bank_code', 'status', 'last_login').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC'),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
  })
};

/**
 * A-BNK-002: Create bank schema
 */
const createBankSchema = {
  body: Joi.object({
    // Required bank info
    bankName: Joi.string().min(3).max(100).required()
      .messages({ 'any.required': 'Bank name is required' }),
    bankShortCode: Joi.string().min(2).max(10).uppercase().required()
      .messages({ 'any.required': 'Bank short code is required' }),
    bankEmail: Joi.string().email().required()
      .messages({ 'any.required': 'Bank email is required' }),
    bankPhone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/).required()
      .messages({
        'any.required': 'Bank phone is required',
        'string.pattern.base': 'Invalid phone number format'
      }),
    bankLicenseNo: Joi.string().min(5).max(50).required()
      .messages({ 'any.required': 'Bank license number is required' }),
    licenseIssueDate: Joi.date().iso().required()
      .messages({ 'any.required': 'License issue date is required' }),
    licenseExpiryDate: Joi.date().iso().min(Joi.ref('licenseIssueDate')).required()
      .messages({
        'any.required': 'License expiry date is required',
        'date.min': 'License expiry date must be after issue date'
      }),
    routingNumber: Joi.string().pattern(/^[0-9]{9}$/).required()
      .messages({
        'any.required': 'Routing number is required',
        'string.pattern.base': 'Routing number must be exactly 9 digits'
      }),

    // Optional bank info
    hotlineNumber: Joi.string().pattern(/^[0-9+\-\s]{7,20}$/),
    websiteUrl: Joi.string().uri().max(255),
    regulatoryAuthority: Joi.string().max(100).default('Bangladesh Bank'),
    swiftCode: Joi.string().pattern(/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/)
      .messages({ 'string.pattern.base': 'Invalid SWIFT code format' }),
    bankLogo: Joi.string().uri().max(255),

    // Head office address
    headOfficeAddress: Joi.object({
      streetAddress: Joi.string().max(200).required(),
      area: Joi.string().max(100),
      postCode: Joi.string().max(10),
      thanaId: Joi.number().integer().positive(),
      districtId: Joi.number().integer().positive().required(),
      divisionId: Joi.number().integer().positive().required()
    }),

    // Primary contact
    primaryContact: Joi.object({
      name: Joi.string().max(100).required(),
      email: Joi.string().email().required(),
      phone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/).required(),
      designation: Joi.string().max(100).required()
    }),

    // Initial settings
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
 * A-BNK-004: Update bank schema
 */
const updateBankSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    bankName: Joi.string().min(3).max(100),
    bankShortCode: Joi.string().min(2).max(10).uppercase(),
    bankEmail: Joi.string().email(),
    bankPhone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/),
    hotlineNumber: Joi.string().pattern(/^[0-9+\-\s]{7,20}$/),
    websiteUrl: Joi.string().uri().max(255),
    regulatoryAuthority: Joi.string().max(100),
    swiftCode: Joi.string().pattern(/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/),
    routingNumber: Joi.string().pattern(/^[0-9]{9}$/),
    bankLogo: Joi.string().uri().max(255),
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
 * A-BNK-007: Generate API key schema
 */
const generateApiKeySchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    name: Joi.string().max(100).default('Default API Key'),
    permissions: Joi.array().items(Joi.string().valid(...API_PERMISSIONS)).default(['read']),
    expiresAt: Joi.date().iso().min('now'),
    ipWhitelist: Joi.array().items(
      Joi.string().ip({ version: ['ipv4', 'ipv6'], cidr: 'optional' })
    ),
    rateLimit: Joi.number().integer().min(1).max(10000).default(60)
  })
};

/**
 * A-BNK-008: Revoke API key schema
 */
const revokeApiKeySchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required(),
    keyId: Joi.number().integer().positive().required()
  }),
  body: Joi.object({
    reason: Joi.string().max(500)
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
      .messages({
        'boolean.base': 'forceDelete must be a boolean. Set to true to delete bank with active loans.'
      })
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
    activityType: Joi.string().valid('LOGIN', 'API', 'LOAN', 'ALL'),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
  })
};

/**
 * Add bank branch schema
 */
const addBankBranchSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    branchName: Joi.string().min(3).max(100).required()
      .messages({ 'any.required': 'Branch name is required' }),
    branchPhone: Joi.string().pattern(/^(\+880|0)[0-9]{9,10}$/),
    branchEmail: Joi.string().email(),
    branchManager: Joi.string().max(100),
    routingNumber: Joi.string().pattern(/^[0-9]{9}$/),
    isMainBranch: Joi.boolean().default(false),
    address: Joi.object({
      streetAddress: Joi.string().max(200).required(),
      area: Joi.string().max(100),
      postCode: Joi.string().max(10),
      thanaId: Joi.number().integer().positive(),
      districtId: Joi.number().integer().positive().required(),
      divisionId: Joi.number().integer().positive().required()
    })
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
 * Get bank stats schema (no params required)
 */
const getBankStatsSchema = {
  query: Joi.object({})
};

/**
 * Get bank API keys schema
 */
const getBankApiKeysSchema = {
  params: Joi.object({
    bankId: Joi.string().uuid().required()
  })
};

module.exports = {
  getBanksSchema,
  createBankSchema,
  getBankDetailsSchema,
  updateBankSchema,
  getBankLoanPortfolioSchema,
  getBankCommissionSchema,
  generateApiKeySchema,
  revokeApiKeySchema,
  suspendBankSchema,
  activateBankSchema,
  deleteBankSchema,
  getBankActivitySchema,
  addBankBranchSchema,
  forceLogoutBankSchema,
  getBankStatsSchema,
  getBankApiKeysSchema
};
