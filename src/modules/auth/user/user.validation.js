const Joi = require("joi");

// Custom validators
const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/; // Bangladesh phone number
const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const nidRegex = /^(\d{10}|\d{17})$/; // Bangladesh NID: 10 or 17 digits
const usernameRegex = /^[a-zA-Z0-9_]+$/; // Alphanumeric with underscore

// Address schema (reusable) - stores text values directly (no FK IDs)
const addressSchema = Joi.object({
    division: Joi.string().min(2).max(100).required().messages({
        "string.base": "Division must be selected",
        "string.min": "Division name is too short",
        "any.required": "Division is required",
    }),
    district: Joi.string().min(2).max(100).required().messages({
        "string.base": "District must be selected",
        "string.min": "District name is too short",
        "any.required": "District is required",
    }),
    thana: Joi.string().min(2).max(100).required().messages({
        "string.base": "Thana/Upazila must be selected",
        "string.min": "Thana name is too short",
        "any.required": "Thana/Upazila is required",
    }),
    post_office: Joi.string().max(100).optional().allow(null, "").messages({
        "string.base": "Post Office must be a string",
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
        // Accept JSON string and parse it
        Joi.string().custom((value, helpers) => {
            try {
                const parsed = JSON.parse(value);
                const {error, value: validated} =
                    addressSchema.validate(parsed);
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
        // Or accept object directly
        addressSchema,
    )
    .messages({
        "alternatives.match": "Address must be a valid object or JSON string",
        "string.invalidJson": "Invalid JSON format for address",
    });

const userValidation = {
    // ==================================
    // COMPLETE REGISTRATION (Single Request)
    // Based on Project_idea.md - 3 Page Form
    // ==================================

    /**
     * Complete User Registration
     * All fields in one request:
     * - Page 1: Basic Info (name, email, phone, password, DOB)
     * - Page 2: Addresses (present & permanent)
     * - Page 3: NID (number + front/back images via multer)
     */
    register: Joi.object({
        // ========== PAGE 1: BASIC INFO ==========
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

        username: Joi.string()
            .pattern(usernameRegex)
            .min(4)
            .max(20)
            .lowercase()
            .required()
            .messages({
                "string.pattern.base":
                    "Username can only contain letters, numbers, and underscores",
                "string.min": "Username must be at least 4 characters",
                "string.max": "Username cannot exceed 20 characters",
                "any.required": "Username is required",
            }),

        email: Joi.string().email().max(100).lowercase().required().messages({
            "string.email": "Please provide a valid email address",
            "any.required": "Email is required",
        }),

        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.min": "Password must be at least 8 characters",
                "string.pattern.base":
                    "Password must contain at least one uppercase, one lowercase, one number, and one special character",
                "any.required": "Password is required",
            }),

        confirm_password: Joi.string()
            .valid(Joi.ref("password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
                "any.required": "Please confirm your password",
            }),

        phone: Joi.string().pattern(phoneRegex).required().messages({
            "string.pattern.base":
                "Please provide a valid Bangladesh phone number (11 digits, starts with 01)",
            "any.required": "Phone number is required",
        }),

        date_of_birth: Joi.date()
            .max("now")
            .required()
            .custom((value, helpers) => {
                const ageDiff = Date.now() - new Date(value).getTime();
                const ageDate = new Date(ageDiff);
                const age = Math.abs(ageDate.getUTCFullYear() - 1970);
                if (age < 18) {
                    return helpers.error("date.tooYoung");
                }
                return value;
            })
            .messages({
                "date.max": "Date of birth cannot be in the future",
                "date.tooYoung":
                    "You must be at least 18 years old to register",
                "any.required": "Date of birth is required",
            }),

        gender: Joi.string().valid("MALE", "FEMALE", "OTHER").optional(),

        // ========== PAGE 2: ADDRESSES ==========
        present_address: addressSchemaFlexible.required(),

        same_as_present: Joi.alternatives()
            .try(Joi.boolean(), Joi.string().valid("true", "false"))
            .custom((value) => {
                if (value === "true" || value === true) return true;
                if (value === "false" || value === false) return false;
                return false;
            })
            .default(false),

        permanent_address: Joi.when("same_as_present", {
            is: Joi.valid(true, "true"),
            then: Joi.any().optional().strip(),
            otherwise: addressSchemaFlexible.required(),
        }),

        // ========== PAGE 3: NID VERIFICATION ==========
        nid_number: Joi.string().pattern(nidRegex).required().messages({
            "string.pattern.base": "NID number must be 10 or 17 digits",
            "any.required": "NID number is required",
        }),
        // Note: nid_front and nid_back files are handled by multer middleware,
        // OR sent as direct Cloudinary URLs:
        nid_front_url: Joi.string().uri().optional(),
        nid_back_url: Joi.string().uri().optional(),

        // ========== OPTIONAL FIELDS ==========
        referral_code: Joi.string().max(20).optional(),

        terms_accepted: Joi.boolean().valid(true).required().messages({
            "any.only": "You must accept the terms and conditions",
            "any.required": "Terms acceptance is required",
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
    }),

    // ==================================
    // USER LOGIN
    // ==================================
    login: Joi.object({
        identifier: Joi.string().required().messages({
            "any.required": "Email, phone, or username is required",
        }),

        password: Joi.string().required().messages({
            "any.required": "Password is required",
        }),

        remember_me: Joi.boolean().optional().default(false),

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
            device_id: Joi.string().optional(), // Deprecated - not in schema
            device_name: Joi.string().optional(),
            device_type: Joi.string()
                .valid("MOBILE", "TABLET", "DESKTOP", "OTHER")
                .optional(),
            device_os: Joi.string().optional(),
            os: Joi.string().optional(), // Alias for device_os
            os_version: Joi.string().optional(),
            app_version: Joi.string().optional(),
            browser: Joi.string().optional(),
            device_token: Joi.string().optional(), // For device identification
            push_token: Joi.string().optional(), // For push notifications
        }).optional(),
    }),

    // ==================================
    // OTP VERIFICATION
    // Accepts: identifier OR entity_id, otp OR otp_code, purpose
    // ==================================
    verifyOtp: Joi.object({
        // Accept either identifier (email/phone) or entity_id (UUID)
        identifier: Joi.string().messages({
            "string.empty": "Identifier cannot be empty",
        }),
        entity_id: Joi.string().uuid().messages({
            "string.guid": "Entity ID must be a valid UUID",
        }),
        entity_type: Joi.string()
            .valid("USER", "SHOP", "BANK", "ADMIN")
            .default("USER"),

        // Accept either otp or otp_code
        otp: Joi.string().length(6).pattern(/^\d+$/).messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only numbers",
        }),
        otp_code: Joi.string().length(6).pattern(/^\d+$/).messages({
            "string.length": "OTP must be 6 digits",
            "string.pattern.base": "OTP must contain only numbers",
        }),

        purpose: Joi.string()
            .valid(
                "REGISTRATION",
                "LOGIN",
                "PASSWORD_RESET",
                "PHONE_CHANGE",
                "EMAIL_CHANGE",
                "TRANSACTION",
                "2FA",
            )
            .required()
            .messages({
                "any.required": "Purpose is required",
                "any.only": "Invalid purpose value",
            }),

        // Device info for session creation on successful login
        device_info: Joi.object({
            device_name: Joi.string().max(100).optional(),
            device_type: Joi.string()
                .valid("MOBILE", "TABLET", "DESKTOP", "OTHER")
                .optional(),
            device_os: Joi.string().max(50).optional(),
            browser: Joi.string().max(100).optional(),
            device_token: Joi.string().max(255).optional(),
            push_token: Joi.string().max(255).optional(),
        }).optional(),

        // Remember me flag (for login OTP verification)
        remember_me: Joi.boolean().optional().default(false),
    })
        .or("identifier", "entity_id") // At least one must be provided
        .or("otp", "otp_code"), // At least one must be provided

    // ==================================
    // RESEND OTP
    // Accepts: identifier OR entity_id OR email OR phone
    // ==================================
    resendOtp: Joi.object({
        // Accept any of these identifiers
        identifier: Joi.string().messages({
            "string.empty": "Identifier cannot be empty",
        }),
        entity_id: Joi.string().uuid().messages({
            "string.guid": "Entity ID must be a valid UUID",
        }),
        email: Joi.string().email().lowercase().messages({
            "string.email": "Must be a valid email address",
        }),
        phone: Joi.string()
            .pattern(/^(?:\+?88)?01[3-9]\d{8}$/)
            .messages({
                "string.pattern.base":
                    "Must be a valid Bangladesh phone number",
            }),

        purpose: Joi.string()
            .valid(
                "REGISTRATION",
                "LOGIN",
                "PASSWORD_RESET",
                "PHONE_CHANGE",
                "EMAIL_CHANGE",
                "TRANSACTION",
                "2FA",
            )
            .default("REGISTRATION"),

        channel: Joi.string()
            .valid("SMS", "EMAIL", "WHATSAPP")
            .default("EMAIL"),
    }).or("identifier", "entity_id", "email", "phone"), // At least one must be provided

    // ==================================
    // REFRESH TOKEN
    // ==================================
    // refresh_token is optional in body because it may come from an httpOnly cookie
    refreshToken: Joi.object({
        refresh_token: Joi.string().optional(),
    }),

    // ==================================
    // FORGOT PASSWORD
    // ==================================
    forgotPassword: Joi.object({
        identifier: Joi.string().required().messages({
            "any.required": "Email or phone number is required",
        }),

        channel: Joi.string().valid("EMAIL").default("EMAIL").optional(),
    }),

    // ==================================
    // RESET PASSWORD
    // SECURITY: Requires token + OTP + identifier
    // ==================================
    resetPassword: Joi.object({
        identifier: Joi.string().required().messages({
            "any.required": "Email or phone is required",
        }),

        token: Joi.string().required().messages({
            "any.required": "Reset token is required",
        }),

        new_password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                "string.pattern.base":
                    "Password must contain at least one uppercase, one lowercase, one number, and one special character",
            }),

        confirm_password: Joi.string()
            .valid(Joi.ref("new_password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
            }),
    }),

    // ==================================
    // CHANGE PASSWORD - Step 1: Send OTP (Authenticated)
    // ==================================
    changePasswordSendOtp: Joi.object({
        current_password: Joi.string().required().messages({
            "any.required": "Current password is required",
        }),
    }),

    // CHANGE PASSWORD - Step 2: Confirm with OTP (Authenticated)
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
                "string.pattern.base":
                    "Password must contain at least one uppercase, one lowercase, one number, and one special character",
            }),

        confirm_password: Joi.string()
            .valid(Joi.ref("new_password"))
            .required()
            .messages({
                "any.only": "Passwords do not match",
            }),

        otp_code: Joi.string()
            .length(6)
            .pattern(/^\d{6}$/)
            .required()
            .messages({
                "any.required": "OTP code is required",
                "string.length": "OTP must be 6 digits",
                "string.pattern.base": "OTP must be 6 digits",
            }),
    }),

    // ==================================
    // LOGOUT
    // ==================================
    logout: Joi.object({
        refresh_token: Joi.string().optional(),

        logout_all_devices: Joi.boolean().optional().default(false),
    }),

    // ==================================
    // CHECK AVAILABILITY
    // ==================================
    checkAvailability: Joi.object({
        email: Joi.string().email().optional(),
        phone: Joi.string()
            .pattern(/^01[3-9]\d{8}$/)
            .optional(),
        username: Joi.string()
            .min(3)
            .max(30)
            .pattern(/^[a-zA-Z0-9_]+$/)
            .optional(),
        nid_number: Joi.string()
            .pattern(/^\d{10,17}$/)
            .optional(),
    })
        .or("email", "phone", "username", "nid_number")
        .messages({
            "object.missing":
                "At least one field (email, phone, username, or nid_number) is required",
        }),
};

module.exports = userValidation;
