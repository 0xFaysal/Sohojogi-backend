/**
 * Shop Customer Controller
 * ========================
 * HTTP request handlers for shop customer management
 * 
 * Features:
 * - S-CUS-001: View Customers [H]
 * - S-CUS-002: Customer Profile [H]
 * - S-CUS-003: Transaction History [H]
 * - S-CUS-004: Set Custom Limit [M]
 * - S-CUS-005: Block Customer [M]
 * - S-CUS-006: Favorites [L]
 * - S-CUS-007: Private Notes [L]
 * - S-CUS-008: Give Review [H]
 * - S-CUS-009: Search Customer [M]
 * - S-CUS-010: Payment Stats [M]
 * 
 * Related: S-VER-001 to S-VER-007 (User Verification)
 */

const customersService = require('./customers.service');
const { successResponse } = require('../../../utils/response');
const { asyncHandler } = require('../../../utils/asyncHandler');

/**
 * Get all customers
 * GET /api/v1/shop/customers
 */
const getCustomers = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const result = await customersService.getCustomers(shopId, req.query);
  
  return successResponse(res, result, 'Customers retrieved successfully');
});

/**
 * Get customer dashboard stats
 * GET /api/v1/shop/customers/dashboard
 */
const getCustomerDashboard = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const result = await customersService.getCustomerDashboard(shopId);
  
  return successResponse(res, result, 'Customer dashboard retrieved successfully');
});

/**
 * Search for a customer
 * GET /api/v1/shop/customers/search
 */
const searchCustomer = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const result = await customersService.searchCustomer(shopId, req.query);
  
  return successResponse(res, result, 'Customer found');
});

/**
 * Add a new customer
 * POST /api/v1/shop/customers
 */
const addCustomer = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { user_id } = req.body;
  const result = await customersService.addCustomer(shopId, user_id);
  
  return successResponse(res, result, 'Customer added successfully', 201);
});

/**
 * Get customer profile
 * GET /api/v1/shop/customers/:userId
 */
const getCustomerProfile = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.getCustomerProfile(shopId, userId);
  
  return successResponse(res, result, 'Customer profile retrieved successfully');
});

/**
 * Verify customer credit
 * GET /api/v1/shop/customers/:userId/verify
 */
const verifyCustomerCredit = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.verifyUserCredit(shopId, userId);
  
  return successResponse(res, result, 'Credit verification completed');
});

/**
 * Get customer transactions
 * GET /api/v1/shop/customers/:userId/transactions
 */
const getCustomerTransactions = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.getCustomerTransactions(shopId, userId, req.query);
  
  return successResponse(res, result, 'Transactions retrieved successfully');
});

/**
 * Get customer payment stats
 * GET /api/v1/shop/customers/:userId/stats
 */
const getCustomerPaymentStats = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.getCustomerPaymentStats(shopId, userId);
  
  return successResponse(res, result, 'Payment stats retrieved successfully');
});

/**
 * Set custom credit limit
 * PUT /api/v1/shop/customers/:userId/credit-limit
 */
const setCustomCreditLimit = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const { limit } = req.body;
  const result = await customersService.setCustomCreditLimit(shopId, userId, limit);
  
  return successResponse(res, result, 'Credit limit updated successfully');
});

/**
 * Remove custom credit limit
 * DELETE /api/v1/shop/customers/:userId/credit-limit
 */
const removeCustomCreditLimit = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.removeCustomCreditLimit(shopId, userId);
  
  return successResponse(res, result, 'Custom credit limit removed');
});

/**
 * Block customer
 * POST /api/v1/shop/customers/:userId/block
 */
const blockCustomer = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const { reason } = req.body;
  const result = await customersService.blockCustomer(shopId, userId, reason);
  
  return successResponse(res, result, 'Customer blocked successfully');
});

/**
 * Unblock customer
 * DELETE /api/v1/shop/customers/:userId/block
 */
const unblockCustomer = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const result = await customersService.unblockCustomer(shopId, userId);
  
  return successResponse(res, result, 'Customer unblocked successfully');
});

/**
 * Update customer notes
 * PUT /api/v1/shop/customers/:userId/notes
 */
const updateCustomerNotes = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const { notes } = req.body;
  const result = await customersService.updateCustomerNotes(shopId, userId, notes);
  
  return successResponse(res, result, 'Notes updated successfully');
});

/**
 * Rate customer
 * POST /api/v1/shop/customers/:userId/rate
 */
const rateCustomer = asyncHandler(async (req, res) => {
  const shopId = req.shop.id;
  const { userId } = req.params;
  const { rating } = req.body;
  const result = await customersService.rateCustomer(shopId, userId, rating);
  
  return successResponse(res, result, 'Customer rated successfully');
});

module.exports = {
  getCustomers,
  getCustomerDashboard,
  searchCustomer,
  addCustomer,
  getCustomerProfile,
  verifyCustomerCredit,
  getCustomerTransactions,
  getCustomerPaymentStats,
  setCustomCreditLimit,
  removeCustomCreditLimit,
  blockCustomer,
  unblockCustomer,
  updateCustomerNotes,
  rateCustomer
};
