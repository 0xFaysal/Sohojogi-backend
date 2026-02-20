/**
 * User Transactions Validation Schemas
 * =====================================
 * Joi validation schemas for transaction endpoints
 */

const Joi = require("joi");

// Valid status values
const DUE_STATUSES = [
    "PENDING_APPROVAL",
    "ACTIVE",
    "PARTIALLY_PAID",
    "PAID",
    "OVERDUE",
    "CANCELLED",
    "DISPUTED",
];
const PAYMENT_STATUSES = ["PENDING", "COMPLETED", "FAILED", "REFUNDED"];
const PAYMENT_METHODS = [
    "CASH",
    "BKASH",
    "NAGAD",
    "ROCKET",
    "CARD",
    "BANK_TRANSFER",
    "SSL_COMMERZ",
];
const DISPUTE_TYPES = [
    "PAYMENT_NOT_RECORDED",
    "WRONG_AMOUNT",
    "FAKE_TRANSACTION",
    "NON_PAYMENT",
    "QUALITY_ISSUE",
    "ACCOUNT_COMPROMISE",
    "OTHER",
];
const DISPUTE_STATUSES = [
    "OPEN",
    "UNDER_REVIEW",
    "WAITING_RESPONSE",
    "ESCALATED",
    "RESOLVED",
    "CLOSED",
];
const ANALYTICS_PERIODS = ["1month", "3months", "6months", "1year"];

