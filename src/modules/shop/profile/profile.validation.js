/**
 * Shop Profile Validation
 * =======================
 * Joi validation schemas for shop profile endpoints
 */

const Joi = require("joi");

// Common validation patterns
const uuidPattern = Joi.string().uuid().required();
const phonePattern = Joi.string()
    .pattern(/^(\+880|880|0)?1[3-9]\d{8}$/)
    .messages({
        "string.pattern.base": "Phone must be a valid Bangladesh phone number",
    });

/**
 * Update profile validation
 */
const updateProfile = Joi.object({
    shop_name: Joi.string().min(2).max(100).trim(),
    shop_phone: phonePattern,
    shop_type_id: Joi.number().integer().positive(),
})
    .min(1)
    .messages({
        "object.min": "At least one field is required to update",
    });

/**
 * Update settings validation
 */
const updateSettings = Joi.object({
    default_due_days: Joi.number().integer().min(1).max(90),
    max_due_amount: Joi.number().positive().max(500000),
    auto_reminder_enabled: Joi.boolean(),
    reminder_days_before: Joi.number().integer().min(1).max(7),
    allow_partial_payment: Joi.boolean(),
    min_credit_score_required: Joi.number().integer().min(0).max(1000),
    notification_email: Joi.boolean(),
    notification_push: Joi.boolean(),
    language: Joi.string().valid("en", "bn"),
    timezone: Joi.string().max(50),
    currency: Joi.string().length(3).uppercase(),
})
    .min(1)
    .messages({
        "object.min": "At least one setting is required to update",
    });

/**
 * Working hours validation
 */
const workingHourItem = Joi.object({
    day_of_week: Joi.number().integer().min(0).max(6).required(),
    is_open: Joi.boolean().default(true),
    open_time: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .when("is_open", {
            is: true,
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
    close_time: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .when("is_open", {
            is: true,
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
    break_start: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .allow(null),
    break_end: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .allow(null),
});

const updateWorkingHours = Joi.object({
    hours: Joi.array().items(workingHourItem).min(1).max(7).required(),
});

/**
 * Bank account validation
 */
const addBankAccount = Joi.object({
    account_type: Joi.string().valid("SAVINGS", "CURRENT", "MFS").required(),
    account_holder_name: Joi.string().min(2).max(100).trim().required(),
    account_number: Joi.string().min(8).max(20).trim().required(),
    bank_name: Joi.string()
        .max(100)
        .trim()
        .when("account_type", {
            is: Joi.valid("SAVINGS", "CURRENT"),
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
    branch_name: Joi.string().max(100).trim(),
    routing_number: Joi.string().length(9).pattern(/^\d+$/),
    is_primary: Joi.boolean().default(false),
});

const updateBankAccount = Joi.object({
    account_holder_name: Joi.string().min(2).max(100).trim(),
    bank_name: Joi.string().max(100).trim(),
    branch_name: Joi.string().max(100).trim().allow(null),
    routing_number: Joi.string().length(9).pattern(/^\d+$/).allow(null),
    is_primary: Joi.boolean(),
}).min(1);

/**
 * Account ID param validation
 */
const accountIdParam = Joi.object({
    accountId: Joi.number().integer().positive().required(),
});

/**
 * Address validation
 */
const updateAddress = Joi.object({
    division_id: Joi.number().integer().positive().required(),
    district_id: Joi.number().integer().positive().required(),
    thana_id: Joi.number().integer().positive().required(),
    post_office_id: Joi.number().integer().positive(),
    detailed_address: Joi.string().min(5).max(500).trim().required(),
});

module.exports = {
    updateProfile,
    updateSettings,
    updateWorkingHours,
    addBankAccount,
    updateBankAccount,
    accountIdParam,
    updateAddress,
};
