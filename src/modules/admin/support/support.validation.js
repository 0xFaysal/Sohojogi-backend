/**
 * Admin Support Tickets Validation
 * ==================================
 * Joi schemas for admin support ticket management
 */

const Joi = require("joi");

// ── Enums from DB CHECK constraints ──────────────────────
const TICKET_STATUS = [
    "OPEN",
    "IN_PROGRESS",
    "WAITING_RESPONSE",
    "RESOLVED",
    "CLOSED",
    "REOPENED",
];
const TICKET_PRIORITY = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const SUBMITTED_BY_TYPE = ["USER", "SHOP", "BANK"];
const REPLY_BY_TYPE = ["USER", "SHOP", "BANK", "ADMIN", "SYSTEM"];
const CATEGORY_PRIORITY = ["LOW", "MEDIUM", "HIGH"];

// ── Common ───────────────────────────────────────────────
const pagination = {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
};

// ── GET /admin/support/tickets ───────────────────────────
const getTicketsSchema = {
    query: Joi.object({
        ...pagination,
        status: Joi.string().valid(...TICKET_STATUS),
        priority: Joi.string().valid(...TICKET_PRIORITY),
        submittedByType: Joi.string().valid(...SUBMITTED_BY_TYPE),
        assignedTo: Joi.string().uuid(),
        categoryId: Joi.number().integer().positive(),
        search: Joi.string().max(200),
        sort: Joi.string()
            .valid("created_at", "updated_at", "priority", "status")
            .default("created_at"),
        order: Joi.string().valid("asc", "desc").default("desc"),
    }),
};

// ── GET /admin/support/tickets/stats ─────────────────────
const getTicketStatsSchema = {
    query: Joi.object({}),
};

// ── GET /admin/support/tickets/:ticketId ─────────────────
const getTicketDetailsSchema = {
    params: Joi.object({
        ticketId: Joi.string().uuid().required(),
    }),
};

// ── PATCH /admin/support/tickets/:ticketId ───────────────
const updateTicketSchema = {
    params: Joi.object({
        ticketId: Joi.string().uuid().required(),
    }),
    body: Joi.object({
        status: Joi.string().valid(...TICKET_STATUS),
        priority: Joi.string().valid(...TICKET_PRIORITY),
        assignedTo: Joi.string().uuid().allow(null),
    }).min(1),
};

// ── POST /admin/support/tickets/:ticketId/reply ──────────
const replyTicketSchema = {
    params: Joi.object({
        ticketId: Joi.string().uuid().required(),
    }),
    body: Joi.object({
        message: Joi.string().min(1).max(5000).required(),
        isInternal: Joi.boolean().default(false),
    }),
};

// ── GET /admin/support/categories ────────────────────────
const getCategoriesSchema = {
    query: Joi.object({
        ...pagination,
        isActive: Joi.boolean(),
    }),
};

// ── POST /admin/support/categories ───────────────────────
const createCategorySchema = {
    body: Joi.object({
        categoryName: Joi.string().max(100).required(),
        description: Joi.string().max(500).allow("", null),
        parentCategoryId: Joi.number().integer().positive().allow(null),
        applicableTo: Joi.string().max(30).required(),
        priorityDefault: Joi.string()
            .valid(...CATEGORY_PRIORITY)
            .default("MEDIUM"),
        slaHours: Joi.number().integer().min(1).default(24),
    }),
};

// ── PUT /admin/support/categories/:id ────────────────────
const updateCategorySchema = {
    params: Joi.object({
        id: Joi.number().integer().positive().required(),
    }),
    body: Joi.object({
        categoryName: Joi.string().max(100),
        description: Joi.string().max(500).allow("", null),
        applicableTo: Joi.string().max(30),
        priorityDefault: Joi.string().valid(...CATEGORY_PRIORITY),
        slaHours: Joi.number().integer().min(1),
        isActive: Joi.boolean(),
    }).min(1),
};

// ── DELETE /admin/support/categories/:id ─────────────────
const deleteCategorySchema = {
    params: Joi.object({
        id: Joi.number().integer().positive().required(),
    }),
};

module.exports = {
    getTicketsSchema,
    getTicketStatsSchema,
    getTicketDetailsSchema,
    updateTicketSchema,
    replyTicketSchema,
    getCategoriesSchema,
    createCategorySchema,
    updateCategorySchema,
    deleteCategorySchema,
    TICKET_STATUS,
    TICKET_PRIORITY,
};
