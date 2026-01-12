/**
 * Auth Routes
 * Defines all authentication-related endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validate = require('../../../middlewares/validate');
const { authenticate } = require('../../../middlewares/auth');
const rateLimiter = require('../../../middlewares/rateLimiter');
const authValidation = require('./auth.validation');
const { nidUpload } = require('../../../services/upload.service');

// ===================
// Public Routes
// ===================

/**
 * @route   POST /api/v1/auth/register
 * @desc    Complete user registration (single request with all data + NID files)
 *          Accepts multipart/form-data with:
 *          - Basic info: first_name, last_name, username, email, password, confirm_password, phone, date_of_birth
 *          - Addresses: present_address (JSON), permanent_address (JSON), same_as_present
 *          - NID: nid_number, nid_front (file), nid_back (file)
 *          - terms_accepted
 */
router.post(
    '/register',
    rateLimiter.authLimiter,
    nidUpload, // Handle file uploads first
    validate(authValidation.register),
    authController.register
);

/**
 * @route   POST /api/v1/auth/check-availability
 * @desc    Check if email, phone, username, or NID already exists
 * @note    Strict rate limiting to prevent account enumeration attacks
 */
router.post(
    '/check-availability',
    rateLimiter.strictLimiter, // Changed to strictLimiter (10 req/hour)
    validate(authValidation.checkAvailability),
    authController.checkAvailability
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login with email/phone/username and password
 */
router.post(
    '/login',
    rateLimiter.authLimiter,
    validate(authValidation.login),
    authController.login
);

/**
 * @route   POST /api/v1/auth/verify-otp
 * @desc    Verify OTP code (registration, password reset, etc.)
 */
router.post(
    '/verify-otp',
    rateLimiter.otpLimiter,
    validate(authValidation.verifyOtp),
    authController.verifyOtp
);

/**
 * @route   POST /api/v1/auth/resend-otp
 * @desc    Resend OTP code
 */
router.post(
    '/resend-otp',
    rateLimiter.otpLimiter,
    validate(authValidation.resendOtp),
    authController.resendOtp
);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token using refresh token
 */
router.post(
    '/refresh',
    rateLimiter.generalLimiter,
    validate(authValidation.refreshToken),
    authController.refreshToken
);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request password reset
 */
router.post(
    '/forgot-password',
    rateLimiter.authLimiter,
    validate(authValidation.forgotPassword),
    authController.forgotPassword
);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password with token
 */
router.post(
    '/reset-password',
    rateLimiter.authLimiter,
    validate(authValidation.resetPassword),
    authController.resetPassword
);

// ===================
// Protected Routes
// ===================

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout current session or all sessions
 */
router.post(
    '/logout',
    authenticate,
    validate(authValidation.logout),
    authController.logout
);

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password (requires current password)
 */
router.post(
    '/change-password',
    authenticate,
    validate(authValidation.changePassword),
    authController.changePassword
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile
 */
router.get(
    '/me',
    authenticate,
    authController.getMe
);

/**
 * @route   GET /api/v1/auth/sessions
 * @desc    Get all active sessions
 */
router.get(
    '/sessions',
    authenticate,
    authController.getSessions
);

/**
 * @route   DELETE /api/v1/auth/sessions/:sessionId
 * @desc    Revoke a specific session
 */
router.delete(
    '/sessions/:sessionId',
    authenticate,
    authController.revokeSession
);

module.exports = router;
