/**
 * Shop Payments Routes
 * ====================
 * REST API endpoints for shop payment management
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
 * 
 * Base Path: /api/v1/shop/payments
 */

const express = require('express');
const router = express.Router();
const paymentsController = require('./payments.controller');
const paymentsValidation = require('./payments.validation');
const { validate } = require('../../../middlewares/validate');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

// Apply shop authentication to all routes
router.use(authenticateShop);

// ========================================
// S-PAY-001: SSL Payment
// ========================================

/**
 * @route   POST /api/v1/shop/payments/ssl/initiate
 * @desc    Initiate SSL payment for a due
 * @access  Shop (authenticated)
 */
router.post(
  '/ssl/initiate',
  strictLimiter,
  validate(paymentsValidation.initiateSSLPayment),
  paymentsController.initiateSSLPayment
);

/**
 * @route   POST /api/v1/shop/payments/ssl/callback
 * @desc    Handle SSL payment callback/webhook
 * @access  Shop (authenticated)
 */
router.post(
  '/ssl/callback',
  validate(paymentsValidation.sslCallback),
  paymentsController.handleSSLCallback
);

// ========================================
// S-PAY-002: Payment History
// ========================================

/**
 * @route   GET /api/v1/shop/payments
 * @desc    Get payment history with filters
 * @access  Shop (authenticated)
 */
router.get(
  '/',
  generalLimiter,
  validate(paymentsValidation.paymentHistoryQuery, 'query'),
  paymentsController.getPaymentHistory
);

/**
 * @route   GET /api/v1/shop/payments/stats
 * @desc    Get payment statistics
 * @access  Shop (authenticated)
 */
router.get(
  '/stats',
  generalLimiter,
  validate(paymentsValidation.paymentStatsQuery, 'query'),
  paymentsController.getPaymentStats
);

/**
 * @route   GET /api/v1/shop/payments/:paymentId
 * @desc    Get single payment details
 * @access  Shop (authenticated)
 */
router.get(
  '/:paymentId',
  generalLimiter,
  validate(paymentsValidation.paymentIdParam, 'params'),
  paymentsController.getPaymentDetails
);

// ========================================
// S-PAY-003: Bank Settlement
// ========================================

/**
 * @route   GET /api/v1/shop/payments/settlements/pending
 * @desc    Get pending settlement info
 * @access  Shop (authenticated)
 */
router.get(
  '/settlements/pending',
  generalLimiter,
  paymentsController.getPendingSettlement
);

/**
 * @route   POST /api/v1/shop/payments/settlements
 * @desc    Request bank settlement
 * @access  Shop (authenticated)
 */
router.post(
  '/settlements',
  strictLimiter,
  validate(paymentsValidation.requestSettlement),
  paymentsController.requestSettlement
);

// ========================================
// S-PAY-004: Settlement History
// ========================================

/**
 * @route   GET /api/v1/shop/payments/settlements
 * @desc    Get settlement history
 * @access  Shop (authenticated)
 */
router.get(
  '/settlements',
  generalLimiter,
  validate(paymentsValidation.settlementHistoryQuery, 'query'),
  paymentsController.getSettlementHistory
);

/**
 * @route   GET /api/v1/shop/payments/settlements/:settlementId
 * @desc    Get settlement details
 * @access  Shop (authenticated)
 */
router.get(
  '/settlements/:settlementId',
  generalLimiter,
  validate(paymentsValidation.settlementIdParam, 'params'),
  paymentsController.getSettlementDetails
);

// ========================================
// S-PAY-005: Payment Alerts
// ========================================

/**
 * @route   GET /api/v1/shop/payments/alerts
 * @desc    Get payment alerts/notifications
 * @access  Shop (authenticated)
 */
router.get(
  '/alerts',
  generalLimiter,
  validate(paymentsValidation.paymentAlertsQuery, 'query'),
  paymentsController.getPaymentAlerts
);

/**
 * @route   PATCH /api/v1/shop/payments/alerts/read-all
 * @desc    Mark all payment alerts as read
 * @access  Shop (authenticated)
 */
router.patch(
  '/alerts/read-all',
  generalLimiter,
  paymentsController.markAllAlertsRead
);

/**
 * @route   PATCH /api/v1/shop/payments/alerts/:alertId/read
 * @desc    Mark single payment alert as read
 * @access  Shop (authenticated)
 */
router.patch(
  '/alerts/:alertId/read',
  generalLimiter,
  validate(paymentsValidation.alertIdParam, 'params'),
  paymentsController.markAlertRead
);

// ========================================
// S-PAY-006: Refund Request
// ========================================

/**
 * @route   POST /api/v1/shop/payments/:paymentId/refund
 * @desc    Request refund for a payment
 * @access  Shop (authenticated)
 */
router.post(
  '/:paymentId/refund',
  strictLimiter,
  validate(paymentsValidation.paymentIdParam, 'params'),
  validate(paymentsValidation.requestRefund),
  paymentsController.requestRefund
);

// ========================================
// S-PAY-007: Loan Disbursements
// ========================================

/**
 * @route   GET /api/v1/shop/payments/disbursements
 * @desc    Get loan disbursements
 * @access  Shop (authenticated)
 */
router.get(
  '/disbursements',
  generalLimiter,
  validate(paymentsValidation.loanDisbursementsQuery, 'query'),
  paymentsController.getLoanDisbursements
);

/**
 * @route   GET /api/v1/shop/payments/disbursements/:disbursementId
 * @desc    Get disbursement details
 * @access  Shop (authenticated)
 */
router.get(
  '/disbursements/:disbursementId',
  generalLimiter,
  validate(paymentsValidation.disbursementIdParam, 'params'),
  paymentsController.getDisbursementDetails
);

// ========================================
// S-PAY-008: Cash Receipt
// ========================================

/**
 * @route   POST /api/v1/shop/payments/:paymentId/receipt
 * @desc    Generate cash receipt for a payment
 * @access  Shop (authenticated)
 */
router.post(
  '/:paymentId/receipt',
  generalLimiter,
  validate(paymentsValidation.paymentIdParam, 'params'),
  paymentsController.generateCashReceipt
);

/**
 * @route   POST /api/v1/shop/payments/:paymentId/receipt/send
 * @desc    Send receipt via SMS/Email
 * @access  Shop (authenticated)
 */
router.post(
  '/:paymentId/receipt/send',
  strictLimiter,
  validate(paymentsValidation.paymentIdParam, 'params'),
  validate(paymentsValidation.sendReceipt),
  paymentsController.sendReceipt
);

module.exports = router;
