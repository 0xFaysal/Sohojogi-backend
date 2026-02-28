/**
 * Shop Routes
 * Defines all shop authentication and management endpoints
 */

const express = require("express");
const router = express.Router();
const shopController = require("./shop.controller");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
    authLimiter,
    otpLimiter,
} = require("../../../middlewares/rateLimiter");
const shopValidation = require("./shop.validation");
const {shopUpload} = require("../../../services/upload.service");
const {authenticateShop} = require("../../../middlewares/shopAuth");
const {
    requireBangladeshLocation,
} = require("../../../middlewares/location.middleware");

// ============================
// PUBLIC ROUTES
// ============================

/**
 * @route   POST /api/v1/shop/check-availability
 * @desc    Check if shop email, phone, TIN, or trade license already exists
 * @access  Public
 */
router.post(
    "/check-availability",
    generalLimiter,
    validate(shopValidation.checkAvailability),
    shopController.checkAvailability,
);

/**
 * @route   POST /api/v1/shop/register
 * @desc    Register a new shop (requires existing user as owner)
 *          Accepts multipart/form-data with:
 *          Page 1 - Shop Info: shop_name, business_email, password, confirm_password, business_phone, shop_type_id, shop_address (JSON)
 *          Page 2 - Owner & Docs: owner_username, tin_number, trade_license_number
 *          Documents: trade_license_doc (file, required), tin_certificate_doc (file, required)
 *          Agreement: terms_accepted
 */
router.post(
    "/register",
    authLimiter,
    shopUpload, // Handle file uploads
    requireBangladeshLocation,
    validate(shopValidation.register),
    shopController.register,
);

/**
 * @route   POST /api/v1/shop/login
 * @desc    Shop login - Step 1 (validate credentials, send 2FA)
 */
router.post(
    "/login",
    authLimiter,
    requireBangladeshLocation,
    validate(shopValidation.login),
    shopController.login,
);

/**
 * @route   POST /api/v1/shop/verify-otp
 * @desc    Unified OTP verification for shop (Login & Registration)
 * @access  Public
 */
router.post(
    "/verify-otp",
    otpLimiter,
    validate(shopValidation.verifyOtp),
    shopController.verifyOtp,
);

/**
 * @route   POST /api/v1/shop/resend-otp
 * @desc    Resend OTP to shop
 */
router.post(
    "/resend-otp",
    otpLimiter,
    validate(shopValidation.resendOtp),
    shopController.resendOtp,
);

/*
 * NOTE: verify-otp and resend-otp routes removed in favor of common-auth routes.
 * Shop uses unified /api/v1/auth/verify-otp and /api/v1/auth/resend-otp
 */

/**
 * @route   GET /api/v1/shop/status/:shop_id
 * @desc    Check shop registration status (public - no auth required)
 * @param   shop_id - Shop UUID from registration response
 * @returns Shop status: SUBMITTED, EMAIL_VERIFIED, PENDING, APPROVED, REJECTED, ACTIVE, SUSPENDED, CLOSED
 */
router.get("/status/:shop_id", shopController.checkRegistrationStatus);

/**
 * @route   POST /api/v1/shop/forgot-password
 * @desc    Request password reset
 */
router.post(
    "/forgot-password",
    authLimiter,
    validate(shopValidation.forgotPassword),
    shopController.forgotPassword,
);

/**
 * @route   POST /api/v1/shop/reset-password
 * @desc    Reset password with token and OTP
 */
router.post(
    "/reset-password",
    authLimiter,
    validate(shopValidation.resetPassword),
    shopController.resetPassword,
);

/**
 * @route   POST /api/v1/shop/refresh-token
 * @desc    Refresh access token
 */
router.post(
    "/refresh-token", // Standardized naming (was refresh)
    generalLimiter,
    // validate(shopValidation.refreshToken),
    shopController.refreshToken,
);

// ============================
// PROTECTED ROUTES (Shop)
// ============================

/**
 * @route   POST /api/v1/shop/logout
 * @desc    Logout shop
 */
router.post("/logout", authenticateShop, shopController.logout);

/**
 * @route   POST /api/v1/shop/change-password
 * @desc    Change password (authenticated)
 */
router.post(
    "/change-password",
    authenticateShop,
    validate(shopValidation.changePassword),
    shopController.changePassword,
);

/**
 * @route   GET /api/v1/shop/me
 * @desc    Get shop profile
 */
router.get("/me", authenticateShop, shopController.getProfile);

/**
 * @route   GET /api/v1/shop/sessions
 * @desc    Get all active sessions
 */
router.get("/sessions", authenticateShop, shopController.getSessions);

/**
 * @route   DELETE /api/v1/shop/sessions/:sessionId
 * @desc    Revoke a specific session
 */
router.delete(
    "/sessions/:sessionId",
    authenticateShop,
    shopController.revokeSession,
);

/**
 * @route   GET /api/v1/shop/login-history
 * @desc    Get shop's login history (S-SEC-003: Login Logs)
 */
router.get("/login-history", authenticateShop, shopController.getLoginHistory);

/**
 * @route   GET /api/v1/shop/login-stats
 * @desc    Get shop's login statistics
 */
router.get("/login-stats", authenticateShop, shopController.getLoginStats);

module.exports = router;
