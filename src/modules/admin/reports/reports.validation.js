/**
 * Admin Reports Validation Schemas
 * ==================================
 * Joi validation schemas for reporting endpoints
 */

const Joi = require('joi');

const reportQuerySchema = Joi.object({
  dateFrom: Joi.date().iso().messages({
    'date.format': 'dateFrom must be a valid ISO date'
  }),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom')).messages({
    'date.format': 'dateTo must be a valid ISO date',
    'date.min': 'dateTo must be after dateFrom'
  }),
  groupBy: Joi.string().valid('day', 'week', 'month').default('day').messages({
    'any.only': 'groupBy must be one of: day, week, month'
  })
});

const exportReportSchema = Joi.object({
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom')),
  groupBy: Joi.string().valid('day', 'week', 'month').default('day'),
  format: Joi.string().valid('json', 'csv').default('json').messages({
    'any.only': 'format must be json or csv'
  })
});

const reportTypeParamSchema = Joi.object({
  reportType: Joi.string()
    .valid('overview', 'revenue', 'users', 'shops', 'transactions', 'disputes', 'credit-scores')
    .required()
    .messages({
      'any.only': 'Invalid report type',
      'any.required': 'Report type is required'
    })
});

module.exports = {
  reportQuerySchema,
  exportReportSchema,
  reportTypeParamSchema
};
