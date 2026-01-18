/**
 * Credit Score Controller
 * =======================
 * HTTP request handlers for user credit score endpoints
 * Handles validation, service calls, and response formatting
 */

const creditScoreService = require("./creditScore.service");
const creditScoreValidation = require("./creditScore.validation");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const {db} = require("../../../config/database");

/**
 * ==========================================
 * USER ENDPOINTS
 * ==========================================
 */

/**
 * GET /api/v1/user/credit/score
 * Get user's current credit score
 */
exports.getUserScore = asyncHandler(async (req, res) => {
    const {error, value} = creditScoreValidation.getScore.body.validate(
        req.body,
    );
    if (error) throw new ApiError(400, error.details[0].message);

    const scoreData = await creditScoreService.getScoreWithDetails(req.user.id);

    if (!scoreData) {
        throw new ApiError(404, "Score data not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                "Credit score retrieved successfully",
                scoreData,
            ),
        );
});

/**
 * GET /api/v1/user/credit/score/breakdown
 * Get detailed score breakdown with factors
 */
exports.getScoreBreakdown = asyncHandler(async (req, res) => {
    const scoreData = await creditScoreService.getScoreWithDetails(req.user.id);
    const factors = await creditScoreService.getFactorBreakdown(req.user.id);

    if (!scoreData) {
        throw new ApiError(404, "Score data not found");
    }

    return res.status(200).json(
        new ApiResponse(200, "Score breakdown retrieved successfully", {
            score: scoreData,
            factors,
        }),
    );
});

/**
 * GET /api/v1/user/credit/history
 * Get historical credit scores
 */
exports.getScoreHistory = asyncHandler(async (req, res) => {
    const {error, value} = creditScoreValidation.getScoreHistory.query.validate(
        req.query,
    );
    if (error) throw new ApiError(400, error.details[0].message);

    const limit = value.limit || 20;
    const offset = (value.page - 1) * limit;

    const history = await creditScoreService.getScoreHistory(
        req.user.id,
        limit,
        offset,
    );

    return res.status(200).json(
        new ApiResponse(200, "Score history retrieved successfully", {
            data: history,
            pagination: {
                page: value.page,
                limit,
                total: history.length,
            },
        }),
    );
});

/**
 * GET /api/v1/user/credit/tier-benefits
 * Get benefits of current credit tier
 */
exports.getTierBenefits = asyncHandler(async (req, res) => {
    const scoreData = await creditScoreService.getScoreWithDetails(req.user.id);

    if (!scoreData) {
        throw new ApiError("Score data not found", 404);
    }

    const benefits = await creditScoreService.getTierBenefits(scoreData.tier);

    return res.status(200).json(
        new ApiResponse(200, "Tier benefits retrieved successfully", {
            tier: scoreData.tier,
            score: scoreData.score,
            benefits,
        }),
    );
});

/**
 * GET /api/v1/user/credit/factors
 * Get credit score factors breakdown
 */
exports.getScoreFactors = asyncHandler(async (req, res) => {
    const factors = await creditScoreService.getFactorBreakdown(req.user.id);

    if (factors.length === 0) {
        throw new ApiError(404, "No factor data available");
    }

    // Calculate total contribution
    const totalContribution = factors.reduce(
        (sum, f) => sum + f.contribution_to_score,
        0,
    );

    return res.status(200).json(
        new ApiResponse(200, "Score factors retrieved successfully", {
            factors,
            totalContribution,
            lastUpdated: factors[0]?.updated_at,
        }),
    );
});

/**
 * POST /api/v1/user/credit/dispute
 * Dispute a credit score
 */
exports.disputeScore = asyncHandler(async (req, res) => {
    const {error, value} = creditScoreValidation.disputeScore.body.validate(
        req.body,
    );
    if (error) throw new ApiError(400, error.details[0].message);

    const {reason, evidence_url, evidence_urls, contact_method} = value;

    // Handle both single URL and multiple URLs
    let finalEvidenceUrl = evidence_url;
    if (evidence_urls && evidence_urls.length > 0) {
        // If multiple URLs provided, store as JSON array
        finalEvidenceUrl = JSON.stringify(evidence_urls);
    }

    // Insert dispute record
    const result = await db.one(
        `INSERT INTO credit_score_disputes 
     (user_id, reason, evidence_url, contact_method, status)
     VALUES ($1, $2, $3, $4, 'PENDING')
     RETURNING id, created_at`,
        [req.user.id, reason, finalEvidenceUrl, contact_method],
    );

    logger.info(`Score dispute created for user ${req.user.id}: ${result.id}`);

    return res.status(201).json(
        new ApiResponse(
            201,
            "Dispute submitted successfully. Admin will review within 48 hours.",
            {
                disputeId: result.id,
                status: "PENDING",
                createdAt: result.created_at,
            },
        ),
    );
});
