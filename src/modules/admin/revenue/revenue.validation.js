/**
 * Admin Revenue & Billing Validation Schemas
 * ============================================
 * Joi validation schemas for revenue management endpoints
 */

const Joi = require('joi');

// Common validation patterns
const uuidPattern = Joi.string().uuid();
const datePattern = Joi.date().iso();
const paginationSchema = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
};

/**
 * A-REV-001: Get total revenue
 */
const getTotalRevenueSchema = {
  query: Joi.object({
    dateFrom: datePattern.optional(),
    dateTo: datePattern.optional(),
    currency: Joi.string().length(3).default('BDT')
  })
};

/**
 * A-REV-002: Get subscription revenue
 */
const getSubscriptionRevenueSchema = {
  query: Joi.object({
    ...paginationSchema,
    status: Joi.string().valid('ACTIVE', 'EXPIRED', 'CANCELLED', 'PENDING').optional(),
    planId: Joi.number().integer().positive().optional(),
    billingCycle: Joi.string().valid('MONTHLY', 'YEARLY').optional(),
    dateFrom: datePattern.optional(),
    dateTo: datePattern.optional(),
    sortBy: Joi.string().valid('created_at', 'start_date', 'end_date', 'plan_id').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
  })
};

/**
 * A-REV-003: Get bank commission revenue
 */
const getBankCommissionRevenueSchema = {
  query: Joi.object({
    ...paginationSchema,
    bankId: uuidPattern.optional(),
    status: Joi.string().valid('PENDING', 'PAID').optional(),
    dateFrom: datePattern.optional(),
    dateTo: datePattern.optional(),
    sortBy: Joi.string().valid('created_at', 'loan_amount', 'commission_amount', 'paid_at').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
  })
};

/**
 * A-REV-004: Get pending payments
 */
const getPendingPaymentsSchema = {
  query: Joi.object({
    ...paginationSchema,
    type: Joi.string().valid('ALL', 'SUBSCRIPTION', 'COMMISSION').default('ALL'),
    daysOverdue: Joi.number().integer().min(0).optional(),
    minAmount: Joi.number().positive().optional(),
    sortBy: Joi.string().valid('end_date', 'amount_due', 'days_overdue').default('end_date'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('ASC')
  })
};

/**
 * A-REV-005: Issue invoice
 */
const issueInvoiceSchema = {
  body: Joi.object({
    shopId: uuidPattern.required(),
    subscriptionId: Joi.number().integer().positive().optional(),
    amount: Joi.number().positive().required(),
    taxRate: Joi.number().min(0).max(100).default(0),
    dueDate: datePattern.required(),
    notes: Joi.string().max(500).optional(),
    lineItems: Joi.array().items(
      Joi.object({
        description: Joi.string().max(255).required(),
        quantity: Joi.number().positive().required(),
        unitPrice: Joi.number().positive().required(),
        amount: Joi.number().positive().required()
      })
    ).optional()
  })
};

/**
 * A-REV-006: Record manual payment
 */
const recordManualPaymentSchema = {
  body: Joi.object({
    entityType: Joi.string().valid('SHOP', 'BANK').required(),
    entityId: uuidPattern.required(),
    paymentType: Joi.string().valid('SUBSCRIPTION', 'COMMISSION').required(),
    referenceId: Joi.alternatives().try(
      Joi.number().integer().positive(),
      uuidPattern
    ).optional(),
    amount: Joi.number().positive().required(),
    paymentMethod: Joi.string().valid('CASH', 'BANK_TRANSFER', 'CHECK', 'MOBILE_BANKING', 'OTHER').required(),
    transactionReference: Joi.string().max(100).optional(),
    paymentDate: datePattern.optional(),
    notes: Joi.string().max(500).optional()
  })
};

/**
 * A-REV-007: Issue refund
 */
const issueRefundSchema = {
  body: Joi.object({
    entityType: Joi.string().valid('SHOP', 'USER').required(),
    entityId: uuidPattern.required(),
    paymentId: uuidPattern.required(),
    amount: Joi.number().positive().required(),
    reason: Joi.string().max(500).required(),
    refundMethod: Joi.string().valid('ORIGINAL_PAYMENT', 'CREDIT', 'MANUAL').required(),
    notes: Joi.string().max(500).optional()
  })
};

/**
 * A-REV-008: Get revenue by period
 */
const getRevenueByPeriodSchema = {
  query: Joi.object({
    period: Joi.string().valid('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY').default('MONTHLY'),
    dateFrom: datePattern.optional(),
    dateTo: datePattern.optional(),
    revenueType: Joi.string().valid('SUBSCRIPTION', 'COMMISSION', 'REFUND', 'OTHER').optional(),
    sourceType: Joi.string().valid('SHOP', 'BANK', 'USER').optional()
  })
};

/**
 * A-REV-009: Get revenue forecast
 */
const getRevenueForecastSchema = {
  query: Joi.object({
    months: Joi.number().integer().min(1).max(24).default(6)
  })
};

/**
 * A-REV-010: Export financial reports
 */
const exportFinancialReportsSchema = {
  query: Joi.object({
    reportType: Joi.string().valid('REVENUE', 'SUBSCRIPTIONS', 'COMMISSIONS', 'ALL').default('REVENUE'),
    format: Joi.string().valid('JSON', 'CSV').default('JSON'),
    dateFrom: datePattern.optional(),
    dateTo: datePattern.optional(),
    limit: Joi.number().integer().min(1).max(50000).default(10000)
  })
};

/**
 * Get subscription plans (no validation needed, but for consistency)
 */
const getSubscriptionPlansSchema = {
  query: Joi.object({})
};

/**
 * Get revenue stats (no validation needed)
 */
const getRevenueStatsSchema = {
  query: Joi.object({})
};

module.exports = {
  getTotalRevenueSchema,
  getSubscriptionRevenueSchema,
  getBankCommissionRevenueSchema,
  getPendingPaymentsSchema,
  issueInvoiceSchema,
  recordManualPaymentSchema,
  issueRefundSchema,
  getRevenueByPeriodSchema,
  getRevenueForecastSchema,
  exportFinancialReportsSchema,
  getSubscriptionPlansSchema,
  getRevenueStatsSchema
};
