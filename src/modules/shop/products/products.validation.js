/**
 * Shop Products Validation
 * ========================
 * Joi validation schemas for product and inventory operations
 */

const Joi = require('joi');

// ========================================
// COMMON SCHEMAS
// ========================================

const productIdParam = Joi.object({
  productId: Joi.number().integer().positive().required()
});

const categoryIdParam = Joi.object({
  categoryId: Joi.number().integer().positive().required()
});

const barcodeParam = Joi.object({
  barcode: Joi.string().min(4).max(50).required()
});

// ========================================
// CATEGORY SCHEMAS
// ========================================

const createCategory = Joi.object({
  category_name: Joi.string().min(2).max(100).required(),
  parent_category_id: Joi.number().integer().positive().allow(null),
  description: Joi.string().max(500).allow('', null),
  image: Joi.string().max(255).allow('', null),
  sort_order: Joi.number().integer().min(0).default(0)
});

const updateCategory = Joi.object({
  category_name: Joi.string().min(2).max(100),
  parent_category_id: Joi.number().integer().positive().allow(null),
  description: Joi.string().max(500).allow('', null),
  image: Joi.string().max(255).allow('', null),
  sort_order: Joi.number().integer().min(0),
  is_active: Joi.boolean()
}).min(1);

const getCategoriesQuery = Joi.object({
  includeInactive: Joi.string().valid('true', 'false')
});

// ========================================
// PRODUCT SCHEMAS
// ========================================

const variantSchema = Joi.object({
  variant_name: Joi.string().min(1).max(50).required(),
  variant_value: Joi.string().min(1).max(100).required(),
  sku: Joi.string().max(50).allow('', null),
  barcode: Joi.string().max(50).allow('', null),
  additional_price: Joi.number().min(0).default(0),
  initial_stock: Joi.number().integer().min(0).default(0)
});

const createProduct = Joi.object({
  product_name: Joi.string().min(2).max(150).required(),
  category_id: Joi.number().integer().positive().allow(null),
  sku: Joi.string().max(50).allow('', null),
  barcode: Joi.string().max(50).allow('', null),
  barcode_type: Joi.string().valid('EAN13', 'UPC', 'CODE128', 'QR').default('EAN13'),
  description: Joi.string().max(2000).allow('', null),
  cost_price: Joi.number().min(0).allow(null),
  selling_price: Joi.number().min(0).required(),
  discount_price: Joi.number().min(0).allow(null),
  discount_percent: Joi.number().min(0).max(100).allow(null),
  unit: Joi.string().max(20).default('piece'),
  tax_rate: Joi.number().min(0).max(100).default(0),
  is_taxable: Joi.boolean().default(false),
  track_inventory: Joi.boolean().default(true),
  low_stock_threshold: Joi.number().integer().min(0).default(10),
  initial_stock: Joi.number().integer().min(0).default(0),
  variants: Joi.array().items(variantSchema).default([]),
  images: Joi.array().items(Joi.string().max(255)).default([])
});

const updateProduct = Joi.object({
  product_name: Joi.string().min(2).max(150),
  category_id: Joi.number().integer().positive().allow(null),
  sku: Joi.string().max(50).allow('', null),
  barcode: Joi.string().max(50).allow('', null),
  barcode_type: Joi.string().valid('EAN13', 'UPC', 'CODE128', 'QR'),
  description: Joi.string().max(2000).allow('', null),
  cost_price: Joi.number().min(0).allow(null),
  selling_price: Joi.number().min(0),
  discount_price: Joi.number().min(0).allow(null),
  discount_percent: Joi.number().min(0).max(100).allow(null),
  unit: Joi.string().max(20),
  tax_rate: Joi.number().min(0).max(100),
  is_taxable: Joi.boolean(),
  track_inventory: Joi.boolean(),
  low_stock_threshold: Joi.number().integer().min(0),
  is_active: Joi.boolean()
}).min(1);

const getProductsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().max(100).allow('', null),
  categoryId: Joi.number().integer().positive().allow(null),
  isActive: Joi.string().valid('true', 'false'),
  lowStock: Joi.string().valid('true', 'false'),
  sortBy: Joi.string().valid('created_at', 'product_name', 'selling_price', 'stock_quantity'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc')
});

// ========================================
// INVENTORY SCHEMAS
// ========================================

const adjustStock = Joi.object({
  variant_id: Joi.number().integer().positive().allow(null),
  adjustment: Joi.number().integer().not(0).required()
    .messages({
      'number.base': 'Adjustment must be a number',
      'any.invalid': 'Adjustment cannot be zero'
    }),
  reason: Joi.string().valid(
    'MANUAL', 'DAMAGE', 'LOST', 'RETURN', 'RESTOCK', 'CORRECTION', 'EXPIRED'
  ).default('MANUAL'),
  notes: Joi.string().max(500).allow('', null)
});

const getInventoryMovementsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  productId: Joi.number().integer().positive().allow(null),
  movementType: Joi.string().valid(
    'SALE', 'RETURN', 'RESTOCK', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'TRANSFER', 'DAMAGE', 'EXPIRED'
  )
});

// ========================================
// QUICK ADD SCHEMA (S-PRD-022)
// ========================================

const quickAddProduct = Joi.object({
  product_name: Joi.string().min(2).max(150).required(),
  selling_price: Joi.number().min(0).required(),
  barcode: Joi.string().max(50).allow('', null),
  initial_stock: Joi.number().integer().min(0).default(0)
});

module.exports = {
  // Params
  productIdParam,
  categoryIdParam,
  barcodeParam,
  // Categories
  createCategory,
  updateCategory,
  getCategoriesQuery,
  // Products
  createProduct,
  updateProduct,
  getProductsQuery,
  quickAddProduct,
  // Inventory
  adjustStock,
  getInventoryMovementsQuery
};
