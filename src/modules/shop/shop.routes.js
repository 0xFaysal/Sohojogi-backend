/**
 * Shop Routes
 * Defines all shop authentication and management endpoints
 */

const express = require("express");
const router = express.Router();
const shopController = require("./shop.controller");
const validate = require("../../middlewares/validate");
const rateLimiter = require("../../middlewares/rateLimiter");
const shopValidation = require("./shop.validation");
const { shopUpload } = require("../../services/upload.service");
const { authenticateShop, authenticateStaff } = require("../../middlewares/shopAuth");

// ============================
// PUBLIC ROUTES
// ============================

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
    rateLimiter.authLimiter,
    shopUpload, // Handle file uploads
    validate(shopValidation.register),
    shopController.register
);

/**
 * @route   POST /api/v1/shop/login
 * @desc    Shop login - Step 1 (validate credentials, send 2FA)
 */
router.post(
    "/login",
    rateLimiter.authLimiter,
    validate(shopValidation.login),
    shopController.login
);

/**
 * @route   POST /api/v1/shop/verify-2fa
 * @desc    Shop login - Step 2 (verify 2FA code)
 */
router.post(
    "/verify-2fa",
    rateLimiter.otpLimiter,
    validate(shopValidation.verify2FA),
    shopController.verify2FA
);

/**
 * @route   POST /api/v1/shop/verify-otp
 * @desc    Generic OTP verification for shop
 */
router.post(
    "/verify-otp",
    rateLimiter.otpLimiter,
    validate(shopValidation.verifyOtp),
    shopController.verifyOtp
);

/**
 * @route   POST /api/v1/shop/resend-otp
 * @desc    Resend OTP to shop
 */
router.post(
    "/resend-otp",
    rateLimiter.otpLimiter,
    validate(shopValidation.resendOtp),
    shopController.resendOtp
);

/**
 * @route   GET /api/v1/shop/status/:shop_id
 * @desc    Check shop registration status (public - no auth required)
 * @param   shop_id - Shop UUID from registration response
 * @returns Shop status: SUBMITTED, EMAIL_VERIFIED, PENDING, APPROVED, REJECTED, ACTIVE, SUSPENDED, CLOSED
 */
router.get(
    "/status/:shop_id",
    shopController.checkRegistrationStatus
);

/**
 * @route   POST /api/v1/shop/forgot-password
 * @desc    Request password reset
 */
router.post(
    "/forgot-password",
    rateLimiter.authLimiter,
    validate(shopValidation.forgotPassword),
    shopController.forgotPassword
);

/**
 * @route   POST /api/v1/shop/reset-password
 * @desc    Reset password with token and OTP
 */
router.post(
    "/reset-password",
    rateLimiter.authLimiter,
    validate(shopValidation.resetPassword),
    shopController.resetPassword
);

/**
 * @route   POST /api/v1/shop/refresh
 * @desc    Refresh access token
 */
router.post(
    "/refresh",
    rateLimiter.generalLimiter,
    validate(shopValidation.refreshToken),
    shopController.refreshToken
);

// ============================
// STAFF PUBLIC ROUTES
// ============================

/**
 * @route   POST /api/v1/shop/staff/login
 * @desc    Staff login to shop
 */
router.post(
    "/staff/login",
    rateLimiter.authLimiter,
    validate(shopValidation.staffLogin),
    shopController.staffLogin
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
    shopController.changePassword
);

/**
 * @route   GET /api/v1/shop/me
 * @desc    Get shop profile
 */
router.get("/me", authenticateShop, shopController.getProfile);

// ============================
// STAFF MANAGEMENT ROUTES
// ============================

/**
 * @route   POST /api/v1/shop/staff
 * @desc    Add staff to shop
 */
router.post(
    "/staff",
    authenticateShop,
    validate(shopValidation.addStaff),
    shopController.addStaff
);

/**
 * @route   GET /api/v1/shop/staff
 * @desc    Get all staff for shop
 */
router.get("/staff", authenticateShop, shopController.getStaffList);

/**
 * @route   PUT /api/v1/shop/staff/:staffId
 * @desc    Update staff permissions
 */
router.put(
    "/staff/:staffId",
    authenticateShop,
    validate(shopValidation.updateStaff),
    shopController.updateStaff
);

/**
 * @route   DELETE /api/v1/shop/staff/:staffId
 * @desc    Remove staff from shop
 */
router.delete("/staff/:staffId", authenticateShop, shopController.removeStaff);

// ============================
// STAFF PROTECTED ROUTES
// ============================

/**
 * @route   POST /api/v1/shop/staff/logout
 * @desc    Staff logout
 */
router.post("/staff/logout", authenticateStaff, shopController.staffLogout);

module.exports = router;
