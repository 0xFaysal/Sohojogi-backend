/**
 * Bank Loan Products Validation
 * =============================
 * Request validation schemas for loan product endpoints.
 */

const Joi = require("joi");

const getLoanProducts = {
    query: Joi.object({
        is_active: Joi.boolean().optional(),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
};

const productIdParam = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const createLoanProduct = {
    body: Joi.object({
        product_name: Joi.string().max(100).required(),
        product_code: Joi.string().max(20).required(),
        description: Joi.string().max(1000).optional(),
        min_amount: Joi.number().positive().required(),
        max_amount: Joi.number().positive().required(),
        interest_rate: Joi.number().min(0).max(100).required(),
        interest_type: Joi.string().valid("FLAT", "REDUCING").default("FLAT"),
        min_tenure_months: Joi.number().integer().min(1).required(),
        max_tenure_months: Joi.number().integer().min(1).required(),
        processing_fee_percent: Joi.number().min(0).max(100).default(0),
        processing_fee_fixed: Joi.number().min(0).default(0),
        min_credit_score: Joi.number().integer().min(300).max(850).required(),
        min_age: Joi.number().integer().min(18).default(18),
        max_age: Joi.number().integer().max(100).default(60),
        required_documents: Joi.array().items(Joi.string()).default([]),
        is_active: Joi.boolean().default(true),
    }),
};

const updateLoanProduct = {
    params: Joi.object({
        id: Joi.number().integer().required(),
    }),
    body: Joi.object({
        product_name: Joi.string().max(100).optional(),
        description: Joi.string().max(1000).optional(),
        min_amount: Joi.number().positive().optional(),
        max_amount: Joi.number().positive().optional(),
        interest_rate: Joi.number().min(0).max(100).optional(),
        interest_type: Joi.string().valid("FLAT", "REDUCING").optional(),
        min_tenure_months: Joi.number().integer().min(1).optional(),
        max_tenure_months: Joi.number().integer().min(1).optional(),
        processing_fee_percent: Joi.number().min(0).max(100).optional(),
        processing_fee_fixed: Joi.number().min(0).optional(),
        min_credit_score: Joi.number().integer().min(300).max(850).optional(),
        min_age: Joi.number().integer().min(18).optional(),
        max_age: Joi.number().integer().max(100).optional(),
        required_documents: Joi.array().items(Joi.string()).optional(),
        is_active: Joi.boolean().optional(),
    }),
};

const getPublicProducts = {
    query: Joi.object({
        bank_id: Joi.string().uuid().optional(),
        min_amount: Joi.number().positive().optional(),
        max_amount: Joi.number().positive().optional(),
        credit_score: Joi.number().integer().min(300).max(850).optional(),
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
};

module.exports = {
    getLoanProducts,
    productIdParam,
    createLoanProduct,
    updateLoanProduct,
    getPublicProducts,
};
