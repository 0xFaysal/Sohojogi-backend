/**
 * Shop POS Validation Schemas
 * ============================
 * Joi validation for POS endpoints
 */

const Joi = require("joi");

/**
 * Search products validation
 */
const searchProducts = {
    query: Joi.object({
        barcode: Joi.string().max(50),
        query: Joi.string().max(100),
        category_id: Joi.alternatives().try(
            Joi.string(),
            Joi.number().integer(),
        ),
        limit: Joi.number().integer().min(1).max(100).default(20),
    }),
};

/**
 * Validate coupon
 */
const validateCoupon = {
    body: Joi.object({
        coupon_code: Joi.string().max(50).required(),
        cart_total: Joi.number().positive().required(),
        customer_id: Joi.string().uuid(),
    }),
};

/**
 * Search customers
 */
const searchCustomers = {
    query: Joi.object({
        query: Joi.string().min(2).max(100).required(),
    }),
};

/**
 * Get customer for POS
 */
const getCustomerForPOS = {
    params: Joi.object({
        customerId: Joi.string().uuid().required(),
    }),
};

/**
 * Complete sale validation
 */
const completeSale = {
    body: Joi.object({
        items: Joi.array()
            .items(
                Joi.object({
                    product_id: Joi.alternatives()
                        .try(Joi.string(), Joi.number().integer())
                        .required(),
                    variant_id: Joi.alternatives()
                        .try(Joi.string(), Joi.number().integer())
                        .allow(null),
                    quantity: Joi.number().positive().required(),
                    discount_amount: Joi.number().min(0).default(0),
                }),
            )
            .min(1)
            .required(),
        customer_id: Joi.string().uuid().allow(null),
        customer_name: Joi.string().max(100).allow(null, ""),
        customer_phone: Joi.string().max(20).allow(null, ""),
        discount_amount: Joi.number().min(0).default(0),
        discount_type: Joi.string().valid("FIXED", "PERCENTAGE").allow(null),
        coupon_id: Joi.string().uuid().allow(null),
        payments: Joi.array()
            .items(
                Joi.object({
                    method: Joi.string()
                        .valid(
                            "CASH",
                            "BKASH",
                            "NAGAD",
                            "ROCKET",
                            "CARD",
                            "SSL_COMMERZ",
                            "DUE",
                            "SPLIT",
                        )
                        .required(),
                    amount: Joi.number().min(0).required(),
                    transaction_id: Joi.string().max(100).allow(null, ""),
                }),
            )
            .min(1)
            .required(),
        notes: Joi.string().max(500).allow(null, ""),
        due_days: Joi.number().integer().min(1).max(90).default(30),
    }),
};

/**
 * Get sale history
 */
const getSaleHistory = {
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        date_from: Joi.date().iso(),
        date_to: Joi.date().iso().min(Joi.ref("date_from")),
        payment_status: Joi.string().valid("PAID", "PARTIAL", "PENDING"),
        sale_status: Joi.string().valid("COMPLETED", "VOIDED", "REFUNDED"),
        customer_id: Joi.string().uuid(),
        search: Joi.string().max(100),
        sort_by: Joi.string()
            .valid("created_at", "total_amount", "sale_code")
            .default("created_at"),
        sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
    }),
};

/**
 * Get sale details
 */
const getSaleDetails = {
    params: Joi.object({
        saleId: Joi.string().uuid().required(),
    }),
};

/**
 * Void sale
 */
const voidSale = {
    params: Joi.object({
        saleId: Joi.string().uuid().required(),
    }),
    body: Joi.object({
        reason: Joi.string().min(10).max(500).required().messages({
            "string.min": "Void reason must be at least 10 characters",
            "any.required": "Void reason is required",
        }),
    }),
};

/**
 * Get daily summary
 */
const getDailySummary = {
    query: Joi.object({
        date: Joi.date().iso(),
    }),
};

/**
 * Hold transaction
 */
const holdTransaction = {
    body: Joi.object({
        hold_name: Joi.string().max(50),
        cart_data: Joi.object({
            items: Joi.array()
                .items(
                    Joi.object({
                        product_id: Joi.string().uuid().required(),
                        variant_id: Joi.string().uuid().allow(null),
                        product_name: Joi.string().required(),
                        quantity: Joi.number().positive().required(),
                        unit_price: Joi.number().positive().required(),
                        discount_amount: Joi.number().min(0).default(0),
                    }),
                )
                .min(1)
                .required(),
            discount_amount: Joi.number().min(0).default(0),
            coupon: Joi.object({
                coupon_id: Joi.string().uuid(),
                coupon_code: Joi.string(),
                discount_amount: Joi.number().min(0),
            }).allow(null),
        }).required(),
        customer_id: Joi.string().uuid().allow(null),
        customer_name: Joi.string().max(100).allow(null, ""),
        notes: Joi.string().max(500).allow(null, ""),
    }),
};

/**
 * Hold ID param
 */
const holdIdParam = {
    params: Joi.object({
        holdId: Joi.number().integer().positive().required(),
    }),
};

/**
 * Generate receipt
 */
const generateReceipt = {
    params: Joi.object({
        saleId: Joi.string().uuid().required(),
    }),
};

module.exports = {
    searchProducts,
    validateCoupon,
    searchCustomers,
    getCustomerForPOS,
    completeSale,
    getSaleHistory,
    getSaleDetails,
    voidSale,
    getDailySummary,
    holdTransaction,
    holdIdParam,
    generateReceipt,
};
