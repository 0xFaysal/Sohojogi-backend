/**
 * Shop Reports Controller
 * =======================
 * HTTP handlers for shop analytics and reporting
 */

const reportsService = require('./reports.service');
const catchAsync = require('../../../utils/catchAsync');
const { successResponse } = require('../../../utils/response');

// ========================================
// DASHBOARD (S-RPT-001)
// ========================================

const getDashboard = catchAsync(async (req, res) => {
  const result = await reportsService.getDashboard(req.shop.id);
  successResponse(res, 200, 'Dashboard retrieved successfully', result);
});

// ========================================
// DAILY REPORT (S-RPT-002)
// ========================================

const getDailyReport = catchAsync(async (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().split('T')[0];
  const result = await reportsService.getDailyReport(req.shop.id, targetDate);
  successResponse(res, 200, 'Daily report retrieved successfully', result);
});

// ========================================
// WEEKLY REPORT (S-RPT-003)
// ========================================

const getWeeklyReport = catchAsync(async (req, res) => {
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

const getMonthlyReport = catchAsync(async (req, res) => {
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

const getYearlyReport = catchAsync(async (req, res) => {
  const { year } = req.query;
  const targetYear = year ? parseInt(year) : new Date().getFullYear();
  
  const result = await reportsService.getYearlyReport(req.shop.id, targetYear);
  successResponse(res, 200, 'Yearly report retrieved successfully', result);
});

// ========================================
// CUSTOMER ANALYTICS (S-RPT-006)
// ========================================

const getCustomerAnalytics = catchAsync(async (req, res) => {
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

const getOverdueReport = catchAsync(async (req, res) => {
  const result = await reportsService.getOverdueReport(req.shop.id);
  successResponse(res, 200, 'Overdue report retrieved successfully', result);
});

// ========================================
// COLLECTION REPORT (S-RPT-008)
// ========================================

const getCollectionReport = catchAsync(async (req, res) => {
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

const exportData = catchAsync(async (req, res) => {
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

const getTrendingItems = catchAsync(async (req, res) => {
  const { days, limit } = req.query;
  
  const result = await reportsService.getTrendingItems(req.shop.id, {
    days: days ? parseInt(days) : 30,
    limit: limit ? parseInt(limit) : 20
  });
  successResponse(res, 200, 'Trending items retrieved successfully', result);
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
  getTrendingItems
};
