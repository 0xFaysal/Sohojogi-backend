/**
 * Common Auth Routes
 * Defines shared authentication endpoints for all user types (USER, SHOP, BANK, ADMIN)
 */

const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");
const authValidation = require("./auth.validation");

// ===================
// Public Routes
// ===================

/**
 * @route   POST /api/v1/auth/validate
 * @desc    Validate access token and return user data
 * @access  Public (but requires valid token in Authorization header)
 * @header  Authorization: Bearer {accessToken}
 * @body    No body required
 * @returns { user: { id, email, name, role } }
 * 
 * This endpoint validates the access token for ALL user types:
 * - USER: Regular users
 * - SHOP: Shop owners/staff
 * - BANK: Bank users
 * - ADMIN: Platform administrators
 * 
 * Usage: Frontend can call this to verify token validity and get user info
 */
router.post(
    "/validate",
    generalLimiter,
    validate(authValidation.validateToken),
    authController.validateToken
);

module.exports = router;
