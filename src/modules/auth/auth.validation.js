/**
 * Auth Module - Validation Schemas
 * Using Joi for request validation
 */

const Joi = require('joi');

// Custom validators
const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/; // Bangladesh phone number
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const authValidation = {
    // User Registration
    register: Joi.object({
        first_name: Joi.string()
            .min(2)
            .max(50)
            .required()
            .messages({
                'string.min': 'First name must be at least 2 characters',
                'string.max': 'First name cannot exceed 50 characters',
                'any.required': 'First name is required'
            }),
        
        last_name: Joi.string()
            .min(2)
            .max(50)
            .required()
            .messages({
                'string.min': 'Last name must be at least 2 characters',
                'string.max': 'Last name cannot exceed 50 characters',
                'any.required': 'Last name is required'
            }),
        
        email: Joi.string()
            .email()
            .max(100)
            .lowercase()
            .required()
            .messages({
                'string.email': 'Please provide a valid email address',
                'any.required': 'Email is required'
            }),
        
        phone: Joi.string()
            .pattern(phoneRegex)
            .required()
            .messages({
                'string.pattern.base': 'Please provide a valid Bangladesh phone number',
                'any.required': 'Phone number is required'
            }),
        
        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                'string.min': 'Password must be at least 8 characters',
                'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number, and one special character',
                'any.required': 'Password is required'
            }),
        
        confirm_password: Joi.string()
            .valid(Joi.ref('password'))
            .required()
            .messages({
                'any.only': 'Passwords do not match',
                'any.required': 'Please confirm your password'
            }),
        
        username: Joi.string()
            .alphanum()
            .min(3)
            .max(30)
            .lowercase()
            .optional()
            .messages({
                'string.alphanum': 'Username can only contain letters and numbers',
                'string.min': 'Username must be at least 3 characters'
            }),
        
        date_of_birth: Joi.date()
            .max('now')
            .optional()
            .messages({
                'date.max': 'Date of birth cannot be in the future'
            }),
        
        gender: Joi.string()
            .valid('MALE', 'FEMALE', 'OTHER')
            .optional(),
        
        referral_code: Joi.string()
            .max(20)
            .optional()
    }),

    // User Login
    login: Joi.object({
        identifier: Joi.string()
            .required()
            .messages({
                'any.required': 'Email or phone number is required'
            }),
        
        password: Joi.string()
            .required()
            .messages({
                'any.required': 'Password is required'
            }),
        
        remember_me: Joi.boolean()
            .optional()
            .default(false),
        
        device_info: Joi.object({
            device_id: Joi.string().optional(),
            device_name: Joi.string().optional(),
            device_type: Joi.string().valid('MOBILE', 'TABLET', 'DESKTOP', 'OTHER').optional(),
            os: Joi.string().optional(),
            os_version: Joi.string().optional(),
            app_version: Joi.string().optional()
        }).optional()
    }),

    // OTP Verification
    verifyOtp: Joi.object({
        entity_type: Joi.string()
            .valid('USER', 'SHOP', 'BANK')
            .required(),
        
        entity_id: Joi.string()
            .uuid()
            .required()
            .messages({
                'string.guid': 'Invalid entity ID format'
            }),
        
        otp_code: Joi.string()
            .length(6)
            .pattern(/^\d+$/)
            .required()
            .messages({
                'string.length': 'OTP must be 6 digits',
                'string.pattern.base': 'OTP must contain only numbers',
                'any.required': 'OTP code is required'
            }),
        
        purpose: Joi.string()
            .valid('REGISTRATION', 'LOGIN', 'PASSWORD_RESET', 'PHONE_CHANGE', 'TRANSACTION')
            .required()
    }),

    // Resend OTP
    resendOtp: Joi.object({
        entity_type: Joi.string()
            .valid('USER', 'SHOP', 'BANK')
            .required(),
        
        entity_id: Joi.string()
            .uuid()
            .required(),
        
        purpose: Joi.string()
            .valid('REGISTRATION', 'LOGIN', 'PASSWORD_RESET', 'PHONE_CHANGE', 'TRANSACTION')
            .required(),
        
        channel: Joi.string()
            .valid('SMS', 'EMAIL')
            .default('SMS')
    }),

    // Refresh Token
    refreshToken: Joi.object({
        refresh_token: Joi.string()
            .required()
            .messages({
                'any.required': 'Refresh token is required'
            })
    }),

    // Forgot Password
    forgotPassword: Joi.object({
        identifier: Joi.string()
            .required()
            .messages({
                'any.required': 'Email or phone number is required'
            }),
        
        channel: Joi.string()
            .valid('SMS', 'EMAIL')
            .default('SMS')
    }),

    // Reset Password
    resetPassword: Joi.object({
        token: Joi.string()
            .required()
            .messages({
                'any.required': 'Reset token is required'
            }),
        
        new_password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number, and one special character'
            }),
        
        confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .messages({
                'any.only': 'Passwords do not match'
            })
    }),

    // Change Password (authenticated)
    changePassword: Joi.object({
        current_password: Joi.string()
            .required()
            .messages({
                'any.required': 'Current password is required'
            }),
        
        new_password: Joi.string()
            .min(8)
            .max(128)
            .pattern(passwordRegex)
            .required()
            .messages({
                'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number, and one special character'
            }),
        
        confirm_password: Joi.string()
            .valid(Joi.ref('new_password'))
            .required()
            .messages({
                'any.only': 'Passwords do not match'
            })
    }),

    // Logout
    logout: Joi.object({
        refresh_token: Joi.string()
            .optional(),
        
        logout_all_devices: Joi.boolean()
            .optional()
            .default(false)
    })
};

module.exports = authValidation;
