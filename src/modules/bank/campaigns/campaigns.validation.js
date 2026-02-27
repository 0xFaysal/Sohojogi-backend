/**
 * Bank Campaigns Validation
 * =========================
 * Request validation schemas for campaign endpoints.
 */

const Joi = require("joi");

const getCampaigns = {
    query: Joi.object({
        status: Joi.string().valid("DRAFT", "SCHEDULED", "IN_PROGRESS", "SENT", "FAILED").optional(),
        campaign_type: Joi.string().valid("NOTIFICATION", "EMAIL", "BOTH").optional(),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
};

const campaignIdParam = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const getCampaignRecipients = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    query: Joi.object({
        delivery_status: Joi.string().valid("PENDING", "SENT", "FAILED", "READ").optional(),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(50),
    }),
};

const createCampaign = {
    body: Joi.object({
        title: Joi.string().max(200).required(),
        message: Joi.string().max(5000).required(),
        campaign_type: Joi.string().valid("NOTIFICATION", "EMAIL", "BOTH").default("NOTIFICATION"),
        target_audience: Joi.object({
            min_credit_score: Joi.number().integer().min(300).max(850).optional(),
            max_credit_score: Joi.number().integer().min(300).max(850).optional(),
            has_active_loan: Joi.boolean().optional(),
            has_pending_application: Joi.boolean().optional(),
            user_ids: Joi.array().items(Joi.string().uuid()).optional(),
        }).default({}),
        scheduled_at: Joi.date().greater("now").optional(),
        is_active: Joi.boolean().default(true),
    }),
};

const updateCampaign = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object({
        title: Joi.string().max(200).optional(),
        message: Joi.string().max(5000).optional(),
        campaign_type: Joi.string().valid("NOTIFICATION", "EMAIL", "BOTH").optional(),
        target_audience: Joi.object({
            min_credit_score: Joi.number().integer().min(300).max(850).optional(),
            max_credit_score: Joi.number().integer().min(300).max(850).optional(),
            has_active_loan: Joi.boolean().optional(),
            has_pending_application: Joi.boolean().optional(),
            user_ids: Joi.array().items(Joi.string().uuid()).optional(),
        }).optional(),
        scheduled_at: Joi.date().greater("now").optional(),
        is_active: Joi.boolean().optional(),
    }),
};

const audiencePreview = {
    body: Joi.object({
        min_credit_score: Joi.number().integer().min(300).max(850).optional(),
        max_credit_score: Joi.number().integer().min(300).max(850).optional(),
        has_active_loan: Joi.boolean().optional(),
        has_pending_application: Joi.boolean().optional(),
        user_ids: Joi.array().items(Joi.string().uuid()).optional(),
    }),
};

module.exports = {
    getCampaigns,
    campaignIdParam,
    getCampaignRecipients,
    createCampaign,
    updateCampaign,
    audiencePreview,
};
