/**
 * User Routes
 * Defines all user authentication-related endpoints
 */

const express = require("express");
const router = express.Router();
const userController = require("./user.controller");
const validate = require("../../../middlewares/validate");
const {authenticate} = require("../../../middlewares/auth");
const {
    authLimiter,
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const userValidation = require("./user.validation");
const {nidUpload} = require("../../../services/upload.service");
const {
    requireBangladeshLocation,
} = require("../../../middlewares/location.middleware");

// ===================
// Public Routes
// ===================

/**
 * @route   POST /api/v1/user/register
 * @desc    Complete user registration (single request with all data + NID files)
 *          Accepts multipart/form-data with:
 *          - Basic info: first_name, last_name, username, email, password, confirm_password, phone, date_of_birth
 *          - Addresses: present_address (JSON), permanent_address (JSON), same_as_present
 *          - NID: nid_number, nid_front (file), nid_back (file)
 *          - terms_accepted
 */
router.post(
    "/register",
    authLimiter,
    nidUpload, // Handle file uploads first
    requireBangladeshLocation,
    validate(userValidation.register),
    userController.register,
);

/**
 * @route   POST /api/v1/user/check-availability
 * @desc    Check if email, phone, username, or NID already exists
 * @note    Strict rate limiting to prevent account enumeration attacks
 */
router.post(
    "/check-availability",
    strictLimiter, // Changed to strictLimiter (10 req/hour)
    validate(userValidation.checkAvailability),
    userController.checkAvailability,
);

/**
 * @route   POST /api/v1/user/login
 * @desc    Login with email/phone/username and password
 */
router.post(
    "/login",
    authLimiter,
    requireBangladeshLocation,
    validate(userValidation.login),
    userController.login,
);

/**
 * @route   POST /api/v1/user/verify-otp
 * @desc    Verify OTP for registration/login
 * @security Strict rate limiting to prevent brute force attacks on OTP
 */
router.post(
    "/verify-otp",
    strictLimiter, // Stricter rate limiting for OTP verification (10 req/hour)
    validate(userValidation.verifyOtp),
    userController.verifyOtp,
);

/**
 * @route   POST /api/v1/user/resend-otp
 * @desc    Resend OTP
 * @security Rate limited to prevent OTP flooding
 */
router.post(
    "/resend-otp",
    authLimiter,
    validate(userValidation.resendOtp),
    userController.resendOtp,
);

/**
 * @route   POST /api/v1/user/refresh-token
 * @desc    Refresh access token using refresh token
 */
router.post(
    "/refresh-token",
    generalLimiter,
    validate(userValidation.refreshToken),
    userController.refreshToken,
);

/**
 * @route   POST /api/v1/user/forgot-password
 * @desc    Request password reset
 */
router.post(
    "/forgot-password",
    authLimiter,
    validate(userValidation.forgotPassword),
    userController.forgotPassword,
);

/**
 * @route   POST /api/v1/user/reset-password
 * @desc    Reset password with token
 */
router.post(
    "/reset-password",
    authLimiter,
    validate(userValidation.resetPassword),
    userController.resetPassword,
);

// ===================
// Protected Routes
// ===================

/**
 * @route   POST /api/v1/user/logout
 * @desc    Logout current session or all sessions
 */
router.post(
    "/logout",
    authenticate,
    validate(userValidation.logout),
    userController.logout,
);

/**
 * @route   POST /api/v1/user/change-password/send-otp
 * @desc    Verify current password and send OTP for password change
 */
router.post(
    "/change-password/send-otp",
    authenticate,
    validate(userValidation.changePasswordSendOtp),
    userController.changePasswordSendOtp,
);

/**
 * @route   POST /api/v1/user/change-password
 * @desc    Change password with OTP verification
 */
router.post(
    "/change-password",
    authenticate,
    validate(userValidation.changePassword),
    userController.changePassword,
);

module.exports = router;
