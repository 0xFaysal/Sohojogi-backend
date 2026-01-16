/**
 * Shop Customers Module
 * =====================
 * Exports for shop customer management
 */

const customersService = require('./customers.service');
const customersController = require('./customers.controller');
const customersRoutes = require('./customers.routes');
const customersValidation = require('./customers.validation');

module.exports = {
  customersService,
  customersController,
  customersRoutes,
  customersValidation
};
