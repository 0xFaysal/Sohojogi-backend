/**
 * Shop Products Routes
 * ====================
 * API endpoints for shop product and inventory management
 * 
 * Features Covered:
 * - S-PRD-001: Add Product [H]
 * - S-PRD-002: Edit Product [H]
 * - S-PRD-003: Delete Product [H]
 * - S-PRD-004: View Catalog [H]
 * - S-PRD-005: Product Search [H]
 * - S-PRD-006: Categories [M]
 * - S-PRD-007: Product Image [H]
 * - S-PRD-008: Multi-Images [M]
 * - S-PRD-009: Generate Barcode [H]
 * - S-PRD-010: Custom Barcode [H]
 * - S-PRD-012: Scan to Add [H]
 * - S-PRD-015: Variants [M]
 * - S-PRD-016: Set Price [H]
 * - S-PRD-017: Cost Tracking [M]
 * - S-PRD-018: Stock Qty [M]
 * - S-PRD-019: Low Stock Alert [M]
 * - S-PRD-020: Stock Adjust [M]
 * - S-PRD-021: Units [M]
 * - S-PRD-022: Quick Add [H]
 * - S-PRD-023: Favorites [L]
 * - S-PRD-024: Sales History [L]
 * - S-PRD-025: Clone Product [L]
 */

const express = require('express');
const router = express.Router();
const productsController = require('./products.controller');
const validation = require('./products.validation');
const validate = require('../../../middlewares/validate');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

// Apply shop authentication to all routes
router.use(authenticateShop);

// ========================================
// DASHBOARD ROUTES
// ========================================

/**
 * @route   GET /api/v1/shop/products/dashboard
 * @desc    Get products dashboard statistics
 * @access  Private (Shop)
 */
router.get(
  '/dashboard',
  generalLimiter,
  productsController.getDashboard
);

// ========================================
// CATEGORY ROUTES (S-PRD-006)
// ========================================

/**
 * @route   GET /api/v1/shop/products/categories
 * @desc    Get all categories
 * @access  Private (Shop)
 */
router.get(
  '/categories',
  generalLimiter,
  validate(validation.getCategoriesQuery, 'query'),
  productsController.getCategories
);

/**
 * @route   POST /api/v1/shop/products/categories
 * @desc    Create a new category
 * @access  Private (Shop)
 */
router.post(
  '/categories',
  strictLimiter,
  validate(validation.createCategory),
  productsController.createCategory
);

/**
 * @route   PUT /api/v1/shop/products/categories/:categoryId
 * @desc    Update a category
 * @access  Private (Shop)
 */
router.put(
  '/categories/:categoryId',
  strictLimiter,
  validate(validation.categoryIdParam, 'params'),
  validate(validation.updateCategory),
  productsController.updateCategory
);

/**
 * @route   DELETE /api/v1/shop/products/categories/:categoryId
 * @desc    Delete a category
 * @access  Private (Shop)
 */
router.delete(
  '/categories/:categoryId',
  strictLimiter,
  validate(validation.categoryIdParam, 'params'),
  productsController.deleteCategory
);

// ========================================
// BARCODE ROUTES (S-PRD-009, S-PRD-010, S-PRD-012)
// ========================================

/**
 * @route   GET /api/v1/shop/products/barcode/generate
 * @desc    Generate a new EAN-13 barcode with optional image
 * @query   format - Barcode format (ean13, ean8, upca, code128, code39)
 * @query   withImage - Include base64 image (default: true)
 * @query   scale - Image scale factor (default: 3)
 * @query   height - Bar height in mm (default: 10)
 * @query   includeText - Show text below barcode (default: true)
 * @access  Private (Shop)
 */
router.get(
  '/barcode/generate',
  generalLimiter,
  productsController.generateBarcode
);

/**
 * @route   GET /api/v1/shop/products/barcode/image/:barcode
 * @desc    Get barcode image for existing barcode
 * @query   format - Barcode format (ean13, ean8, upca, code128, code39)
 * @query   asImage - Return raw PNG instead of JSON (default: false)
 * @query   scale - Image scale factor (default: 3)
 * @query   height - Bar height in mm (default: 10)
 * @access  Private (Shop)
 */
