/**
 * Credit Score Module - Index
 * ===========================
 * Exports all module components
 * 
 * Features Covered (U-CS-*):
 * - U-CS-001: View current credit score
 * - U-CS-002: View score breakdown with factors
 * - U-CS-003: View historical scores
 * - U-CS-004: View tier benefits
 * - U-CS-005: View credit factors
 * - U-CS-006: Dispute score
 * - U-CS-007: Admin - List users by score
 * - U-CS-008: Admin - Recalculate score
 * - U-CS-009: Admin - Adjust score manually
 * - U-CS-010: Admin - View audit log
 */

const creditScoreRoutes = require('./creditScore.routes');
const creditScoreService = require('./creditScore.service');
const creditScoreValidation = require('./creditScore.validation');
const creditScoreController = require('./creditScore.controller');

module.exports = {
  routes: creditScoreRoutes,
  service: creditScoreService,
  validation: creditScoreValidation,
  controller: creditScoreController,
};
