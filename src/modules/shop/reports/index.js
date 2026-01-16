/**
 * Shop Reports Module
 * ===================
 * Analytics and reporting for shops
 */

const reportsService = require('./reports.service');
const reportsController = require('./reports.controller');
const reportsValidation = require('./reports.validation');
const reportsRoutes = require('./reports.routes');

module.exports = {
  reportsService,
  reportsController,
  reportsValidation,
  reportsRoutes
};