router.get(
  '/barcode/image/:barcode',
  generalLimiter,
  validate(validation.barcodeParam, 'params'),
  productsController.getBarcodeImage
);

/**
 * @route   GET /api/v1/shop/products/barcode/validate/:barcode
 * @desc    Validate a barcode format and check digit
 * @query   format - Barcode format to validate against (default: ean13)
 * @access  Private (Shop)
 */
router.get(
  '/barcode/validate/:barcode',
  generalLimiter,
  validate(validation.barcodeParam, 'params'),
  productsController.validateBarcode
);

/**
 * @route   GET /api/v1/shop/products/barcode/:barcode
 * @desc    Lookup product by barcode (Scan to Add)
 * @access  Private (Shop)
 */
router.get(
  '/barcode/:barcode',
  generalLimiter,
  validate(validation.barcodeParam, 'params'),
  productsController.lookupByBarcode
);

// ========================================
// INVENTORY ROUTES (S-PRD-018, S-PRD-019, S-PRD-020)
// ========================================

/**
 * @route   GET /api/v1/shop/products/inventory/low-stock
 * @desc    Get low stock products
 * @access  Private (Shop)
 */
router.get(
  '/inventory/low-stock',
  generalLimiter,
  productsController.getLowStockProducts
);

/**
 * @route   GET /api/v1/shop/products/inventory/movements
 * @desc    Get inventory movements history
 * @access  Private (Shop)
 */
router.get(
  '/inventory/movements',
  generalLimiter,
  validate(validation.getInventoryMovementsQuery, 'query'),
  productsController.getInventoryMovements
);

/**
 * @route   POST /api/v1/shop/products/:productId/stock
 * @desc    Adjust product stock
 * @access  Private (Shop)
 */
router.post(
  '/:productId/stock',
  strictLimiter,
  validate(validation.productIdParam, 'params'),
  validate(validation.adjustStock),
  productsController.adjustStock
);

// ========================================
// PRODUCT ROUTES (S-PRD-001 to S-PRD-005, S-PRD-022, S-PRD-025)
// ========================================

/**
 * @route   GET /api/v1/shop/products
 * @desc    Get all products (View Catalog, Product Search)
 * @access  Private (Shop)
 */
router.get(
  '/',
  generalLimiter,
  validate(validation.getProductsQuery, 'query'),
  productsController.getProducts
);

/**
 * @route   POST /api/v1/shop/products
 * @desc    Create a new product (Add Product, Quick Add)
 * @access  Private (Shop)
 */
router.post(
  '/',
  strictLimiter,
  validate(validation.createProduct),
  productsController.createProduct
);

/**
 * @route   GET /api/v1/shop/products/:productId
 * @desc    Get product details
 * @access  Private (Shop)
 */
router.get(
  '/:productId',
  generalLimiter,
  validate(validation.productIdParam, 'params'),
  productsController.getProductDetails
);

/**
 * @route   PUT /api/v1/shop/products/:productId
 * @desc    Update a product (Edit Product, Set Price)
 * @access  Private (Shop)
 */
router.put(
  '/:productId',
  strictLimiter,
  validate(validation.productIdParam, 'params'),
  validate(validation.updateProduct),
  productsController.updateProduct
);

/**
 * @route   DELETE /api/v1/shop/products/:productId
 * @desc    Delete a product (soft delete)
 * @access  Private (Shop)
 */
router.delete(
  '/:productId',
  strictLimiter,
  validate(validation.productIdParam, 'params'),
  productsController.deleteProduct
);

/**
 * @route   POST /api/v1/shop/products/:productId/clone
 * @desc    Clone a product
 * @access  Private (Shop)
 */
router.post(
  '/:productId/clone',
  strictLimiter,
  validate(validation.productIdParam, 'params'),
  productsController.cloneProduct
);

module.exports = router;
