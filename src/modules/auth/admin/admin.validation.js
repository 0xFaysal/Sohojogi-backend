/**
 * Admin Authentication Validation Schemas
 * Joi validation for admin login and management
 * Note: Admins are pre-created, no registration endpoint
 */

const Joi = require("joi");

const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const adminValidation = {
    // ==================================
    // ADMIN LOGIN (Strictest security)
    // ==================================
    login: Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please provide a valid email",
            "any.required": "Email is required",
        }),
        password: Joi.string().required().messages({
            "any.required": "Password is required",
        }),
        device_info: Joi.object({
            device_type: Joi.string().max(50).optional(),
            device_name: Joi.string().max(100).optional(),
            os_version: Joi.string().max(50).optional(),
            browser: Joi.string().max(50).optional(),
        }).optional(),
    }),

    // ==================================
    // ADMIN 2FA VERIFICATION
    // 2 minute expiry (strictest)
    // ==================================
    verify2FA: Joi.object({
        admin_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid admin ID format",
            "any.required": "Admin ID is required",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only digits",
            "any.required": "OTP code is required",
        }),
    }),

    // ==================================
    // ADMIN CHANGE PASSWORD
    // ==================================
    changePassword: Joi.object({
        current_password: Joi.string().required().messages({
            "any.required": "Current password is required",
        }),
        new_password: Joi.string()
            .min(12) // Stronger for admins
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 12 characters",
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
    // ADMIN CREATION (Super Admin Only)
    // ==================================
    createAdmin: Joi.object({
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
        email: Joi.string().email().max(100).lowercase().required().messages({
            "string.email": "Please provide a valid email",
            "any.required": "Email is required",
        }),
        phone: Joi.string()
            .pattern(/^(?:\+?88)?01[3-9]\d{8}$/)
            .required()
            .messages({
                "string.pattern.base": "Please provide a valid Bangladesh phone number",
                "any.required": "Phone number is required",
            }),
        role: Joi.string()
            .valid("SUPER_ADMIN", "ADMIN", "MODERATOR")
            .required()
            .messages({
                "any.only": "Role must be SUPER_ADMIN, ADMIN, or MODERATOR",
                "any.required": "Role is required",
            }),
        password: Joi.string()
            .min(12)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 12 characters",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, number, and special character",
                "any.required": "Password is required",
            }),
    }),

    // ==================================
    // UPDATE ADMIN
    // ==================================
    updateAdmin: Joi.object({
        first_name: Joi.string().min(2).max(50).optional(),
        last_name: Joi.string().min(2).max(50).optional(),
        phone: Joi.string()
            .pattern(/^(?:\+?88)?01[3-9]\d{8}$/)
            .optional(),
        role: Joi.string().valid("SUPER_ADMIN", "ADMIN", "MODERATOR").optional(),
        is_active: Joi.boolean().optional(),
    }),

    // ==================================
    // SHOP APPROVAL
    // ==================================
    approveShop: Joi.object({
        action: Joi.string().valid("APPROVE", "REJECT").required().messages({
            "any.only": "Action must be APPROVE or REJECT",
            "any.required": "Action is required",
        }),
        rejection_reason: Joi.when("action", {
            is: "REJECT",
            then: Joi.string().min(10).max(500).required().messages({
                "string.min": "Rejection reason must be at least 10 characters",
                "string.max": "Rejection reason cannot exceed 500 characters",
                "any.required": "Rejection reason is required when rejecting",
            }),
            otherwise: Joi.string().optional().allow(""),
        }),
    }),

    // ==================================
    // BANK CREATION (Admin Only)
    // ==================================
    createBank: Joi.object({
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
        business_phone: Joi.string()
            .pattern(/^(?:\+?88)?01[3-9]\d{8}$/)
            .required()
            .messages({
                "string.pattern.base": "Please provide a valid Bangladesh phone number",
                "any.required": "Business phone is required",
            }),
        password: Joi.string()
            .min(12)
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
        min_loan_amount: Joi.number().positive().required(),
        max_loan_amount: Joi.number()
            .positive()
            .greater(Joi.ref("min_loan_amount"))
            .required(),
        interest_rate: Joi.number().min(0).max(100).required(),
        processing_fee: Joi.number().min(0).max(100).default(0),
        late_payment_fee: Joi.number().min(0).max(100).default(0),
        min_credit_score: Joi.number().integer().min(0).max(1000).default(300),
    }),
};

module.exports = adminValidation;
