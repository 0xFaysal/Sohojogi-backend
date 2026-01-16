/**
 * Admin Transaction Management Routes
 * ====================================
 * Routes for platform transaction management by admins
 */

const express = require('express');
const router = express.Router();
const transactionsController = require('./transactions.controller');
const validate = require('../../../middlewares/validate');
const { authenticateAdmin, requireRole, requireSuperAdmin } = require('../../../middlewares/adminAuth');
const {
  getTransactionsSchema,
  getTransactionDetailsSchema,
  cancelTransactionSchema,
  refundTransactionSchema,
  adjustTransactionSchema,
  getPaymentsSchema,
  getTransactionStatsSchema
} = require('./transactions.validation');

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// TRANSACTION STATISTICS & LISTS
// ============================

/**
 * @route   GET /api/v1/admin/transactions/stats
 * @desc    Get transaction statistics for dashboard
 * @access  Admin, Moderator
 */
router.get(
  '/stats',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getTransactionStatsSchema),
  transactionsController.getTransactionStats
);

/**
 * @route   GET /api/v1/admin/transactions/payments
 * @desc    Get payment history
 * @access  Admin, Moderator
 */
router.get(
  '/payments',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getPaymentsSchema),
  transactionsController.getPayments
);

/**
 * @route   GET /api/v1/admin/transactions
 * @desc    Get paginated list of transactions with filters
 * @access  Admin, Moderator
 */
router.get(
  '/',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getTransactionsSchema),
  transactionsController.getTransactions
);

// ============================
// TRANSACTION DETAILS & ACTIONS
// ============================

/**
 * @route   GET /api/v1/admin/transactions/:transactionId
 * @desc    Get detailed transaction information
 * @access  Admin, Moderator
 */
router.get(
  '/:transactionId',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getTransactionDetailsSchema),
  transactionsController.getTransactionDetails
);

/**
 * @route   POST /api/v1/admin/transactions/:transactionId/cancel
 * @desc    Cancel transaction
 * @access  Super Admin, Admin
 */
router.post(
  '/:transactionId/cancel',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(cancelTransactionSchema),
  transactionsController.cancelTransaction
);

/**
 * @route   POST /api/v1/admin/transactions/:transactionId/refund
 * @desc    Refund transaction
 * @access  Super Admin, Admin
 */
router.post(
  '/:transactionId/refund',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(refundTransactionSchema),
  transactionsController.refundTransaction
);

/**
 * @route   PATCH /api/v1/admin/transactions/:transactionId/adjust
 * @desc    Adjust transaction amount
 * @access  Super Admin, Admin
 */
router.patch(
  '/:transactionId/adjust',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(adjustTransactionSchema),
  transactionsController.adjustTransaction
);

module.exports = router;
