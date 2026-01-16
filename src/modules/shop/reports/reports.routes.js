/**
 * Shop Reports Routes
 * ===================
 * API endpoints for shop analytics and reporting
 * 
 * Features Covered:
 * - S-RPT-001: Dashboard [H]
 * - S-RPT-002: Daily Report [H]
 * - S-RPT-003: Weekly Report [M]
 * - S-RPT-004: Monthly Report [M]
 * - S-RPT-005: Yearly Report [M]
 * - S-RPT-006: Customer Analytics [M]
 * - S-RPT-007: Overdue Report [H]
 * - S-RPT-008: Collection Report [H]
 * - S-RPT-009: Export Data [M]
 * - S-RPT-010: Trending Items [L]
 */

const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const validation = require('./reports.validation');
const validate = require('../../../middleware/validate');
const { authenticateShop } = require('../../../middleware/shopAuth');
const { generalLimiter } = require('../../../middleware/rateLimiter');
const {
    requireFeature,
    requireTier,
} = require("../../../middlewares/tierMiddleware");

// Apply shop authentication to all routes
router.use(authenticateShop);

// ========================================
// DASHBOARD (S-RPT-001)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/dashboard
 * @desc    Get comprehensive shop dashboard
 * @access  Private (Shop)
 */
router.get("/dashboard", generalLimiter, reportsController.getDashboard);

// ========================================
// PERIOD REPORTS (S-RPT-002 to S-RPT-005)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/daily
 * @desc    Get daily report with detailed breakdown
 * @access  Private (Shop)
 */
router.get(
    "/daily",
    generalLimiter,
    validate(validation.dailyReportQuery, "query"),
    reportsController.getDailyReport
);

/**
 * @route   GET /api/v1/shop/reports/weekly
 * @desc    Get weekly report with comparison
 * @access  Private (Shop)
 */
router.get(
    "/weekly",
    generalLimiter,
    validate(validation.weeklyReportQuery, "query"),
    reportsController.getWeeklyReport
);

/**
 * @route   GET /api/v1/shop/reports/monthly
 * @desc    Get monthly report with analytics
 * @access  Private (Shop)
 */
router.get(
    "/monthly",
    generalLimiter,
    validate(validation.monthlyReportQuery, "query"),
    reportsController.getMonthlyReport
);

/**
 * @route   GET /api/v1/shop/reports/yearly
 * @desc    Get yearly report with quarterly breakdown
 * @access  Private (Shop)
 */
router.get(
    "/yearly",
    generalLimiter,
    validate(validation.yearlyReportQuery, "query"),
    reportsController.getYearlyReport
);

// ========================================
// ANALYTICS REPORTS (S-RPT-006 to S-RPT-008)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/customers
 * @desc    Get customer analytics and segmentation
 * @access  Private (Shop)
 */
router.get(
    "/customers",
    generalLimiter,
    validate(validation.customerAnalyticsQuery, "query"),
    reportsController.getCustomerAnalytics
);

/**
 * @route   GET /api/v1/shop/reports/overdue
 * @desc    Get overdue report with aging analysis
 * @access  Private (Shop)
 */
router.get("/overdue", generalLimiter, reportsController.getOverdueReport);

/**
 * @route   GET /api/v1/shop/reports/collection
 * @desc    Get collection report with payment analysis
 * @access  Private (Shop)
 */
router.get(
    "/collection",
    generalLimiter,
    validate(validation.collectionReportQuery, "query"),
    reportsController.getCollectionReport
);

// ========================================
// TRENDING & EXPORT (S-RPT-009 to S-RPT-010)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/trending
 * @desc    Get trending products and items
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/trending",
    generalLimiter,
    requireFeature("trending_products"), // PRO+ feature
    validate(validation.trendingItemsQuery, "query"),
    reportsController.getTrendingItems
);

/**
 * @route   GET /api/v1/shop/reports/export
 * @desc    Export data as CSV or JSON
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/export",
    generalLimiter,
    requireFeature("export_pdf"), // PRO+ feature
    validate(validation.exportDataQuery, "query"),
    reportsController.exportData
);

module.exports = router;
