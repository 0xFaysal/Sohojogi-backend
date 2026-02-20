/**
 * Admin Loans Management Validation
 * ===================================
 * Joi schemas for admin loan management endpoints
 */

const Joi = require("joi");

// ── Enums from DB CHECK constraints ──────────────────────
const LOAN_STATUS = ["ACTIVE", "CLOSED", "DEFAULTED", "WRITTEN_OFF"];
const APPLICATION_STATUS = [
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "DOCUMENTS_REQUIRED",
    "APPROVED",
    "REJECTED",
    "CANCELLED",
    "DISBURSED",
];
const DISBURSEMENT_STATUS = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];
const REPAYMENT_STATUS = ["PENDING", "COMPLETED", "FAILED", "REFUNDED"];
const EMI_STATUS = ["UPCOMING", "DUE", "PAID", "OVERDUE", "PARTIALLY_PAID"];
const EMPLOYMENT_TYPE = [
    "SALARIED",
    "SELF_EMPLOYED",
    "BUSINESS",
    "FREELANCER",
    "OTHER",
];
const INTEREST_TYPE = ["FLAT", "REDUCING"];
const DISBURSEMENT_METHOD = ["BANK_TRANSFER", "BKASH", "NAGAD", "ROCKET"];
const REPAYMENT_METHOD = [
    "BKASH",
    "NAGAD",
    "ROCKET",
    "CARD",
    "BANK_TRANSFER",
    "SSL_COMMERZ",
];
const DOC_VERIFICATION = ["PENDING", "VERIFIED", "REJECTED"];

// ── Common ───────────────────────────────────────────────
const uuidParam = Joi.object({
    loanId: Joi.string().uuid().required(),
});
const intParam = Joi.object({
    applicationId: Joi.number().integer().positive().required(),
});
const pagination = {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
};

// ── GET /admin/loans ─────────────────────────────────────
const getLoansSchema = {
    query: Joi.object({
        ...pagination,
        status: Joi.string().valid(...LOAN_STATUS),
        search: Joi.string().max(100),
        userId: Joi.string().uuid(),
        bankId: Joi.string().uuid(),
        shopId: Joi.string().uuid(),
        sort: Joi.string()
            .valid(
                "created_at",
                "outstanding_amount",
                "next_emi_date",
                "total_amount",
            )
            .default("created_at"),
        order: Joi.string().valid("asc", "desc").default("desc"),
    }),
};

// ── GET /admin/loans/stats ───────────────────────────────
const getLoansStatsSchema = {
    query: Joi.object({}),
};

// ── GET /admin/loans/:loanId ─────────────────────────────
const getLoanDetailsSchema = {
    params: uuidParam,
};

// ── GET /admin/loans/applications ────────────────────────
const getApplicationsSchema = {
    query: Joi.object({
        ...pagination,
        status: Joi.string().valid(...APPLICATION_STATUS),
        search: Joi.string().max(100),
        userId: Joi.string().uuid(),
        bankId: Joi.string().uuid(),
        sort: Joi.string()
            .valid("created_at", "requested_amount", "status")
            .default("created_at"),
        order: Joi.string().valid("asc", "desc").default("desc"),
    }),
};

// ── GET /admin/loans/applications/:applicationId ─────────
const getApplicationDetailsSchema = {
    params: intParam,
};

// ── PATCH /admin/loans/applications/:applicationId/status
const updateApplicationStatusSchema = {
    params: intParam,
    body: Joi.object({
        status: Joi.string()
            .valid("UNDER_REVIEW", "DOCUMENTS_REQUIRED", "APPROVED", "REJECTED")
            .required(),
        rejectionReason: Joi.string().max(500).when("status", {
            is: "REJECTED",
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
        approvedAmount: Joi.number().positive().when("status", {
            is: "APPROVED",
            then: Joi.required(),
            otherwise: Joi.optional(),
        }),
    }),
};

// ── GET /admin/loans/products ────────────────────────────
const getProductsSchema = {
    query: Joi.object({
        ...pagination,
        bankId: Joi.string().uuid(),
        isActive: Joi.boolean(),
    }),
};

// ── GET /admin/loans/:loanId/repayments ──────────────────
const getRepaymentSchema = {
    params: uuidParam,
    query: Joi.object({
        ...pagination,
        status: Joi.string().valid(...REPAYMENT_STATUS),
    }),
};

// ── GET /admin/loans/:loanId/emi-schedule ────────────────
const getEmiScheduleSchema = {
    params: uuidParam,
    query: Joi.object({
        status: Joi.string().valid(...EMI_STATUS),
    }),
};

// ── GET /admin/loans/:loanId/disbursements ───────────────
const getDisbursementsSchema = {
    params: uuidParam,
};

module.exports = {
    getLoansSchema,
    getLoansStatsSchema,
    getLoanDetailsSchema,
    getApplicationsSchema,
    getApplicationDetailsSchema,
    updateApplicationStatusSchema,
    getProductsSchema,
    getRepaymentSchema,
    getEmiScheduleSchema,
    getDisbursementsSchema,
    LOAN_STATUS,
    APPLICATION_STATUS,
    EMI_STATUS,
};
