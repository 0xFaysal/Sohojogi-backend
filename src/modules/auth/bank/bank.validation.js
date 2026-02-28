/**
 * Bank Authentication Validation Schemas
 * Joi validation for bank login and management
 * Note: Banks are created by SUPER_ADMIN only, so no registration endpoint
 */

const Joi = require("joi");

const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/; // Bangladesh phone number
const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const bankValidation = {
    // ==================================
    // BANK LOGIN (Stricter security)
    // ==================================
    login: Joi.object({
        identifier: Joi.string().required().messages({
            "any.required": "Bank email or phone is required",
        }),
        password: Joi.string().required().messages({
            "any.required": "Password is required",
        }),
        location: Joi.object({
            latitude: Joi.number().required(),
            longitude: Joi.number().required(),
            accuracy: Joi.number().optional(),
        })
            .required()
            .messages({
                "any.required": "GPS location is required",
            }),
        device_info: Joi.object({
            device_type: Joi.string().max(50).optional(),
            device_name: Joi.string().max(100).optional(),
            os_version: Joi.string().max(50).optional(),
            app_version: Joi.string().max(20).optional(),
        }).optional(),
    }),

    // ==================================
    // BANK 2FA VERIFICATION
    // 3 minute expiry (stricter than shop)
    // ==================================
    verify2FA: Joi.object({
        bank_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid bank ID format",
            "any.required": "Bank ID is required",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only digits",
            "any.required": "OTP code is required",
        }),
    }),

    // ==================================
    // BANK RESEND OTP
    // ==================================
    resendOtp: Joi.object({
        bank_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid bank ID format",
            "any.required": "Bank ID is required",
        }),
        purpose: Joi.string()
            .valid("LOGIN", "PASSWORD_RESET")
            .required()
            .messages({
                "any.only": "Invalid OTP purpose",
                "any.required": "OTP purpose is required",
            }),
    }),

    // ==================================
    // BANK FORGOT PASSWORD
    // ==================================
    forgotPassword: Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please provide a valid email",
            "any.required": "Email is required",
        }),
    }),

    // ==================================
    // BANK RESET PASSWORD
    // ==================================
    resetPassword: Joi.object({
        token: Joi.string().required().messages({
            "any.required": "Reset token is required",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only digits",
            "any.required": "OTP code is required",
        }),
        new_password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 8 characters",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, number, and special character",
                "any.required": "New password is required",
            }),
        confirm_password: Joi.string()
            .valid(Joi.ref("new_password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
                "any.required": "Please confirm your password",
            }),
    }),

    // ==================================
    // BANK CHANGE PASSWORD
    // ==================================
    changePassword: Joi.object({
        current_password: Joi.string().required().messages({
            "any.required": "Current password is required",
        }),
        new_password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 8 characters",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, number, and special character",
                "any.required": "New password is required",
            }),
        confirm_password: Joi.string()
            .valid(Joi.ref("new_password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
                "any.required": "Please confirm your password",
            }),
    }),

    // ==================================
    // REFRESH TOKEN
    // ==================================
    refreshToken: Joi.object({
        refresh_token: Joi.string().optional(),
    }),

    // ==================================
    // BANK CREATION (Admin Only)
    // Simplified - minimal fields, no address
    // ==================================
    create: Joi.object({
        bank_name: Joi.string().min(2).max(100).required().messages({
            "string.min": "Bank name must be at least 2 characters",
            "string.max": "Bank name cannot exceed 100 characters",
            "any.required": "Bank name is required",
        }),
        business_email: Joi.string()
            .email()
            .max(100)
            .lowercase()
            .required()
            .messages({
                "string.email": "Please provide a valid business email",
                "any.required": "Business email is required",
            }),
        business_phone: Joi.string().pattern(phoneRegex).required().messages({
            "string.pattern.base":
                "Please provide a valid Bangladesh phone number",
            "any.required": "Business phone is required",
        }),
        password: Joi.string()
            .min(12) // Stronger password for banks
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 12 characters",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, number, and special character",
                "any.required": "Password is required",
            }),
        bank_logo: Joi.string().uri().optional().allow(""),
    }),
};

module.exports = bankValidation;
