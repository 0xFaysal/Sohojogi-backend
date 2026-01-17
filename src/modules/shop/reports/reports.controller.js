/**
 * Shop Reports Controller
 * =======================
 * HTTP handlers for shop analytics and reporting
 */

const reportsService = require('./reports.service');
const { asyncHandler } = require('../../../utils/asyncHandler');
const { successResponse } = require('../../../utils/response');

// ========================================
// DASHBOARD (S-RPT-001)
// ========================================

const getDashboard = asyncHandler(async (req, res) => {
  const result = await reportsService.getDashboard(req.shop.id);
  successResponse(res, 200, 'Dashboard retrieved successfully', result);
});

// ========================================
// DAILY REPORT (S-RPT-002)
// ========================================

const getDailyReport = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().split('T')[0];
  const result = await reportsService.getDailyReport(req.shop.id, targetDate);
  successResponse(res, 200, 'Daily report retrieved successfully', result);
});

// ========================================
// WEEKLY REPORT (S-RPT-003)
// ========================================

const getWeeklyReport = asyncHandler(async (req, res) => {
  const { startDate } = req.query;
  
  // Default to current week start (Monday)
  let weekStart = startDate;
  if (!weekStart) {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    weekStart = new Date(today.setDate(diff)).toISOString().split('T')[0];
  }
  
  const result = await reportsService.getWeeklyReport(req.shop.id, weekStart);
  successResponse(res, 200, 'Weekly report retrieved successfully', result);
});

// ========================================
// MONTHLY REPORT (S-RPT-004)
// ========================================

const getMonthlyReport = asyncHandler(async (req, res) => {
  const { year, month } = req.query;
  
  const now = new Date();
  const targetYear = year ? parseInt(year) : now.getFullYear();
  const targetMonth = month ? parseInt(month) : now.getMonth() + 1;
  
  const result = await reportsService.getMonthlyReport(
    req.shop.id, 
    targetYear, 
    targetMonth
  );
  successResponse(res, 200, 'Monthly report retrieved successfully', result);
});

// ========================================
// YEARLY REPORT (S-RPT-005)
// ========================================

const getYearlyReport = asyncHandler(async (req, res) => {
  const { year } = req.query;
  const targetYear = year ? parseInt(year) : new Date().getFullYear();
  
  const result = await reportsService.getYearlyReport(req.shop.id, targetYear);
  successResponse(res, 200, 'Yearly report retrieved successfully', result);
});

// ========================================
// CUSTOMER ANALYTICS (S-RPT-006)
// ========================================

const getCustomerAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const result = await reportsService.getCustomerAnalytics(req.shop.id, {
    startDate,
    endDate
  });
  successResponse(res, 200, 'Customer analytics retrieved successfully', result);
});

// ========================================
// OVERDUE REPORT (S-RPT-007)
// ========================================

const getOverdueReport = asyncHandler(async (req, res) => {
  const result = await reportsService.getOverdueReport(req.shop.id);
  successResponse(res, 200, 'Overdue report retrieved successfully', result);
});

// ========================================
// COLLECTION REPORT (S-RPT-008)
// ========================================

const getCollectionReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const result = await reportsService.getCollectionReport(req.shop.id, {
    startDate,
    endDate
  });
  successResponse(res, 200, 'Collection report retrieved successfully', result);
});

// ========================================
// EXPORT DATA (S-RPT-009)
// ========================================

const exportData = asyncHandler(async (req, res) => {
  const { type, format, startDate, endDate } = req.query;
  
  const result = await reportsService.exportData(req.shop.id, type, {
    format,
    startDate,
    endDate
  });
  
  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
  res.send(result.content);
});

// ========================================
// TRENDING ITEMS (S-RPT-010)
// ========================================

const getTrendingItems = asyncHandler(async (req, res) => {
  const { days, limit } = req.query;
  
  const result = await reportsService.getTrendingItems(req.shop.id, {
    days: days ? parseInt(days) : 30,
    limit: limit ? parseInt(limit) : 20
  });
  successResponse(res, 200, 'Trending items retrieved successfully', result);
});

// ========================================
// PRO+ FEATURES - ADVANCED ANALYTICS
// ========================================

