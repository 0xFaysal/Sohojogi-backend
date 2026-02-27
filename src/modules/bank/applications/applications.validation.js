/**
 * Bank Applications Validation
 * ============================
 * Request validation schemas for application endpoints.
 */

const Joi = require("joi");

const getApplications = {
    query: Joi.object({
        status: Joi.string()
            .valid(
                "DRAFT",
                "SUBMITTED",
                "UNDER_REVIEW",
                "DOCUMENTS_REQUIRED",
                "APPROVED",
                "REJECTED",
                "CANCELLED",
                "DISBURSED"
            )
            .optional(),
        search: Joi.string().max(100).optional(),
        from_date: Joi.date().iso().optional(),
        to_date: Joi.date().iso().optional(),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
};

const applicationIdParam = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const approveApplication = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object({
        approved_amount: Joi.number().positive().optional(),
        notes: Joi.string().max(500).optional(),
    }),
};

const rejectApplication = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object({
        reason: Joi.string().max(500).required(),
    }),
};

const requestDocuments = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object({
        documents_required: Joi.array().items(Joi.string()).min(1).required(),
        message: Joi.string().max(500).optional(),
    }),
};

module.exports = {
    getApplications,
    applicationIdParam,
    approveApplication,
    rejectApplication,
    requestDocuments,
};
