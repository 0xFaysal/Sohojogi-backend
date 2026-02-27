/**
 * Shop Reports Controller
 * =======================
 * HTTP handlers for shop analytics and reporting
 */

const reportsService = require("./reports.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const {successResponse} = require("../../../utils/response");

// ========================================
// DASHBOARD (S-RPT-001)
// ========================================

const getDashboard = asyncHandler(async (req, res) => {
    const result = await reportsService.getDashboard(req.shop.id);
    successResponse(res, result, "Dashboard retrieved successfully");
});

// ========================================
// DAILY REPORT (S-RPT-002)
// ========================================

const getDailyReport = asyncHandler(async (req, res) => {
    const {date} = req.query;
    const targetDate = date || new Date().toISOString().split("T")[0];
    const result = await reportsService.getDailyReport(req.shop.id, targetDate);
    successResponse(res, result, "Daily report retrieved successfully");
});

// ========================================
// WEEKLY REPORT (S-RPT-003)
// ========================================

const getWeeklyReport = asyncHandler(async (req, res) => {
    const {startDate} = req.query;

    // Default to current week start (Monday)
    let weekStart = startDate;
    if (!weekStart) {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        weekStart = new Date(today.setDate(diff)).toISOString().split("T")[0];
    }

    const result = await reportsService.getWeeklyReport(req.shop.id, weekStart);
    successResponse(res, result, "Weekly report retrieved successfully");
});

// ========================================
// MONTHLY REPORT (S-RPT-004)
// ========================================

const getMonthlyReport = asyncHandler(async (req, res) => {
    const {year, month} = req.query;

    const now = new Date();
    const targetYear = year ? parseInt(year) : now.getFullYear();
    const targetMonth = month ? parseInt(month) : now.getMonth() + 1;

    const result = await reportsService.getMonthlyReport(
        req.shop.id,
        targetYear,
        targetMonth,
    );
    successResponse(res, result, "Monthly report retrieved successfully");
});

// ========================================
// YEARLY REPORT (S-RPT-005)
// ========================================

const getYearlyReport = asyncHandler(async (req, res) => {
    const {year} = req.query;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    const result = await reportsService.getYearlyReport(
        req.shop.id,
        targetYear,
    );
    successResponse(res, result, "Yearly report retrieved successfully");
});

// ========================================
// CUSTOMER ANALYTICS (S-RPT-006)
// ========================================

const getCustomerAnalytics = asyncHandler(async (req, res) => {
    const {startDate, endDate} = req.query;

    const result = await reportsService.getCustomerAnalytics(req.shop.id, {
        startDate,
        endDate,
    });
    successResponse(res, result, "Customer analytics retrieved successfully");
});

// ========================================
// OVERDUE REPORT (S-RPT-007)
// ========================================

const getOverdueReport = asyncHandler(async (req, res) => {
    const result = await reportsService.getOverdueReport(req.shop.id);
    successResponse(res, result, "Overdue report retrieved successfully");
});

// ========================================
// COLLECTION REPORT (S-RPT-008)
// ========================================

const getCollectionReport = asyncHandler(async (req, res) => {
    const {startDate, endDate} = req.query;

    const result = await reportsService.getCollectionReport(req.shop.id, {
        startDate,
        endDate,
    });
    successResponse(res, result, "Collection report retrieved successfully");
});

// ========================================
// EXPORT DATA (S-RPT-009)
// ========================================

const exportData = asyncHandler(async (req, res) => {
    const {type, format, startDate, endDate} = req.query;

    const result = await reportsService.exportData(req.shop.id, type, {
        format,
        startDate,
        endDate,
    });

    res.setHeader("Content-Type", result.contentType);
    res.setHeader(
        "Content-Disposition",
        `attachment; filename="${result.filename}"`,
    );
    res.send(result.content);
});

// ========================================
// TRENDING ITEMS (S-RPT-010)
// ========================================

const getTrendingItems = asyncHandler(async (req, res) => {
    const {days, limit} = req.query;

    const result = await reportsService.getTrendingItems(req.shop.id, {
        days: days ? parseInt(days) : 30,
        limit: limit ? parseInt(limit) : 20,
    });
    successResponse(res, result, "Trending items retrieved successfully");
});

// ========================================
// PRO+ FEATURES - ADVANCED ANALYTICS
// ========================================

/**
 * Get advanced analytics
 * @route GET /api/v1/shop/reports/analytics/advanced
 */
const getAdvancedAnalytics = asyncHandler(async (req, res) => {
    const {startDate, endDate, granularity} = req.query;

    const result = await reportsService.getAdvancedAnalytics(req.shop.id, {
        startDate,
        endDate,
        granularity: granularity || "daily",
    });
    successResponse(res, result, "Advanced analytics retrieved successfully");
});

/**
 * Get sales insights
 * @route GET /api/v1/shop/reports/analytics/sales-insights
 */
const getSalesInsights = asyncHandler(async (req, res) => {
    const {days} = req.query;

    const result = await reportsService.getSalesInsights(req.shop.id, {
        days: days ? parseInt(days) : 30,
    });
    successResponse(res, result, "Sales insights retrieved successfully");
});

/**
 * Get demand forecasting
 * @route GET /api/v1/shop/reports/analytics/demand-forecast
 */
const getDemandForecast = asyncHandler(async (req, res) => {
    const {productId, days, forecastDays} = req.query;

    const result = await reportsService.getDemandForecast(req.shop.id, {
        productId,
        days: days ? parseInt(days) : 30,
        forecastDays: forecastDays ? parseInt(forecastDays) : 7,
    });
    successResponse(res, result, "Demand forecast retrieved successfully");
});

/**
 * Get area demand insights
 * @route GET /api/v1/shop/reports/analytics/area-demand
 */
const getAreaDemandInsights = asyncHandler(async (req, res) => {
    const result = await reportsService.getAreaDemandInsights(req.shop.id);
    successResponse(res, result, "Area demand insights retrieved successfully");
});

/**
 * Get customer behavior patterns
 * @route GET /api/v1/shop/reports/analytics/customer-behavior
 */
const getCustomerBehaviorPatterns = asyncHandler(async (req, res) => {
    const result = await reportsService.getCustomerBehaviorPatterns(
        req.shop.id,
    );
    successResponse(
        res,
        result,
        "Customer behavior patterns retrieved successfully",
    );
});

// ========================================
// ENTERPRISE FEATURES
// ========================================

/**
 * Get competitor trends
 * @route GET /api/v1/shop/reports/enterprise/competitor-trends
 */
const getCompetitorTrends = asyncHandler(async (req, res) => {
    const result = await reportsService.getCompetitorTrends(req.shop.id);
    successResponse(res, result, "Competitor trends retrieved successfully");
});

/**
 * Create custom report template
 * @route POST /api/v1/shop/reports/enterprise/custom-reports
 */
const createCustomReport = asyncHandler(async (req, res) => {
    const result = await reportsService.createCustomReport(
        req.shop.id,
        req.body,
    );
    successResponse(
        res,
        result,
        "Custom report template created successfully",
        201,
    );
});

/**
 * Get custom report templates
 * @route GET /api/v1/shop/reports/enterprise/custom-reports
 */
const getCustomReports = asyncHandler(async (req, res) => {
    const result = await reportsService.getCustomReports(req.shop.id);
    successResponse(res, result, "Custom reports retrieved successfully");
});

/**
 * Generate custom report from template
 * @route POST /api/v1/shop/reports/enterprise/custom-reports/:templateId/generate
 */
const generateCustomReport = asyncHandler(async (req, res) => {
    const {templateId} = req.params;
    const result = await reportsService.generateCustomReport(
        req.shop.id,
        templateId,
        req.body,
    );
    successResponse(res, result, "Custom report generated successfully");
});

/**
 * Get white label report
 * @route GET /api/v1/shop/reports/enterprise/white-label/:reportType
 */
const getWhiteLabelReport = asyncHandler(async (req, res) => {
    const {reportType} = req.params;
    const {startDate, endDate} = req.query;

    const result = await reportsService.getWhiteLabelReport(
        req.shop.id,
        reportType,
        {
            startDate,
            endDate,
        },
    );
    successResponse(res, result, "White label report retrieved successfully");
});

/**
 * Get early access features
 * @route GET /api/v1/shop/reports/enterprise/early-access
 */
const getEarlyAccessFeatures = asyncHandler(async (req, res) => {
    const result = await reportsService.getEarlyAccessFeatures(req.shop.id);
    successResponse(
        res,
        result,
        "Early access features retrieved successfully",
    );
});

/**
 * Get account manager info
 * @route GET /api/v1/shop/reports/enterprise/account-manager
 */
const getAccountManager = asyncHandler(async (req, res) => {
    const result = await reportsService.getAccountManager(req.shop.id);
    successResponse(res, result, "Account manager info retrieved successfully");
});

/**
 * Get profit margin report
 * @route GET /api/v1/shop/reports/analytics/profit-margin
 */
const getProfitMarginReport = asyncHandler(async (req, res) => {
    const {days, page, limit} = req.query;
    const result = await reportsService.getProfitMarginReport(req.shop.id, {
        days: days ? parseInt(days) : 30,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 20,
    });
    successResponse(res, result, "Profit margin report retrieved successfully");
});

/**
 * Get customer retention report
 * @route GET /api/v1/shop/reports/analytics/customer-retention
 */
const getCustomerRetentionReport = asyncHandler(async (req, res) => {
    const {days} = req.query;
    const result = await reportsService.getCustomerRetentionReport(
        req.shop.id,
        {
            days: days ? parseInt(days) : 30,
        },
    );
    successResponse(
        res,
        result,
        "Customer retention report retrieved successfully",
    );
});

module.exports = {
    getDashboard,
    getDailyReport,
    getWeeklyReport,
    getMonthlyReport,
    getYearlyReport,
    getCustomerAnalytics,
    getOverdueReport,
    getCollectionReport,
    exportData,
    getTrendingItems,
    // PRO+ Analytics
    getAdvancedAnalytics,
    getSalesInsights,
    getDemandForecast,
    getAreaDemandInsights,
    getCustomerBehaviorPatterns,
    // Enterprise
    getCompetitorTrends,
    createCustomReport,
    getCustomReports,
    generateCustomReport,
    getWhiteLabelReport,
    getEarlyAccessFeatures,
    getAccountManager,
    // PRO: Profit & Retention
    getProfitMarginReport,
    getCustomerRetentionReport,
};
