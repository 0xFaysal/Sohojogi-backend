/**
 * Shop Payments Module
 * ====================
 * Central export for shop payment management
 * 
 * Features:
 * - S-PAY-001: Receive SSL Pay [H]
 * - S-PAY-002: Payment History [H]
 * - S-PAY-003: Bank Settlement [H]
 * - S-PAY-004: Settle History [M]
 * - S-PAY-005: Pay Alerts [H]
 * - S-PAY-006: Refund Request [M]
 * - S-PAY-007: Loan Disbursement [H]
 * - S-PAY-008: Cash Receipt [M]
 */

const paymentsRoutes = require('./payments.routes');
const paymentsService = require('./payments.service');
const paymentsController = require('./payments.controller');
const paymentsValidation = require('./payments.validation');

module.exports = {
  paymentsRoutes,
  paymentsService,
  paymentsController,
  paymentsValidation
};
