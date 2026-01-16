/**
 * Shop Products Module
 * ====================
 * Product and inventory management for shops
 */

const productsService = require('./products.service');
const productsController = require('./products.controller');
const productsValidation = require('./products.validation');
const productsRoutes = require('./products.routes');

module.exports = {
  productsService,
  productsController,
  productsValidation,
  productsRoutes
};
