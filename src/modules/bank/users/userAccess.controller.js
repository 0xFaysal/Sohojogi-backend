/**
 * Bank User Access Controller
 * =============================
 * Handles HTTP requests for bank user data access endpoints
 */

const userAccessService = require("./userAccess.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Search users by name, phone, email, or NID
 * GET /bank/users/search?q=...&page=1&limit=20
 */
const searchUsers = asyncHandler(async (req, res) => {
    const {q, page = 1, limit = 20} = req.query;
    const result = await userAccessService.searchUsers(
        q,
        parseInt(page),
        parseInt(limit),
    );
    res.json(ApiResponse.success(result, "Users found"));
});

/**
 * Get user profile with credit score
 * GET /bank/users/:userId/profile
 */
const getUserProfile = asyncHandler(async (req, res) => {
    const {userId} = req.params;
    const profile = await userAccessService.getUserProfile(userId);
    res.json(ApiResponse.success(profile, "User profile retrieved"));
});

/**
 * Get user financial summary
 * GET /bank/users/:userId/financial-summary
 */
const getFinancialSummary = asyncHandler(async (req, res) => {
    const {userId} = req.params;
    const summary = await userAccessService.getFinancialSummary(userId);
    res.json(ApiResponse.success(summary, "Financial summary retrieved"));
});

/**
 * Get user transaction history
 * GET /bank/users/:userId/transactions?page=1&limit=20&status=ACTIVE&period=6months
 */
const getTransactions = asyncHandler(async (req, res) => {
    const {userId} = req.params;
    const {page = 1, limit = 20, status, period = "6months"} = req.query;
    const result = await userAccessService.getTransactions(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        status,
        period,
    });
    res.json(ApiResponse.success(result, "Transactions retrieved"));
});

/**
 * Get user credit score history
 * GET /bank/users/:userId/credit-history?page=1&limit=20
 */
const getCreditHistory = asyncHandler(async (req, res) => {
    const {userId} = req.params;
    const {page = 1, limit = 20} = req.query;
    const result = await userAccessService.getCreditHistory(
        userId,
        parseInt(page),
        parseInt(limit),
    );
    res.json(ApiResponse.success(result, "Credit history retrieved"));
});

module.exports = {
    searchUsers,
    getUserProfile,
    getFinancialSummary,
    getTransactions,
    getCreditHistory,
};
