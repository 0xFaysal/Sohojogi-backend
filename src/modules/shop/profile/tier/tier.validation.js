/**
 * Tier Validation Schemas
 * =======================
 * Joi validation schemas for tier/subscription endpoints
 */

const Joi = require("joi");

// Valid plan codes
const PLAN_CODES = ["FREE", "PRO"];
const BILLING_CYCLES = ["MONTHLY", "YEARLY"];

/**
 * Start trial validation
 */
const startTrial = Joi.object({
    plan_code: Joi.string().valid("PRO").required().messages({
        "any.only": "Trial is only available for the PRO plan",
        "any.required": "Plan code is required",
    }),
});

/**
 * Upgrade plan validation
 */
const upgradePlan = Joi.object({
    plan_code: Joi.string()
        .valid(...PLAN_CODES)
        .required()
        .messages({
            "any.only": `Plan code must be one of: ${PLAN_CODES.join(", ")}`,
            "any.required": "Plan code is required",
        }),
    billing_cycle: Joi.string()
        .valid(...BILLING_CYCLES)
        .default("MONTHLY")
        .messages({
            "any.only": `Billing cycle must be ${BILLING_CYCLES.join(" or ")}`,
        }),
    payment_info: Joi.object({
        method: Joi.string()
            .valid("BKASH", "NAGAD", "ROCKET", "CARD", "BANK_TRANSFER")
            .required(),
        gateway: Joi.string().max(50),
        transactionId: Joi.string().max(100).required(),
    }).optional(),
});

/**
 * Downgrade plan validation
 */
const downgradePlan = Joi.object({
    plan_code: Joi.string()
        .valid(...PLAN_CODES)
        .required()
        .messages({
            "any.only": `Plan code must be one of: ${PLAN_CODES.join(", ")}`,
            "any.required": "Plan code is required",
        }),
    billing_cycle: Joi.string()
        .valid(...BILLING_CYCLES)
        .default("MONTHLY"),
});

/**
 * Cancel subscription validation
 */
const cancelSubscription = Joi.object({
    reason: Joi.string().max(500).optional().messages({
        "string.max": "Reason cannot exceed 500 characters",
    }),
    immediate: Joi.boolean().default(false).messages({
        "boolean.base": "Immediate must be true or false",
    }),
});

/**
 * Toggle auto-renew validation
 */
const toggleAutoRenew = Joi.object({
    auto_renew: Joi.boolean().required().messages({
        "any.required": "auto_renew is required",
        "boolean.base": "auto_renew must be true or false",
    }),
});

/**
 * Update billing cycle validation
 */
const updateBillingCycle = Joi.object({
    billing_cycle: Joi.string()
        .valid(...BILLING_CYCLES)
        .required()
        .messages({
            "any.only": `Billing cycle must be ${BILLING_CYCLES.join(" or ")}`,
            "any.required": "Billing cycle is required",
        }),
});

/**
 * Feature key param validation
 */
const featureKeyParam = Joi.object({
    featureKey: Joi.string()
        .min(2)
        .max(50)
        .pattern(/^[a-z_]+$/)
        .required()
        .messages({
            "string.pattern.base":
                "Feature key must be lowercase with underscores only",
            "any.required": "Feature key is required",
        }),
});

/**
 * Pagination query validation
 */
const paginationQuery = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = {
    startTrial,
    upgradePlan,
    downgradePlan,
    cancelSubscription,
    toggleAutoRenew,
    updateBillingCycle,
    featureKeyParam,
    paginationQuery,
};
