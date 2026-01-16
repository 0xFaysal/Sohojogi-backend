/**
 * Shop Due Routes
 * ===============
 * API routes for shop due/credit management
 * 
 * Features Covered:
 * - S-DUE-001: Create New Due [H]
 * - S-DUE-002: View Active Dues [H]
 * - S-DUE-003: Due Details [H]
 * - S-DUE-004: Mark Paid [H]
 * - S-DUE-005: Partial Payment [H]
 * - S-DUE-006: Edit Amount [M]
 * - S-DUE-007: Cancel Due [M]
 * - S-DUE-008: Extend Date [M]
 * - S-DUE-009: Send Reminder [H]
 * - S-DUE-010: Search Dues [M]
 * - S-DUE-011: Overdue Mgmt [H]
 * - S-DUE-012: Bulk Payment [L]
 */

const express = require('express');
const router = express.Router();

const dueController = require('./due.controller');
const dueValidation = require('./due.validation');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { validate } = require('../../../middlewares/validate');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

/**
 * All routes require shop authentication
 */
router.use(authenticateShop);

/**
 * ========================================
 * DASHBOARD & OVERVIEW
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/dues/dashboard
 * @desc    Get due management dashboard statistics
 * @access  Shop (authenticated)
 */
router.get(
  '/dashboard',
  generalLimiter,
  dueController.getDashboard
);

/**
 * @route   GET /api/v1/shop/dues/overdue
 * @desc    Get overdue dues with statistics and severity breakdown
 * @access  Shop (authenticated)
 * @feature S-DUE-011
 */
router.get(
  '/overdue',
  generalLimiter,
  validate(dueValidation.getOverdueQuery, 'query'),
  dueController.getOverdueDues
);

/**
 * ========================================
 * BULK OPERATIONS
 * ========================================
 */

/**
 * @route   POST /api/v1/shop/dues/bulk-payment
 * @desc    Record payments for multiple dues at once
 * @access  Shop (authenticated)
 * @feature S-DUE-012
 */
router.post(
  '/bulk-payment',
  strictLimiter,
  validate(dueValidation.recordBulkPayment),
  dueController.recordBulkPayment
);

/**
 * ========================================
 * DUE LIST & CREATE
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/dues
 * @desc    Get all dues with pagination and filters
 * @access  Shop (authenticated)
 * @feature S-DUE-002, S-DUE-010
 * 
 * Query params:
 * - page, limit: Pagination
 * - search: Search by due code, customer name, phone
 * - status: Filter by status
 * - userId: Filter by specific customer
 * - isOverdue: Filter overdue dues
 * - startDate, endDate: Date range
 * - minAmount, maxAmount: Amount range
 * - sortBy, sortOrder: Sorting
 */
router.get(
  '/',
  generalLimiter,
  validate(dueValidation.getDuesQuery, 'query'),
  dueController.getDues
);

/**
 * @route   POST /api/v1/shop/dues
 * @desc    Create a new due/credit for a customer
 * @access  Shop (authenticated)
 * @feature S-DUE-001
 * 
 * Body:
 * - user_id: Customer UUID (required)
 * - amount: Due amount (required)
 * - description: Optional description
 * - due_date: Optional due date
 * - grace_period_days: Grace period (default 3)
 * - items: Optional array of due items
 */
router.post(
  '/',
  strictLimiter,
  validate(dueValidation.createDue),
  dueController.createDue
);

/**
 * ========================================
 * SINGLE DUE OPERATIONS
 * ========================================
 */

/**
 * @route   GET /api/v1/shop/dues/:dueId
 * @desc    Get detailed information about a due
 * @access  Shop (authenticated)
 * @feature S-DUE-003
 */
router.get(
  '/:dueId',
  generalLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  dueController.getDueDetails
);

/**
 * @route   PATCH /api/v1/shop/dues/:dueId
 * @desc    Edit a pending due (amount, description, due_date)
 * @access  Shop (authenticated)
 * @feature S-DUE-006
 */
router.patch(
  '/:dueId',
  strictLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  validate(dueValidation.editDue),
  dueController.editDue
);

/**
 * @route   DELETE /api/v1/shop/dues/:dueId
 * @desc    Cancel a due with reason
 * @access  Shop (authenticated)
 * @feature S-DUE-007
 */
router.delete(
  '/:dueId',
  strictLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  validate(dueValidation.cancelDue),
  dueController.cancelDue
);

/**
 * ========================================
 * PAYMENT OPERATIONS
 * ========================================
 */

/**
 * @route   POST /api/v1/shop/dues/:dueId/payments
 * @desc    Record a payment for a due (full or partial)
 * @access  Shop (authenticated)
 * @feature S-DUE-004, S-DUE-005
 * 
 * Body:
 * - amount: Payment amount (required)
 * - payment_method: CASH, BANK_TRANSFER, BKASH, etc.
 * - notes: Optional payment notes
 */
router.post(
  '/:dueId/payments',
  strictLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  validate(dueValidation.recordPayment),
  dueController.recordPayment
);

/**
 * ========================================
 * DUE DATE MANAGEMENT
 * ========================================
 */

/**
 * @route   PUT /api/v1/shop/dues/:dueId/extend
 * @desc    Extend the due date
 * @access  Shop (authenticated)
 * @feature S-DUE-008
 * 
 * Body:
 * - new_due_date: New due date OR
 * - extend_days: Number of days to extend
 * - reason: Optional reason for extension
 */
router.put(
  '/:dueId/extend',
  strictLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  validate(dueValidation.extendDueDate),
  dueController.extendDueDate
);

/**
 * ========================================
 * REMINDERS
 * ========================================
 */

/**
 * @route   POST /api/v1/shop/dues/:dueId/reminder
 * @desc    Send a payment reminder to the customer
 * @access  Shop (authenticated)
 * @feature S-DUE-009
 * 
 * Body:
 * - message: Optional custom reminder message
 */
router.post(
  '/:dueId/reminder',
  strictLimiter,
  validate(dueValidation.dueIdParam, 'params'),
  validate(dueValidation.sendReminder),
  dueController.sendReminder
);

module.exports = router;
