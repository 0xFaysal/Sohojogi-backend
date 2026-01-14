/**
 * User Bank Loans Module
 * ======================
 * Handles user loan operations from partner banks
 * 
 * Features (U-BNK-*):
 * - U-BNK-001: View Eligibility
 * - U-BNK-002: Browse Offers
 * - U-BNK-003: Loan Calculator
 * - U-BNK-004: Apply for Loan
 * - U-BNK-005: Track Application
 * - U-BNK-006: View Active Loans
 * - U-BNK-007: Repayment Schedule
 * - U-BNK-008: Make Loan Payment
 * - U-BNK-009: Loan History
 * - U-BNK-010: Pre-Approved Offers
 */

const routes = require('./loans.routes');
const service = require('./loans.service');
const controller = require('./loans.controller');
const validation = require('./loans.validation');

module.exports = {
  routes,
  service,
  controller,
  validation
};
