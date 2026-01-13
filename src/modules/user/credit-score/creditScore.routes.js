/**
 * Credit Score Module Routes
 * ==========================
 * All credit score related endpoints with proper middleware
 */

const express = require('express');
const { authenticate, isAdmin } = require('../../../middleware/auth');
const { rateLimiter, strictLimiter } = require('../../../middleware/rateLimiter');
const creditScoreController = require('./creditScore.controller');

const router = express.Router();

/**
 * ==========================================
 * USER ROUTES - All require authentication
 * ==========================================
 */

// GET /api/v1/user/credit/score
router.get(
  '/score',
  authenticate,
  rateLimiter,
  creditScoreController.getUserScore
);

// GET /api/v1/user/credit/score/breakdown
router.get(
  '/score/breakdown',
  authenticate,
  rateLimiter,
  creditScoreController.getScoreBreakdown
);

// GET /api/v1/user/credit/history
router.get(
  '/history',
  authenticate,
  rateLimiter,
  creditScoreController.getScoreHistory
);

// GET /api/v1/user/credit/tier-benefits
router.get(
  '/tier-benefits',
  authenticate,
  rateLimiter,
  creditScoreController.getTierBenefits
);

// GET /api/v1/user/credit/factors
router.get(
  '/factors',
  authenticate,
  rateLimiter,
  creditScoreController.getScoreFactors
);

// POST /api/v1/user/credit/dispute
// Rate limited - can only dispute once per 30 days
router.post(
  '/dispute',
  authenticate,
  strictLimiter, // 5 requests per hour
  creditScoreController.disputeScore
);

/**
 * ==========================================
 * ADMIN ROUTES - Require admin authentication
 * ==========================================
 */

// GET /api/v1/admin/credit/users
router.get(
  '/admin/users',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.listUsersByScore
);

// POST /api/v1/admin/credit/recalculate/:userId
router.post(
  '/admin/recalculate/:userId',
  authenticate,
  isAdmin,
  strictLimiter,
  creditScoreController.recalculateScore
);

// POST /api/v1/admin/credit/adjust/:userId
router.post(
  '/admin/adjust/:userId',
  authenticate,
  isAdmin,
  strictLimiter,
  creditScoreController.adjustScore
);

// GET /api/v1/admin/credit/audit-log
router.get(
  '/admin/audit-log',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.getAuditLog
);

// GET /api/v1/admin/credit/disputes
router.get(
  '/admin/disputes',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.listDisputes
);

// POST /api/v1/admin/credit/disputes/:disputeId/resolve
router.post(
  '/admin/disputes/:disputeId/resolve',
  authenticate,
  isAdmin,
  strictLimiter,
  creditScoreController.resolveDispute
);

// GET /api/v1/admin/credit/config/factors
router.get(
  '/admin/config/factors',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.getFactorConfig
);

// PUT /api/v1/admin/credit/config/factors/:factorId
router.put(
  '/admin/config/factors/:factorId',
  authenticate,
  isAdmin,
  strictLimiter,
  creditScoreController.updateFactorConfig
);

/**
 * ==========================================
 * SCORE RANGE CONFIGURATION ROUTES
 * These routes allow admins to dynamically change
 * score ranges, thresholds, and system settings
 * ==========================================
 */

// GET /api/v1/admin/credit/config/score-range
// Get all score range configuration settings
router.get(
  '/admin/config/score-range',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.getScoreRangeConfig
);

// PUT /api/v1/admin/credit/config/score-range/:configKey
// Update a specific score range configuration (requires reason for audit)
router.put(
  '/admin/config/score-range/:configKey',
  authenticate,
  isAdmin,
  strictLimiter, // Limited to 5 per hour for security
  creditScoreController.updateScoreRangeConfig
);

// GET /api/v1/admin/credit/config/score-range/history
// Get audit history of configuration changes
router.get(
  '/admin/config/score-range/history',
  authenticate,
  isAdmin,
  rateLimiter,
  creditScoreController.getScoreRangeConfigHistory
);

module.exports = router;
