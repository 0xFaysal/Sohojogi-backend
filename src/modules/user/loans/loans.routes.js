/**
 * User Bank Loans Routes
 * ======================
 * Express routes for user loan operations from partner banks
 *
 * Base Path: /api/v1/user/loans
 *
 * Features (U-BNK-*):
 * - U-BNK-001: View Eligibility
 * - U-BNK-002: Browse Offers
 * - U-BNK-003: Loan Calculator
 * - U-BNK-004: Apply for Loan
 * - U-BNK-005: Track Application
 * - U-BNK-006: View Active Loans
 * - U-BNK-007: Repayment Schedule
 * - U-BNK-008: Make Loan Payment
 * - U-BNK-009: Loan History
 * - U-BNK-010: Pre-Approved Offers
 */

const express = require("express");
const router = express.Router();

const loansController = require("./loans.controller");
const loansValidation = require("./loans.validation");
const {authenticate} = require("../../../middlewares/auth");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");

// All routes require authentication
router.use(authenticate);

/**
 * ==========================================
 * DASHBOARD & SUMMARY
 * ==========================================
 */

/**
 * @route   GET /summary
 * @desc    Get loan summary/dashboard statistics
 * @access  Private
 */
router.get("/summary", generalLimiter, loansController.getLoanSummary);

/**
 * @route   GET /banks
 * @desc    Get list of partner banks
 * @access  Private
 */
router.get("/banks", generalLimiter, loansController.getPartnerBanks);

/**
 * ==========================================
 * ELIGIBILITY & OFFERS (U-BNK-001, U-BNK-002)
 * ==========================================
 */

/**
 * @route   GET /eligibility
 * @desc    U-BNK-001: Check loan eligibility
 * @access  Private
 */
router.get("/eligibility", generalLimiter, loansController.checkEligibility);

/**
 * @route   GET /offers
 * @desc    U-BNK-002: Browse loan offers from partner banks
 * @access  Private
 */
router.get(
    "/offers",
    generalLimiter,
    validate(loansValidation.browseOffers, "query"),
    loansController.browseOffers,
);

/**
 * @route   GET /offers/:productId
 * @desc    Get detailed information about a loan product
 * @access  Private
 */
router.get(
    "/offers/:productId",
    generalLimiter,
    validate(loansValidation.getProductDetails, "params"),
    loansController.getProductDetails,
);

/**
 * @route   GET /pre-approved
 * @desc    U-BNK-010: Get pre-approved loan offers
 * @access  Private
 */
router.get(
    "/pre-approved",
    generalLimiter,
    loansController.getPreApprovedOffers,
);

/**
 * ==========================================
 * LOAN CALCULATOR (U-BNK-003)
 * ==========================================
 */

/**
 * @route   POST /calculate
 * @desc    U-BNK-003: Calculate EMI (generic calculator)
 * @access  Private
 */
router.post(
    "/calculate",
    generalLimiter,
    validate(loansValidation.calculateLoan, "body"),
    loansController.calculateLoan,
);

/**
 * @route   POST /calculate/:productId
 * @desc    U-BNK-003: Calculate EMI with specific product
 * @access  Private
 */
router.post(
    "/calculate/:productId",
    generalLimiter,
    validate(loansValidation.calculateWithProduct.params, "params"),
    validate(loansValidation.calculateWithProduct.body, "body"),
    loansController.calculateWithProduct,
);

/**
 * ==========================================
 * LOAN APPLICATION (U-BNK-004, U-BNK-005)
 * ==========================================
 */

/**
 * @route   POST /apply
 * @desc    U-BNK-004: Submit loan application
 * @access  Private
 */
router.post(
    "/apply",
    strictLimiter, // Strict rate limiting for applications
    validate(loansValidation.applyForLoan, "body"),
    loansController.applyForLoan,
);

/**
 * @route   GET /applications
 * @desc    Get all user's loan applications
 * @access  Private
 */
router.get(
    "/applications",
    generalLimiter,
    validate(loansValidation.getApplications, "query"),
    loansController.getApplications,
);

/**
 * @route   GET /applications/:applicationId
 * @desc    U-BNK-005: Track application status
 * @access  Private
 */
router.get(
    "/applications/:applicationId",
    generalLimiter,
    validate(loansValidation.trackApplication, "params"),
    loansController.trackApplication,
);

/**
 * @route   POST /applications/:applicationId/documents
 * @desc    Upload document for application
 * @access  Private
 */
router.post(
    "/applications/:applicationId/documents",
    generalLimiter,
    validate(loansValidation.uploadDocument.params, "params"),
    validate(loansValidation.uploadDocument.body, "body"),
    loansController.uploadDocument,
);

/**
 * @route   POST /applications/:applicationId/cancel
 * @desc    Cancel pending application
 * @access  Private
 */
router.post(
    "/applications/:applicationId/cancel",
    generalLimiter,
    validate(loansValidation.cancelApplication, "params"),
    loansController.cancelApplication,
);

/**
 * @route   POST /applications/:applicationId/sign
 * @desc    Sign loan agreement (e-signature)
 * @access  Private
 */
router.post(
    "/applications/:applicationId/sign",
    strictLimiter,
    validate(loansValidation.signAgreement.params, "params"),
    validate(loansValidation.signAgreement.body, "body"),
    loansController.signAgreement,
);

/**
 * ==========================================
 * ACTIVE LOANS (U-BNK-006)
 * ==========================================
 */

/**
 * @route   GET /active
 * @desc    U-BNK-006: Get all active loans
 * @access  Private
 */
router.get("/active", generalLimiter, loansController.getActiveLoans);

/**
 * @route   GET /history
 * @desc    U-BNK-009: Get loan history
 * @access  Private
 */
router.get(
    "/history",
    generalLimiter,
    validate(loansValidation.getLoanHistory, "query"),
    loansController.getLoanHistory,
);

/**
 * @route   GET /:loanId
 * @desc    Get detailed loan information
 * @access  Private
 */
router.get(
    "/:loanId",
    generalLimiter,
    validate(loansValidation.getLoanDetails, "params"),
    loansController.getLoanDetails,
);

/**
 * ==========================================
 * REPAYMENT (U-BNK-007, U-BNK-008)
 * ==========================================
 */

/**
 * @route   GET /:loanId/schedule
 * @desc    U-BNK-007: Get EMI repayment schedule
 * @access  Private
 */
router.get(
    "/:loanId/schedule",
    generalLimiter,
    validate(loansValidation.getRepaymentSchedule.params, "params"),
    validate(loansValidation.getRepaymentSchedule.query, "query"),
    loansController.getRepaymentSchedule,
);

/**
 * @route   POST /:loanId/pay
 * @desc    U-BNK-008: Make loan payment
 * @access  Private
 */
router.post(
    "/:loanId/pay",
    strictLimiter,
    validate(loansValidation.makeLoanPayment.params, "params"),
    validate(loansValidation.makeLoanPayment.body, "body"),
    loansController.makeLoanPayment,
);

/**
 * @route   GET /:loanId/payments
 * @desc    Get payment history for a loan
 * @access  Private
 */
router.get(
    "/:loanId/payments",
    generalLimiter,
    validate(loansValidation.getLoanPaymentHistory.params, "params"),
    validate(loansValidation.getLoanPaymentHistory.query, "query"),
    loansController.getLoanPaymentHistory,
);

module.exports = router;
