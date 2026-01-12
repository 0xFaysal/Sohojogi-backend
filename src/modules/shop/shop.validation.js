/**
 * Shop Authentication Validation Schemas
 * Joi validation for shop registration, login, and staff management
 */

const Joi = require("joi");

// Custom validators
const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/; // Bangladesh phone number
const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const nidRegex = /^(\d{10}|\d{17})$/; // Bangladesh NID: 10 or 17 digits
const tradeLicenseRegex = /^[A-Za-z0-9-]{5,50}$/; // Trade license format

// Address schema for shop
const addressSchema = Joi.object({
    division_id: Joi.number().integer().positive().required().messages({
        "number.base": "Division must be selected",
        "any.required": "Division is required",
    }),
    district_id: Joi.number().integer().positive().required().messages({
        "number.base": "District must be selected",
        "any.required": "District is required",
    }),
    thana_id: Joi.number().integer().positive().required().messages({
        "number.base": "Thana/Upazila must be selected",
        "any.required": "Thana/Upazila is required",
    }),
    post_office_id: Joi.number()
        .integer()
        .positive()
        .optional()
        .allow(null)
        .messages({
            "number.base": "Post Office must be selected",
        }),
    detailed_address: Joi.string().min(10).max(500).required().messages({
        "string.min": "Detailed address must be at least 10 characters",
        "string.max": "Detailed address cannot exceed 500 characters",
        "any.required": "Detailed address is required",
    }),
});

// Address schema that accepts JSON string (for form-data) or object
const addressSchemaFlexible = Joi.alternatives()
    .try(
        Joi.string().custom((value, helpers) => {
            try {
                const parsed = JSON.parse(value);
                const { error, value: validated } = addressSchema.validate(parsed);
                if (error) {
                    return helpers.error("any.invalid", {
                        message: error.details[0].message,
                    });
                }
                return validated;
            } catch (e) {
                return helpers.error("string.invalidJson", {
                    message: "Invalid JSON format for address",
                });
            }
        }, "JSON string parsing"),
        addressSchema
    )
    .messages({
        "alternatives.match": "Address must be a valid object or JSON string",
        "string.invalidJson": "Invalid JSON format for address",
    });

// TIN (Tax Identification Number) - 12 digits in Bangladesh
const tinRegex = /^\d{12}$/;

