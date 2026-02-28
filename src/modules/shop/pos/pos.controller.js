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
    successResponse(res, result, "POS initialized successfully");
});

/**
 * Search products by barcode or query
 * @route GET /api/shop/pos/products/search
 */
const searchProducts = asyncHandler(async (req, res) => {
    const result = await posService.searchProducts(req.shop.id, req.query);
    successResponse(res, result, "Products retrieved successfully");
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
    successResponse(res, result, "Coupon validated successfully");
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
    successResponse(res, result, "Customers retrieved successfully");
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
    successResponse(res, result, "Customer details retrieved successfully");
});

/**
 * Complete POS sale
 * @route POST /api/shop/pos/sales
 */
const completeSale = asyncHandler(async (req, res) => {
    // Idempotency: if client sends X-Idempotency-Key, check for duplicate
    const idempotencyKey = req.headers["x-idempotency-key"];
    if (idempotencyKey) {
        const existing = await require("../../../config/database").db.oneOrNone(
            `SELECT id, sale_code, total_amount, payment_status, created_at
             FROM sales WHERE idempotency_key = $1 AND shop_id = $2`,
            [idempotencyKey, req.shop.id],
        );
        if (existing) {
            return successResponse(
                res,
                {
                    sale_id: existing.id,
                    sale_code: existing.sale_code,
                    total_amount: parseFloat(existing.total_amount),
                    payment_status: existing.payment_status,
                    created_at: existing.created_at,
                    idempotent_replay: true,
                },
                "Sale already processed (idempotent replay)",
                200,
            );
        }
    }
    const result = await posService.completeSale(req.shop.id, {
        ...req.body,
        idempotency_key: idempotencyKey || null,
    });
    successResponse(res, result, "Sale completed successfully", 201);
});

/**
 * Get sale history
 * @route GET /api/shop/pos/sales
 */
const getSaleHistory = asyncHandler(async (req, res) => {
    const result = await posService.getSaleHistory(req.shop.id, req.query);
    successResponse(res, result, "Sale history retrieved successfully");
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
    successResponse(res, result, "Sale details retrieved successfully");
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
    successResponse(res, result, "Sale voided successfully");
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
    successResponse(res, result, "Daily summary retrieved successfully");
});

/**
 * Hold transaction
 * @route POST /api/shop/pos/hold
 */
const holdTransaction = asyncHandler(async (req, res) => {
    const result = await posService.holdTransaction(req.shop.id, req.body);
    successResponse(res, result, "Transaction held successfully", 201);
});

/**
 * Get held transactions
 * @route GET /api/shop/pos/hold
 */
const getHeldTransactions = asyncHandler(async (req, res) => {
    const result = await posService.getHeldTransactions(req.shop.id);
    successResponse(res, result, "Held transactions retrieved successfully");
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
    successResponse(res, result, "Transaction resumed successfully");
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
    successResponse(res, result, "Held transaction deleted successfully");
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
    successResponse(res, result, "Receipt generated successfully");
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
