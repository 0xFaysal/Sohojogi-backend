/**
 * Bank Dashboard Routes
 * =====================
 * Endpoints for bank dashboard statistics and analytics.
 * All routes require bank authentication.
 */

const express = require("express");
const router = express.Router();
const dashboardController = require("./dashboard.controller");
const {generalLimiter} = require("../../../middlewares/rateLimiter");

/**
 * @route   GET /api/v1/bank/dashboard
 * @desc    Get complete dashboard data (combined endpoint)
 * @access  Bank (authenticated)
 */
router.get("/", generalLimiter, dashboardController.getDashboard);

/**
 * @route   GET /api/v1/bank/dashboard/stats
 * @desc    Get overview statistics
 * @access  Bank (authenticated)
 */
router.get("/stats", generalLimiter, dashboardController.getOverviewStats);

/**
 * @route   GET /api/v1/bank/dashboard/monthly-history
 * @desc    Get monthly loan history for chart
 * @access  Bank (authenticated)
 */
router.get("/monthly-history", generalLimiter, dashboardController.getMonthlyHistory);

/**
 * @route   GET /api/v1/bank/dashboard/top-borrowers
 * @desc    Get top borrowers by total loan amount
 * @access  Bank (authenticated)
 */
router.get("/top-borrowers", generalLimiter, dashboardController.getTopBorrowers);

/**
 * @route   GET /api/v1/bank/dashboard/disbursement-summary
 * @desc    Get loan disbursement summary
 * @access  Bank (authenticated)
 */
router.get("/disbursement-summary", generalLimiter, dashboardController.getDisbursementSummary);

/**
 * @route   GET /api/v1/bank/dashboard/repayment-summary
 * @desc    Get loan repayment summary
 * @access  Bank (authenticated)
 */
router.get("/repayment-summary", generalLimiter, dashboardController.getRepaymentSummary);

/**
 * @route   GET /api/v1/bank/dashboard/recent-applications
 * @desc    Get recent loan applications
 * @access  Bank (authenticated)
 */
router.get("/recent-applications", generalLimiter, dashboardController.getRecentApplications);

module.exports = router;
