/**
 * Credit Score Controller
 * =======================
 * HTTP request handlers for all credit score endpoints
 * Handles validation, service calls, and response formatting
 */

const creditScoreService = require("./creditScore.service");
const creditScoreValidation = require("./creditScore.validation");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const pool = require("../../../config/database");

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
    if (error) throw new ApiError(error.details[0].message, 400);

    const scoreData = await creditScoreService.getScoreWithDetails(req.user.id);

    if (!scoreData) {
        throw new ApiError("Score data not found", 404);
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
        throw new ApiError("Score data not found", 404);
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            "Score breakdown retrieved successfully",
            {
                score: scoreData,
                factors,
            },
        ),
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
    if (error) throw new ApiError(error.details[0].message, 400);

    const limit = value.limit || 20;
    const offset = (value.page - 1) * limit;

    const history = await creditScoreService.getScoreHistory(
        req.user.id,
        limit,
        offset,
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Score history retrieved successfully",
            {
                data: history,
                pagination: {
                    page: value.page,
                    limit,
                    total: history.length,
                },
            },
        ),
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
        new ApiResponse(
            200,
            "Tier benefits retrieved successfully",
            {
                tier: scoreData.tier,
                score: scoreData.score,
                benefits,
            },
        ),
    );
});

/**
 * GET /api/v1/user/credit/factors
 * Get credit score factors breakdown
 */
exports.getScoreFactors = asyncHandler(async (req, res) => {
    const factors = await creditScoreService.getFactorBreakdown(req.user.id);

    if (factors.length === 0) {
        throw new ApiError("No factor data available", 404);
    }

    // Calculate total contribution
    const totalContribution = factors.reduce(
        (sum, f) => sum + f.contribution_to_score,
        0,
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Score factors retrieved successfully",
            {
                factors,
                totalContribution,
                lastUpdated: factors[0]?.updated_at,
            },
        ),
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
    if (error) throw new ApiError(error.details[0].message, 400);

    const {reason, evidence_url, contact_method} = value;

    // Insert dispute record
    const result = await pool.query(
        `INSERT INTO credit_score_disputes 
     (user_id, reason, evidence_url, contact_method, status)
     VALUES ($1, $2, $3, $4, 'PENDING')
     RETURNING id, created_at`,
        [req.user.id, reason, evidence_url, contact_method],
    );

    logger.info(
        `Score dispute created for user ${req.user.id}: ${result.rows[0].id}`,
    );

    return res.status(201).json(
        new ApiResponse(
            201,
            "Dispute submitted successfully. Admin will review within 48 hours.",
            {
                disputeId: result.rows[0].id,
                status: "PENDING",
                createdAt: result.rows[0].created_at,
            },
        ),
    );
});

/**
 * ==========================================
 * ADMIN ENDPOINTS
 * ==========================================
 */

/**
 * GET /api/v1/admin/credit/users
 * List users filtered by credit score/tier
 */
exports.listUsersByScore = asyncHandler(async (req, res) => {
    const {error, value} =
        creditScoreValidation.listUsersByScore.query.validate(req.query);
    if (error) throw new ApiError(error.details[0].message, 400);

    const limit = value.limit || 20;
    const offset = (value.page - 1) * limit;

    const users = await creditScoreService.listUsersByScore(
        value,
        limit,
        offset,
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Users listed successfully",
            {
                data: users,
                pagination: {
                    page: value.page,
                    limit,
                },
                filters: {
                    tier: value.tier,
                    min_score: value.min_score,
                    max_score: value.max_score,
                    sort: value.sort,
                },
            },
        ),
    );
});

/**
 * POST /api/v1/admin/credit/recalculate/:userId
 * Force recalculation of user's score
 */
exports.recalculateScore = asyncHandler(async (req, res) => {
    const {error: paramError, value: paramValue} =
        creditScoreValidation.recalculateScore.params.validate(req.params);
    if (paramError) throw new ApiError(paramError.details[0].message, 400);

    const {error: bodyError, value: bodyValue} =
        creditScoreValidation.recalculateScore.body.validate(req.body);
    if (bodyError) throw new ApiError(bodyError.details[0].message, 400);

    const {userId} = paramValue;
    const {reason} = bodyValue;

    const result = await creditScoreService.recalculateScoreAdmin(
        userId,
        reason,
        req.user.id,
    );

    logger.info(
        `Score recalculated for user ${userId} by admin ${req.user.id}`,
    );

    return res
        .status(200)
        .json(new ApiResponse(200, "Score recalculated successfully", result));
});