/**
 * Get advanced analytics
 * @route GET /api/v1/shop/reports/analytics/advanced
 */
const getAdvancedAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, granularity } = req.query;
  
  const result = await reportsService.getAdvancedAnalytics(req.shop.id, {
    startDate,
    endDate,
    granularity: granularity || 'daily'
  });
  successResponse(res, 200, 'Advanced analytics retrieved successfully', result);
});

/**
 * Get sales insights
 * @route GET /api/v1/shop/reports/analytics/sales-insights
 */
const getSalesInsights = asyncHandler(async (req, res) => {
  const { days } = req.query;
  
  const result = await reportsService.getSalesInsights(req.shop.id, {
    days: days ? parseInt(days) : 30
  });
  successResponse(res, 200, 'Sales insights retrieved successfully', result);
});

/**
 * Get demand forecasting
 * @route GET /api/v1/shop/reports/analytics/demand-forecast
 */
const getDemandForecast = asyncHandler(async (req, res) => {
  const { productId, days, forecastDays } = req.query;
  
  const result = await reportsService.getDemandForecast(req.shop.id, {
    productId,
    days: days ? parseInt(days) : 30,
    forecastDays: forecastDays ? parseInt(forecastDays) : 7
  });
  successResponse(res, 200, 'Demand forecast retrieved successfully', result);
});

/**
 * Get area demand insights
 * @route GET /api/v1/shop/reports/analytics/area-demand
 */
const getAreaDemandInsights = asyncHandler(async (req, res) => {
  const result = await reportsService.getAreaDemandInsights(req.shop.id);
  successResponse(res, 200, 'Area demand insights retrieved successfully', result);
});

/**
 * Get customer behavior patterns
 * @route GET /api/v1/shop/reports/analytics/customer-behavior
 */
const getCustomerBehaviorPatterns = asyncHandler(async (req, res) => {
  const result = await reportsService.getCustomerBehaviorPatterns(req.shop.id);
  successResponse(res, 200, 'Customer behavior patterns retrieved successfully', result);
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
  successResponse(res, 200, 'Competitor trends retrieved successfully', result);
});

/**
 * Create custom report template
 * @route POST /api/v1/shop/reports/enterprise/custom-reports
 */
const createCustomReport = asyncHandler(async (req, res) => {
  const result = await reportsService.createCustomReport(req.shop.id, req.body);
  successResponse(res, 201, 'Custom report template created successfully', result);
});

/**
 * Get custom report templates
 * @route GET /api/v1/shop/reports/enterprise/custom-reports
 */
const getCustomReports = asyncHandler(async (req, res) => {
  const result = await reportsService.getCustomReports(req.shop.id);
  successResponse(res, 200, 'Custom reports retrieved successfully', result);
});

/**
 * Generate custom report from template
 * @route POST /api/v1/shop/reports/enterprise/custom-reports/:templateId/generate
 */
const generateCustomReport = asyncHandler(async (req, res) => {
  const { templateId } = req.params;
  const result = await reportsService.generateCustomReport(req.shop.id, templateId, req.body);
  successResponse(res, 200, 'Custom report generated successfully', result);
});

/**
 * Get white label report
 * @route GET /api/v1/shop/reports/enterprise/white-label/:reportType
 */
const getWhiteLabelReport = asyncHandler(async (req, res) => {
  const { reportType } = req.params;
  const { startDate, endDate } = req.query;
  
  const result = await reportsService.getWhiteLabelReport(req.shop.id, reportType, {
    startDate,
    endDate
  });
  successResponse(res, 200, 'White label report retrieved successfully', result);
});

/**
 * Get early access features
 * @route GET /api/v1/shop/reports/enterprise/early-access
 */
const getEarlyAccessFeatures = asyncHandler(async (req, res) => {
  const result = await reportsService.getEarlyAccessFeatures(req.shop.id);
  successResponse(res, 200, 'Early access features retrieved successfully', result);
});

/**
 * Get account manager info
 * @route GET /api/v1/shop/reports/enterprise/account-manager
 */
const getAccountManager = asyncHandler(async (req, res) => {
  const result = await reportsService.getAccountManager(req.shop.id);
  successResponse(res, 200, 'Account manager info retrieved successfully', result);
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
  getAccountManager
};