const shopValidation = {
    // ==================================
    // SHOP REGISTRATION (2-Page Form)
    // ==================================

    /**
     * Complete Shop Registration
     * Page 1: Shop Information (shop_name, email, password, phone, type, address)
     * Page 2: Owner & Documents (owner_username, TIN, trade_license, uploads)
     */
    register: Joi.object({
        // ========== PAGE 1: SHOP INFORMATION ==========
        shop_name: Joi.string().min(3).max(100).required().messages({
            "string.min": "Shop name must be at least 3 characters",
            "string.max": "Shop name cannot exceed 100 characters",
            "any.required": "Shop name is required",
        }),

        business_email: Joi.string().email().max(100).lowercase().required().messages({
            "string.email": "Please provide a valid business email",
            "any.required": "Business email is required",
        }),

        business_phone: Joi.string().pattern(phoneRegex).required().messages({
            "string.pattern.base":
                "Please provide a valid Bangladesh phone number (11 digits, starts with 01)",
            "any.required": "Business phone is required",
        }),

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 8 characters",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, number, and special character",
                "any.required": "Password is required",
            }),

        confirm_password: Joi.string()
            .valid(Joi.ref("password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
                "any.required": "Please confirm your password",
            }),

        shop_type_id: Joi.number().integer().positive().required().messages({
            "number.base": "Shop type must be selected",
            "any.required": "Shop type is required",
        }),

        shop_address: addressSchemaFlexible.required(),

        // ========== PAGE 2: OWNER & DOCUMENTS ==========
        // Owner must be an existing verified user - lookup by USERNAME
        owner_username: Joi.string()
            .min(4)
            .max(30)
            .pattern(/^[a-zA-Z0-9_]+$/)
            .required()
            .messages({
                "string.min": "Username must be at least 4 characters",
                "string.max": "Username cannot exceed 30 characters",
                "string.pattern.base": "Username can only contain letters, numbers, and underscores",
                "any.required": "Owner username is required",
            }),

        // TIN Number (Tax Identification Number) - 12 digits
        tin_number: Joi.string().pattern(tinRegex).required().messages({
            "string.pattern.base": "TIN number must be exactly 12 digits",
            "any.required": "TIN number is required",
        }),

        trade_license_number: Joi.string()
            .pattern(tradeLicenseRegex)
            .required()
            .messages({
                "string.pattern.base":
                    "Trade license must be 5-50 alphanumeric characters",
                "any.required": "Trade license number is required",
            }),

        // Note: File uploads handled by multer:
        // - tin_certificate_doc (required)
        // - trade_license_doc (required)

        terms_accepted: Joi.alternatives()
            .try(
                Joi.boolean().valid(true),
                Joi.string().valid("true", "1")
            )
            .required()
            .messages({
                "any.only": "You must accept the terms and conditions",
                "any.required": "Terms acceptance is required",
            }),
    }),

    // ==================================
    // SHOP LOGIN
    // ==================================
    login: Joi.object({
        identifier: Joi.string().required().messages({
            "any.required": "Business email or phone is required",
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
    // SHOP 2FA VERIFICATION
    // ==================================
    verify2FA: Joi.object({
        shop_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid shop ID format",
            "any.required": "Shop ID is required",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only digits",
            "any.required": "OTP code is required",
        }),
    }),

    // ==================================
    // SHOP STAFF MANAGEMENT
    // ==================================

    /**
     * Add Staff to Shop
     */
    addStaff: Joi.object({
        user_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid user ID format",
            "any.required": "User ID is required",
        }),
        role: Joi.string()
            .valid("MANAGER", "CASHIER", "STAFF")
            .required()
            .messages({
                "any.only": "Role must be MANAGER, CASHIER, or STAFF",
                "any.required": "Staff role is required",
            }),
        permissions: Joi.object({
            can_create_due: Joi.boolean().default(false),
            can_receive_payment: Joi.boolean().default(false),
            can_view_reports: Joi.boolean().default(false),
            can_manage_inventory: Joi.boolean().default(false),
            can_manage_customers: Joi.boolean().default(false),
        }).optional(),
        max_due_amount: Joi.number().positive().max(1000000).optional().messages({
            "number.max": "Max due amount cannot exceed 10,00,000 BDT",
        }),
    }),

    /**
     * Update Staff Permissions
     */
    updateStaff: Joi.object({
        role: Joi.string().valid("MANAGER", "CASHIER", "STAFF").optional(),
        permissions: Joi.object({
            can_create_due: Joi.boolean(),
            can_receive_payment: Joi.boolean(),
            can_view_reports: Joi.boolean(),
            can_manage_inventory: Joi.boolean(),
            can_manage_customers: Joi.boolean(),
        }).optional(),
        max_due_amount: Joi.number().positive().max(1000000).optional(),
        is_active: Joi.boolean().optional(),
    }),

    /**
     * Shop Staff Login
     * Staff logs in with their user credentials, then specifies which shop
     */
    staffLogin: Joi.object({
        user_identifier: Joi.string().required().messages({
            "any.required": "Email, phone, or username is required",
        }),
        password: Joi.string().required().messages({
            "any.required": "Password is required",
        }),
        shop_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid shop ID format",
            "any.required": "Shop ID is required",
        }),
        device_info: Joi.object({
            device_type: Joi.string().max(50).optional(),
            device_name: Joi.string().max(100).optional(),
            os_version: Joi.string().max(50).optional(),
            app_version: Joi.string().max(20).optional(),
        }).optional(),
    }),

    // ==================================
    // SHOP VERIFY OTP
    // ==================================
    verifyOtp: Joi.object({
        shop_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid shop ID format",
            "any.required": "Shop ID is required",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).required().messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only digits",
            "any.required": "OTP code is required",
        }),
        purpose: Joi.string()
            .valid("REGISTRATION", "LOGIN", "PASSWORD_RESET")
            .required()
            .messages({
                "any.only": "Invalid OTP purpose",
                "any.required": "OTP purpose is required",
            }),
    }),

    // ==================================
    // SHOP RESEND OTP
    // ==================================
    resendOtp: Joi.object({
        shop_id: Joi.string().uuid().required().messages({
            "string.guid": "Invalid shop ID format",
            "any.required": "Shop ID is required",
        }),
        purpose: Joi.string()
            .valid("REGISTRATION", "LOGIN", "PASSWORD_RESET")
            .required()
            .messages({
                "any.only": "Invalid OTP purpose",
                "any.required": "OTP purpose is required",
            }),
    }),

    // ==================================
    // SHOP FORGOT PASSWORD
    // ==================================
    forgotPassword: Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please provide a valid email",
            "any.required": "Email is required",
        }),
    }),

    // ==================================
    // SHOP RESET PASSWORD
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
    // SHOP CHANGE PASSWORD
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
        refresh_token: Joi.string().optional(), // Can also come from cookie
    }),
};

module.exports = shopValidation;