const transactionsValidation = {
    /**
     * ==========================================
     * DUES QUERIES
     * ==========================================
     */

    // GET /dues/active
    getActiveDues: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(50).default(20),
        shopId: Joi.string().uuid(),
        status: Joi.string().valid(
            "PENDING_APPROVAL",
            "ACTIVE",
            "PARTIALLY_PAID",
            "OVERDUE",
        ),
        sortBy: Joi.string()
            .valid("due_date", "created_at", "amount", "shop_name")
            .default("due_date"),
        sortOrder: Joi.string().valid("ASC", "DESC").default("ASC"),
    }),

    // GET /history
    getTransactionHistory: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        shopId: Joi.string().uuid(),
        status: Joi.string().valid(...DUE_STATUSES),
        startDate: Joi.date().iso(),
        endDate: Joi.date().iso().min(Joi.ref("startDate")),
        minAmount: Joi.number().positive(),
        maxAmount: Joi.number().positive().min(Joi.ref("minAmount")),
        sortBy: Joi.string()
            .valid("due_date", "created_at", "amount", "status")
            .default("created_at"),
        sortOrder: Joi.string().valid("ASC", "DESC").default("DESC"),
    }),

    // GET /dues/:dueId
    getDueById: Joi.object({
        dueId: Joi.string().uuid().required(),
    }),

    /**
     * ==========================================
     * DUE ACTIONS
     * ==========================================
     */

    // POST /dues/:dueId/approve
    approveTransaction: Joi.object({
        dueId: Joi.string().uuid().required(),
    }),

    // POST /dues/:dueId/reject
    rejectTransaction: {
        params: Joi.object({
            dueId: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            reason: Joi.string().min(10).max(500).required().messages({
                "string.min": "Rejection reason must be at least 10 characters",
                "string.max": "Rejection reason cannot exceed 500 characters",
                "any.required": "Rejection reason is required",
            }),
        }),
    },

    /**
     * ==========================================
     * PAYMENTS
     * ==========================================
     */

    // GET /payments
    getPaymentHistory: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        shopId: Joi.string().uuid(),
        status: Joi.string().valid(...PAYMENT_STATUSES),
        paymentMethod: Joi.string().valid(...PAYMENT_METHODS),
        startDate: Joi.date().iso(),
        endDate: Joi.date().iso().min(Joi.ref("startDate")),
        sortBy: Joi.string()
            .valid("created_at", "amount", "status")
            .default("created_at"),
        sortOrder: Joi.string().valid("ASC", "DESC").default("DESC"),
    }),

    // GET /payments/:paymentId
    getPaymentById: Joi.object({
        paymentId: Joi.number().integer().positive().required(),
    }),

    // POST /dues/:dueId/pay/cash
    markCashPayment: {
        params: Joi.object({
            dueId: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            amount: Joi.number().positive().precision(2).required().messages({
                "number.positive": "Amount must be a positive number",
                "any.required": "Amount is required",
            }),
            notes: Joi.string().max(500).allow("", null),
        }),
    },

    // POST /dues/:dueId/pay
    processPayment: {
        params: Joi.object({
            dueId: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            amount: Joi.number().positive().precision(2).required().messages({
                "number.positive": "Amount must be a positive number",
                "any.required": "Amount is required",
            }),
            payment_method: Joi.string()
                .valid(...PAYMENT_METHODS)
                .required()
                .messages({
                    "any.only": `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`,
                    "any.required": "Payment method is required",
                }),
            transaction_id: Joi.string()
                .max(100)
                .allow("", null)
                .when("payment_method", {
                    is: Joi.string().valid(
                        "BKASH",
                        "NAGAD",
                        "ROCKET",
                        "CARD",
                        "BANK_TRANSFER",
                    ),
                    then: Joi.required(),
                    otherwise: Joi.optional(),
                }),
        }),
    },

    /**
     * ==========================================
     * DISPUTES
     * ==========================================
     */

    // GET /disputes
    getUserDisputes: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(50).default(20),
        status: Joi.string().valid(...DISPUTE_STATUSES),
        sortBy: Joi.string()
            .valid("created_at", "status", "priority")
            .default("created_at"),
        sortOrder: Joi.string().valid("ASC", "DESC").default("DESC"),
    }),

    // GET /disputes/:disputeId
    getDisputeById: Joi.object({
        disputeId: Joi.number().integer().positive().required(),
    }),

    // POST /dues/:dueId/dispute
    createDispute: {
        params: Joi.object({
            dueId: Joi.string().uuid().required(),
        }),
        body: Joi.object({
            dispute_type: Joi.string()
                .valid(...DISPUTE_TYPES)
                .required()
                .messages({
                    "any.only": `Dispute type must be one of: ${DISPUTE_TYPES.join(", ")}`,
                    "any.required": "Dispute type is required",
                }),
            amount_disputed: Joi.number().positive().precision(2).allow(null),
            description: Joi.string().min(20).max(2000).required().messages({
                "string.min": "Description must be at least 20 characters",
                "string.max": "Description cannot exceed 2000 characters",
                "any.required": "Description is required",
            }),
            evidence_files: Joi.array()
                .items(
                    Joi.object({
                        file_url: Joi.string().uri().required(),
                        file_type: Joi.string()
                            .valid("IMAGE", "DOCUMENT", "VIDEO")
                            .required(),
                        file_name: Joi.string().max(255).required(),
                    }),
                )
                .max(5),
        }),
    },

    // POST /disputes/:disputeId/messages
    addDisputeMessage: {
        params: Joi.object({
            disputeId: Joi.number().integer().positive().required(),
        }),
        body: Joi.object({
            message: Joi.string().min(5).max(2000).required().messages({
                "string.min": "Message must be at least 5 characters",
                "string.max": "Message cannot exceed 2000 characters",
                "any.required": "Message is required",
            }),
            attachments: Joi.array()
                .items(
                    Joi.object({
                        file_url: Joi.string().uri().required(),
                        file_type: Joi.string()
                            .valid("IMAGE", "DOCUMENT")
                            .required(),
                        file_name: Joi.string().max(255).required(),
                    }),
                )
                .max(3),
        }),
    },

    /**
     * ==========================================
     * DASHBOARD & ANALYTICS
     * ==========================================
     */

    // GET /analytics
    getAnalytics: Joi.object({
        period: Joi.string()
            .valid(...ANALYTICS_PERIODS)
            .default("6months"),
    }),
};

module.exports = transactionsValidation;
