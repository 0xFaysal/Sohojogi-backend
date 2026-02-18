/**
 * Shop Products Controller
 * ========================
 * HTTP handlers for shop product and inventory management
 */

const productsService = require("./products.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const {successResponse} = require("../../../utils/response");

// ========================================
// CATEGORY CONTROLLERS
// ========================================

const getCategories = asyncHandler(async (req, res) => {
    const {includeInactive} = req.query;
    const result = await productsService.getCategories(
        req.shop.id,
        includeInactive === "true",
    );
    successResponse(res, result, "Categories retrieved successfully");
});

const createCategory = asyncHandler(async (req, res) => {
    const result = await productsService.createCategory(req.shop.id, req.body);
    successResponse(res, result, "Category created successfully", 201);
});

const updateCategory = asyncHandler(async (req, res) => {
    const result = await productsService.updateCategory(
        req.shop.id,
        req.params.categoryId,
        req.body,
    );
    successResponse(res, result, "Category updated successfully");
});

const deleteCategory = asyncHandler(async (req, res) => {
    await productsService.deleteCategory(req.shop.id, req.params.categoryId);
    successResponse(res, null, "Category deleted successfully");
});

// ========================================
// PRODUCT CONTROLLERS
// ========================================

const getProducts = asyncHandler(async (req, res) => {
    const {
        page,
        limit,
        search,
        categoryId,
        isActive,
        lowStock,
        sortBy,
        sortOrder,
    } = req.query;
    const result = await productsService.getProducts(req.shop.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        search,
        categoryId: categoryId ? parseInt(categoryId) : null,
        isActive:
            isActive === "true" ? true : isActive === "false" ? false : null,
        lowStock: lowStock === "true",
        sortBy,
        sortOrder,
    });
    successResponse(res, result, "Products retrieved successfully");
});

const getProductDetails = asyncHandler(async (req, res) => {
    const result = await productsService.getProductDetails(
        req.shop.id,
        req.params.productId,
    );
    successResponse(res, result, "Product details retrieved successfully");
});

const createProduct = asyncHandler(async (req, res) => {
    const result = await productsService.createProduct(req.shop.id, req.body);
    successResponse(res, result, "Product created successfully", 201);
});

const updateProduct = asyncHandler(async (req, res) => {
    const result = await productsService.updateProduct(
        req.shop.id,
        req.params.productId,
        req.body,
    );
    successResponse(res, result, "Product updated successfully");
});

const deleteProduct = asyncHandler(async (req, res) => {
    await productsService.deleteProduct(req.shop.id, req.params.productId);
    successResponse(res, null, "Product deleted successfully");
});

const cloneProduct = asyncHandler(async (req, res) => {
    const result = await productsService.cloneProduct(
        req.shop.id,
        req.params.productId,
    );
    successResponse(res, result, "Product cloned successfully", 201);
});

// ========================================
// BARCODE CONTROLLERS
// ========================================

const generateBarcode = asyncHandler(async (req, res) => {
    const {format = "ean13", withImage = true} = req.query;

    if (withImage === "true" || withImage === true) {
        // Generate barcode with image
        const result = await productsService.generateBarcodeWithImage(
            req.shop.id,
            {
                format,
                scale: parseInt(req.query.scale) || 3,
                height: parseInt(req.query.height) || 10,
                includeText: req.query.includeText !== "false",
            },
        );
        successResponse(res, result, "Barcode generated successfully");
    } else {
        // Generate barcode string only
        const barcode = await productsService.generateBarcode(req.shop.id);
        successResponse(
            res,
            {
                barcode,
                format: "ean13",
            },
            "Barcode generated successfully",
        );
    }
});

const getBarcodeImage = asyncHandler(async (req, res) => {
    const {barcode} = req.params;
    const {format = "ean13", scale, height, includeText, asImage} = req.query;

    const result = await productsService.getBarcodeImage(barcode, format, {
        scale: parseInt(scale) || 3,
        height: parseInt(height) || 10,
        includeText: includeText !== "false",
    });

    // If asImage=true, return raw PNG image
    if (asImage === "true") {
        res.setHeader("Content-Type", "image/png");
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${barcode}.png"`,
        );
        return res.send(result.image.buffer);
    }

    successResponse(
        res,
        {
            barcode: result.barcode,
            format: result.format,
            isValid: result.isValid,
            image: {
                dataUrl: result.image.dataUrl,
                mimeType: result.image.mimeType,
            },
        },
        "Barcode image generated successfully",
    );
});

const validateBarcode = asyncHandler(async (req, res) => {
    const {barcode} = req.params;
    const {format = "ean13"} = req.query;

    const validation = productsService.validateBarcode(barcode, format);
    successResponse(
        res,
        validation,
        validation.valid ? "Barcode is valid" : "Barcode is invalid",
    );
});

const lookupByBarcode = asyncHandler(async (req, res) => {
    const result = await productsService.lookupByBarcode(
        req.shop.id,
        req.params.barcode,
    );
    successResponse(
        res,
        result,
        result.found ? "Product found successfully" : "Product not found",
    );
});

// ========================================
// INVENTORY CONTROLLERS
// ========================================

const adjustStock = asyncHandler(async (req, res) => {
    const result = await productsService.adjustStock(
        req.shop.id,
        req.params.productId,
        req.body,
    );
    successResponse(res, result, "Stock adjusted successfully");
});

const getLowStockProducts = asyncHandler(async (req, res) => {
    const result = await productsService.getLowStockProducts(req.shop.id);
    successResponse(res, result, "Low stock products retrieved successfully");
});

const getInventoryMovements = asyncHandler(async (req, res) => {
    const {page, limit, productId, movementType} = req.query;
    const result = await productsService.getInventoryMovements(req.shop.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        productId: productId ? parseInt(productId) : null,
        movementType,
    });
    successResponse(res, result, "Inventory movements retrieved successfully");
});

// ========================================
// DASHBOARD CONTROLLER
// ========================================

const getDashboard = asyncHandler(async (req, res) => {
    const result = await productsService.getDashboard(req.shop.id);
    successResponse(res, result, "Products dashboard retrieved successfully");
});

module.exports = {
    // Categories
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    // Products
    getProducts,
    getProductDetails,
    createProduct,
    updateProduct,
    deleteProduct,
    cloneProduct,
    // Barcode
    generateBarcode,
    getBarcodeImage,
    validateBarcode,
    lookupByBarcode,
    // Inventory
    adjustStock,
    getLowStockProducts,
    getInventoryMovements,
    // Dashboard
    getDashboard,
};
