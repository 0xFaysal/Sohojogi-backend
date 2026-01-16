/**
 * Shop Customer Validation
 * ========================
 * Joi validation schemas for shop customer endpoints
 */

const Joi = require('joi');

// Common patterns
const uuidPattern = Joi.string().uuid();
const phonePattern = Joi.string().pattern(/^(\+880|880|0)?1[3-9]\d{8}$/);

/**
 * User ID param validation
 */
const userIdParam = Joi.object({
  userId: uuidPattern.required()
});

/**
 * Get customers query validation
 */
const getCustomersQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().max(100).trim(),
  status: Joi.string().valid('all', 'active', 'blocked').default('all'),
  sortBy: Joi.string().valid(
    'last_transaction_date', 
    'current_due_balance', 
    'transaction_count', 
    'created_at', 
    'average_payment_days'
  ).default('last_transaction_date'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC'),
  hasOverdue: Joi.boolean(),
  minBalance: Joi.number().min(0),
  maxBalance: Joi.number().min(0)
});

/**
 * Search customer query validation
 */
const searchCustomerQuery = Joi.object({
  phone: phonePattern,
  qr_code: Joi.string().max(255),
  username: Joi.string().max(50)
}).or('phone', 'qr_code', 'username').messages({
  'object.missing': 'At least one of phone, qr_code, or username is required'
});

/**
 * Add customer body validation
 */
const addCustomer = Joi.object({
  user_id: uuidPattern.required()
});

/**
 * Get transactions query validation
 */
const getTransactionsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  type: Joi.string().valid('all', 'dues', 'payments').default('all'),
  status: Joi.string().valid(
    'PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 
    'PAID', 'CANCELLED', 'OVERDUE', 'DISPUTED',
    'PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'
  ),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate'))
});

/**
 * Set credit limit validation
 */
const setCreditLimit = Joi.object({
  limit: Joi.number().min(0).max(500000).required()
});

/**
 * Block customer validation
 */
const blockCustomer = Joi.object({
  reason: Joi.string().min(5).max(500).trim().required()
});

/**
 * Update notes validation
 */
const updateNotes = Joi.object({
  notes: Joi.string().max(2000).trim().allow('', null)
});

/**
 * Rate customer validation
 */
const rateCustomer = Joi.object({
  rating: Joi.number().min(1).max(5).required()
});

module.exports = {
  userIdParam,
  getCustomersQuery,
  searchCustomerQuery,
  addCustomer,
  getTransactionsQuery,
  setCreditLimit,
  blockCustomer,
  updateNotes,
  rateCustomer
};
