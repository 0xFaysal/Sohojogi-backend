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
  const barcode = await productsService.generateBarcode(req.shop.id);
  successResponse(res, 200, 'Barcode generated successfully', { barcode });
});

const lookupByBarcode = catchAsync(async (req, res) => {
  const result = await productsService.lookupByBarcode(
    req.shop.id,
    req.params.barcode
  );
  successResponse(res, 200, 'Product found successfully', result);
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
  successResponse(res, 200, 'Stock adjusted successfully', result);
});

const getLowStockProducts = catchAsync(async (req, res) => {
  const result = await productsService.getLowStockProducts(req.shop.id);
  successResponse(res, 200, 'Low stock products retrieved successfully', result);
});

const getInventoryMovements = catchAsync(async (req, res) => {
  const { page, limit, productId, movementType } = req.query;
  const result = await productsService.getInventoryMovements(req.shop.id, {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    productId: productId ? parseInt(productId) : null,
    movementType
  });
  successResponse(res, 200, 'Inventory movements retrieved successfully', result);
});

// ========================================
// DASHBOARD CONTROLLER
// ========================================

const getDashboard = catchAsync(async (req, res) => {
  const result = await productsService.getDashboard(req.shop.id);
  successResponse(res, 200, 'Products dashboard retrieved successfully', result);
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
  lookupByBarcode,
  // Inventory
  adjustStock,
  getLowStockProducts,
  getInventoryMovements,
  // Dashboard
  getDashboard
};
