/**
 * Bank Reports Routes
 * ===================
 * Endpoints for generating and downloading reports.
 * All routes require bank authentication.
 */

const express = require("express");
const router = express.Router();
const reportsController = require("./reports.controller");
const {generalLimiter} = require("../../../middlewares/rateLimiter");

/**
 * @route   GET /api/v1/bank/reports/loan-summary
 * @desc    Get loan summary report
 * @access  Bank (authenticated)
 */
router.get("/loan-summary", generalLimiter, reportsController.getLoanSummaryReport);

/**
 * @route   GET /api/v1/bank/reports/disbursement
 * @desc    Get disbursement report
 * @access  Bank (authenticated)
 */
router.get("/disbursement", generalLimiter, reportsController.getDisbursementReport);

/**
 * @route   GET /api/v1/bank/reports/repayment
 * @desc    Get repayment report
 * @access  Bank (authenticated)
 */
router.get("/repayment", generalLimiter, reportsController.getRepaymentReport);

/**
 * @route   GET /api/v1/bank/reports/overdue
 * @desc    Get overdue EMI report
 * @access  Bank (authenticated)
 */
router.get("/overdue", generalLimiter, reportsController.getOverdueReport);

/**
 * @route   GET /api/v1/bank/reports/applications
 * @desc    Get application status report
 * @access  Bank (authenticated)
 */
router.get("/applications", generalLimiter, reportsController.getApplicationReport);

/**
 * @route   POST /api/v1/bank/reports/generate-pdf
 * @desc    Generate PDF report
 * @access  Bank (authenticated)
 */
router.post("/generate-pdf", generalLimiter, reportsController.generatePdfReport);

/**
 * @route   GET /api/v1/bank/reports/history
 * @desc    Get list of generated reports
 * @access  Bank (authenticated)
 */
router.get("/history", generalLimiter, reportsController.getReportHistory);

module.exports = router;
