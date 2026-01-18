/**
 * Credit Score Module Routes
 * ==========================
 * User credit score endpoints
 */

const express = require("express");
const {authenticate} = require("../../../middlewares/auth");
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

module.exports = router;
