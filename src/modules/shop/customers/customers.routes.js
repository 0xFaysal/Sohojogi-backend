/**
 * Shop Customer Routes
 * ====================
 * API routes for shop customer management
 * 
 * Features Covered:
 * - S-CUS-001: View customer list
 * - S-CUS-002: View customer transaction history
 * - S-CUS-003: View customer credit scores
 * - S-CUS-004: Block/unblock customers
 * - S-CUS-005: Rate customers
 * - S-CUS-006: View payment statistics
 * - S-CUS-007: Set custom credit limits
 * - S-CUS-008: Add notes to customer profiles
 * - S-CUS-009: Search customers
 * - S-CUS-010: Customer relationship management
 * - S-VER-001: Verify customer identity
 * - S-VER-002: View customer credit score
 * - S-VER-003: Check credit eligibility
 * - S-VER-004: Verify payment history
 */

const express = require('express');
const router = express.Router();

const customersController = require('./customers.controller');
const customersValidation = require('./customers.validation');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { validate } = require('../../../middlewares/validate');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

/**
 * All routes require shop authentication
 */
router.use(authenticateShop);

/**
 * ========================================
 * CUSTOMER LIST & DASHBOARD
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/customers
 * @desc    Get list of shop customers with pagination and filters
 * @access  Shop (authenticated)
 * @feature S-CUS-001
 * 
 * Query params:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 20, max: 100)
 * - search: Search by name, phone, username
 * - status: Filter by status (all, active, blocked)
 * - sortBy: Sort field (last_transaction_date, current_due_balance, etc.)
 * - sortOrder: ASC or DESC
 * - hasOverdue: Filter customers with overdue dues
 * - minBalance: Minimum balance filter
 * - maxBalance: Maximum balance filter
 */
router.get(
  '/',
  generalLimiter,
  validate(customersValidation.getCustomersQuery, 'query'),
  customersController.getCustomers
);

/**
 * @route   GET /api/v1/shop/customers/dashboard
 * @desc    Get customer dashboard statistics
 * @access  Shop (authenticated)
 * @feature S-CUS-001, S-CUS-006
 */
router.get(
  '/dashboard',
  generalLimiter,
  customersController.getCustomerDashboard
);

/**
 * ========================================
 * CUSTOMER SEARCH
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/customers/search
 * @desc    Search for a user to add as customer
 * @access  Shop (authenticated)
 * @feature S-CUS-009
 * 
 * Query params (at least one required):
 * - phone: Phone number
 * - qr_code: User's QR code
 * - username: Username
 */
router.get(
  '/search',
  strictLimiter,
  validate(customersValidation.searchCustomerQuery, 'query'),
  customersController.searchCustomer
);

/**
 * ========================================
 * ADD CUSTOMER
 * ========================================
 */

/**
 * @route   POST /api/v1/shop/customers
 * @desc    Add a user as shop customer
 * @access  Shop (authenticated)
 * @feature S-CUS-010
 */
router.post(
  '/',
  strictLimiter,
  validate(customersValidation.addCustomer),
  customersController.addCustomer
);

/**
 * ========================================
 * CUSTOMER PROFILE & DETAILS
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/customers/:userId
 * @desc    Get detailed customer profile
 * @access  Shop (authenticated)
 * @feature S-CUS-001, S-CUS-002
 */
router.get(
  '/:userId',
  generalLimiter,
  validate(customersValidation.userIdParam, 'params'),
  customersController.getCustomerProfile
);

/**
 * @route   GET /api/v1/shop/customers/:userId/verify
 * @desc    Verify customer credit and eligibility
 * @access  Shop (authenticated)
 * @feature S-VER-001, S-VER-002, S-VER-003, S-VER-004
 */
router.get(
  '/:userId/verify',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  customersController.verifyCustomerCredit
);

/**
 * @route   GET /api/v1/shop/customers/:userId/transactions
 * @desc    Get customer transaction history
 * @access  Shop (authenticated)
 * @feature S-CUS-002
 * 
 * Query params:
 * - page, limit: Pagination
 * - type: all, dues, payments
 * - status: Transaction status filter
 * - startDate, endDate: Date range filter
 */
router.get(
  '/:userId/transactions',
  generalLimiter,
  validate(customersValidation.userIdParam, 'params'),
  validate(customersValidation.getTransactionsQuery, 'query'),
  customersController.getCustomerTransactions
);

/**
 * @route   GET /api/v1/shop/customers/:userId/stats
 * @desc    Get customer payment statistics
 * @access  Shop (authenticated)
 * @feature S-CUS-006
 */
router.get(
  '/:userId/stats',
  generalLimiter,
  validate(customersValidation.userIdParam, 'params'),
  customersController.getCustomerPaymentStats
);

/**
 * ========================================
 * CREDIT LIMIT MANAGEMENT
 * ========================================
 */

/**
 * @route   PUT /api/v1/shop/customers/:userId/credit-limit
 * @desc    Set custom credit limit for customer
 * @access  Shop (authenticated)
 * @feature S-CUS-007
 */
router.put(
  '/:userId/credit-limit',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  validate(customersValidation.setCreditLimit),
  customersController.setCustomCreditLimit
);

/**
 * @route   DELETE /api/v1/shop/customers/:userId/credit-limit
 * @desc    Remove custom credit limit (use global default)
 * @access  Shop (authenticated)
 * @feature S-CUS-007
 */
router.delete(
  '/:userId/credit-limit',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  customersController.removeCustomCreditLimit
);

/**
 * ========================================
 * BLOCK/UNBLOCK CUSTOMER
 * ========================================
 */

/**
 * @route   POST /api/v1/shop/customers/:userId/block
 * @desc    Block customer with reason
 * @access  Shop (authenticated)
 * @feature S-CUS-004
 */
router.post(
  '/:userId/block',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  validate(customersValidation.blockCustomer),
  customersController.blockCustomer
);

/**
 * @route   DELETE /api/v1/shop/customers/:userId/block
 * @desc    Unblock customer
 * @access  Shop (authenticated)
 * @feature S-CUS-004
 */
router.delete(
  '/:userId/block',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  customersController.unblockCustomer
);

/**
 * ========================================
 * NOTES & RATING
 * ========================================
 */

/**
 * @route   PUT /api/v1/shop/customers/:userId/notes
 * @desc    Update private notes for customer
 * @access  Shop (authenticated)
 * @feature S-CUS-008
 */
router.put(
  '/:userId/notes',
  generalLimiter,
  validate(customersValidation.userIdParam, 'params'),
  validate(customersValidation.updateNotes),
  customersController.updateCustomerNotes
);

/**
 * @route   POST /api/v1/shop/customers/:userId/rate
 * @desc    Rate customer (1-5 stars)
 * @access  Shop (authenticated)
 * @feature S-CUS-005
 */
router.post(
  '/:userId/rate',
  strictLimiter,
  validate(customersValidation.userIdParam, 'params'),
  validate(customersValidation.rateCustomer),
  customersController.rateCustomer
);

module.exports = router;
