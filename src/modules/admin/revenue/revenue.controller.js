/**
 * Admin Revenue & Billing Controller
 * ====================================
 * HTTP request handlers for admin revenue and billing management
 * 
 * Features:
 * - A-REV-001: View Total Revenue
 * - A-REV-002: Shop Subscription Revenue
 * - A-REV-003: Bank Commission Revenue
 * - A-REV-004: View Pending Payments
 * - A-REV-005: Issue Invoice
 * - A-REV-006: Record Manual Payment
 * - A-REV-007: Issue Refund
 * - A-REV-008: Revenue by Period
 * - A-REV-009: Revenue Forecast (Super Admin Only)
 * - A-REV-010: Export Financial Reports
 */

const revenueService = require('./revenue.service');
const { asyncHandler } = require('../../../utils/asyncHandler');

/**
 * A-REV-001: Get total platform revenue
 */
exports.getTotalRevenue = asyncHandler(async (req, res) => {
  const { dateFrom, dateTo, currency } = req.query;
  
  const result = await revenueService.getTotalRevenue({
    dateFrom,
    dateTo,
    currency
  });
  
  res.json({
    success: true,
    message: 'Total revenue retrieved successfully',
    data: result
  });
});

/**
 * A-REV-002: Get shop subscription revenue
 */
exports.getSubscriptionRevenue = asyncHandler(async (req, res) => {
  const { 
    page, limit, status, planId, billingCycle,
    dateFrom, dateTo, sortBy, sortOrder 
  } = req.query;
  
  const result = await revenueService.getSubscriptionRevenue({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    status,
    planId: planId ? parseInt(planId) : undefined,
    billingCycle,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder
  });
  
  res.json({
    success: true,
    message: 'Subscription revenue retrieved successfully',
    data: result
  });
});

/**
 * A-REV-003: Get bank commission revenue
 */
exports.getBankCommissionRevenue = asyncHandler(async (req, res) => {
  const { 
    page, limit, bankId, status,
    dateFrom, dateTo, sortBy, sortOrder 
  } = req.query;
  
  const result = await revenueService.getBankCommissionRevenue({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    bankId,
    status,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder
  });
  
  res.json({
    success: true,
    message: 'Bank commission revenue retrieved successfully',
    data: result
  });
});

/**
 * A-REV-004: Get pending payments
 */
exports.getPendingPayments = asyncHandler(async (req, res) => {
  const { page, limit, type, daysOverdue, minAmount, sortBy, sortOrder } = req.query;
  
  const result = await revenueService.getPendingPayments({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    type,
    daysOverdue: daysOverdue ? parseInt(daysOverdue) : undefined,
    minAmount: minAmount ? parseFloat(minAmount) : undefined,
    sortBy,
    sortOrder
  });
  
  res.json({
    success: true,
    message: 'Pending payments retrieved successfully',
    data: result
  });
});

/**
 * A-REV-005: Issue invoice
 */
exports.issueInvoice = asyncHandler(async (req, res) => {
  const adminId = req.admin.id;
  
  const result = await revenueService.issueInvoice(req.body, adminId);
  
  res.status(201).json({
    success: true,
    message: 'Invoice issued successfully',
    data: result
  });
});

/**
 * A-REV-006: Record manual payment
 */
exports.recordManualPayment = asyncHandler(async (req, res) => {
  const adminId = req.admin.id;
  
  const result = await revenueService.recordManualPayment(req.body, adminId);
  
  res.status(201).json({
    success: true,
    message: 'Manual payment recorded successfully',
    data: result
  });
});

/**
 * A-REV-007: Issue refund
 */
exports.issueRefund = asyncHandler(async (req, res) => {
  const adminId = req.admin.id;
  
  const result = await revenueService.issueRefund(req.body, adminId);
  
  res.status(201).json({
    success: true,
    message: 'Refund issued successfully',
    data: result
  });
});

/**
 * A-REV-008: Get revenue by period
 */
exports.getRevenueByPeriod = asyncHandler(async (req, res) => {
  const { period, dateFrom, dateTo, revenueType, sourceType } = req.query;
  
  const result = await revenueService.getRevenueByPeriod({
    period,
    dateFrom,
    dateTo,
    revenueType,
    sourceType
  });
  
  res.json({
    success: true,
    message: 'Revenue by period retrieved successfully',
    data: result
  });
});

/**
 * A-REV-009: Get revenue forecast (Super Admin Only)
 */
exports.getRevenueForecast = asyncHandler(async (req, res) => {
  const { months } = req.query;
  
  const result = await revenueService.getRevenueForecast({
    months: months ? parseInt(months) : 6
  });
  
  res.json({
    success: true,
    message: 'Revenue forecast generated successfully',
    data: result
  });
});

/**
 * A-REV-010: Export financial reports
 */
exports.exportFinancialReports = asyncHandler(async (req, res) => {
  const { reportType, format, dateFrom, dateTo, limit } = req.query;
  
  const result = await revenueService.exportFinancialReports({
    reportType,
    format,
    dateFrom,
    dateTo,
    limit: limit ? parseInt(limit) : 10000
  });
  
  // Set appropriate headers for download
  if (format === 'CSV') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=financial-report-${Date.now()}.csv`);
  }
  
  res.json({
    success: true,
    message: 'Financial reports exported successfully',
    data: result
  });
});

/**
 * Get subscription plans
 */
exports.getSubscriptionPlans = asyncHandler(async (req, res) => {
  const result = await revenueService.getSubscriptionPlans();
  
  res.json({
    success: true,
    message: 'Subscription plans retrieved successfully',
    data: { plans: result }
  });
});

/**
 * Get revenue statistics for dashboard
 */
exports.getRevenueStats = asyncHandler(async (req, res) => {
  const result = await revenueService.getRevenueStats();
  
  res.json({
    success: true,
    message: 'Revenue statistics retrieved successfully',
    data: result
  });
});
