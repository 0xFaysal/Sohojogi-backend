/**
 * Shop Reviews Module
 * ====================
 * Review management for shops
 * 
 * Features: S-REV-001 to S-REV-005
 */

const reviewsRoutes = require('./reviews.routes');
const reviewsService = require('./reviews.service');
const reviewsController = require('./reviews.controller');
const reviewsValidation = require('./reviews.validation');

module.exports = {
  reviewsRoutes,
  reviewsService,
  reviewsController,
  reviewsValidation
};
