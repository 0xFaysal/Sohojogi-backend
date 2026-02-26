/**
 * Shop Communication Validation Schemas
 * =======================================
 * Joi validation for communication endpoints
 */

const Joi = require("joi");

/**
 * Create message template
 */
const createMessageTemplate = {
    body: Joi.object({
        template_name: Joi.string().max(100).required(),
        template_type: Joi.string()
            .valid(
                "DUE_REMINDER",
                "PAYMENT_CONFIRMATION",
                "OVERDUE_ALERT",
                "WELCOME",
                "PROMOTIONAL",
                "CUSTOM",
            )
            .required(),
        channel: Joi.string().valid("EMAIL", "PUSH").default("EMAIL"),
        subject: Joi.string().max(200).when("channel", {
            is: "EMAIL",
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
        body_template: Joi.string().max(1000).required(),
        variables: Joi.array()
            .items(
                Joi.object({
                    key: Joi.string().required(),
                    description: Joi.string().required(),
                    example: Joi.string(),
                }),
            )
            .default([]),
    }),
};

/**
 * Update message template
 */
const updateMessageTemplate = {
    params: Joi.object({
        templateId: Joi.number().integer().positive().required(),
    }),
    body: Joi.object({
        template_name: Joi.string().max(100),
        subject: Joi.string().max(200).allow(null, ""),
        body_template: Joi.string().max(1000),
        variables: Joi.array().items(
            Joi.object({
                key: Joi.string().required(),
                description: Joi.string().required(),
                example: Joi.string(),
            }),
        ),
    }).min(1),
};

/**
 * Template ID param
 */
const templateIdParam = {
    params: Joi.object({
        templateId: Joi.number().integer().positive().required(),
    }),
};

/**
 * Update reminder settings
 */
const updateReminderSettings = {
    body: Joi.object({
        auto_reminder_enabled: Joi.boolean(),
        reminder_days_before: Joi.number().integer().min(1).max(30),
        notification_email: Joi.boolean(),

        notification_push: Joi.boolean(),
    }).min(1),
};

/**
 * Send bulk SMS
 */
const sendBulkSMS = {
    body: Joi.object({
        customer_ids: Joi.array().items(Joi.string().uuid()).default([]),
        filter_type: Joi.string()
            .valid("ALL", "WITH_DUE", "OVERDUE", "NO_DUE", "NEW_CUSTOMERS")
            .when("customer_ids", {
                is: Joi.array().length(0),
                then: Joi.required(),
                otherwise: Joi.optional(),
            }),
        template_id: Joi.number().integer().positive(),
        custom_message: Joi.string().max(500).when("template_id", {
            is: Joi.exist(),
            then: Joi.optional(),
            otherwise: Joi.required(),
        }),
        schedule_at: Joi.date().iso().min("now"),
    }),
};

/**
 * Bulk SMS history query
 */
const bulkSMSHistoryQuery = {
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(50).default(20),
    }),
};

/**
 * Send customer reminder
 */
const sendCustomerReminder = {
    body: Joi.object({
        customer_id: Joi.string().uuid().required(),
        due_id: Joi.string().uuid(),
        custom_message: Joi.string().max(500),
        channels: Joi.array()
            .items(Joi.string().valid("SMS", "PUSH", "EMAIL"))
            .min(1)
            .default(["SMS", "PUSH"]),
    }),
};

module.exports = {
    createMessageTemplate,
    updateMessageTemplate,
    templateIdParam,
    updateReminderSettings,
    sendBulkSMS,
    bulkSMSHistoryQuery,
    sendCustomerReminder,
};
