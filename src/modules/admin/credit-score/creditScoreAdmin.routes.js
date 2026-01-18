/**
 * Credit Score Admin Routes
 * ==========================
 * All admin credit score management endpoints
 */

const express = require("express");
const {authenticateAdmin} = require("../../../middlewares/auth");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const creditScoreAdminController = require("./creditScoreAdmin.controller");

const router = express.Router();

/**
 * ==========================================
 * User Management Routes
 * ==========================================
 */

// GET /api/v1/admin/credit/users
// List users filtered by credit score/tier
router.get(
    "/users",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.listUsersByScore,
);

/**
 * ==========================================
 * Score Manipulation Routes
 * ==========================================
 */

// POST /api/v1/admin/credit/recalculate/:userId
// Force recalculation of user's score
router.post(
    "/recalculate/:userId",
    authenticateAdmin,
    strictLimiter,
    creditScoreAdminController.recalculateScore,
);

// POST /api/v1/admin/credit/adjust/:userId
// Manually adjust user's score
router.post(
    "/adjust/:userId",
    authenticateAdmin,
    strictLimiter,
    creditScoreAdminController.adjustScore,
);

/**
 * ==========================================
 * Audit & Logging Routes
 * ==========================================
 */

// GET /api/v1/admin/credit/audit-log
// Get audit log of score changes
router.get(
    "/audit-log",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.getAuditLog,
);

/**
 * ==========================================
 * Dispute Management Routes
 * ==========================================
 */

// GET /api/v1/admin/credit/disputes
// List score disputes
router.get(
    "/disputes",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.listDisputes,
);

// POST /api/v1/admin/credit/disputes/:disputeId/resolve
// Resolve a dispute
router.post(
    "/disputes/:disputeId/resolve",
    authenticateAdmin,
    strictLimiter,
    creditScoreAdminController.resolveDispute,
);

/**
 * ==========================================
 * Factor Configuration Routes
 * ==========================================
 */

// GET /api/v1/admin/credit/config/factors
// Get factor configuration
router.get(
    "/config/factors",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.getFactorConfig,
);

// PUT /api/v1/admin/credit/config/factors/:factorId
// Update factor configuration
router.put(
    "/config/factors/:factorId",
    authenticateAdmin,
    strictLimiter,
    creditScoreAdminController.updateFactorConfig,
);

/**
 * ==========================================
 * Score Range Configuration Routes
 * ==========================================
 */

// GET /api/v1/admin/credit/config/score-range
// Get all score range configuration settings
router.get(
    "/config/score-range",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.getScoreRangeConfig,
);

// PUT /api/v1/admin/credit/config/score-range/:configKey
// Update a score range configuration value
router.put(
    "/config/score-range/:configKey",
    authenticateAdmin,
    strictLimiter,
    creditScoreAdminController.updateScoreRangeConfig,
);

// GET /api/v1/admin/credit/config/score-range/history
// Get score range configuration change history
router.get(
    "/config/score-range/history",
    authenticateAdmin,
    generalLimiter,
    creditScoreAdminController.getScoreRangeConfigHistory,
);

module.exports = router;
