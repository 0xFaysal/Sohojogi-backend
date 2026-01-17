/**
 * Credit Score Module Routes
 * ==========================
 * All credit score related endpoints with proper middleware
 */

const express = require("express");
const {authenticate, authenticateAdmin} = require("../../../middlewares/auth");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const creditScoreController = require("./creditScore.controller");

const router = express.Router();

/**
 * ==========================================
 * USER ROUTES - All require authentication
 * ==========================================
 */

// GET /api/v1/user/credit/score
router.get(
    "/score",
    authenticate,
    generalLimiter,
    creditScoreController.getUserScore,
);

// GET /api/v1/user/credit/score/breakdown
router.get(
    "/score/breakdown",
    authenticate,
    generalLimiter,
    creditScoreController.getScoreBreakdown,
);

// GET /api/v1/user/credit/history
router.get(
    "/history",
    authenticate,
    generalLimiter,
    creditScoreController.getScoreHistory,
);

// GET /api/v1/user/credit/tier-benefits
router.get(
    "/tier-benefits",
    authenticate,
    generalLimiter,
    creditScoreController.getTierBenefits,
);

// GET /api/v1/user/credit/factors
router.get(
    "/factors",
    authenticate,
    generalLimiter,
    creditScoreController.getScoreFactors,
);

// POST /api/v1/user/credit/dispute
// Rate limited - can only dispute once per 30 days
router.post(
    "/dispute",
    authenticate,
    strictLimiter, // 5 requests per hour
    creditScoreController.disputeScore,
);

/**
 * ==========================================
 * ADMIN ROUTES - Require admin authentication
 * ==========================================
 */

// GET /api/v1/admin/credit/users
router.get(
    "/admin/users",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.listUsersByScore,
);

// POST /api/v1/admin/credit/recalculate/:userId
router.post(
    "/admin/recalculate/:userId",
    authenticateAdmin,
    strictLimiter,
    creditScoreController.recalculateScore,
);

// POST /api/v1/admin/credit/adjust/:userId
router.post(
    "/admin/adjust/:userId",
    authenticateAdmin,
    strictLimiter,
    creditScoreController.adjustScore,
);

// GET /api/v1/admin/credit/audit-log
router.get(
    "/admin/audit-log",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.getAuditLog,
);

// GET /api/v1/admin/credit/disputes
router.get(
    "/admin/disputes",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.listDisputes,
);

// POST /api/v1/admin/credit/disputes/:disputeId/resolve
router.post(
    "/admin/disputes/:disputeId/resolve",
    authenticateAdmin,
    strictLimiter,
    creditScoreController.resolveDispute,
);

// GET /api/v1/admin/credit/config/factors
router.get(
    "/admin/config/factors",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.getFactorConfig,
);

// PUT /api/v1/admin/credit/config/factors/:factorId
router.put(
    "/admin/config/factors/:factorId",
    authenticateAdmin,
    strictLimiter,
    creditScoreController.updateFactorConfig,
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
    "/admin/config/score-range",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.getScoreRangeConfig,
);

// PUT /api/v1/admin/credit/config/score-range/:configKey
// Update a specific score range configuration (requires reason for audit)
router.put(
    "/admin/config/score-range/:configKey",
    authenticateAdmin,
    strictLimiter, // Limited to 5 per hour for security
    creditScoreController.updateScoreRangeConfig,
);

// GET /api/v1/admin/credit/config/score-range/history
// Get audit history of configuration changes
router.get(
    "/admin/config/score-range/history",
    authenticateAdmin,
    generalLimiter,
    creditScoreController.getScoreRangeConfigHistory,
);

module.exports = router;
