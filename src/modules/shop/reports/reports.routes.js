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

const express = require("express");
const router = express.Router();
const reportsController = require("./reports.controller");
const validation = require("./reports.validation");
const validate = require("../../../middlewares/validate");
const {authenticateShop} = require("../../../middlewares/shopAuth");
const {generalLimiter} = require("../../../middlewares/rateLimiter");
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
    reportsController.getDailyReport,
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
    reportsController.getWeeklyReport,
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
    reportsController.getMonthlyReport,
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
    reportsController.getYearlyReport,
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
    reportsController.getCustomerAnalytics,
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
    reportsController.getCollectionReport,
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
    reportsController.getTrendingItems,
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
    reportsController.exportData,
);

// ========================================
// PRO+ ANALYTICS (S-RPT-011 to S-RPT-015)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/analytics/advanced
 * @desc    Get advanced analytics with deeper insights
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/advanced",
    generalLimiter,
    requireFeature("advanced_analytics"), // PRO+ feature
    validate(validation.advancedAnalyticsQuery, "query"),
    reportsController.getAdvancedAnalytics,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/sales-insights
 * @desc    Get sales insights with recommendations
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/sales-insights",
    generalLimiter,
    requireFeature("sales_insights"), // PRO+ feature
    validate(validation.salesInsightsQuery, "query"),
    reportsController.getSalesInsights,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/demand-forecast
 * @desc    Get demand forecasting predictions
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/demand-forecast",
    generalLimiter,
    requireFeature("demand_forecasting"), // PRO+ feature
    validate(validation.demandForecastQuery, "query"),
    reportsController.getDemandForecast,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/area-demand
 * @desc    Get area demand insights based on customer locations
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/area-demand",
    generalLimiter,
    requireFeature("area_demand_insights"), // PRO+ feature
    reportsController.getAreaDemandInsights,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/customer-behavior
 * @desc    Get customer behavior patterns
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/customer-behavior",
    generalLimiter,
    requireFeature("customer_behavior_patterns"), // PRO+ feature
    reportsController.getCustomerBehaviorPatterns,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/profit-margin
 * @desc    Get profit margin analysis per product
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/profit-margin",
    generalLimiter,
    requireFeature("advanced_analytics"), // PRO+ feature
    reportsController.getProfitMarginReport,
);

/**
 * @route   GET /api/v1/shop/reports/analytics/customer-retention
 * @desc    Get customer retention metrics (new vs returning, cohorts)
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
    "/analytics/customer-retention",
    generalLimiter,
    requireFeature("advanced_analytics"), // PRO+ feature
    reportsController.getCustomerRetentionReport,
);

// ========================================
// ENTERPRISE FEATURES (S-RPT-016 to S-RPT-021)
// ========================================

/**
 * @route   GET /api/v1/shop/reports/enterprise/competitor-trends
 * @desc    Get competitor trends analysis
 * @access  Private (Shop - ENTERPRISE only)
 */
router.get(
    "/enterprise/competitor-trends",
    generalLimiter,
    requireFeature("competitor_trends"), // ENTERPRISE only
    reportsController.getCompetitorTrends,
);

/**
 * @route   GET /api/v1/shop/reports/enterprise/custom-reports
 * @desc    Get custom report templates
 * @access  Private (Shop - ENTERPRISE only)
 */
router.get(
    "/enterprise/custom-reports",
    generalLimiter,
    requireFeature("custom_reports"), // ENTERPRISE only
    reportsController.getCustomReports,
);

/**
 * @route   POST /api/v1/shop/reports/enterprise/custom-reports
 * @desc    Create custom report template
 * @access  Private (Shop - ENTERPRISE only)
 */
router.post(
    "/enterprise/custom-reports",
    generalLimiter,
    requireFeature("custom_reports"), // ENTERPRISE only
    validate(validation.createCustomReportBody, "body"),
    reportsController.createCustomReport,
);

/**
 * @route   POST /api/v1/shop/reports/enterprise/custom-reports/:templateId/generate
 * @desc    Generate custom report from template
 * @access  Private (Shop - ENTERPRISE only)
 */
router.post(
    "/enterprise/custom-reports/:templateId/generate",
    generalLimiter,
    requireFeature("custom_reports"), // ENTERPRISE only
    validate(validation.templateIdParam, "params"),
    validate(validation.generateCustomReportBody, "body"),
    reportsController.generateCustomReport,
);

/**
 * @route   GET /api/v1/shop/reports/enterprise/white-label/:reportType
 * @desc    Get white label branded report
 * @access  Private (Shop - ENTERPRISE only)
 */
router.get(
    "/enterprise/white-label/:reportType",
    generalLimiter,
    requireFeature("white_label_reports"), // ENTERPRISE only
    validate(validation.whiteLabelReportParams, "params"),
    reportsController.getWhiteLabelReport,
);

/**
 * @route   GET /api/v1/shop/reports/enterprise/early-access
 * @desc    Get early access features list
 * @access  Private (Shop - ENTERPRISE only)
 */
router.get(
    "/enterprise/early-access",
    generalLimiter,
    requireFeature("early_feature_access"), // ENTERPRISE only
    reportsController.getEarlyAccessFeatures,
);

/**
 * @route   GET /api/v1/shop/reports/enterprise/account-manager
 * @desc    Get account manager info
 * @access  Private (Shop - ENTERPRISE only)
 */
router.get(
    "/enterprise/account-manager",
    generalLimiter,
    requireFeature("dedicated_support"), // ENTERPRISE only
    reportsController.getAccountManager,
);

module.exports = router;
