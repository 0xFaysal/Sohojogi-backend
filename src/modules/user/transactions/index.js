/**
 * User Transactions Module
 * ========================
 * Handles user dues (Baki), payments, and disputes
 */

const routes = require('./transactions.routes');
const service = require('./transactions.service');
const controller = require('./transactions.controller');
const validation = require('./transactions.validation');

module.exports = {
  routes,
  service,
  controller,
  validation
};
