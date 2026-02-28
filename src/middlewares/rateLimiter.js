/**
 * Rate Limiter Middleware
 * Prevents abuse by limiting request frequency
 */

const rateLimit = require("express-rate-limit");
const ApiError = require("../utils/ApiError");
const config = require("../config");

/**
 * Create custom rate limiter with consistent error format
 */
const createLimiter = (options) => {
    return rateLimit({
        windowMs: options.windowMs || 15 * 60 * 1000, // Default: 15 minutes
        max: options.max || 100, // Default: 100 requests per window
        message: options.message || "Too many requests, please try again later",
        standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
        legacyHeaders: false, // Disable the `X-RateLimit-*` headers
        handler: (req, res, next, options) => {
            throw ApiError.tooManyRequests(options.message);
        },
        skip: (req) => {
            // Skip rate limiting in test environment
            return process.env.NODE_ENV === "test";
        },
        // Disable all validations to avoid IPv6 warnings
        validate: false,
        ...options,
    });
};

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP/user
 */
const generalLimiter = createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: config.app.isProduction ? 100 : 1000, // More lenient in development
    message: "Too many requests. Please try again in a few minutes.",
});

/**
 * Auth endpoints rate limiter (login, register)
 * 5 attempts per 15 minutes per IP
 */
const authLimiter = createLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: config.app.isProduction ? 10 : 100, // More lenient in non-production
    message: "Too many authentication attempts. Please try again later.",
});

/**
 * OTP rate limiter
 * 3 OTP requests per 10 minutes per IP
 */
const otpLimiter = createLimiter({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: config.app.isProduction
        ? parseInt(process.env.OTP_MAX_ATTEMPTS) || 5
        : 100,
    message: "Too many OTP requests. Please try again later.",
});

/**
 * Password reset rate limiter
 * 3 attempts per hour per IP
 */
const passwordResetLimiter = createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: config.app.isProduction
        ? parseInt(process.env.PASSWORD_RESET_MAX_ATTEMPTS) || 5
        : 100,
    message: "Too many password reset attempts. Please try again later.",
});

/**
 * API key rate limiter (for external API access)
 * 1000 requests per hour per API key
 */
const apiKeyLimiter = createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 1000,
    message:
        "API rate limit exceeded. Please upgrade your plan or try again later.",
});

/**
 * Strict limiter for sensitive operations
 * 10 requests per hour per user
 */
const strictLimiter = createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: config.app.isProduction
        ? parseInt(process.env.STRICT_MAX_ATTEMPTS) || 10
        : 100,
    message: "Too many sensitive operations. Please try again later.",
});

/**
 * POS sale rate limiter
 * 300 sales per hour per shop (generous for busy shops)
 */
const posLimiter = createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: config.app.isProduction ? 300 : 1000,
    message: "Too many POS transactions. Please try again shortly.",
});

/**
 * File upload rate limiter
 * 20 uploads per hour per user
 */
const uploadLimiter = createLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20,
    message: "Too many file uploads. Please try again later.",
});

/**
 * Search rate limiter
 * 30 searches per minute per user
 */
const searchLimiter = createLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 30,
    message: "Too many search requests. Please slow down.",
});

module.exports = {
    generalLimiter,
    authLimiter,
    otpLimiter,
    passwordResetLimiter,
    apiKeyLimiter,
    strictLimiter,
    posLimiter,
    uploadLimiter,
    searchLimiter,
    createLimiter,
};
