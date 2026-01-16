/**
 * Shop Reports Validation
 * =======================
 * Joi validation schemas for report endpoints
 */

const Joi = require('joi');

// ========================================
// DATE QUERY SCHEMAS
// ========================================

const dailyReportQuery = Joi.object({
  date: Joi.date().iso().max('now').messages({
    'date.max': 'Date cannot be in the future'
  })
});

const weeklyReportQuery = Joi.object({
  startDate: Joi.date().iso().max('now').messages({
    'date.max': 'Start date cannot be in the future'
  })
});

const monthlyReportQuery = Joi.object({
  year: Joi.number().integer().min(2020).max(new Date().getFullYear() + 1),
  month: Joi.number().integer().min(1).max(12)
}).and('year', 'month').or('year', 'month').messages({
  'object.and': 'Both year and month must be provided together'
});

const yearlyReportQuery = Joi.object({
  year: Joi.number().integer().min(2020).max(new Date().getFullYear() + 1)
});

// ========================================
// DATE RANGE QUERY SCHEMA
// ========================================

const dateRangeQuery = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).messages({
    'date.min': 'End date must be after start date'
  })
}).and('startDate', 'endDate').messages({
  'object.and': 'Both startDate and endDate must be provided together'
});

// ========================================
// CUSTOMER ANALYTICS QUERY
// ========================================

const customerAnalyticsQuery = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate'))
}).and('startDate', 'endDate');

// ========================================
// EXPORT DATA QUERY
// ========================================

const exportDataQuery = Joi.object({
  type: Joi.string()
    .valid('dues', 'payments', 'customers', 'products')
    .required()
    .messages({
      'any.required': 'Report type is required',
      'any.only': 'Invalid report type. Must be: dues, payments, customers, or products'
    }),
  format: Joi.string().valid('json', 'csv').default('json'),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate'))
}).and('startDate', 'endDate');

// ========================================
// TRENDING ITEMS QUERY
// ========================================

const trendingItemsQuery = Joi.object({
  days: Joi.number().integer().min(1).max(365).default(30),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

// ========================================
// COLLECTION REPORT QUERY
// ========================================

const collectionReportQuery = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate'))
}).and('startDate', 'endDate');

module.exports = {
  dailyReportQuery,
  weeklyReportQuery,
  monthlyReportQuery,
  yearlyReportQuery,
  dateRangeQuery,
  customerAnalyticsQuery,
  exportDataQuery,
  trendingItemsQuery,
  collectionReportQuery
};
