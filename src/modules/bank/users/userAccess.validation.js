/**
 * Bank User Access Validation
 * ============================
 * Joi validation for bank user data access endpoints
 */

const Joi = require("joi");

const userAccessValidation = {
    /**
     * Search users
     * query: { q, page, limit }
     */
    searchUsers: {
        query: Joi.object({
            q: Joi.string().min(2).required().messages({
                "string.min": "Search query must be at least 2 characters",
                "any.required": "Search query is required",
            }),
            page: Joi.number().integer().positive().default(1),
            limit: Joi.number().integer().min(1).max(50).default(20),
        }),
    },

    /**
     * Get user by ID
     * params: { userId }
     */
    userIdParam: {
        params: Joi.object({
            userId: Joi.string().uuid().required().messages({
                "string.guid": "Invalid user ID format",
                "any.required": "User ID is required",
            }),
        }),
    },

    /**
     * Get user transactions
     * params: { userId }, query: { page, limit, status, period }
     */
    transactions: {
        params: Joi.object({
            userId: Joi.string().uuid().required().messages({
                "string.guid": "Invalid user ID format",
            }),
        }),
        query: Joi.object({
            page: Joi.number().integer().positive().default(1),
            limit: Joi.number().integer().min(1).max(50).default(20),
            status: Joi.string()
                .valid(
                    "ACTIVE",
                    "PAID",
                    "PARTIALLY_PAID",
                    "OVERDUE",
                    "CANCELLED",
                    "DEFAULTED",
                )
                .optional(),
            period: Joi.string()
                .valid("1month", "3months", "6months", "1year", "all")
                .default("6months"),
        }),
    },

    /**
     * Get credit history
     * params: { userId }, query: { page, limit }
     */
    creditHistory: {
        params: Joi.object({
            userId: Joi.string().uuid().required().messages({
                "string.guid": "Invalid user ID format",
            }),
        }),
        query: Joi.object({
            page: Joi.number().integer().positive().default(1),
            limit: Joi.number().integer().min(1).max(50).default(20),
        }),
    },
};

module.exports = userAccessValidation;
