/**
 * Common Notifications Validation
 * ================================
 * Joi validation schemas for notification endpoints
 */

const Joi = require("joi");

const getNotifications = {
    query: Joi.object({
        type: Joi.string().max(50),
        isRead: Joi.string().valid("true", "false"),
        channel: Joi.string().valid("IN_APP", "PUSH", "EMAIL"),
        startDate: Joi.date().iso(),
        endDate: Joi.date().iso().min(Joi.ref("startDate")),
        sortBy: Joi.string().valid(
            "created_at",
            "is_read",
            "notification_type",
        ),
        sortOrder: Joi.string().valid("ASC", "DESC", "asc", "desc"),
        limit: Joi.number().integer().min(1).max(100).default(20),
        page: Joi.number().integer().min(1).default(1),
    }),
};

const getNotification = {
    params: Joi.object({
        notificationId: Joi.number().integer().positive().required(),
    }),
};

const markAsRead = {
    params: Joi.object({
        notificationId: Joi.number().integer().positive().required(),
    }),
};

const markMultipleAsRead = {
    body: Joi.object({
        notification_ids: Joi.array()
            .items(Joi.number().integer().positive())
            .min(1)
            .max(100)
            .required(),
    }),
};

const deleteNotification = {
    params: Joi.object({
        notificationId: Joi.number().integer().positive().required(),
    }),
};

const deleteMultiple = {
    body: Joi.object({
        notification_ids: Joi.array()
            .items(Joi.number().integer().positive())
            .min(1)
            .max(100)
            .required(),
    }),
};

// User-specific settings
const updateUserSettings = {
    body: Joi.object({
        push_notifications: Joi.boolean(),
        sms_notifications: Joi.boolean(),
        email_notifications: Joi.boolean(),
        payment_reminders: Joi.boolean(),
        score_alerts: Joi.boolean(),
        promotional_offers: Joi.boolean(),
        security_alerts: Joi.boolean(),
        transaction_alerts: Joi.boolean(),
        new_offer_alerts: Joi.boolean(),
    }).min(1),
};

// Shop-specific settings
const updateShopSettings = {
    body: Joi.object({
        push_notifications: Joi.boolean(),
        sms_notifications: Joi.boolean(),
        email_notifications: Joi.boolean(),
        payment_alerts: Joi.boolean(),
        approval_alerts: Joi.boolean(),
        overdue_alerts: Joi.boolean(),
        new_customer_alerts: Joi.boolean(),
        low_stock_alerts: Joi.boolean(),
    }).min(1),
};

// Bank-specific settings
const updateBankSettings = {
    body: Joi.object({
        push_notifications: Joi.boolean(),
        sms_notifications: Joi.boolean(),
        email_notifications: Joi.boolean(),
        loan_application_alerts: Joi.boolean(),
        disbursement_alerts: Joi.boolean(),
        repayment_alerts: Joi.boolean(),
        risk_alerts: Joi.boolean(),
    }).min(1),
};

// Admin-specific settings
const updateAdminSettings = {
    body: Joi.object({
        push_notifications: Joi.boolean(),
        email_notifications: Joi.boolean(),
        system_alerts: Joi.boolean(),
        user_alerts: Joi.boolean(),
        shop_alerts: Joi.boolean(),
        bank_alerts: Joi.boolean(),
    }).min(1),
};

// Generic preferences update (for new endpoints)
const updatePreferences = {
    body: Joi.object({
        push_notifications: Joi.boolean(),
        sms_notifications: Joi.boolean(),
        email_notifications: Joi.boolean(),
        in_app_notifications: Joi.boolean(),
        quiet_hours: Joi.object({
            enabled: Joi.boolean(),
            start_time: Joi.string().pattern(
                /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
            ),
            end_time: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
        }),
        categories: Joi.object().pattern(
            Joi.string(),
            Joi.object({
                in_app: Joi.boolean(),
                push: Joi.boolean(),
                sms: Joi.boolean(),
                email: Joi.boolean(),
            }),
        ),
        // User specific
        payment_reminders: Joi.boolean(),
        score_alerts: Joi.boolean(),
        promotional_offers: Joi.boolean(),
        security_alerts: Joi.boolean(),
        transaction_alerts: Joi.boolean(),
        new_offer_alerts: Joi.boolean(),
        // Shop specific
        payment_alerts: Joi.boolean(),
        approval_alerts: Joi.boolean(),
        overdue_alerts: Joi.boolean(),
        new_customer_alerts: Joi.boolean(),
        low_stock_alerts: Joi.boolean(),
        // Bank specific
        loan_application_alerts: Joi.boolean(),
        disbursement_alerts: Joi.boolean(),
        repayment_alerts: Joi.boolean(),
        risk_alerts: Joi.boolean(),
        // Admin specific
        system_alerts: Joi.boolean(),
        user_alerts: Joi.boolean(),
        shop_alerts: Joi.boolean(),
        bank_alerts: Joi.boolean(),
    }).min(1),
};

// Toggle category notification
const toggleCategory = {
    body: Joi.object({
        category: Joi.string()
            .required()
            .valid(
                "PAYMENT",
                "TRANSACTION",
                "SECURITY",
                "SCORE",
                "DUE",
                "SYSTEM",
                "OFFER",
                "REMINDER",
                "ALERT",
                "APPROVAL",
                "CUSTOMER",
                "INVENTORY",
            ),
        channel: Joi.string()
            .required()
            .valid("in_app", "push", "sms", "email"),
        enabled: Joi.boolean().required(),
    }),
};

// Set quiet hours
const setQuietHours = {
    body: Joi.object({
        enabled: Joi.boolean().required(),
        start_time: Joi.string()
            .pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
            .when("enabled", {is: true, then: Joi.required()}),
        end_time: Joi.string()
            .pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
            .when("enabled", {is: true, then: Joi.required()}),
    }),
};

// Clear old notifications
const clearOld = {
    query: Joi.object({
        days: Joi.number().integer().min(1).max(365).default(30),
    }),
};

// Get reminders (User only)
const getReminders = {
    query: Joi.object({
        days: Joi.number().integer().min(1).max(90).default(7),
    }),
};

// Get security alerts
const getSecurityAlerts = {
    query: Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(20),
        page: Joi.number().integer().min(1).default(1),
    }),
};

// Acknowledge security alert
const acknowledgeAlert = {
    params: Joi.object({
        alertId: Joi.number().integer().positive().required(),
    }),
};

module.exports = {
    getNotifications,
    getNotification,
    markAsRead,
    markMultipleAsRead,
    deleteNotification,
    deleteMultiple,
    updateUserSettings,
    updateShopSettings,
    updateBankSettings,
    updateAdminSettings,
    updatePreferences,
    toggleCategory,
    setQuietHours,
    clearOld,
    getReminders,
    getSecurityAlerts,
    acknowledgeAlert,
};
