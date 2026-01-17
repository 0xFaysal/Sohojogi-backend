/**
 * Shop POS Controller
 * ====================
 * HTTP request handlers for POS operations
 */

const posService = require("./pos.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const {successResponse} = require("../../../utils/response");

/**
 * Initialize POS session
 * @route GET /api/shop/pos/initialize
 */
const initializePOS = asyncHandler(async (req, res) => {
    const result = await posService.initializePOS(req.shop.id);
    res.json(successResponse("POS initialized successfully", result));
});

/**
 * Search products by barcode or query
 * @route GET /api/shop/pos/products/search
 */
const searchProducts = asyncHandler(async (req, res) => {
    const result = await posService.searchProducts(req.shop.id, req.query);
    res.json(successResponse("Products retrieved successfully", result));
});

/**
 * Validate and get coupon details
 * @route POST /api/shop/pos/coupons/validate
 */
const validateCoupon = asyncHandler(async (req, res) => {
    const {coupon_code, cart_total, customer_id} = req.body;
    const result = await posService.validateCoupon(
        req.shop.id,
        coupon_code,
        cart_total,
        customer_id,
    );
    res.json(successResponse("Coupon validated successfully", result));
});

/**
 * Search customers
 * @route GET /api/shop/pos/customers/search
 */
const searchCustomers = asyncHandler(async (req, res) => {
    const result = await posService.searchCustomers(
        req.shop.id,
        req.query.query,
    );
    res.json(successResponse("Customers retrieved successfully", result));
});

/**
 * Get customer credit info for POS
 * @route GET /api/shop/pos/customers/:customerId
 */
const getCustomerForPOS = asyncHandler(async (req, res) => {
    const result = await posService.getCustomerForPOS(
        req.shop.id,
        req.params.customerId,
    );
    res.json(
        successResponse("Customer details retrieved successfully", result),
    );
});

/**
 * Complete POS sale
 * @route POST /api/shop/pos/sales
 */
const completeSale = asyncHandler(async (req, res) => {
    const result = await posService.completeSale(req.shop.id, req.body);
    res.status(201).json(
        successResponse("Sale completed successfully", result),
    );
});

/**
 * Get sale history
 * @route GET /api/shop/pos/sales
 */
const getSaleHistory = asyncHandler(async (req, res) => {
    const result = await posService.getSaleHistory(req.shop.id, req.query);
    res.json(successResponse("Sale history retrieved successfully", result));
});

/**
 * Get sale details
 * @route GET /api/shop/pos/sales/:saleId
 */
const getSaleDetails = asyncHandler(async (req, res) => {
    const result = await posService.getSaleDetails(
        req.shop.id,
        req.params.saleId,
    );
    res.json(successResponse("Sale details retrieved successfully", result));
});

/**
 * Void a sale
 * @route POST /api/shop/pos/sales/:saleId/void
 */
const voidSale = asyncHandler(async (req, res) => {
    const result = await posService.voidSale(
        req.shop.id,
        req.params.saleId,
        req.body.reason,
    );
    res.json(successResponse("Sale voided successfully", result));
});

/**
 * Get daily summary
 * @route GET /api/shop/pos/summary/daily
 */
const getDailySummary = asyncHandler(async (req, res) => {
    const result = await posService.getDailySummary(
        req.shop.id,
        req.query.date,
    );
    res.json(successResponse("Daily summary retrieved successfully", result));
});

/**
 * Hold transaction
 * @route POST /api/shop/pos/hold
 */
const holdTransaction = asyncHandler(async (req, res) => {
    const result = await posService.holdTransaction(req.shop.id, req.body);
    res.status(201).json(
        successResponse("Transaction held successfully", result),
    );
});

/**
 * Get held transactions
 * @route GET /api/shop/pos/hold
 */
const getHeldTransactions = asyncHandler(async (req, res) => {
    const result = await posService.getHeldTransactions(req.shop.id);
    res.json(
        successResponse("Held transactions retrieved successfully", result),
    );
});

/**
 * Resume held transaction
 * @route POST /api/shop/pos/hold/:holdId/resume
 */
const resumeTransaction = asyncHandler(async (req, res) => {
    const result = await posService.resumeTransaction(
        req.shop.id,
        req.params.holdId,
    );
    res.json(successResponse("Transaction resumed successfully", result));
});

/**
 * Delete held transaction
 * @route DELETE /api/shop/pos/hold/:holdId
 */
const deleteHeldTransaction = asyncHandler(async (req, res) => {
    const result = await posService.deleteHeldTransaction(
        req.shop.id,
        req.params.holdId,
    );
    res.json(successResponse("Held transaction deleted successfully", result));
});

/**
 * Generate receipt
 * @route GET /api/shop/pos/sales/:saleId/receipt
 */
const generateReceipt = asyncHandler(async (req, res) => {
    const result = await posService.generateReceipt(
        req.shop.id,
        req.params.saleId,
    );
    res.json(successResponse("Receipt generated successfully", result));
});

module.exports = {
    initializePOS,
    searchProducts,
    validateCoupon,
    searchCustomers,
    getCustomerForPOS,
    completeSale,
    getSaleHistory,
    getSaleDetails,
    voidSale,
    getDailySummary,
    holdTransaction,
    getHeldTransactions,
    resumeTransaction,
    deleteHeldTransaction,
    generateReceipt,
};
