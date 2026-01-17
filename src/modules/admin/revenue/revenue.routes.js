/**
 * Admin Revenue & Billing Routes
 * ================================
 * Express routes for admin revenue and billing management
 * 
 * Role Access (per Project_idea.md):
 * - Super Admin (👑): Full access to all revenue features including forecast
 * - Admin (👔): Access to view, invoice, payment, refund (no forecast)
 * - Moderator (👁️): No access to revenue features
 * 
 * Base Path: /api/v1/admin/revenue
 */

const express = require('express');
const router = express.Router();
const revenueController = require('./revenue.controller');
const revenueValidation = require('./revenue.validation');
const validate = require('../../../middlewares/validate');
const { authenticateAdmin, requireRole, requireSuperAdmin } = require('../../../middlewares/adminAuth');

// ====================================================
// All routes require admin authentication
// ====================================================
router.use(authenticateAdmin);

// ====================================================
// REVENUE OVERVIEW - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/total
 * @desc    A-REV-001: View total platform revenue
 * @access  Super Admin, Admin
 */
router.get(
  '/total',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getTotalRevenueSchema),
  revenueController.getTotalRevenue
);

/**
 * @route   GET /api/v1/admin/revenue/stats
 * @desc    Get revenue statistics for dashboard
 * @access  Super Admin, Admin
 */
router.get(
  '/stats',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getRevenueStatsSchema),
  revenueController.getRevenueStats
);

// ====================================================
// SUBSCRIPTION REVENUE - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/subscriptions
 * @desc    A-REV-002: Get shop subscription revenue
 * @access  Super Admin, Admin
 */
router.get(
  '/subscriptions',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getSubscriptionRevenueSchema),
  revenueController.getSubscriptionRevenue
);

/**
 * @route   GET /api/v1/admin/revenue/plans
 * @desc    Get all subscription plans
 * @access  Super Admin, Admin
 */
router.get(
  '/plans',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getSubscriptionPlansSchema),
  revenueController.getSubscriptionPlans
);

// ====================================================
// BANK COMMISSION REVENUE - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/commissions
 * @desc    A-REV-003: Get bank commission revenue
 * @access  Super Admin, Admin
 */
router.get(
  '/commissions',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getBankCommissionRevenueSchema),
  revenueController.getBankCommissionRevenue
);

// ====================================================
// PENDING PAYMENTS - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/pending
 * @desc    A-REV-004: View pending payments (overdue subscriptions/commissions)
 * @access  Super Admin, Admin
 */
router.get(
  '/pending',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getPendingPaymentsSchema),
  revenueController.getPendingPayments
);

// ====================================================
// INVOICE MANAGEMENT - Super Admin & Admin
// ====================================================

/**
 * @route   POST /api/v1/admin/revenue/invoices
 * @desc    A-REV-005: Issue invoice to a shop
 * @access  Super Admin, Admin
 */
router.post(
  '/invoices',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.issueInvoiceSchema),
  revenueController.issueInvoice
);

// ====================================================
// PAYMENT RECORDING - Super Admin & Admin
// ====================================================

/**
 * @route   POST /api/v1/admin/revenue/payments
 * @desc    A-REV-006: Record manual/offline payment
 * @access  Super Admin, Admin
 */
router.post(
  '/payments',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.recordManualPaymentSchema),
  revenueController.recordManualPayment
);

// ====================================================
// REFUND MANAGEMENT - Super Admin & Admin
// ====================================================

/**
 * @route   POST /api/v1/admin/revenue/refunds
 * @desc    A-REV-007: Issue refund
 * @access  Super Admin, Admin
 */
router.post(
  '/refunds',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.issueRefundSchema),
  revenueController.issueRefund
);

// ====================================================
// REVENUE ANALYTICS - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/by-period
 * @desc    A-REV-008: Get revenue breakdown by period
 * @access  Super Admin, Admin
 */
router.get(
  '/by-period',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.getRevenueByPeriodSchema),
  revenueController.getRevenueByPeriod
);

// ====================================================
// REVENUE FORECAST - Super Admin Only
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/forecast
 * @desc    A-REV-009: Get revenue forecast (Super Admin only)
 * @access  Super Admin
 */
router.get(
  '/forecast',
  requireSuperAdmin,
  validate(revenueValidation.getRevenueForecastSchema),
  revenueController.getRevenueForecast
);

// ====================================================
// EXPORT - Super Admin & Admin
// ====================================================

/**
 * @route   GET /api/v1/admin/revenue/export
 * @desc    A-REV-010: Export financial reports
 * @access  Super Admin, Admin
 */
router.get(
  '/export',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(revenueValidation.exportFinancialReportsSchema),
  revenueController.exportFinancialReports
);

module.exports = router;
