/**
 * Shop Payments Validation Schemas
 * =================================
 * Joi validation schemas for shop payment management
 * 
 * Features:
 * - S-PAY-001: Receive SSL Pay [H]
 * - S-PAY-002: Payment History [H]
 * - S-PAY-003: Bank Settlement [H]
 * - S-PAY-004: Settle History [M]
 * - S-PAY-005: Pay Alerts [H]
 * - S-PAY-006: Refund Request [M]
 * - S-PAY-007: Loan Disbursement [H]
 * - S-PAY-008: Cash Receipt [M]
 */

const Joi = require('joi');

// S-PAY-001: Initiate SSL Payment
const initiateSSLPayment = Joi.object({
  due_id: Joi.string().uuid().required().messages({
    'string.guid': 'Valid due ID is required',
    'any.required': 'Due ID is required'
  }),
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Amount must be positive',
    'any.required': 'Amount is required'
  })
});

// S-PAY-001: SSL Callback
const sslCallback = Joi.object({
  payment_id: Joi.string().uuid().required(),
  transaction_id: Joi.string().required(),
  status: Joi.string().valid('SUCCESS', 'VALID', 'FAILED', 'CANCELLED', 'EXPIRED').required(),
  gateway_response: Joi.object().default({})
});

// S-PAY-002: Payment History Query
const paymentHistoryQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
  payment_method: Joi.string().valid('CASH', 'SSL', 'BANK'),
  customer_id: Joi.string().uuid(),
  due_id: Joi.string().uuid(),
  date_from: Joi.date().iso(),
  date_to: Joi.date().iso().when('date_from', {
    is: Joi.exist(),
    then: Joi.date().iso().min(Joi.ref('date_from'))
  }),
  search: Joi.string().max(100),
  sort_by: Joi.string().valid('created_at', 'amount', 'status', 'payment_method').default('created_at'),
  sort_order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
});

// S-PAY-002: Payment ID Parameter
const paymentIdParam = Joi.object({
  paymentId: Joi.string().uuid().required().messages({
    'string.guid': 'Valid payment ID is required'
  })
});

// S-PAY-003: Request Settlement
const requestSettlement = Joi.object({
  bank_account_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Bank account ID must be a number',
    'any.required': 'Bank account ID is required'
  }),
  payment_ids: Joi.array().items(Joi.string().uuid()).min(1).required().messages({
    'array.min': 'At least one payment must be selected',
    'any.required': 'Payment IDs are required'
  })
});

// S-PAY-004: Settlement History Query
const settlementHistoryQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'),
  date_from: Joi.date().iso(),
  date_to: Joi.date().iso().when('date_from', {
    is: Joi.exist(),
    then: Joi.date().iso().min(Joi.ref('date_from'))
  }),
  sort_by: Joi.string().valid('created_at', 'total_amount', 'net_amount', 'status').default('created_at'),
  sort_order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
});

// S-PAY-004: Settlement ID Parameter
const settlementIdParam = Joi.object({
  settlementId: Joi.number().integer().positive().required().messages({
    'number.base': 'Valid settlement ID is required'
  })
});

// S-PAY-005: Payment Alerts Query
const paymentAlertsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  is_read: Joi.boolean(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'URGENT')
});

// S-PAY-005: Alert ID Parameter
const alertIdParam = Joi.object({
  alertId: Joi.number().integer().positive().required().messages({
    'number.base': 'Valid alert ID is required'
  })
});

// S-PAY-006: Request Refund
const requestRefund = Joi.object({
  reason: Joi.string().min(10).max(500).required().messages({
    'string.min': 'Reason must be at least 10 characters',
    'string.max': 'Reason cannot exceed 500 characters',
    'any.required': 'Refund reason is required'
  }),
  amount: Joi.number().positive().precision(2).messages({
    'number.positive': 'Refund amount must be positive'
  })
});

// S-PAY-007: Loan Disbursements Query
const loanDisbursementsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'),
  date_from: Joi.date().iso(),
  date_to: Joi.date().iso().when('date_from', {
    is: Joi.exist(),
    then: Joi.date().iso().min(Joi.ref('date_from'))
  })
});

// S-PAY-007: Disbursement ID Parameter
const disbursementIdParam = Joi.object({
  disbursementId: Joi.number().integer().positive().required().messages({
    'number.base': 'Valid disbursement ID is required'
  })
});

// S-PAY-008: Send Receipt
const sendReceipt = Joi.object({
  send_sms: Joi.boolean().default(false),
  send_email: Joi.boolean().default(false)
}).or('send_sms', 'send_email').messages({
  'object.missing': 'At least one delivery method (SMS or Email) must be selected'
});

// Utility: Payment Stats Query
const paymentStatsQuery = Joi.object({
  date_from: Joi.date().iso(),
  date_to: Joi.date().iso().when('date_from', {
    is: Joi.exist(),
    then: Joi.date().iso().min(Joi.ref('date_from'))
  })
});

module.exports = {
  initiateSSLPayment,
  sslCallback,
  paymentHistoryQuery,
  paymentIdParam,
  requestSettlement,
  settlementHistoryQuery,
  settlementIdParam,
  paymentAlertsQuery,
  alertIdParam,
  requestRefund,
  loanDisbursementsQuery,
  disbursementIdParam,
  sendReceipt,
  paymentStatsQuery
};
