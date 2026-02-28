/**
 * Bank Routes
 * Defines all bank authentication and management endpoints
 * Note: Bank creation is handled by admin module
 */

const express = require("express");
const router = express.Router();
const bankController = require("./bank.controller");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
    otpLimiter,
} = require("../../../middlewares/rateLimiter");
const bankValidation = require("./bank.validation");
const {authenticateBank} = require("../../../middlewares/bankAuth");
const {
    requireBangladeshLocation,
} = require("../../../middlewares/location.middleware");

// ============================
// PUBLIC ROUTES
// ============================

/**
 * @route   POST /api/v1/bank/login
 * @desc    Bank login - Step 1 (validate credentials, send 2FA)
 */
router.post(
    "/login",
    strictLimiter, // Stricter rate limiting for banks
    requireBangladeshLocation,
    validate(bankValidation.login),
    bankController.login,
);

/**
 * @route   POST /api/v1/bank/verify-otp
 * @desc    Bank login - Step 2 (Verify OTP)
 */
router.post(
    "/verify-otp",
    strictLimiter, // or otpLimiter
    // validate(bankValidation.verifyOtp), // Assuming exists
    bankController.verifyOtp,
);

/**
 * @route   POST /api/v1/bank/resend-otp
 * @desc    Resend OTP to bank
 */
router.post(
    "/resend-otp",
    otpLimiter,
    validate(bankValidation.resendOtp),
    bankController.resendOtp,
);

/*
 * NOTE: verify-2fa and resend-otp routes removed in favor of common-auth routes.
 * Bank uses unified /api/v1/auth/verify-otp
 */

/**
 * @route   POST /api/v1/bank/forgot-password
 * @desc    Request password reset
 */
router.post(
    "/forgot-password",
    strictLimiter,
    validate(bankValidation.forgotPassword),
    bankController.forgotPassword,
);

/**
 * @route   POST /api/v1/bank/reset-password
 * @desc    Reset password with token and OTP
 */
router.post(
    "/reset-password",
    strictLimiter,
    validate(bankValidation.resetPassword),
    bankController.resetPassword,
);

/**
 * @route   POST /api/v1/bank/refresh-token
 * @desc    Refresh access token
 */
router.post(
    "/refresh-token",
    generalLimiter,
    validate(bankValidation.refreshToken),
    bankController.refreshToken,
);

// ============================
// PROTECTED ROUTES
// ============================

/**
 * @route   POST /api/v1/bank/logout
 * @desc    Logout bank
 */
router.post("/logout", authenticateBank, bankController.logout);

/**
 * @route   POST /api/v1/bank/change-password
 * @desc    Change password (authenticated)
 */
router.post(
    "/change-password",
    authenticateBank,
    validate(bankValidation.changePassword),
    bankController.changePassword,
);

/**
 * @route   GET /api/v1/bank/me
 * @desc    Get bank profile
 */
router.get("/me", authenticateBank, bankController.getProfile);

/**
 * @route   GET /api/v1/bank/sessions
 * @desc    Get active sessions
 */
router.get("/sessions", authenticateBank, bankController.getSessions);

/**
 * @route   DELETE /api/v1/bank/sessions/:sessionId
 * @desc    Terminate a specific session
 */
router.delete(
    "/sessions/:sessionId",
    authenticateBank,
    bankController.terminateSession,
);

/**
 * @route   DELETE /api/v1/bank/sessions
 * @desc    Terminate all other sessions
 */
router.delete(
    "/sessions",
    authenticateBank,
    bankController.terminateAllSessions,
);

module.exports = router;
