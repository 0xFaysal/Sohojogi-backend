/**
 * Bank Applications Routes
 * ========================
 * Endpoints for managing loan applications.
 * All routes require bank authentication.
 */

const express = require("express");
const router = express.Router();
const applicationsController = require("./applications.controller");
const applicationsValidation = require("./applications.validation");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");

/**
 * @route   GET /api/v1/bank/applications
 * @desc    Get all applications with filters
 * @access  Bank (authenticated)
 */
router.get(
    "/",
    generalLimiter,
    validate(applicationsValidation.getApplications),
    applicationsController.getApplications
);

/**
 * @route   GET /api/v1/bank/applications/:id
 * @desc    Get single application details
 * @access  Bank (authenticated)
 */
router.get(
    "/:id",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getApplicationById
);

/**
 * @route   GET /api/v1/bank/applications/:id/full
 * @desc    Get complete application details (user, shop, transactions, credit)
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/full",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getFullApplicationDetails
);

/**
 * @route   GET /api/v1/bank/applications/:id/user-details
 * @desc    Get user details including NID images
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/user-details",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getUserDetails
);

/**
 * @route   GET /api/v1/bank/applications/:id/shop-details
 * @desc    Get shop details for application
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/shop-details",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getShopDetails
);

/**
 * @route   GET /api/v1/bank/applications/:id/transactions
 * @desc    Get transaction history for application user
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/transactions",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getTransactionHistory
);

/**
 * @route   GET /api/v1/bank/applications/:id/credit-history
 * @desc    Get credit score history for application user
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/credit-history",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.getCreditHistory
);

/**
 * @route   POST /api/v1/bank/applications/:id/approve
 * @desc    Approve a loan application
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/approve",
    generalLimiter,
    validate(applicationsValidation.approveApplication),
    applicationsController.approveApplication
);

/**
 * @route   POST /api/v1/bank/applications/:id/reject
 * @desc    Reject a loan application
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/reject",
    generalLimiter,
    validate(applicationsValidation.rejectApplication),
    applicationsController.rejectApplication
);

/**
 * @route   POST /api/v1/bank/applications/:id/review
 * @desc    Mark application as under review
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/review",
    generalLimiter,
    validate(applicationsValidation.applicationIdParam),
    applicationsController.markUnderReview
);

/**
 * @route   POST /api/v1/bank/applications/:id/request-documents
 * @desc    Request additional documents from applicant
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/request-documents",
    generalLimiter,
    validate(applicationsValidation.requestDocuments),
    applicationsController.requestDocuments
);

module.exports = router;
