/**
 * Admin Transaction Management Validation Schemas
 * =================================================
 * Joi validation schemas for admin transaction management endpoints
 */

const Joi = require("joi");

// Common schemas
const transactionIdSchema = Joi.object({
    transactionId: Joi.string().uuid().required().messages({
        "string.uuid": "Invalid transaction ID format",
        "any.required": "Transaction ID is required",
    }),
});

const paginationSchema = {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string()
        .valid("created_at", "total_amount", "due_date", "status")
        .default("created_at"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
};

/**
 * A-TXN-001: Get Transactions List
 */
const getTransactionsSchema = {
    query: Joi.object({
        ...paginationSchema,
        search: Joi.string().max(100).allow("").optional(),
        status: Joi.string()
            .valid(
                "PENDING_APPROVAL",
                "ACTIVE",
                "PARTIALLY_PAID",
                "PAID",
                "OVERDUE",
                "CANCELLED",
                "DISPUTED",
            )
            .optional(),
        shopId: Joi.string().uuid().optional(),
        userId: Joi.string().uuid().optional(),
        minAmount: Joi.number().positive().optional(),
        maxAmount: Joi.number().positive().optional(),
        dateFrom: Joi.date().iso().optional(),
        dateTo: Joi.date().iso().optional(),
    }),
};

/**
 * A-TXN-002: Get Transaction Details
 */
const getTransactionDetailsSchema = {
    params: transactionIdSchema,
};

/**
 * A-TXN-003: Cancel Transaction
 */
const cancelTransactionSchema = {
    params: transactionIdSchema,
    body: Joi.object({
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Cancellation reason must be at least 10 characters",
            "string.max": "Cancellation reason cannot exceed 500 characters",
            "any.required": "Cancellation reason is required",
        }),
    }),
};

/**
 * A-TXN-004: Refund Transaction
 */
const refundTransactionSchema = {
    params: transactionIdSchema,
    body: Joi.object({
        refundAmount: Joi.number().positive().required().messages({
            "number.positive": "Refund amount must be positive",
            "any.required": "Refund amount is required",
        }),
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Refund reason must be at least 10 characters",
            "string.max": "Refund reason cannot exceed 500 characters",
            "any.required": "Refund reason is required",
        }),
    }),
};

/**
 * A-TXN-005: Adjust Transaction
 */
const adjustTransactionSchema = {
    params: transactionIdSchema,
    body: Joi.object({
        newAmount: Joi.number().positive().required().messages({
            "number.positive": "New amount must be positive",
            "any.required": "New amount is required",
        }),
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Adjustment reason must be at least 10 characters",
            "string.max": "Adjustment reason cannot exceed 500 characters",
            "any.required": "Adjustment reason is required",
        }),
    }),
};

/**
 * A-TXN-006: Get Payments
 */
const getPaymentsSchema = {
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        sortBy: Joi.string()
            .valid("created_at", "amount", "status")
            .default("created_at"),
        sortOrder: Joi.string().valid("asc", "desc").default("desc"),
        search: Joi.string().max(100).allow("").optional(),
        status: Joi.string()
            .valid("PENDING", "COMPLETED", "FAILED", "REFUNDED")
            .optional(),
        paymentMethod: Joi.string()
            .valid(
                "CASH",
                "BKASH",
                "NAGAD",
                "ROCKET",
                "BANK_TRANSFER",
                "CARD",
                "REFUND",
                "OTHER",
            )
            .optional(),
        shopId: Joi.string().uuid().optional(),
        dateFrom: Joi.date().iso().optional(),
        dateTo: Joi.date().iso().optional(),
    }),
};

/**
 * Get Transaction Stats
 */
const getTransactionStatsSchema = {
    query: Joi.object({
        period: Joi.string()
            .valid("today", "week", "month", "year", "all")
            .default("month"),
    }),
};

module.exports = {
    getTransactionsSchema,
    getTransactionDetailsSchema,
    cancelTransactionSchema,
    refundTransactionSchema,
    adjustTransactionSchema,
    getPaymentsSchema,
    getTransactionStatsSchema,
};
