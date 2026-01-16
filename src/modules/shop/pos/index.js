/**
 * Shop POS Module
 * ================
 * Point of Sale operations for shops
 * 
 * Features: S-POS-001 to S-POS-025
 */

const posRoutes = require('./pos.routes');
const posService = require('./pos.service');
const posController = require('./pos.controller');
const posValidation = require('./pos.validation');

module.exports = {
  posRoutes,
  posService,
  posController,
  posValidation
};
