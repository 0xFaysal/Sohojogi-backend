/**
 * User Bank Loans Validation Schemas
 * ===================================
 * Joi validation schemas for loan endpoints
 */

const Joi = require('joi');

// Valid enums
const LOAN_TYPES = ['PERSONAL', 'BUSINESS', 'EDUCATION', 'HOME', 'AUTO', 'AGRICULTURE', 'MICROFINANCE'];
const APPLICATION_STATUSES = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'APPROVED', 'REJECTED', 'DISBURSED', 'CANCELLED'];
const LOAN_STATUSES = ['ACTIVE', 'PAID', 'OVERDUE', 'DEFAULTED', 'CLOSED'];
const EMI_STATUSES = ['UPCOMING', 'DUE', 'PAID', 'PARTIAL', 'OVERDUE', 'WAIVED'];
const PAYMENT_METHODS = ['CASH', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER', 'AUTO_DEBIT'];
const INTEREST_TYPES = ['FLAT', 'REDUCING'];
const DOCUMENT_TYPES = ['NID', 'PASSPORT', 'DRIVING_LICENSE', 'TIN', 'BANK_STATEMENT', 'SALARY_SLIP', 'BUSINESS_LICENSE', 'INCOME_PROOF', 'ADDRESS_PROOF', 'OTHER'];
const EMPLOYMENT_TYPES = ['SALARIED', 'SELF_EMPLOYED', 'BUSINESS_OWNER', 'FREELANCER', 'RETIRED', 'STUDENT', 'UNEMPLOYED'];

const loansValidation = {
  /**
   * ==========================================
   * ELIGIBILITY & OFFERS
   * ==========================================
   */

  // GET /eligibility - No params required

  // GET /offers
  browseOffers: Joi.object({
    bankId: Joi.string().uuid(),
    loanType: Joi.string().valid(...LOAN_TYPES),
    minAmount: Joi.number().positive().min(1000),
    maxAmount: Joi.number().positive().max(100000000).when('minAmount', {
      is: Joi.exist(),
      then: Joi.number().min(Joi.ref('minAmount'))
    }),
    minTenure: Joi.number().integer().positive().min(1),
    maxTenure: Joi.number().integer().positive().max(360).when('minTenure', {
      is: Joi.exist(),
      then: Joi.number().min(Joi.ref('minTenure'))
    }),
    maxInterestRate: Joi.number().positive().max(50),
    sortBy: Joi.string().valid('interest_rate', 'max_amount', 'min_tenure', 'bank_name', 'created_at').default('interest_rate'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('ASC'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20)
  }),

  // GET /offers/:productId
  getProductDetails: Joi.object({
    productId: Joi.number().integer().positive().required()
  }),

  /**
   * ==========================================
   * LOAN CALCULATOR
   * ==========================================
   */

  // POST /calculate
  calculateLoan: Joi.object({
    principal: Joi.number().positive().min(1000).max(100000000).required()
      .messages({
        'number.min': 'Loan amount must be at least ৳1,000',
        'number.max': 'Loan amount cannot exceed ৳10 crore',
        'any.required': 'Loan amount is required'
      }),
    interestRate: Joi.number().positive().min(0.1).max(50).required()
      .messages({
        'number.min': 'Interest rate must be at least 0.1%',
        'number.max': 'Interest rate cannot exceed 50%',
        'any.required': 'Interest rate is required'
      }),
    tenureMonths: Joi.number().integer().positive().min(1).max(360).required()
      .messages({
        'number.min': 'Tenure must be at least 1 month',
        'number.max': 'Tenure cannot exceed 360 months (30 years)',
        'any.required': 'Tenure is required'
      }),
    interestType: Joi.string().valid(...INTEREST_TYPES).default('REDUCING')
  }),

  // POST /calculate/:productId
  calculateWithProduct: {
    params: Joi.object({
      productId: Joi.number().integer().positive().required()
    }),
    body: Joi.object({
      amount: Joi.number().positive().min(1000).max(100000000).required()
        .messages({
          'number.min': 'Loan amount must be at least ৳1,000',
          'any.required': 'Loan amount is required'
        }),
      tenureMonths: Joi.number().integer().positive().min(1).max(360).required()
        .messages({
          'any.required': 'Tenure is required'
        })
    })
  },

  /**
   * ==========================================
   * LOAN APPLICATION
   * ==========================================
   */

  // POST /apply
  applyForLoan: Joi.object({
    productId: Joi.number().integer().positive().required()
      .messages({ 'any.required': 'Loan product is required' }),
    requestedAmount: Joi.number().positive().min(1000).max(100000000).required()
      .messages({
        'number.min': 'Loan amount must be at least ৳1,000',
        'any.required': 'Requested amount is required'
      }),
    requestedTenure: Joi.number().integer().positive().min(1).max(360).required()
      .messages({ 'any.required': 'Requested tenure is required' }),
    purpose: Joi.string().min(10).max(500).required()
      .messages({
        'string.min': 'Purpose must be at least 10 characters',
        'any.required': 'Loan purpose is required'
      }),
    
    // Employment info
    employmentType: Joi.string().valid(...EMPLOYMENT_TYPES).required()
      .messages({ 'any.required': 'Employment type is required' }),
    employerName: Joi.string().max(200).when('employmentType', {
      is: Joi.valid('SALARIED'),
      then: Joi.required()
    }),
    monthlyIncome: Joi.number().positive().required()
      .messages({ 'any.required': 'Monthly income is required' }),
    yearsEmployed: Joi.number().min(0).max(50),
    
    // Bank details
    bankAccountNumber: Joi.string().pattern(/^[0-9]{9,18}$/)
      .messages({ 'string.pattern.base': 'Invalid bank account number format' }),
    bankName: Joi.string().max(100),
    branchName: Joi.string().max(100),
    
    // References (optional)
    references: Joi.array().items(
      Joi.object({
        name: Joi.string().max(100).required(),
        relationship: Joi.string().max(50).required(),
        phone: Joi.string().pattern(/^(\+?880)?[0-9]{10,11}$/).required(),
        address: Joi.string().max(300)
      })
    ).max(3),
    
    // Collateral (for secured loans)
    collateral: Joi.object({
      type: Joi.string().valid('PROPERTY', 'VEHICLE', 'FIXED_DEPOSIT', 'GOLD', 'OTHER').required(),
      description: Joi.string().max(500).required(),
      estimatedValue: Joi.number().positive().required()
    }),
    
    // Additional info
    existingLoans: Joi.array().items(
      Joi.object({
        lender: Joi.string().max(100).required(),
        outstandingAmount: Joi.number().positive().required(),
        emiAmount: Joi.number().positive().required()
      })
    ),
    
    additionalNotes: Joi.string().max(1000)
  }),

  // POST /applications/:applicationId/documents
  uploadDocument: {
    params: Joi.object({
      applicationId: Joi.number().integer().positive().required()
    }),
    body: Joi.object({
      documentType: Joi.string().valid(...DOCUMENT_TYPES).required()
        .messages({ 'any.required': 'Document type is required' }),
      filePath: Joi.string().max(500).required()
        .messages({ 'any.required': 'File path is required' }),
      fileSize: Joi.number().integer().positive().max(10485760) // 10MB max
        .messages({ 'number.max': 'File size cannot exceed 10MB' }),
      mimeType: Joi.string().valid(
        'image/jpeg', 'image/png', 'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ),
      description: Joi.string().max(300)
    })
  },

  // GET /applications/:applicationId
  trackApplication: Joi.object({
    applicationId: Joi.number().integer().positive().required()
  }),

  // GET /applications
  getApplications: Joi.object({
    status: Joi.string().valid(...APPLICATION_STATUSES),
    bankId: Joi.string().uuid(),
    sortBy: Joi.string().valid('created_at', 'requested_amount', 'status', 'updated_at').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20)
  }),

  // POST /applications/:applicationId/cancel
  cancelApplication: Joi.object({
    applicationId: Joi.number().integer().positive().required()
  }),

  // POST /applications/:applicationId/sign
  signAgreement: {
    params: Joi.object({
      applicationId: Joi.number().integer().positive().required()
    }),
    body: Joi.object({
      signature: Joi.string().required()
        .messages({ 'any.required': 'Signature is required' }),
      agreeToTerms: Joi.boolean().valid(true).required()
        .messages({
          'any.only': 'You must agree to the terms and conditions',
          'any.required': 'Agreement to terms is required'
        }),
      otp: Joi.string().pattern(/^[0-9]{6}$/)
        .messages({ 'string.pattern.base': 'OTP must be 6 digits' })
    })
  },

  /**
   * ==========================================
   * ACTIVE LOANS
   * ==========================================
   */

  // GET /active - No params required

  // GET /:loanId
  getLoanDetails: Joi.object({
    loanId: Joi.string().uuid().required()
  }),

  /**
   * ==========================================
   * REPAYMENT
   * ==========================================
   */

  // GET /:loanId/schedule
  getRepaymentSchedule: {
    params: Joi.object({
      loanId: Joi.string().uuid().required()
    }),
    query: Joi.object({
      status: Joi.string().valid(...EMI_STATUSES),
      upcoming: Joi.string().valid('true', 'false')
    })
  },

  // POST /:loanId/pay
  makeLoanPayment: {
    params: Joi.object({
      loanId: Joi.string().uuid().required()
    }),
    body: Joi.object({
      amount: Joi.number().positive().min(100).max(100000000).required()
        .messages({
          'number.min': 'Payment amount must be at least ৳100',
          'any.required': 'Payment amount is required'
        }),
      paymentMethod: Joi.string().valid(...PAYMENT_METHODS).required()
        .messages({ 'any.required': 'Payment method is required' }),
      emiId: Joi.number().integer().positive(),
      transactionReference: Joi.string().max(100).when('paymentMethod', {
        is: Joi.valid('BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER'),
        then: Joi.required()
          .messages({ 'any.required': 'Transaction reference is required for digital payments' })
      }),
      notes: Joi.string().max(500)
    })
  },

  // GET /:loanId/payments
  getLoanPaymentHistory: {
    params: Joi.object({
      loanId: Joi.string().uuid().required()
    }),
    query: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20)
    })
  },

  /**
   * ==========================================
   * LOAN HISTORY
   * ==========================================
   */

  // GET /history
  getLoanHistory: Joi.object({
    status: Joi.string().valid(...LOAN_STATUSES),
    bankId: Joi.string().uuid(),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
    sortBy: Joi.string().valid('disbursed_at', 'principal_amount', 'status', 'bank_name').default('disbursed_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20)
  }),

  // GET /pre-approved - No params required

  // GET /summary - No params required

  // GET /banks - No params required
};

module.exports = loansValidation;
