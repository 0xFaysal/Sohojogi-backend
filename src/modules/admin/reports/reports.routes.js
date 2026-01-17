/**
 * Admin Reports Routes
 * =====================
 * Express routes for admin reporting and analytics
 */

const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const validate = require('../../../middlewares/validate');
const { requireRole } = require('../../../middlewares/adminAuth');
const {
  reportQuerySchema,
  exportReportSchema,
  reportTypeParamSchema
} = require('./reports.validation');

/**
 * Dashboard Overview
 * -------------------
 */

// GET /admin/reports/overview - Platform overview dashboard
router.get(
  '/overview',
  reportsController.getPlatformOverview
);

/**
 * Detailed Reports
 * -----------------
 */

// GET /admin/reports/revenue - Revenue report
router.get(
  '/revenue',
  validate(reportQuerySchema, 'query'),
  reportsController.getRevenueReport
);

// GET /admin/reports/users - User growth report
router.get(
  '/users',
  validate(reportQuerySchema, 'query'),
  reportsController.getUserGrowthReport
);

// GET /admin/reports/shops - Shop growth report
router.get(
  '/shops',
  validate(reportQuerySchema, 'query'),
  reportsController.getShopGrowthReport
);

// GET /admin/reports/transactions - Transaction report
router.get(
  '/transactions',
  validate(reportQuerySchema, 'query'),
  reportsController.getTransactionReport
);

// GET /admin/reports/disputes - Dispute report
router.get(
  '/disputes',
  validate(reportQuerySchema, 'query'),
  reportsController.getDisputeReport
);

// GET /admin/reports/credit-scores - Credit score report
router.get(
  '/credit-scores',
  reportsController.getCreditScoreReport
);

/**
 * Export
 * -------
 */

// GET /admin/reports/export/:reportType - Export report data
router.get(
  '/export/:reportType',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(reportTypeParamSchema, 'params'),
  validate(exportReportSchema, 'query'),
  reportsController.exportReport
);

module.exports = router;
