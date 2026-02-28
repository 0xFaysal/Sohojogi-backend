/**
 * Shop POS Routes
 * ================
 * API routes for POS operations
 *
 * Base path: /api/shop/pos
 */

const express = require("express");
const router = express.Router();
const posController = require("./pos.controller");
const posValidation = require("./pos.validation");
const {validateMultiple} = require("../../../middlewares/validate");
const {authenticateShop} = require("../../../middlewares/shopAuth");
const {
    generalLimiter,
    posLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");

// All routes require shop authentication
router.use(authenticateShop);

// ================================================
// POS Initialization
// ================================================

/**
 * @route   GET /api/shop/pos/initialize
 * @desc    Initialize POS session with shop info, quick products, coupons
 * @access  Shop (authenticated)
 * @feature S-POS-001
 */
router.get("/initialize", generalLimiter, posController.initializePOS);

// ================================================
// Product Search
// ================================================

/**
 * @route   GET /api/shop/pos/products/search
 * @desc    Search products by barcode, SKU, or name
 * @access  Shop (authenticated)
 * @feature S-POS-024 (Barcode Scan)
 */
router.get(
    "/products/search",
    generalLimiter,
    validateMultiple(posValidation.searchProducts),
    posController.searchProducts,
);

// ================================================
// Coupon Validation
// ================================================

/**
 * @route   POST /api/shop/pos/coupons/validate
 * @desc    Validate and calculate coupon discount
 * @access  Shop (authenticated)
 * @feature S-POS-007
 */
router.post(
    "/coupons/validate",
    generalLimiter,
    validateMultiple(posValidation.validateCoupon),
    posController.validateCoupon,
);

// ================================================
// Customer Operations
// ================================================

/**
 * @route   GET /api/shop/pos/customers/search
 * @desc    Search customers by phone or name
 * @access  Shop (authenticated)
 * @feature S-POS-008
 */
router.get(
    "/customers/search",
    generalLimiter,
    validateMultiple(posValidation.searchCustomers),
    posController.searchCustomers,
);

/**
 * @route   GET /api/shop/pos/customers/:customerId
 * @desc    Get customer credit info for POS
 * @access  Shop (authenticated)
 * @feature S-POS-008
 */
router.get(
    "/customers/:customerId",
    generalLimiter,
    validateMultiple(posValidation.getCustomerForPOS),
    posController.getCustomerForPOS,
);

// ================================================
// Sales Operations
// ================================================

/**
 * @route   POST /api/shop/pos/sales
 * @desc    Complete POS sale with payment
 * @access  Shop (authenticated)
 * @feature S-POS-011, S-POS-012, S-POS-013, S-POS-014
 */
router.post(
    "/sales",
    posLimiter,
    validateMultiple(posValidation.completeSale),
    posController.completeSale,
);

/**
 * @route   GET /api/shop/pos/sales
 * @desc    Get sale history with filters
 * @access  Shop (authenticated)
 * @feature S-POS-019
 */
router.get(
    "/sales",
    generalLimiter,
    validateMultiple(posValidation.getSaleHistory),
    posController.getSaleHistory,
);

/**
 * @route   GET /api/shop/pos/sales/:saleId
 * @desc    Get detailed sale information
 * @access  Shop (authenticated)
 * @feature S-POS-019
 */
router.get(
    "/sales/:saleId",
    generalLimiter,
    validateMultiple(posValidation.getSaleDetails),
    posController.getSaleDetails,
);

/**
 * @route   POST /api/shop/pos/sales/:saleId/void
 * @desc    Void a sale transaction
 * @access  Shop (authenticated)
 * @feature S-POS-020
 */
router.post(
    "/sales/:saleId/void",
    strictLimiter,
    validateMultiple(posValidation.voidSale),
    posController.voidSale,
);

/**
 * @route   GET /api/shop/pos/sales/:saleId/receipt
 * @desc    Generate receipt for sale
 * @access  Shop (authenticated)
 * @feature S-POS-017, S-POS-018
 */
router.get(
    "/sales/:saleId/receipt",
    generalLimiter,
    validateMultiple(posValidation.generateReceipt),
    posController.generateReceipt,
);

// ================================================
// Daily Summary
// ================================================

/**
 * @route   GET /api/shop/pos/summary/daily
 * @desc    Get daily sales summary
 * @access  Shop (authenticated)
 * @feature S-POS-021
 */
router.get(
    "/summary/daily",
    generalLimiter,
    validateMultiple(posValidation.getDailySummary),
    posController.getDailySummary,
);

// ================================================
// Hold/Resume Transactions
// ================================================

/**
 * @route   POST /api/shop/pos/hold
 * @desc    Hold current cart for later
 * @access  Shop (authenticated)
 * @feature S-POS-022
 */
router.post(
    "/hold",
    generalLimiter,
    validateMultiple(posValidation.holdTransaction),
    posController.holdTransaction,
);

/**
 * @route   GET /api/shop/pos/hold
 * @desc    Get all held transactions
 * @access  Shop (authenticated)
 * @feature S-POS-023
 */
router.get("/hold", generalLimiter, posController.getHeldTransactions);

/**
 * @route   POST /api/shop/pos/hold/:holdId/resume
 * @desc    Resume a held transaction
 * @access  Shop (authenticated)
 * @feature S-POS-023
 */
router.post(
    "/hold/:holdId/resume",
    generalLimiter,
    validateMultiple(posValidation.holdIdParam),
    posController.resumeTransaction,
);

/**
 * @route   DELETE /api/shop/pos/hold/:holdId
 * @desc    Delete a held transaction
 * @access  Shop (authenticated)
 * @feature S-POS-022
 */
router.delete(
    "/hold/:holdId",
    generalLimiter,
    validateMultiple(posValidation.holdIdParam),
    posController.deleteHeldTransaction,
);

module.exports = router;