/**
 * POST /api/v1/admin/credit/adjust/:userId
 * Manually adjust user's score
 */
exports.adjustScore = asyncHandler(async (req, res) => {
    const {error: paramError, value: paramValue} =
        creditScoreValidation.adjustScore.params.validate(req.params);
    if (paramError) throw new ApiError(paramError.details[0].message, 400);

    const {error: bodyError, value: bodyValue} =
        creditScoreValidation.adjustScore.body.validate(req.body);
    if (bodyError) throw new ApiError(bodyError.details[0].message, 400);

    const {userId} = paramValue;
    const {adjustment_points, reason, notes} = bodyValue;

    const result = await creditScoreService.adjustScore(
        userId,
        adjustment_points,
        reason,
        req.user.id,
        notes,
    );

    logger.info(
        `Score adjusted for user ${userId} by admin ${req.user.id}: ${adjustment_points}`,
    );

    return res
        .status(200)
        .json(new ApiResponse(200, "Score adjusted successfully", result));
});

/**
 * GET /api/v1/admin/credit/audit-log
 * Get audit log of score changes
 */
exports.getAuditLog = asyncHandler(async (req, res) => {
    const {error, value} = creditScoreValidation.getAuditLog.query.validate(
        req.query,
    );
    if (error) throw new ApiError(error.details[0].message, 400);

    const limit = value.limit || 50;
    const offset = (value.page - 1) * limit;

    const logs = await creditScoreService.getAuditLog(value, limit, offset);

    return res.status(200).json(
        new ApiResponse(
            200,
            "Audit log retrieved successfully",
            {
                data: logs,
                pagination: {
                    page: value.page,
                    limit,
                },
            },
        ),
    );
});

/**
 * GET /api/v1/admin/credit/disputes
 * List score disputes
 */
exports.listDisputes = asyncHandler(async (req, res) => {
    const {error, value} = creditScoreValidation.listDisputes.query.validate(
        req.query,
    );
    if (error) throw new ApiError(error.details[0].message, 400);

    const limit = value.limit || 20;
    const offset = (value.page - 1) * limit;

    let query = `
    SELECT 
      csd.id,
      csd.user_id,
      u.username,
      u.email,
      csd.reason,
      csd.evidence_url,
      csd.status,
      csd.created_at,
      csd.resolved_at,
      a.username as resolved_by_admin
    FROM credit_score_disputes csd
    LEFT JOIN users u ON csd.user_id = u.id
    LEFT JOIN admins a ON csd.resolved_by = a.id
    WHERE 1=1
  `;

    const params = [];

    if (value.status) {
        query += ` AND csd.status = $${params.length + 1}`;
        params.push(value.status);
    }

    if (value.user_id) {
        query += ` AND csd.user_id = $${params.length + 1}`;
        params.push(value.user_id);
    }

    query += ` ORDER BY csd.created_at DESC`;
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    return res.status(200).json(
        new ApiResponse(
            200,
            "Disputes retrieved successfully",
            {
                data: result.rows,
                pagination: {
                    page: value.page,
                    limit,
                },
            },
        ),
    );
});

/**
 * POST /api/v1/admin/credit/disputes/:disputeId/resolve
 * Resolve a dispute
 */
exports.resolveDispute = asyncHandler(async (req, res) => {
    const {error: paramError, value: paramValue} =
        creditScoreValidation.resolveDispute.params.validate(req.params);
    if (paramError) throw new ApiError(paramError.details[0].message, 400);

    const {error: bodyError, value: bodyValue} =
        creditScoreValidation.resolveDispute.body.validate(req.body);
    if (bodyError) throw new ApiError(bodyError.details[0].message, 400);

    const {disputeId} = paramValue;
    const {resolution, score_adjustment, notes} = bodyValue;

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Get dispute details
        const disputeResult = await client.query(
            `SELECT user_id FROM credit_score_disputes WHERE id = $1`,
            [disputeId],
        );

        if (disputeResult.rows.length === 0) {
            throw new ApiError("Dispute not found", 404);
        }

        const {user_id} = disputeResult.rows[0];

        // Update dispute
        await client.query(
            `UPDATE credit_score_disputes 
       SET status = $1, resolved_by = $2, resolved_at = NOW(), admin_notes = $3
       WHERE id = $4`,
            [
                resolution === "APPROVED" ? "RESOLVED" : "REJECTED",
                req.user.id,
                notes,
                disputeId,
            ],
        );

        // If approved, adjust score
        if (resolution === "APPROVED" && score_adjustment) {
            await creditScoreService.adjustScore(
                user_id,
                score_adjustment,
                `Dispute resolution: ${notes}`,
                req.user.id,
            );
        }

        await client.query("COMMIT");

        logger.info(
            `Dispute ${disputeId} resolved by admin ${req.user.id}: ${resolution}`,
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                "Dispute resolved successfully",
                {
                    disputeId,
                    resolution,
                    adjustmentApplied: resolution === "APPROVED",
                },
            ),
        );
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
});

