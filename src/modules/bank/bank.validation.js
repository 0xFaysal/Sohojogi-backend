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
    // Used by admin module
    // ==================================
    create: Joi.object({
        bank_name: Joi.string().min(2).max(100).required().messages({
            "string.min": "Bank name must be at least 2 characters",
            "string.max": "Bank name cannot exceed 100 characters",
            "any.required": "Bank name is required",
        }),
        bank_code: Joi.string()
            .alphanum()
            .min(2)
            .max(20)
            .uppercase()
            .required()
            .messages({
                "string.alphanum": "Bank code must be alphanumeric",
                "any.required": "Bank code is required",
            }),
        business_email: Joi.string().email().max(100).lowercase().required().messages({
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
        website: Joi.string().uri().optional().allow(""),
        description: Joi.string().max(1000).optional().allow(""),
        
        // Loan settings
        min_loan_amount: Joi.number().positive().required().messages({
            "number.positive": "Minimum loan amount must be positive",
            "any.required": "Minimum loan amount is required",
        }),
        max_loan_amount: Joi.number().positive().greater(Joi.ref("min_loan_amount")).required().messages({
            "number.greater": "Maximum loan amount must be greater than minimum",
            "any.required": "Maximum loan amount is required",
        }),
        interest_rate: Joi.number().min(0).max(100).required().messages({
            "number.min": "Interest rate cannot be negative",
            "number.max": "Interest rate cannot exceed 100%",
            "any.required": "Interest rate is required",
        }),
        processing_fee: Joi.number().min(0).max(100).default(0),
        late_payment_fee: Joi.number().min(0).max(100).default(0),
        min_credit_score: Joi.number().integer().min(0).max(1000).default(300),
        
        // Address
        address: Joi.object({
            division_id: Joi.number().integer().positive().required(),
            district_id: Joi.number().integer().positive().required(),
            thana_id: Joi.number().integer().positive().required(),
            detailed_address: Joi.string().min(10).max(500).required(),
        }).required(),
    }),
};

module.exports = bankValidation;
