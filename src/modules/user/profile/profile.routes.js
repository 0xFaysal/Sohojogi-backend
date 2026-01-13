/**
 * User Profile Routes
 * All routes related to user profile management
 * 
 * Base path: /api/user/profile
 * Authentication: Required for all routes
 */

const express = require("express");
const router = express.Router();
const profileController = require("./profile.controller");
const { authenticate } = require("../../../middlewares/auth");
const rateLimiter = require("../../../middlewares/rateLimiter");

// Note: upload middleware will be added once we create it
// const { upload } = require("../../../middlewares/upload");

// All profile routes require authentication
router.use(authenticate);

// ============================
// PROFILE ROUTES
// ============================

/**
 * @route   GET /api/v1/user/profile
 * @desc    Get current user's full profile
 * @access  Private
 */
router.get("/", profileController.getProfile);

/**
 * @route   PATCH /api/v1/user/profile
 * @desc    Update basic profile information
 * @access  Private
 * @body    { first_name?, last_name?, gender?, date_of_birth? }
 */
router.patch("/", profileController.updateProfile);

/**
 * @route   PATCH /api/v1/user/profile/username
 * @desc    Update username (requires password)
 * @access  Private
 * @body    { username, password }
 */
router.patch(
    "/username",
    rateLimiter.strictLimiter, // 10 attempts per hour
    profileController.updateUsername
);

// ============================
// EMAIL CHANGE ROUTES
// ============================

/**
 * @route   POST /api/v1/user/profile/email/change
 * @desc    Request email change (sends OTP to new email)
 * @access  Private
 * @body    { new_email, password }
 */
router.post(
    "/email/change",
    rateLimiter.strictLimiter, // 10 attempts per hour
    profileController.requestEmailChange
);

/**
 * @route   POST /api/v1/user/profile/email/verify
 * @desc    Verify email change OTP
 * @access  Private
 * @body    { otp_code, new_email }
 */
router.post(
    "/email/verify",
    rateLimiter.otpLimiter, // OTP verification limiter
    profileController.verifyEmailChange
);

// ============================
// PHONE CHANGE ROUTES
// ============================

/**
 * @route   POST /api/v1/user/profile/phone/change
 * @desc    Request phone change (sends OTP to new phone)
 * @access  Private
 * @body    { new_phone, password }
 */
router.post(
    "/phone/change",
    rateLimiter.strictLimiter, // 10 attempts per hour
    profileController.requestPhoneChange
);

/**
 * @route   POST /api/v1/user/profile/phone/verify
 * @desc    Verify phone change OTP
 * @access  Private
 * @body    { otp_code, new_phone }
 */
router.post(
    "/phone/verify",
    rateLimiter.otpLimiter, // OTP verification limiter
    profileController.verifyPhoneChange
);

// ============================
// ADDRESS ROUTES
// ============================

/**
 * @route   PUT /api/v1/user/profile/address
 * @desc    Update address (present or permanent)
 * @access  Private
 * @body    { address_type, division_id, district_id, thana_id, post_office_id?, detailed_address }
 */
router.put("/address", profileController.updateAddress);

// ============================
// PREFERENCES ROUTES
// ============================

/**
 * @route   GET /api/v1/user/profile/preferences
 * @desc    Get user preferences
 * @access  Private
 */
router.get("/preferences", profileController.getPreferences);

/**
 * @route   PATCH /api/v1/user/profile/preferences
 * @desc    Update user preferences
 * @access  Private
 * @body    { language?, currency?, notification_email?, notification_sms?, ... }
 */
router.patch("/preferences", profileController.updatePreferences);

// ============================
// PHOTO ROUTES
// ============================

/**
 * @route   POST /api/v1/user/profile/photo
 * @desc    Update profile photo
 * @access  Private
 * @body    FormData with 'photo' field
 */
// TODO: Add upload middleware when implemented
// router.post(
//     "/photo",
//     upload.single("photo"),
//     profileController.updateProfilePhoto
// );

/**
 * @route   POST /api/v1/user/profile/cover
 * @desc    Update cover photo
 * @access  Private
 * @body    FormData with 'photo' field
 */
// TODO: Add upload middleware when implemented
// router.post(
//     "/cover",
//     upload.single("photo"),
//     profileController.updateCoverPhoto
// );

/**
 * @route   DELETE /api/v1/user/profile/photo
 * @desc    Remove profile photo
 * @access  Private
 */
router.delete("/photo", profileController.removeProfilePhoto);

// ============================
// ACCOUNT DEACTIVATION/DELETION ROUTES
// ============================

/**
 * @route   POST /api/v1/user/profile/deactivate
 * @desc    Deactivate account (can reactivate by logging in)
 * @access  Private
 * @body    { password, reason? }
 */
router.post(
    "/deactivate",
    rateLimiter.strictLimiter, // 10 per hour max
    profileController.deactivateAccount
);

/**
 * @route   POST /api/v1/user/profile/delete/request
 * @desc    Request account deletion (sends OTP)
 * @access  Private
 * @body    { password, reason }
 */
router.post(
    "/delete/request",
    rateLimiter.strictLimiter, // 10 per hour max
    profileController.requestAccountDeletion
);

/**
 * @route   POST /api/v1/user/profile/delete/confirm
 * @desc    Confirm account deletion with OTP
 * @access  Private
 * @body    { otp_code }
 */
router.post(
    "/delete/confirm",
    rateLimiter.otpLimiter, // OTP verification limiter
    profileController.confirmAccountDeletion
);

// ============================
// LOGIN HISTORY ROUTES
// ============================

/**
 * @route   GET /api/v1/user/profile/login-history
 * @desc    Get login history
 * @access  Private
 * @query   { page?, limit?, success_only? }
 */
router.get("/login-history", profileController.getLoginHistory);

// ============================
// DEVICE MANAGEMENT ROUTES
// ============================

/**
 * @route   GET /api/v1/user/profile/devices
 * @desc    Get user devices
 * @access  Private
 */
router.get("/devices", profileController.getDevices);

/**
 * @route   PATCH /api/v1/user/profile/devices/:deviceId/trust
 * @desc    Trust a device
 * @access  Private
 */
router.patch("/devices/:deviceId/trust", profileController.trustDevice);

/**
 * @route   DELETE /api/v1/user/profile/devices/:deviceId
 * @desc    Remove a device
 * @access  Private
 */
router.delete("/devices/:deviceId", profileController.removeDevice);

// ============================
// SESSION MANAGEMENT ROUTES
// ============================

/**
 * @route   GET /api/v1/user/profile/sessions
 * @desc    Get active sessions
 * @access  Private
 */
router.get("/sessions", profileController.getSessions);

/**
 * @route   DELETE /api/v1/user/profile/sessions/:sessionId
 * @desc    Revoke a specific session
 * @access  Private
 */
router.delete("/sessions/:sessionId", profileController.revokeSession);

/**
 * @route   POST /api/v1/user/profile/sessions/revoke-all
 * @desc    Revoke all sessions (requires password)
 * @access  Private
 * @body    { password, keep_current? }
 */
router.post(
    "/sessions/revoke-all",
    rateLimiter.strictLimiter, // 10 per hour max
    profileController.revokeAllSessions
);

module.exports = router;
