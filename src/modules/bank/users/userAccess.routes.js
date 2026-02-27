/**
 * Bank User Access Routes
 * ========================
 * Endpoints for banks to access user financial data.
 * All routes require bank authentication.
 *
 * Routes:
 *   GET /api/v1/bank/users/search?q=...       - Search users
 *   GET /api/v1/bank/users/:userId/profile     - User profile + credit score
 *   GET /api/v1/bank/users/:userId/financial   - Financial summary
 *   GET /api/v1/bank/users/:userId/transactions - Transaction history
 *   GET /api/v1/bank/users/:userId/credit-history - Credit score history
 */

const express = require("express");
const router = express.Router();
const userAccessController = require("./userAccess.controller");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");
const userAccessValidation = require("./userAccess.validation");

// All routes require bank authentication (applied at mount level in app.js)

/**
 * @route   GET /api/v1/bank/users/search
 * @desc    Search users by name, phone, email, or NID
 * @access  Bank (authenticated)
 */
router.get(
    "/search",
    generalLimiter,
    validate(userAccessValidation.searchUsers),
    userAccessController.searchUsers,
);

/**
 * @route   GET /api/v1/bank/users/:userId/profile
 * @desc    Get user profile with credit score details
 * @access  Bank (authenticated)
 */
router.get(
    "/:userId/profile",
    generalLimiter,
    validate(userAccessValidation.userIdParam),
    userAccessController.getUserProfile,
);

/**
 * @route   GET /api/v1/bank/users/:userId/financial
 * @desc    Get user financial summary (dues, payments, shop relationships)
 * @access  Bank (authenticated)
 */
router.get(
    "/:userId/financial",
    generalLimiter,
    validate(userAccessValidation.userIdParam),
    userAccessController.getFinancialSummary,
);

/**
 * @route   GET /api/v1/bank/users/:userId/transactions
 * @desc    Get user transaction history (paginated, filterable)
 * @access  Bank (authenticated)
 */
router.get(
    "/:userId/transactions",
    generalLimiter,
    validate(userAccessValidation.transactions),
    userAccessController.getTransactions,
);

/**
 * @route   GET /api/v1/bank/users/:userId/credit-history
 * @desc    Get user credit score change history
 * @access  Bank (authenticated)
 */
router.get(
    "/:userId/credit-history",
    generalLimiter,
    validate(userAccessValidation.creditHistory),
    userAccessController.getCreditHistory,
);

module.exports = router;
