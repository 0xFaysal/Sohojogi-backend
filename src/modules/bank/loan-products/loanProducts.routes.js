/**
 * Bank Loan Products Routes
 * =========================
 * Endpoints for managing loan products.
 * All routes require bank authentication.
 */

const express = require("express");
const router = express.Router();
const loanProductsController = require("./loanProducts.controller");
const loanProductsValidation = require("./loanProducts.validation");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");

/**
 * @route   GET /api/v1/bank/loan-products
 * @desc    Get all loan products
 * @access  Bank (authenticated)
 */
router.get(
    "/",
    generalLimiter,
    validate(loanProductsValidation.getLoanProducts),
    loanProductsController.getLoanProducts
);

/**
 * @route   GET /api/v1/bank/loan-products/:id
 * @desc    Get single loan product
 * @access  Bank (authenticated)
 */
router.get(
    "/:id",
    generalLimiter,
    validate(loanProductsValidation.productIdParam),
    loanProductsController.getLoanProductById
);

/**
 * @route   POST /api/v1/bank/loan-products
 * @desc    Create new loan product
 * @access  Bank (authenticated)
 */
router.post(
    "/",
    generalLimiter,
    validate(loanProductsValidation.createLoanProduct),
    loanProductsController.createLoanProduct
);

/**
 * @route   PUT /api/v1/bank/loan-products/:id
 * @desc    Update loan product
 * @access  Bank (authenticated)
 */
router.put(
    "/:id",
    generalLimiter,
    validate(loanProductsValidation.updateLoanProduct),
    loanProductsController.updateLoanProduct
);

/**
 * @route   PATCH /api/v1/bank/loan-products/:id/toggle
 * @desc    Toggle product active status
 * @access  Bank (authenticated)
 */
router.patch(
    "/:id/toggle",
    generalLimiter,
    validate(loanProductsValidation.productIdParam),
    loanProductsController.toggleProductStatus
);

/**
 * @route   DELETE /api/v1/bank/loan-products/:id
 * @desc    Delete loan product
 * @access  Bank (authenticated)
 */
router.delete(
    "/:id",
    generalLimiter,
    validate(loanProductsValidation.productIdParam),
    loanProductsController.deleteLoanProduct
);

module.exports = router;
