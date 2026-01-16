/**
 * User Security Module
 * ====================
 * Security and privacy management for users
 * 
 * Features:
 * - U-SEC-003: PIN Lock [M]
 * - U-SEC-005: Login Alerts [H]
 * - U-SEC-006: Privacy Settings [M]
 * - U-SEC-007: Download Data [L]
 * - U-SEC-008: QR Privacy [H]
 * - U-SEC-009: Block Shops [L]
 * - U-SEC-010: Activity Log [M]
 */

const routes = require('./security.routes');
const service = require('./security.service');
const controller = require('./security.controller');
const validation = require('./security.validation');

module.exports = {
  routes,
  service,
  controller,
  validation
};
