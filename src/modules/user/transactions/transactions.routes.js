/**
 * User Transactions Routes
 * ========================
 * Express routes for user transaction operations
 *
 * Base Path: /api/v1/user/transactions
 */

const express = require("express");
const router = express.Router();

const transactionsController = require("./transactions.controller");
const transactionsValidation = require("./transactions.validation");
const {authenticate} = require("../../../middlewares/auth");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");

// All routes require authentication
router.use(authenticate);

/**
 * ==========================================
 * DASHBOARD & SUMMARY
 * ==========================================
 */

/**
 * @route   GET /summary
 * @desc    U-TXN-015: Get dues summary dashboard
 * @access  Private
 */
router.get("/summary", generalLimiter, transactionsController.getDueSummary);

/**
 * @route   GET /analytics
 * @desc    U-TXN-018: Get transaction analytics
 * @access  Private
 */
router.get(
    "/analytics",
    generalLimiter,
    validate(transactionsValidation.getAnalytics, "query"),
    transactionsController.getTransactionAnalytics,
);

/**
 * ==========================================
 * DUES MANAGEMENT
 * ==========================================
 */

/**
 * @route   GET /dues/active
 * @desc    U-TXN-001: Get active dues list
 * @access  Private
 */
router.get(
    "/dues/active",
    generalLimiter,
    validate(transactionsValidation.getActiveDues, "query"),
    transactionsController.getActiveDues,
);

/**
 * @route   GET /history
 * @desc    U-TXN-002: Get all transaction history
 * @access  Private
 */
router.get(
    "/history",
    generalLimiter,
    validate(transactionsValidation.getTransactionHistory, "query"),
    transactionsController.getTransactionHistory,
);

/**
 * @route   GET /dues/:dueId
 * @desc    U-TXN-003: Get transaction details
 * @access  Private
 */
router.get(
    "/dues/:dueId",
    generalLimiter,
    validate(transactionsValidation.getDueById, "params"),
    transactionsController.getTransactionDetails,
);

/**
 * @route   GET /dues/:dueId/items
 * @desc    U-TXN-006: Get due items
 * @access  Private
 */
router.get(
    "/dues/:dueId/items",
    generalLimiter,
    validate(transactionsValidation.getDueById, "params"),
    transactionsController.getDueItems,
);

/**
 * @route   POST /dues/:dueId/approve
 * @desc    U-TXN-004: Approve a pending transaction
 * @access  Private
 */
router.post(
    "/dues/:dueId/approve",
    strictLimiter,
    validate(transactionsValidation.approveTransaction, "params"),
    transactionsController.approveTransaction,
);

/**
 * @route   POST /dues/:dueId/reject
 * @desc    U-TXN-005: Reject a pending transaction
 * @access  Private
 */
router.post(
    "/dues/:dueId/reject",
    strictLimiter,
    validate(transactionsValidation.rejectTransaction.params, "params"),
    validate(transactionsValidation.rejectTransaction.body, "body"),
    transactionsController.rejectTransaction,
);

/**
 * ==========================================
 * PAYMENTS
 * ==========================================
 */

/**
 * @route   GET /payments
 * @desc    U-TXN-007: Get payment history
 * @access  Private
 */
router.get(
    "/payments",
    generalLimiter,
    validate(transactionsValidation.getPaymentHistory, "query"),
    transactionsController.getPaymentHistory,
);

/**
 * @route   GET /payments/:paymentId
 * @desc    U-TXN-008: Get payment details
 * @access  Private
 */
router.get(
    "/payments/:paymentId",
    generalLimiter,
    validate(transactionsValidation.getPaymentById, "params"),
    transactionsController.getPaymentDetails,
);

/**
 * @route   POST /dues/:dueId/pay
 * @desc    U-TXN-019/020/021: Process payment (supports all methods)
 * @access  Private
 */
router.post(
    "/dues/:dueId/pay",
    strictLimiter,
    validate(transactionsValidation.processPayment.params, "params"),
    validate(transactionsValidation.processPayment.body, "body"),
    transactionsController.processPayment,
);

/**
 * @route   POST /dues/:dueId/pay/cash
 * @desc    U-TXN-014: Mark cash payment (pending shop confirmation)
 * @access  Private
 */
router.post(
    "/dues/:dueId/pay/cash",
    strictLimiter,
    validate(transactionsValidation.markCashPayment.params, "params"),
    validate(transactionsValidation.markCashPayment.body, "body"),
    transactionsController.markCashPayment,
);

/**
 * ==========================================
 * DISPUTES
 * ==========================================
 */

/**
 * @route   GET /disputes
 * @desc    Get user's disputes list
 * @access  Private
 */
router.get(
    "/disputes",
    generalLimiter,
    validate(transactionsValidation.getUserDisputes, "query"),
    transactionsController.getUserDisputes,
);

/**
 * @route   GET /disputes/:disputeId
 * @desc    U-TXN-012: Get dispute details
 * @access  Private
 */
router.get(
    "/disputes/:disputeId",
    generalLimiter,
    validate(transactionsValidation.getDisputeById, "params"),
    transactionsController.getDisputeDetails,
);

/**
 * @route   POST /dues/:dueId/dispute
 * @desc    U-TXN-011: File a dispute for a transaction
 * @access  Private
 */
router.post(
    "/dues/:dueId/dispute",
    strictLimiter,
    validate(transactionsValidation.createDispute.params, "params"),
    validate(transactionsValidation.createDispute.body, "body"),
    transactionsController.createDispute,
);

/**
 * @route   POST /disputes/:disputeId/messages
 * @desc    U-TXN-013: Add message to dispute thread
 * @access  Private
 */
router.post(
    "/disputes/:disputeId/messages",
    generalLimiter,
    validate(transactionsValidation.addDisputeMessage.params, "params"),
    validate(transactionsValidation.addDisputeMessage.body, "body"),
    transactionsController.addDisputeMessage,
);

module.exports = router;
