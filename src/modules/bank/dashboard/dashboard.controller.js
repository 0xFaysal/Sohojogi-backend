/**
 * Bank Dashboard Controller
 * =========================
 * Handles HTTP requests for bank dashboard statistics and analytics.
 */

const dashboardService = require("./dashboard.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Get overview statistics
 * GET /api/v1/bank/dashboard/stats
 */
const getOverviewStats = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const stats = await dashboardService.getOverviewStats(bankId);

    res.status(200).json(
        ApiResponse.success(stats, "Dashboard statistics retrieved successfully")
    );
});

/**
 * Get monthly loan history for chart
 * GET /api/v1/bank/dashboard/monthly-history
 */
const getMonthlyHistory = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const months = parseInt(req.query.months) || 12;
    const history = await dashboardService.getMonthlyLoanHistory(bankId, months);

    res.status(200).json(
        ApiResponse.success({ history }, "Monthly loan history retrieved successfully")
    );
});

/**
 * Get top borrowers
 * GET /api/v1/bank/dashboard/top-borrowers
 */
const getTopBorrowers = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const limit = parseInt(req.query.limit) || 5;
    const borrowers = await dashboardService.getTopBorrowers(bankId, limit);

    res.status(200).json(
        ApiResponse.success({ borrowers }, "Top borrowers retrieved successfully")
    );
});

/**
 * Get disbursement summary
 * GET /api/v1/bank/dashboard/disbursement-summary
 */
const getDisbursementSummary = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const summary = await dashboardService.getDisbursementSummary(bankId);

    res.status(200).json(
        ApiResponse.success(summary, "Disbursement summary retrieved successfully")
    );
});

/**
 * Get repayment summary
 * GET /api/v1/bank/dashboard/repayment-summary
 */
const getRepaymentSummary = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const summary = await dashboardService.getRepaymentSummary(bankId);

    res.status(200).json(
        ApiResponse.success(summary, "Repayment summary retrieved successfully")
    );
});

/**
 * Get recent applications
 * GET /api/v1/bank/dashboard/recent-applications
 */
const getRecentApplications = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const limit = parseInt(req.query.limit) || 5;
    const applications = await dashboardService.getRecentApplications(bankId, limit);

    res.status(200).json(
        ApiResponse.success({ applications }, "Recent applications retrieved successfully")
    );
});

/**
 * Get complete dashboard data (combined endpoint)
 * GET /api/v1/bank/dashboard
 */
const getDashboard = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;

    const [stats, monthlyHistory, topBorrowers, disbursement, repayment, recentApps] = await Promise.all([
        dashboardService.getOverviewStats(bankId),
        dashboardService.getMonthlyLoanHistory(bankId, 12),
        dashboardService.getTopBorrowers(bankId, 5),
        dashboardService.getDisbursementSummary(bankId),
        dashboardService.getRepaymentSummary(bankId),
        dashboardService.getRecentApplications(bankId, 5),
    ]);

    res.status(200).json(
        ApiResponse.success({
            stats,
            monthly_history: monthlyHistory,
            top_borrowers: topBorrowers,
            disbursement_summary: disbursement,
            repayment_summary: repayment,
            recent_applications: recentApps,
        }, "Dashboard data retrieved successfully")
    );
});

module.exports = {
    getOverviewStats,
    getMonthlyHistory,
    getTopBorrowers,
    getDisbursementSummary,
    getRepaymentSummary,
    getRecentApplications,
    getDashboard,
};
