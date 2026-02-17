/**
 * Admin User Management Validation Schemas
 * =========================================
 * Joi validation schemas for admin user management endpoints
 */

const Joi = require("joi");

// Common schemas
const userIdSchema = Joi.object({
    userId: Joi.string().uuid().required().messages({
        "string.uuid": "Invalid user ID format",
        "any.required": "User ID is required",
    }),
});

const paginationSchema = {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string()
        .valid(
            "created_at",
            "first_name",
            "last_name",
            "email",
            "status",
            "credit_score",
            "last_login",
        )
        .default("created_at"),
    sortOrder: Joi.string().valid("ASC", "DESC", "asc", "desc").default("DESC"),
};

/**
 * A-USR-001: Get Users List
 */
const getUsersSchema = {
    query: Joi.object({
        ...paginationSchema,
        search: Joi.string().max(100).allow("").optional(),
        status: Joi.string()
            .valid(
                "ACTIVE",
                "SUSPENDED",
                "BANNED",
                "DEACTIVATED",
                "DELETED",
                "active",
                "suspended",
                "inactive",
                "deleted",
            )
            .optional(),
        verified: Joi.boolean().optional(),
        nidVerified: Joi.boolean().optional(),
        creditScoreMin: Joi.number().integer().min(0).max(900).optional(),
        creditScoreMax: Joi.number().integer().min(0).max(900).optional(),
        hasActiveDues: Joi.boolean().optional(),
        hasActiveLoans: Joi.boolean().optional(),
        registeredFrom: Joi.date().iso().optional(),
        registeredTo: Joi.date().iso().optional(),
        lastActiveFrom: Joi.date().iso().optional(),
        lastActiveTo: Joi.date().iso().optional(),
    }),
};

/**
 * A-USR-002: Get User Details
 */
const getUserDetailsSchema = {
    params: userIdSchema,
};

/**
 * A-USR-003: Create User
 */
const createUserSchema = {
    body: Joi.object({
        first_name: Joi.string().min(2).max(50).required().messages({
            "string.min": "First name must be at least 2 characters",
            "string.max": "First name cannot exceed 50 characters",
            "any.required": "First name is required",
        }),
        last_name: Joi.string().min(2).max(50).required().messages({
            "string.min": "Last name must be at least 2 characters",
            "string.max": "Last name cannot exceed 50 characters",
            "any.required": "Last name is required",
        }),
        username: Joi.string().min(3).max(50).allow("", null).optional(),
        phone: Joi.string()
            .pattern(/^01[3-9]\d{8}$/)
            .required()
            .messages({
                "string.pattern.base":
                    "Phone number must be a valid Bangladeshi mobile number",
                "any.required": "Phone number is required",
            }),
        email: Joi.string().email().required().messages({
            "any.required": "Email is required",
        }),
        nid_number: Joi.string()
            .pattern(/^\d{10}$|^\d{13}$|^\d{17}$/)
            .allow("", null)
            .optional()
            .messages({
                "string.pattern.base": "NID must be 10, 13, or 17 digits",
            }),
        date_of_birth: Joi.date().iso().max("now").allow(null).optional(),
        gender: Joi.string()
            .valid("MALE", "FEMALE", "OTHER")
            .allow("", null)
            .optional(),
        send_welcome_email: Joi.boolean().default(true),
    }),
};

/**
 * A-USR-004: Update User
 */
const updateUserSchema = {
    params: userIdSchema,
    body: Joi.object({
        first_name: Joi.string().min(2).max(50).optional(),
        last_name: Joi.string().min(2).max(50).optional(),
        username: Joi.string().min(3).max(50).allow("", null).optional(),
        email: Joi.string().email().allow("", null).optional(),
        nid_number: Joi.string()
            .pattern(/^\d{10}$|^\d{13}$|^\d{17}$/)
            .allow("", null)
            .optional(),
        date_of_birth: Joi.date().iso().max("now").allow(null).optional(),
        gender: Joi.string()
            .valid("MALE", "FEMALE", "OTHER")
            .allow("", null)
            .optional(),
        email_verified: Joi.boolean().optional(),
        phone_verified: Joi.boolean().optional(),
        nid_verified: Joi.boolean().optional(),
    })
        .min(1)
        .messages({
            "object.min": "At least one field is required to update",
        }),
};

/**
 * A-USR-005: Reset User Password
 */
const resetPasswordSchema = {
    params: userIdSchema,
    body: Joi.object({
        sendEmail: Joi.boolean().default(true),
        sendSms: Joi.boolean().default(true),
    }),
};

/**
 * A-USR-006: Force Logout
 */
const forceLogoutSchema = {
    params: userIdSchema,
};

/**
 * A-USR-007: Delete User
 */
const deleteUserSchema = {
    params: userIdSchema,
    body: Joi.object({
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Deletion reason must be at least 10 characters",
            "string.max": "Deletion reason cannot exceed 500 characters",
            "any.required": "Deletion reason is required",
        }),
        forceDelete: Joi.boolean()
            .default(false)
            .description(
                "Force delete even with active dues/loans (SUPER_ADMIN only)",
            ),
    }),
};

/**
 * A-USR-008: Verify NID
 */
const verifyNIDSchema = {
    params: userIdSchema,
    body: Joi.object({
        verified: Joi.boolean().required().messages({
            "any.required": "Verification status is required",
        }),
        notes: Joi.string().max(500).allow("").optional(),
    }),
};

/**
 * A-USR-009: Suspend User
 */
const suspendUserSchema = {
    params: userIdSchema,
    body: Joi.object({
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Suspension reason must be at least 10 characters",
            "string.max": "Suspension reason cannot exceed 500 characters",
            "any.required": "Suspension reason is required",
        }),
        durationDays: Joi.number()
            .integer()
            .min(0)
            .max(365)
            .default(0)
            .messages({
                "number.min": "Duration must be a positive number",
                "number.max": "Duration cannot exceed 365 days",
            }),
        notifyUser: Joi.boolean().default(true),
    }),
};

/**
 * A-USR-010: Unsuspend User
 */
const unsuspendUserSchema = {
    params: userIdSchema,
    body: Joi.object({
        notes: Joi.string().max(500).allow("").optional(),
        notifyUser: Joi.boolean().default(true),
    }),
};

/**
 * Get User Activity
 */
const getUserActivitySchema = {
    params: userIdSchema,
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        action: Joi.string()
            .valid(
                "login",
                "logout",
                "profile_update",
                "password_change",
                "due_created",
                "due_paid",
                "loan_applied",
                "payment_made",
                "shop_linked",
                "shop_unlinked",
                "report_viewed",
            )
            .optional(),
        dateFrom: Joi.date().iso().optional(),
        dateTo: Joi.date().iso().optional(),
    }),
};

/**
 * Get User Stats
 */
const getUserStatsSchema = {
    query: Joi.object({
        period: Joi.string()
            .valid("today", "week", "month", "year", "all")
            .default("month"),
    }),
};

module.exports = {
    getUsersSchema,
    getUserDetailsSchema,
    createUserSchema,
    updateUserSchema,
    resetPasswordSchema,
    forceLogoutSchema,
    deleteUserSchema,
    verifyNIDSchema,
    suspendUserSchema,
    unsuspendUserSchema,
    getUserActivitySchema,
    getUserStatsSchema,
};
