/**
 * User Profile Validation Schema
 * Joi validation schemas for profile management endpoints
 */

const Joi = require("joi");

// Common patterns
const patterns = {
    phone: /^01[3-9]\d{8}$/,  // Bangladesh phone format
    name: /^[A-Za-z\s'-]+$/,
    username: /^[a-zA-Z0-9_]+$/,
};

const profileValidation = {
    /**
     * Update Profile - Basic info update
     * Fields: first_name, last_name, gender, date_of_birth
     */
    updateProfile: {
        body: Joi.object({
            first_name: Joi.string()
                .min(2)
                .max(50)
                .pattern(patterns.name)
                .messages({
                    "string.pattern.base": "First name can only contain letters, spaces, hyphens and apostrophes",
                }),
            last_name: Joi.string()
                .min(2)
                .max(50)
                .pattern(patterns.name)
                .messages({
                    "string.pattern.base": "Last name can only contain letters, spaces, hyphens and apostrophes",
                }),
            gender: Joi.string()
                .valid("MALE", "FEMALE", "OTHER"),
            date_of_birth: Joi.date()
                .max("now")
                .min("1900-01-01")
                .messages({
                    "date.max": "Date of birth cannot be in the future",
                }),
        }).min(1).messages({
            "object.min": "At least one field is required for update",
        }),
    },

    /**
     * Update Username
     */
    updateUsername: {
        body: Joi.object({
            username: Joi.string()
                .min(3)
                .max(30)
                .pattern(patterns.username)
                .lowercase()
                .required()
                .messages({
                    "string.pattern.base": "Username can only contain letters, numbers, and underscores",
                }),
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to change username",
                }),
        }),
    },

    /**
     * Request Email Change - Initiates email change with OTP to old email
     */
    requestEmailChange: {
        body: Joi.object({
            new_email: Joi.string()
                .email()
                .required()
                .messages({
                    "string.email": "Please provide a valid email address",
                }),
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to change email",
                }),
        }),
    },

    /**
     * Verify Email Change - Verifies OTP and updates email
     */
    verifyEmailChange: {
        body: Joi.object({
            otp_code: Joi.string()
                .length(6)
                .pattern(/^\d+$/)
                .required()
                .messages({
                    "string.pattern.base": "OTP must be 6 digits",
                }),
            new_email: Joi.string()
                .email()
                .required(),
        }),
    },

    /**
     * Request Phone Change - Initiates phone change with OTP to old phone
     */
    requestPhoneChange: {
        body: Joi.object({
            new_phone: Joi.string()
                .pattern(patterns.phone)
                .required()
                .messages({
                    "string.pattern.base": "Please provide a valid Bangladesh phone number (e.g., 01712345678)",
                }),
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to change phone number",
                }),
        }),
    },

    /**
     * Verify Phone Change - Verifies OTP and updates phone
     */
    verifyPhoneChange: {
        body: Joi.object({
            otp_code: Joi.string()
                .length(6)
                .pattern(/^\d+$/)
                .required()
                .messages({
                    "string.pattern.base": "OTP must be 6 digits",
                }),
            new_phone: Joi.string()
                .pattern(patterns.phone)
                .required(),
        }),
    },

    /**
     * Update Address - Update present or permanent address
     */
    updateAddress: {
        body: Joi.object({
            address_type: Joi.string()
                .valid("PRESENT", "PERMANENT")
                .required(),
            division_id: Joi.number()
                .integer()
                .positive()
                .required(),
            district_id: Joi.number()
                .integer()
                .positive()
                .required(),
            thana_id: Joi.number()
                .integer()
                .positive()
                .required(),
            post_office_id: Joi.number()
                .integer()
                .positive()
                .allow(null),
            detailed_address: Joi.string()
                .min(5)
                .max(500)
                .required(),
        }),
    },

    /**
     * Update Preferences - Notification and app settings
     */
    updatePreferences: {
        body: Joi.object({
            language: Joi.string()
                .valid("en", "bn")
                .messages({
                    "any.only": "Language must be 'en' (English) or 'bn' (Bangla)",
                }),
            currency: Joi.string()
                .length(3)
                .uppercase()
                .default("BDT"),
            notification_email: Joi.boolean(),
            notification_sms: Joi.boolean(),
            notification_push: Joi.boolean(),
            notification_due_reminder: Joi.boolean(),
            notification_payment_confirm: Joi.boolean(),
            notification_score_update: Joi.boolean(),
            notification_loan_updates: Joi.boolean(),
            notification_promotional: Joi.boolean(),
            dark_mode: Joi.boolean(),
        }).min(1).messages({
            "object.min": "At least one preference field is required",
        }),
    },

    /**
     * Deactivate Account - Soft deactivation
     */
    deactivateAccount: {
        body: Joi.object({
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to deactivate account",
                }),
            reason: Joi.string()
                .max(500)
                .messages({
                    "string.max": "Reason must be less than 500 characters",
                }),
        }),
    },

    /**
     * Request Account Deletion - Initiates deletion with OTP
     */
    requestDeletion: {
        body: Joi.object({
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to delete account",
                }),
            reason: Joi.string()
                .max(500),
            confirmation: Joi.string()
                .valid("DELETE MY ACCOUNT")
                .required()
                .messages({
                    "any.only": "Please type 'DELETE MY ACCOUNT' to confirm",
                }),
        }),
    },

    /**
     * Confirm Account Deletion - Verifies OTP and schedules deletion
     */
    confirmDeletion: {
        body: Joi.object({
            otp_code: Joi.string()
                .length(6)
                .pattern(/^\d+$/)
                .required(),
        }),
    },

    /**
     * Get Login History - Pagination params
     */
    getLoginHistory: {
        query: Joi.object({
            page: Joi.number()
                .integer()
                .min(1)
                .default(1),
            limit: Joi.number()
                .integer()
                .min(1)
                .max(100)
                .default(20),
            success_only: Joi.boolean()
                .default(false),
        }),
    },

    /**
     * Trust Device
     */
    trustDevice: {
        params: Joi.object({
            deviceId: Joi.number()
                .integer()
                .positive()
                .required(),
        }),
    },

    /**
     * Remove Device
     */
    removeDevice: {
        params: Joi.object({
            deviceId: Joi.number()
                .integer()
                .positive()
                .required(),
        }),
    },

    /**
     * Revoke All Sessions
     */
    revokeAllSessions: {
        body: Joi.object({
            password: Joi.string()
                .required()
                .messages({
                    "any.required": "Current password is required to revoke all sessions",
                }),
            keep_current: Joi.boolean()
                .default(true),
        }),
    },
};

module.exports = profileValidation;
