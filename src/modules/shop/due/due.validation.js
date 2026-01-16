/**
 * Shop Due Validation
 * ===================
 * Joi validation schemas for shop due endpoints
 */

const Joi = require('joi');

// Common patterns
const uuidPattern = Joi.string().uuid();

/**
 * Due ID param validation
 */
const dueIdParam = Joi.object({
  dueId: uuidPattern.required()
});

/**
 * Get dues query validation
 */
const getDuesQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().max(100).trim(),
  status: Joi.string().valid(
    'all', 'PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 
    'PAID', 'CANCELLED', 'OVERDUE', 'DISPUTED'
  ).default('all'),
  userId: uuidPattern,
  isOverdue: Joi.boolean(),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')),
  minAmount: Joi.number().min(0),
  maxAmount: Joi.number().min(0),
  sortBy: Joi.string().valid(
    'created_at', 'due_date', 'total_amount', 'current_balance', 'status'
  ).default('created_at'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
});

/**
 * Due item schema
 */
const dueItemSchema = Joi.object({
  product_id: Joi.number().integer().positive().allow(null),
  item_name: Joi.string().max(100).required(),
  quantity: Joi.number().positive().required(),
  unit_price: Joi.number().min(0).required()
});

/**
 * Create due validation
 */
const createDue = Joi.object({
  user_id: uuidPattern.required(),
  amount: Joi.number().positive().max(500000).required(),
  description: Joi.string().max(500).trim().allow('', null),
  due_date: Joi.date().iso().min('now'),
  grace_period_days: Joi.number().integer().min(0).max(30).default(3),
  items: Joi.array().items(dueItemSchema).max(50)
});

/**
 * Edit due validation
 */
const editDue = Joi.object({
  amount: Joi.number().positive().max(500000),
  description: Joi.string().max(500).trim().allow('', null),
  due_date: Joi.date().iso().min('now')
}).min(1);

/**
 * Cancel due validation
 */
const cancelDue = Joi.object({
  reason: Joi.string().min(5).max(500).trim().required()
});

/**
 * Record payment validation
 */
const recordPayment = Joi.object({
  amount: Joi.number().positive().required(),
  payment_method: Joi.string().valid(
    'CASH', 'BANK_TRANSFER', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'OTHER'
  ).default('CASH'),
  notes: Joi.string().max(500).trim().allow('', null)
});

/**
 * Extend due date validation
 */
const extendDueDate = Joi.object({
  new_due_date: Joi.date().iso().min('now'),
  extend_days: Joi.number().integer().min(1).max(365),
  reason: Joi.string().max(255).trim()
}).or('new_due_date', 'extend_days');

/**
 * Send reminder validation
 */
const sendReminder = Joi.object({
  message: Joi.string().max(500).trim()
});

/**
 * Overdue query validation
 */
const getOverdueQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().valid('overdue_days', 'current_balance', 'due_date').default('overdue_days'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
});

/**
 * Bulk payment item schema
 */
const bulkPaymentItemSchema = Joi.object({
  due_id: uuidPattern.required(),
  amount: Joi.number().positive().required(),
  payment_method: Joi.string().valid(
    'CASH', 'BANK_TRANSFER', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'OTHER'
  ).default('CASH')
});

/**
 * Bulk payment validation
 */
const recordBulkPayment = Joi.object({
  user_id: uuidPattern.required(),
  payments: Joi.array().items(bulkPaymentItemSchema).min(1).max(50).required()
});

module.exports = {
  dueIdParam,
  getDuesQuery,
  createDue,
  editDue,
  cancelDue,
  recordPayment,
  extendDueDate,
  sendReminder,
  getOverdueQuery,
  recordBulkPayment
};
