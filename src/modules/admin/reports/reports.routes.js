/**
 * Admin Reports Routes
 * =====================
 * Express routes for admin reporting and analytics
 */

const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const { validateQuery, validateParams } = require('../../../middlewares/validate');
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
  validateQuery(reportQuerySchema),
  reportsController.getRevenueReport
);

// GET /admin/reports/users - User growth report
router.get(
  '/users',
  validateQuery(reportQuerySchema),
  reportsController.getUserGrowthReport
);

// GET /admin/reports/shops - Shop growth report
router.get(
  '/shops',
  validateQuery(reportQuerySchema),
  reportsController.getShopGrowthReport
);

// GET /admin/reports/transactions - Transaction report
router.get(
  '/transactions',
  validateQuery(reportQuerySchema),
  reportsController.getTransactionReport
);

// GET /admin/reports/disputes - Dispute report
router.get(
  '/disputes',
  validateQuery(reportQuerySchema),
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
  validateParams(reportTypeParamSchema),
  validateQuery(exportReportSchema),
  reportsController.exportReport
);

module.exports = router;
