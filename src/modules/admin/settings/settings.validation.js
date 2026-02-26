/**
 * Admin Settings Validation Schemas
 * ===================================
 * Joi validation schemas for settings endpoints
 */

const Joi = require("joi");

const settingItemSchema = Joi.object({
    key: Joi.string().required().messages({
        "string.empty": "Setting key is required",
        "any.required": "Setting key is required",
    }),
    value: Joi.alternatives()
        .try(
            Joi.string(),
            Joi.number(),
            Joi.boolean(),
            Joi.object(),
            Joi.array(),
        )
        .required()
        .messages({
            "any.required": "Setting value is required",
        }),
});

const updateSystemSettingsSchema = Joi.object({
    settings: Joi.array().items(settingItemSchema).min(1).required().messages({
        "array.min": "At least one setting is required",
        "any.required": "Settings array is required",
    }),
});

const updateTierConfigSchema = Joi.object({
    name: Joi.string().max(100).messages({
        "string.max": "Tier name cannot exceed 100 characters",
    }),
    priceMonthly: Joi.number().min(0).messages({
        "number.min": "Monthly price cannot be negative",
    }),
    priceYearly: Joi.number().min(0).messages({
        "number.min": "Yearly price cannot be negative",
    }),
    features: Joi.object().messages({
        "object.base": "Features must be an object",
    }),
    limits: Joi.object().messages({
        "object.base": "Limits must be an object",
    }),
    isActive: Joi.boolean(),
})
    .min(1)
    .messages({
        "object.min": "At least one field is required for update",
    });

const tierTypeParamSchema = Joi.object({
    tierType: Joi.string().valid("FREE", "PRO").required().messages({
        "any.only": "Tier type must be FREE or PRO",
        "any.required": "Tier type is required",
    }),
});

const paymentMethodUpdateSchema = Joi.object({
    id: Joi.string().uuid().required(),
    isActive: Joi.boolean(),
    config: Joi.object(),
});

const updatePaymentSettingsSchema = Joi.object({
    paymentSettings: Joi.array().items(settingItemSchema),
    methodUpdates: Joi.array().items(paymentMethodUpdateSchema),
})
    .or("paymentSettings", "methodUpdates")
    .messages({
        "object.missing":
            "Either payment settings or method updates must be provided",
    });

const getAuditLogsSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(50),
    adminId: Joi.string().uuid(),
    action: Joi.string().max(100),
    entityType: Joi.string().max(50),
    dateFrom: Joi.date().iso(),
    dateTo: Joi.date().iso().min(Joi.ref("dateFrom")),
    sortOrder: Joi.string().valid("ASC", "DESC").default("DESC"),
});

module.exports = {
    updateSystemSettingsSchema,
    updateTierConfigSchema,
    tierTypeParamSchema,
    updatePaymentSettingsSchema,
    getAuditLogsSchema,
};
