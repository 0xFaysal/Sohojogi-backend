/**
 * Credit Score Module - Validation Schemas
 * =========================================
 * Joi validation schemas for credit score endpoints
 * Handles: score retrieval, breakdown, history, disputes, admin operations
 */

const Joi = require("joi");

const creditScoreValidation = {
    // ========================
    // USER ENDPOINTS
    // ========================

    // GET /api/v1/user/credit/score - Get current credit score
    getScore: {
        params: Joi.object({}).unknown(true), // No params needed
        query: Joi.object({}).unknown(true), // No query params
        body: Joi.object({}).unknown(true), // No body
    },

    // GET /api/v1/user/credit/score/breakdown - Get detailed breakdown
    getScoreBreakdown: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({}).unknown(true),
    },

    // GET /api/v1/user/credit/history - Get historical scores
    getScoreHistory: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({
            limit: Joi.number().integer().min(1).max(100).default(20),
            page: Joi.number().integer().min(1).default(1),
            sort: Joi.string().valid("newest", "oldest").default("newest"),
        }),
        body: Joi.object({}).unknown(true),
    },

    // GET /api/v1/user/credit/tier-benefits - Get current tier benefits
    getTierBenefits: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({}).unknown(true),
    },

    // GET /api/v1/user/credit/factors - Get credit score factors breakdown
    getScoreFactors: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({}).unknown(true),
    },

    // POST /api/v1/user/credit/dispute - Dispute a score
    disputeScore: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            reason: Joi.string().required().min(20).max(500).messages({
                "string.min": "Reason must be at least 20 characters",
                "string.max": "Reason must not exceed 500 characters",
            }),
            evidence_url: Joi.string().optional(),
            evidence_urls: Joi.array().items(Joi.string()).optional(),
            contact_method: Joi.string()
                .valid("email", "phone", "app_notification")
                .default("email"),
        }).unknown(false), // Strict validation - no extra fields allowed
    },

    // ========================
    // ADMIN ENDPOINTS
    // ========================

    // GET /api/v1/admin/credit/users - List users by credit score
    listUsersByScore: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({
            tier: Joi.string()
                .valid("POOR", "FAIR", "GOOD", "EXCELLENT")
                .optional(),
            min_score: Joi.number().integer().min(300).max(999).optional(),
            max_score: Joi.number().integer().min(300).max(999).optional(),
            sort: Joi.string()
                .valid("score_desc", "score_asc", "recent")
                .default("score_desc"),
            limit: Joi.number().integer().min(1).max(100).default(20),
            page: Joi.number().integer().min(1).default(1),
        }),
        body: Joi.object({}).unknown(true),
    },

    // POST /api/v1/admin/credit/recalculate/:userId - Recalculate user score
    recalculateScore: {
        params: Joi.object({
            userId: Joi.string()
                .uuid()
                .required()
                .description("User ID to recalculate"),
        }),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            reason: Joi.string()
                .required()
                .min(10)
                .max(200)
                .description("Reason for manual recalculation"),
        }),
    },

    // POST /api/v1/admin/credit/adjust/:userId - Manual score adjustment
    adjustScore: {
        params: Joi.object({
            userId: Joi.string().uuid().required(),
        }),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            adjustment_points: Joi.number()
                .integer()
                .min(-100)
                .max(100)
                .required()
                .description("Points to add/subtract"),
            reason: Joi.string()
                .required()
                .min(10)
                .max(300)
                .description("Reason for adjustment"),
            notes: Joi.string()
                .max(500)
                .optional()
                .description("Internal notes for audit trail"),
        }),
    },

    // GET /api/v1/admin/credit/audit-log - View credit score changes
    getAuditLog: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({
            user_id: Joi.string()
                .uuid()
                .optional()
                .description("Filter by specific user"),
            action_type: Joi.string()
                .valid(
                    "CALCULATED",
                    "ADJUSTED",
                    "DISPUTE_RESOLVED",
                    "RECALCULATED",
                )
                .optional(),
            changed_by: Joi.string()
                .uuid()
                .optional()
                .description("Admin who made change"),
            date_from: Joi.date().iso().optional(),
            date_to: Joi.date().iso().optional(),
            limit: Joi.number().integer().min(1).max(100).default(50),
            page: Joi.number().integer().min(1).default(1),
        }),
        body: Joi.object({}).unknown(true),
    },

    // GET /api/v1/admin/credit/disputes - List score disputes
    listDisputes: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({
            status: Joi.string()
                .valid("PENDING", "UNDER_REVIEW", "RESOLVED", "REJECTED")
                .optional(),
            user_id: Joi.string().uuid().optional(),
            limit: Joi.number().integer().min(1).max(100).default(20),
            page: Joi.number().integer().min(1).default(1),
        }),
        body: Joi.object({}).unknown(true),
    },

    // POST /api/v1/admin/credit/disputes/:disputeId/resolve - Resolve dispute
    resolveDispute: {
        params: Joi.object({
            disputeId: Joi.string().required(),
        }),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            resolution: Joi.string().valid("APPROVED", "REJECTED").required(),
            score_adjustment: Joi.number()
                .integer()
                .when("resolution", {
                    is: "APPROVED",
                    then: Joi.required(),
                    otherwise: Joi.optional(),
                })
                .min(-100)
                .max(100),
            notes: Joi.string()
                .required()
                .min(20)
                .max(500)
                .description("Resolution notes for user"),
        }),
    },

    // GET /api/v1/admin/credit/config/factors - Get factor configuration
    getFactorConfig: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({}).unknown(true),
    },

    // PUT /api/v1/admin/credit/config/factors/:factorId - Update factor
    updateFactorConfig: {
        params: Joi.object({
            factorId: Joi.string().required(),
        }),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            weight: Joi.number()
                .min(0)
                .max(100)
                .optional()
                .description("Factor weight percentage"),
            min_threshold: Joi.number()
                .optional()
                .description("Minimum threshold value"),
            description: Joi.string().optional().max(300),
        }),
    },

    // ========================
    // SCORE RANGE CONFIGURATION
    // ========================

    // GET /api/v1/admin/credit/config/score-range - Get score range config
    getScoreRangeConfig: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        body: Joi.object({}).unknown(true),
    },

    // PUT /api/v1/admin/credit/config/score-range/:configKey - Update score range config
    updateScoreRangeConfig: {
        params: Joi.object({
            configKey: Joi.string()
                .required()
                .pattern(/^[a-z_]+$/)
                .description("Configuration key (e.g., score_min, score_max)"),
        }),
        query: Joi.object({}).unknown(true),
        body: Joi.object({
            value: Joi.alternatives()
                .try(
                    Joi.number(),
                    Joi.string().valid("true", "false"),
                    Joi.string().max(255),
                )
                .required()
                .description("New configuration value"),
            reason: Joi.string()
                .required()
                .min(10)
                .max(500)
                .description(
                    "Reason for changing this configuration (required for audit)",
                ),
        }),
    },

    // GET /api/v1/admin/credit/config/score-range/history - Get config change history
    getConfigHistory: {
        params: Joi.object({}).unknown(true),
        query: Joi.object({
            config_key: Joi.string()
                .optional()
                .description("Filter by specific config key"),
            changed_by: Joi.string()
                .uuid()
                .optional()
                .description("Filter by admin who made changes"),
            date_from: Joi.date().iso().optional(),
            date_to: Joi.date().iso().optional(),
            limit: Joi.number().integer().min(1).max(100).default(50),
            page: Joi.number().integer().min(1).default(1),
        }),
        body: Joi.object({}).unknown(true),
    },
};

module.exports = creditScoreValidation;
