/**
 * Shop Products Controller
 * ========================
 * HTTP handlers for shop product and inventory management
 */

const productsService = require('./products.service');
const catchAsync = require('../../../utils/catchAsync');
const { successResponse } = require('../../../utils/response');

// ========================================
// CATEGORY CONTROLLERS
// ========================================

const getCategories = catchAsync(async (req, res) => {
  const { includeInactive } = req.query;
  const result = await productsService.getCategories(
    req.shop.id,
    includeInactive === 'true'
  );
  successResponse(res, 200, 'Categories retrieved successfully', result);
});

const createCategory = catchAsync(async (req, res) => {
  const result = await productsService.createCategory(req.shop.id, req.body);
  successResponse(res, 201, 'Category created successfully', result);
});

const updateCategory = catchAsync(async (req, res) => {
  const result = await productsService.updateCategory(
    req.shop.id,
    req.params.categoryId,
    req.body
  );
  successResponse(res, 200, 'Category updated successfully', result);
});

const deleteCategory = catchAsync(async (req, res) => {
  await productsService.deleteCategory(req.shop.id, req.params.categoryId);
  successResponse(res, 200, 'Category deleted successfully');
});

// ========================================
// PRODUCT CONTROLLERS
// ========================================

const getProducts = catchAsync(async (req, res) => {
  const { page, limit, search, categoryId, isActive, lowStock, sortBy, sortOrder } = req.query;
  const result = await productsService.getProducts(req.shop.id, {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    search,
    categoryId: categoryId ? parseInt(categoryId) : null,
    isActive: isActive === 'true' ? true : isActive === 'false' ? false : null,
    lowStock: lowStock === 'true',
    sortBy,
    sortOrder
  });
  successResponse(res, 200, 'Products retrieved successfully', result);
});

const getProductDetails = catchAsync(async (req, res) => {
  const result = await productsService.getProductDetails(
    req.shop.id,
    req.params.productId
  );
  successResponse(res, 200, 'Product details retrieved successfully', result);
});

const createProduct = catchAsync(async (req, res) => {
  const result = await productsService.createProduct(req.shop.id, req.body);
  successResponse(res, 201, 'Product created successfully', result);
});

const updateProduct = catchAsync(async (req, res) => {
  const result = await productsService.updateProduct(
    req.shop.id,
    req.params.productId,
    req.body
  );
  successResponse(res, 200, 'Product updated successfully', result);
});

const deleteProduct = catchAsync(async (req, res) => {
  await productsService.deleteProduct(req.shop.id, req.params.productId);
  successResponse(res, 200, 'Product deleted successfully');
});

const cloneProduct = catchAsync(async (req, res) => {
  const result = await productsService.cloneProduct(
    req.shop.id,
    req.params.productId
  );
  successResponse(res, 201, 'Product cloned successfully', result);
});

// ========================================
// BARCODE CONTROLLERS
// ========================================

const generateBarcode = catchAsync(async (req, res) => {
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
            }
        );
        successResponse(res, 200, "Barcode generated successfully", result);
    } else {
        // Generate barcode string only
        const barcode = await productsService.generateBarcode(req.shop.id);
        successResponse(res, 200, "Barcode generated successfully", {
            barcode,
            format: "ean13",
        });
    }
});

const getBarcodeImage = catchAsync(async (req, res) => {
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
            `inline; filename="${barcode}.png"`
        );
        return res.send(result.image.buffer);
    }

    successResponse(res, 200, "Barcode image generated successfully", {
        barcode: result.barcode,
        format: result.format,
        isValid: result.isValid,
        image: {
            dataUrl: result.image.dataUrl,
            mimeType: result.image.mimeType,
        },
    });
});

const validateBarcode = catchAsync(async (req, res) => {
    const {barcode} = req.params;
    const {format = "ean13"} = req.query;

    const validation = productsService.validateBarcode(barcode, format);
    successResponse(
        res,
        200,
        validation.valid ? "Barcode is valid" : "Barcode is invalid",
        validation
    );
});

const lookupByBarcode = catchAsync(async (req, res) => {
    const result = await productsService.lookupByBarcode(
        req.shop.id,
        req.params.barcode
    );
    successResponse(
        res,
        200,
        result.found ? "Product found successfully" : "Product not found",
        result
    );
});

// ========================================
// INVENTORY CONTROLLERS
// ========================================

const adjustStock = catchAsync(async (req, res) => {
    const result = await productsService.adjustStock(
        req.shop.id,
        req.params.productId,
        req.body
    );
    successResponse(res, 200, "Stock adjusted successfully", result);
});

const getLowStockProducts = catchAsync(async (req, res) => {
    const result = await productsService.getLowStockProducts(req.shop.id);
    successResponse(
        res,
        200,
        "Low stock products retrieved successfully",
        result
    );
});

const getInventoryMovements = catchAsync(async (req, res) => {
    const {page, limit, productId, movementType} = req.query;
    const result = await productsService.getInventoryMovements(req.shop.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        productId: productId ? parseInt(productId) : null,
        movementType,
    });
    successResponse(
        res,
        200,
        "Inventory movements retrieved successfully",
        result
    );
});

// ========================================
// DASHBOARD CONTROLLER
// ========================================

const getDashboard = catchAsync(async (req, res) => {
    const result = await productsService.getDashboard(req.shop.id);
    successResponse(
        res,
        200,
        "Products dashboard retrieved successfully",
        result
    );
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
