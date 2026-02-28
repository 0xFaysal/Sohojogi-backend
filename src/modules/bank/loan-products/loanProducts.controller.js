/**
 * Bank Loan Products Controller
 * =============================
 * Handles HTTP requests for loan product management.
 */

const loanProductsService = require("./loanProducts.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Get all loan products
 * GET /api/v1/bank/loan-products
 */
const getLoanProducts = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        is_active: req.query.is_active !== undefined ? req.query.is_active === "true" : undefined,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
    };

    const result = await loanProductsService.getLoanProducts(bankId, filters);

    res.status(200).json(
        ApiResponse.success(result, "Loan products retrieved successfully")
    );
});

/**
 * Get single loan product
 * GET /api/v1/bank/loan-products/:id
 */
const getLoanProductById = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const productId = req.params.id;

    const product = await loanProductsService.getLoanProductById(productId, bankId);

    res.status(200).json(
        ApiResponse.success({ product }, "Loan product retrieved successfully")
    );
});

/**
 * Create new loan product
 * POST /api/v1/bank/loan-products
 */
const createLoanProduct = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const productData = req.body;

    const product = await loanProductsService.createLoanProduct(bankId, productData);

    res.status(201).json(
        ApiResponse.created({ product }, "Loan product created successfully")
    );
});

/**
 * Update loan product
 * PUT /api/v1/bank/loan-products/:id
 */
const updateLoanProduct = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const productId = req.params.id;
    const updateData = req.body;

    const product = await loanProductsService.updateLoanProduct(productId, bankId, updateData);

    res.status(200).json(
        ApiResponse.success({ product }, "Loan product updated successfully")
    );
});

/**
 * Toggle product active status
 * PATCH /api/v1/bank/loan-products/:id/toggle
 */
const toggleProductStatus = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const productId = req.params.id;

    const product = await loanProductsService.toggleProductStatus(productId, bankId);

    res.status(200).json(
        ApiResponse.success(
            { product },
            `Loan product ${product.is_active ? "activated" : "deactivated"} successfully`
        )
    );
});

/**
 * Delete loan product
 * DELETE /api/v1/bank/loan-products/:id
 */
const deleteLoanProduct = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const productId = req.params.id;

    await loanProductsService.deleteLoanProduct(productId, bankId);

    res.status(200).json(
        ApiResponse.success(null, "Loan product deleted successfully")
    );
});

/**
 * Get public loan products (for users)
 * GET /api/v1/loan-products/public
 */
const getPublicLoanProducts = asyncHandler(async (req, res) => {
    const filters = {
        bank_id: req.query.bank_id,
        min_amount: req.query.min_amount ? parseFloat(req.query.min_amount) : undefined,
        max_amount: req.query.max_amount ? parseFloat(req.query.max_amount) : undefined,
        credit_score: req.query.credit_score ? parseInt(req.query.credit_score) : undefined,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
    };

    const result = await loanProductsService.getPublicLoanProducts(filters);

    res.status(200).json(
        ApiResponse.success(result, "Loan products retrieved successfully")
    );
});

module.exports = {
    getLoanProducts,
    getLoanProductById,
    createLoanProduct,
    updateLoanProduct,
    toggleProductStatus,
    deleteLoanProduct,
    getPublicLoanProducts,
};