/**
 * GET /api/v1/admin/credit/config/factors
 * Get factor configuration
 */
exports.getFactorConfig = asyncHandler(async (req, res) => {
    const result = await pool.query(
        `SELECT 
      id,
      factor_name,
      weight,
      min_threshold,
      description,
      is_active,
      created_at,
      updated_at
     FROM credit_score_factors
     WHERE is_active = true
     ORDER BY weight DESC`,
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                "Factor configuration retrieved successfully",
                result.rows,
            ),
        );
});

/**
 * PUT /api/v1/admin/credit/config/factors/:factorId
 * Update factor configuration
 */
exports.updateFactorConfig = asyncHandler(async (req, res) => {
    const {error: paramError, value: paramValue} =
        creditScoreValidation.updateFactorConfig.params.validate(req.params);
    if (paramError) throw new ApiError(paramError.details[0].message, 400);

    const {error: bodyError, value: bodyValue} =
        creditScoreValidation.updateFactorConfig.body.validate(req.body);
    if (bodyError) throw new ApiError(bodyError.details[0].message, 400);

    const {factorId} = paramValue;
    const {weight, min_threshold, description} = bodyValue;

    const result = await pool.query(
        `UPDATE credit_score_factors 
     SET 
       weight = COALESCE($1, weight),
       min_threshold = COALESCE($2, min_threshold),
       description = COALESCE($3, description),
       updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
        [weight, min_threshold, description, factorId],
    );

    if (result.rows.length === 0) {
        throw new ApiError("Factor not found", 404);
    }

    logger.info(`Factor ${factorId} updated by admin ${req.user.id}`);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                "Factor configuration updated successfully",
                result.rows[0],
            ),
        );
});

/**
 * ==========================================
 * SCORE RANGE CONFIGURATION ENDPOINTS
 * ==========================================
 */

/**
 * GET /api/v1/admin/credit/config/score-range
 * Get all score range configuration settings
 */
exports.getScoreRangeConfig = asyncHandler(async (req, res) => {
    const config = await creditScoreService.getAllScoreConfig();
    const currentRange = await creditScoreService.getScoreConfig();

    return res.status(200).json(
        new ApiResponse(
            200,
            "Score range configuration retrieved successfully",
            {
                currentRange,
                allSettings: config,
            },
        ),
    );
});

/**
 * PUT /api/v1/admin/credit/config/score-range/:configKey
 * Update a score range configuration value
 */
exports.updateScoreRangeConfig = asyncHandler(async (req, res) => {
    const {error: paramError, value: paramValue} =
        creditScoreValidation.updateScoreRangeConfig.params.validate(
            req.params,
        );
    if (paramError) throw new ApiError(paramError.details[0].message, 400);

    const {error: bodyError, value: bodyValue} =
        creditScoreValidation.updateScoreRangeConfig.body.validate(req.body);
    if (bodyError) throw new ApiError(bodyError.details[0].message, 400);

    const {configKey} = paramValue;
    const {value, reason} = bodyValue;

    // Get client IP and user agent for audit
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get("User-Agent");

    const result = await creditScoreService.updateScoreConfig(
        configKey,
        value.toString(),
        req.user.id,
        reason,
        ipAddress,
        userAgent,
    );

    logger.info(`Score config '${configKey}' updated by admin ${req.user.id}`);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                `Configuration '${configKey}' updated successfully${result.requiresRecalculation ? ". Note: This change may require score recalculation." : ""}`,
                result,
            ),
        );
});

/**
 * GET /api/v1/admin/credit/config/score-range/history
 * Get score range configuration change history
 */
exports.getScoreRangeConfigHistory = asyncHandler(async (req, res) => {
    const {error, value} =
        creditScoreValidation.getConfigHistory.query.validate(req.query);
    if (error) throw new ApiError(error.details[0].message, 400);

    const limit = value.limit || 50;
    const offset = (value.page - 1) * limit;

    const history = await creditScoreService.getConfigHistory(
        value,
        limit,
        offset,
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            "Configuration history retrieved successfully",
            {
                data: history,
                pagination: {
                    page: value.page,
                    limit,
                },
            },
        ),
    );
});
