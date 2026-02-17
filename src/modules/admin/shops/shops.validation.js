/**
 * Admin Shop Management Validation Schemas
 * =========================================
 * Joi validation schemas for admin shop management endpoints
 */

const Joi = require("joi");

// Common schemas
const shopIdSchema = Joi.object({
    shopId: Joi.string().uuid().required().messages({
        "string.uuid": "Invalid shop ID format",
        "any.required": "Shop ID is required",
    }),
});

const paginationSchema = {
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string()
        .valid(
            "created_at",
            "shop_name",
            "total_customers",
            "total_dues",
            "revenue",
        )
        .default("created_at"),
    sortOrder: Joi.string().valid("asc", "desc", "ASC", "DESC").default("desc"),
};

/**
 * A-SHP-001: Get Shops List
 */
const getShopsSchema = {
    query: Joi.object({
        ...paginationSchema,
        search: Joi.string().max(100).allow("").optional(),
        status: Joi.string()
            .valid(
                "ACTIVE",
                "SUSPENDED",
                "EMAIL_VERIFIED",
                "PENDING",
                "REJECTED",
                "DELETED",
                "SUBMITTED",
            )
            .optional(),
        shopTypeId: Joi.number().integer().positive().optional(),
        isVerified: Joi.boolean().optional(),
        dateFrom: Joi.date().iso().optional(),
        dateTo: Joi.date().iso().optional(),
    }),
};

/**
 * A-SHP-002: Get Shop Details
 */
const getShopDetailsSchema = {
    params: shopIdSchema,
};

/**
 * A-SHP-003: Update Shop
 */
const updateShopSchema = {
    params: shopIdSchema,
    body: Joi.object({
        shopName: Joi.string().min(2).max(100).optional(),
        shopEmail: Joi.string().email().optional(),
        shopPhone: Joi.string()
            .pattern(/^01[3-9]\d{8}$/)
            .optional()
            .messages({
                "string.pattern.base":
                    "Phone must be a valid Bangladeshi mobile number",
            }),
        description: Joi.string().max(500).allow("", null).optional(),
        address: Joi.string().max(255).allow("", null).optional(),
        shopTypeId: Joi.number().integer().positive().optional(),
        tier: Joi.string().valid("FREE", "PRO", "ENTERPRISE").optional(),
        isOpen: Joi.boolean().optional(),
        operatingHours: Joi.object({
            monday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            tuesday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            wednesday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            thursday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            friday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            saturday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
            sunday: Joi.object({
                open: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                close: Joi.string()
                    .pattern(/^\d{2}:\d{2}$/)
                    .optional(),
                closed: Joi.boolean().optional(),
            }).optional(),
        }).optional(),
        divisionId: Joi.number().integer().positive().optional(),
        districtId: Joi.number().integer().positive().optional(),
        upazilaId: Joi.number().integer().positive().optional(),
        notes: Joi.string().max(500).allow("").optional(),
    })
        .min(1)
        .messages({
            "object.min": "At least one field is required to update",
        }),
};

/**
 * A-SHP-004: Suspend Shop
 */
const suspendShopSchema = {
    params: shopIdSchema,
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
        notifyOwner: Joi.boolean().default(true),
    }),
};

/**
 * A-SHP-005: Unsuspend Shop
 */
const unsuspendShopSchema = {
    params: shopIdSchema,
    body: Joi.object({
        notes: Joi.string().max(500).allow("").optional(),
        notifyOwner: Joi.boolean().default(true),
    }),
};

/**
 * A-SHP-006: Delete Shop
 */
const deleteShopSchema = {
    params: shopIdSchema,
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
 * A-SHP-007: Get Shop Activity
 */
const getShopActivitySchema = {
    params: shopIdSchema,
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        action: Joi.string()
            .valid(
                "LOGIN",
                "LOGOUT",
                "DUE_CREATED",
                "DUE_UPDATED",
                "DUE_DELETED",
                "PAYMENT_RECEIVED",
                "CUSTOMER_ADDED",
                "CUSTOMER_REMOVED",
                "PRODUCT_ADDED",
                "PRODUCT_UPDATED",
                "PROFILE_UPDATED",
                "SHOP_SUSPENDED",
                "SHOP_UNSUSPENDED",
            )
            .optional(),
        dateFrom: Joi.date().iso().optional(),
        dateTo: Joi.date().iso().optional(),
    }),
};

/**
 * Get Shop Stats
 */
const getShopStatsSchema = {
    query: Joi.object({
        period: Joi.string()
            .valid("today", "week", "month", "year", "all")
            .default("month"),
    }),
};

/**
 * Force Logout Shop
 */
const forceLogoutShopSchema = {
    params: shopIdSchema,
};

module.exports = {
    getShopsSchema,
    getShopDetailsSchema,
    updateShopSchema,
    suspendShopSchema,
    unsuspendShopSchema,
    deleteShopSchema,
    getShopActivitySchema,
    getShopStatsSchema,
    forceLogoutShopSchema,
};
