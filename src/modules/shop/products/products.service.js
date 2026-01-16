/**
 * Shop Products Service
 * =====================
 * Business logic for shop product and inventory management
 * 
 * Features:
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
 * - S-PRD-011: Print Labels [M]
 * - S-PRD-012: Scan to Add [H]
 * - S-PRD-013: Bulk Import [M]
 * - S-PRD-014: Bulk Print [M]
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

const db = require('../../../config/database');
const ApiError = require('../../../utils/ApiError');
const bwipjs = require("bwip-js");

class ShopProductsService {
    /**
     * Generate unique product code
     * @param {string} shopId - Shop UUID
     * @returns {string} Product code
     */
    async generateProductCode(shopId) {
        const result = await db.query(
            `SELECT COUNT(*) FROM products WHERE shop_id = $1`,
            [shopId]
        );
        const count = parseInt(result.rows[0].count) + 1;
        return `PRD-${count.toString().padStart(6, "0")}`;
    }

    /**
     * Calculate EAN-13 check digit
     * @param {string} digits - First 12 digits
     * @returns {number} Check digit
     */
    calculateEAN13CheckDigit(digits) {
        let sum = 0;
        for (let i = 0; i < 12; i++) {
            const digit = parseInt(digits[i]);
            sum += i % 2 === 0 ? digit : digit * 3;
        }
        const checkDigit = (10 - (sum % 10)) % 10;
        return checkDigit;
    }

    /**
     * Validate EAN-13 barcode
     * @param {string} barcode - 13-digit barcode
     * @returns {boolean} Is valid
     */
    validateEAN13(barcode) {
        if (!/^\d{13}$/.test(barcode)) return false;
        const checkDigit = this.calculateEAN13CheckDigit(
            barcode.substring(0, 12)
        );
        return checkDigit === parseInt(barcode[12]);
    }

    /**
     * Generate EAN-13 barcode for product
     * S-PRD-009: Generate Barcode
     * Uses country code 880 (Bangladesh) + shop-specific prefix
     * @param {string} shopId - Shop UUID
     * @returns {object} Barcode string and metadata
     */
    async generateBarcode(shopId) {
        // Bangladesh country code: 880
        const countryCode = "880";

        // Get shop's product count for unique numbering
        const result = await db.query(
            `SELECT COUNT(*) FROM products WHERE shop_id = $1`,
            [shopId]
        );
        const productCount = parseInt(result.rows[0].count) + 1;

        // Generate 9-digit product identifier
        // Format: 4-digit shop hash + 5-digit product number
        const shopHash = Math.abs(this.hashCode(shopId)) % 10000;
        const productNum = productCount % 100000;
        const productId =
            shopHash.toString().padStart(4, "0") +
            productNum.toString().padStart(5, "0");

        // First 12 digits
        const first12 = countryCode + productId;

        // Calculate check digit
        const checkDigit = this.calculateEAN13CheckDigit(first12);

        // Complete EAN-13 barcode
        const barcode = first12 + checkDigit;

        return barcode;
    }

    /**
     * Generate barcode image as base64 PNG
     * @param {string} barcode - Barcode string
     * @param {object} options - Image options
     * @returns {object} Barcode image data
     */
    async generateBarcodeImage(barcode, options = {}) {
        const {
            format = "ean13", // ean13, ean8, upca, code128, code39, qrcode
            scale = 3, // Scale factor
            height = 10, // Bar height in mm
            includeText = true, // Show barcode text below
            textXAlign = "center", // Text alignment
            textSize = 10, // Text font size
        } = options;

        try {
            // Determine barcode type based on format
            const bcid = this.getBarcodeType(format);

            const png = await bwipjs.toBuffer({
                bcid: bcid,
                text: barcode,
                scale: scale,
                height: height,
                includetext: includeText,
                textxalign: textXAlign,
                textsize: textSize,
                backgroundcolor: "ffffff",
            });

            const base64 = png.toString("base64");
            const dataUrl = `data:image/png;base64,${base64}`;

            return {
                barcode,
                format,
                image: {
                    base64,
                    dataUrl,
                    mimeType: "image/png",
                    buffer: png,
                },
                isValid:
                    format === "ean13" ? this.validateEAN13(barcode) : true,
            };
        } catch (error) {
            throw new ApiError(
                500,
                `Failed to generate barcode image: ${error.message}`
            );
        }
    }

    /**
     * Get bwip-js barcode type identifier
     * @param {string} format - User-friendly format name
     * @returns {string} bwip-js bcid
     */
    getBarcodeType(format) {
        const types = {
            ean13: "ean13",
            ean8: "ean8",
            upca: "upca",
            upce: "upce",
            code128: "code128",
            code39: "code39",
            code93: "code93",
            itf14: "itf14",
            qrcode: "qrcode",
            datamatrix: "datamatrix",
            pdf417: "pdf417",
        };
        return types[format.toLowerCase()] || "ean13";
    }

    /**
     * Simple hash function for shop ID
     * @param {string} str - String to hash
     * @returns {number} Hash code
     */
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash = hash & hash;
        }
        return hash;
    }

    /**
     * Lookup product by barcode
     * S-PRD-012: Scan to Add
     * @param {string} shopId - Shop UUID
     * @param {string} barcode - Barcode to lookup
     * @returns {object} Product data or null
     */
    async lookupByBarcode(shopId, barcode) {
        const result = await db.query(
            `SELECT 
        p.id, p.product_name, p.barcode, p.selling_price, 
        p.stock_quantity, p.unit, p.is_active,
        pc.category_name
      FROM products p
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      WHERE p.shop_id = $1 AND p.barcode = $2`,
            [shopId, barcode]
        );

        if (result.rows.length === 0) {
            // Check in variants
            const variantResult = await db.query(
                `SELECT 
          pv.id as variant_id, pv.variant_name, pv.barcode, pv.price, pv.stock_quantity,
          p.id as product_id, p.product_name
        FROM product_variants pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.shop_id = $1 AND pv.barcode = $2`,
                [shopId, barcode]
            );

            if (variantResult.rows.length === 0) {
                return {found: false, product: null};
            }

            return {
                found: true,
                type: "variant",
                product: variantResult.rows[0],
            };
        }

        return {found: true, type: "product", product: result.rows[0]};
    }

    /**
     * Generate and get barcode with image for new product
     * @param {string} shopId - Shop UUID
     * @param {object} options - Barcode options
     * @returns {object} Barcode data with image
     */
    async generateBarcodeWithImage(shopId, options = {}) {
        const barcode = await this.generateBarcode(shopId);
        const imageData = await this.generateBarcodeImage(barcode, options);
        return imageData;
    }

    /**
     * Generate barcode image for existing barcode
     * @param {string} barcode - Existing barcode string
     * @param {string} format - Barcode format
     * @param {object} options - Image options
     * @returns {object} Barcode image data
     */
    async getBarcodeImage(barcode, format = "ean13", options = {}) {
        return await this.generateBarcodeImage(barcode, {...options, format});
    }

    /**
     * Validate barcode based on format
     * @param {string} barcode - Barcode string
     * @param {string} format - Barcode format
     * @returns {object} Validation result
     */
    validateBarcode(barcode, format = "ean13") {
        const validations = {
            ean13: () => {
                if (!/^\d{13}$/.test(barcode)) {
                    return {
                        valid: false,
                        error: "EAN-13 must be exactly 13 digits",
                    };
                }
                if (!this.validateEAN13(barcode)) {
                    return {valid: false, error: "Invalid EAN-13 check digit"};
                }
                return {valid: true};
            },
            ean8: () => {
                if (!/^\d{8}$/.test(barcode)) {
                    return {
                        valid: false,
                        error: "EAN-8 must be exactly 8 digits",
                    };
                }
                return {valid: true};
            },
            upca: () => {
                if (!/^\d{12}$/.test(barcode)) {
                    return {
                        valid: false,
                        error: "UPC-A must be exactly 12 digits",
                    };
                }
                return {valid: true};
            },
            code128: () => {
                if (barcode.length === 0 || barcode.length > 48) {
                    return {
                        valid: false,
                        error: "Code128 must be 1-48 characters",
                    };
                }
                return {valid: true};
            },
            code39: () => {
                if (!/^[A-Z0-9\-\.\ \$\/\+\%]+$/i.test(barcode)) {
                    return {
                        valid: false,
                        error: "Code39 contains invalid characters",
                    };
                }
                return {valid: true};
            },
        };

        const validator = validations[format.toLowerCase()];
        if (!validator) {
            return {
                valid: true,
                warning: "Unknown format, skipping validation",
            };
        }

        return validator();
    }

    // ========================================
    // CATEGORY MANAGEMENT
    // ========================================

    /**
     * Get all categories for a shop
     * S-PRD-006: Categories
     * @param {string} shopId - Shop UUID
     * @param {boolean} includeInactive - Include inactive categories
     * @returns {Array} Categories list
     */
    async getCategories(shopId, includeInactive = false) {
        let query = `
      SELECT 
        pc.id, pc.category_name, pc.parent_category_id, pc.description,
        pc.image, pc.sort_order, pc.is_active, pc.created_at,
        parent.category_name as parent_category_name,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = pc.id AND p.is_active = true) as product_count
      FROM product_categories pc
      LEFT JOIN product_categories parent ON parent.id = pc.parent_category_id
      WHERE pc.shop_id = $1
    `;

        if (!includeInactive) {
            query += ` AND pc.is_active = true`;
        }

        query += ` ORDER BY pc.sort_order, pc.category_name`;

        const result = await db.query(query, [shopId]);

        // Build tree structure
        const categories = result.rows;
        const categoryMap = new Map();
        const rootCategories = [];

        categories.forEach((cat) => {
            cat.children = [];
            categoryMap.set(cat.id, cat);
        });

        categories.forEach((cat) => {
            if (cat.parent_category_id) {
                const parent = categoryMap.get(cat.parent_category_id);
                if (parent) {
                    parent.children.push(cat);
                }
            } else {
                rootCategories.push(cat);
            }
        });

        return {
            categories: rootCategories,
            total: categories.length,
        };
    }

    /**
     * Create a new category
     * @param {string} shopId - Shop UUID
     * @param {Object} categoryData - Category information
     * @returns {Object} Created category
     */
    async createCategory(shopId, categoryData) {
        const {
            category_name,
            parent_category_id,
            description,
            image,
            sort_order,
        } = categoryData;

        // Check for duplicate name
        const duplicate = await db.query(
            `SELECT id FROM product_categories 
       WHERE shop_id = $1 AND LOWER(category_name) = LOWER($2) AND parent_category_id IS NOT DISTINCT FROM $3`,
            [shopId, category_name, parent_category_id || null]
        );

        if (duplicate.rows[0]) {
            throw new ApiError(400, "Category with this name already exists");
        }

        // Validate parent category
        if (parent_category_id) {
            const parentCheck = await db.query(
                `SELECT id FROM product_categories WHERE id = $1 AND shop_id = $2`,
                [parent_category_id, shopId]
            );
            if (!parentCheck.rows[0]) {
                throw new ApiError(404, "Parent category not found");
            }
        }

        const result = await db.query(
            `INSERT INTO product_categories (shop_id, category_name, parent_category_id, description, image, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [
                shopId,
                category_name,
                parent_category_id || null,
                description,
                image,
                sort_order || 0,
            ]
        );

        return result.rows[0];
    }

    /**
     * Update a category
     * @param {string} shopId - Shop UUID
     * @param {number} categoryId - Category ID
     * @param {Object} updateData - Update information
     * @returns {Object} Updated category
     */
    async updateCategory(shopId, categoryId, updateData) {
        const {
            category_name,
            parent_category_id,
            description,
            image,
            sort_order,
            is_active,
        } = updateData;

        // Check category exists
        const existing = await db.query(
            `SELECT * FROM product_categories WHERE id = $1 AND shop_id = $2`,
            [categoryId, shopId]
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Category not found");
        }

        // Check for circular reference
        if (parent_category_id && parent_category_id === categoryId) {
            throw new ApiError(400, "Category cannot be its own parent");
        }

        // Build update query
        const updates = [];
        const params = [];
        let paramCount = 0;

        if (category_name !== undefined) {
            paramCount++;
            updates.push(`category_name = $${paramCount}`);
            params.push(category_name);
        }

        if (parent_category_id !== undefined) {
            paramCount++;
            updates.push(`parent_category_id = $${paramCount}`);
            params.push(parent_category_id || null);
        }

        if (description !== undefined) {
            paramCount++;
            updates.push(`description = $${paramCount}`);
            params.push(description);
        }

        if (image !== undefined) {
            paramCount++;
            updates.push(`image = $${paramCount}`);
            params.push(image);
        }

        if (sort_order !== undefined) {
            paramCount++;
            updates.push(`sort_order = $${paramCount}`);
            params.push(sort_order);
        }

        if (is_active !== undefined) {
            paramCount++;
            updates.push(`is_active = $${paramCount}`);
            params.push(is_active);
        }

        if (updates.length === 0) {
            return existing.rows[0];
        }

        updates.push("updated_at = NOW()");
        params.push(categoryId, shopId);

        const result = await db.query(
            `UPDATE product_categories SET ${updates.join(", ")}
       WHERE id = $${paramCount + 1} AND shop_id = $${paramCount + 2}
       RETURNING *`,
            params
        );

        return result.rows[0];
    }

    /**
     * Delete a category
     * @param {string} shopId - Shop UUID
     * @param {number} categoryId - Category ID
     * @returns {boolean} Success
     */
    async deleteCategory(shopId, categoryId) {
        // Check for products using this category
        const productsCheck = await db.query(
            `SELECT COUNT(*) FROM products WHERE category_id = $1 AND shop_id = $2`,
            [categoryId, shopId]
        );

        if (parseInt(productsCheck.rows[0].count) > 0) {
            throw new ApiError(
                400,
                "Cannot delete category with products. Move products first."
            );
        }

        // Check for child categories
        const childCheck = await db.query(
            `SELECT COUNT(*) FROM product_categories WHERE parent_category_id = $1`,
            [categoryId]
        );

        if (parseInt(childCheck.rows[0].count) > 0) {
            throw new ApiError(
                400,
                "Cannot delete category with subcategories"
            );
        }

        await db.query(
            `DELETE FROM product_categories WHERE id = $1 AND shop_id = $2`,
            [categoryId, shopId]
        );

        return true;
    }

    // ========================================
    // PRODUCT MANAGEMENT
    // ========================================

    /**
     * Get all products for a shop
     * S-PRD-004: View Catalog
     * S-PRD-005: Product Search
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Paginated products
     */
    async getProducts(shopId, options = {}) {
        const {
            page = 1,
            limit = 20,
            search = "",
            categoryId = null,
            isActive = null,
            lowStock = false,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [shopId];
        let paramCount = 1;
        let whereConditions = ["p.shop_id = $1"];

        // Search filter
        if (search) {
            paramCount++;
            whereConditions.push(`(
        p.product_name ILIKE $${paramCount} OR
        p.product_code ILIKE $${paramCount} OR
        p.sku ILIKE $${paramCount} OR
        p.barcode ILIKE $${paramCount}
      )`);
            params.push(`%${search}%`);
        }

        // Category filter
        if (categoryId) {
            paramCount++;
            whereConditions.push(`p.category_id = $${paramCount}`);
            params.push(categoryId);
        }

        // Active filter
        if (isActive !== null) {
            whereConditions.push(`p.is_active = ${isActive}`);
        }

        // Low stock filter
        if (lowStock) {
            whereConditions.push(`
        EXISTS (
          SELECT 1 FROM inventory i 
          WHERE i.product_id = p.id 
          AND i.stock_quantity <= p.low_stock_threshold
        )
      `);
        }

        // Validate sort
        const validSortFields = [
            "created_at",
            "product_name",
            "selling_price",
            "stock_quantity",
        ];
        const safeSort = validSortFields.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const whereClause = whereConditions.join(" AND ");

        // Get total count
        const countResult = await db.query(
            `SELECT COUNT(*) FROM products p WHERE ${whereClause}`,
            params
        );
        const totalItems = parseInt(countResult.rows[0].count);

        // Get products with inventory and images
        const productsResult = await db.query(
            `SELECT 
        p.id, p.product_code, p.product_name, p.sku, p.barcode,
        p.barcode_type, p.description, p.cost_price, p.selling_price,
        p.discount_price, p.discount_percent, p.unit, p.tax_rate,
        p.is_taxable, p.track_inventory, p.low_stock_threshold,
        p.is_active, p.created_at, p.updated_at,
        pc.id as category_id, pc.category_name,
        (SELECT image_path FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = true LIMIT 1) as primary_image,
        COALESCE(
          (SELECT SUM(stock_quantity) FROM inventory i WHERE i.product_id = p.id), 0
        ) as stock_quantity,
        (SELECT COUNT(*) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true) as variant_count
      FROM products p
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      WHERE ${whereClause}
      ORDER BY p.${safeSort} ${safeOrder}
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
            [...params, limit, offset]
        );

        return {
            products: productsResult.rows.map((p) => ({
                ...p,
                cost_price: parseFloat(p.cost_price || 0),
                selling_price: parseFloat(p.selling_price),
                discount_price: parseFloat(p.discount_price || 0),
                discount_percent: parseFloat(p.discount_percent || 0),
                stock_quantity: parseInt(p.stock_quantity),
                variant_count: parseInt(p.variant_count),
                is_low_stock:
                    parseInt(p.stock_quantity) <= (p.low_stock_threshold || 10),
            })),
            pagination: {
                page,
                limit,
                totalItems,
                totalPages: Math.ceil(totalItems / limit),
                hasNext: page * limit < totalItems,
                hasPrev: page > 1,
            },
        };
    }

    /**
     * Get product details
     * @param {string} shopId - Shop UUID
     * @param {number} productId - Product ID
     * @returns {Object} Product details
     */
    async getProductDetails(shopId, productId) {
        // Get product
        const productResult = await db.query(
            `SELECT 
        p.*,
        pc.category_name
      FROM products p
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      WHERE p.id = $1 AND p.shop_id = $2`,
            [productId, shopId]
        );

        if (!productResult.rows[0]) {
            throw new ApiError(404, "Product not found");
        }

        const product = productResult.rows[0];

        // Get images
        const imagesResult = await db.query(
            `SELECT id, image_path, is_primary, sort_order
       FROM product_images WHERE product_id = $1
       ORDER BY is_primary DESC, sort_order`,
            [productId]
        );

        // Get variants
        const variantsResult = await db.query(
            `SELECT 
        pv.id, pv.variant_name, pv.variant_value, pv.sku, pv.barcode,
        pv.additional_price, pv.is_active,
        COALESCE((SELECT SUM(stock_quantity) FROM inventory i WHERE i.variant_id = pv.id), 0) as stock_quantity
      FROM product_variants pv
      WHERE pv.product_id = $1
      ORDER BY pv.variant_name`,
            [productId]
        );

        // Get inventory
        const inventoryResult = await db.query(
            `SELECT 
        i.id, i.stock_quantity, i.reserved_quantity, i.available_quantity,
        i.last_restock_date, i.last_restock_quantity,
        pv.variant_name, pv.variant_value
      FROM inventory i
      LEFT JOIN product_variants pv ON pv.id = i.variant_id
      WHERE i.product_id = $1 AND i.shop_id = $2`,
            [productId, shopId]
        );

        return {
            ...product,
            cost_price: parseFloat(product.cost_price || 0),
            selling_price: parseFloat(product.selling_price),
            discount_price: parseFloat(product.discount_price || 0),
            tax_rate: parseFloat(product.tax_rate || 0),
            images: imagesResult.rows,
            variants: variantsResult.rows.map((v) => ({
                ...v,
                additional_price: parseFloat(v.additional_price),
                stock_quantity: parseInt(v.stock_quantity),
            })),
            inventory: inventoryResult.rows.map((i) => ({
                ...i,
                stock_quantity: parseInt(i.stock_quantity),
                reserved_quantity: parseInt(i.reserved_quantity || 0),
                available_quantity: parseInt(
                    i.available_quantity || i.stock_quantity
                ),
            })),
            total_stock: inventoryResult.rows.reduce(
                (sum, i) => sum + parseInt(i.stock_quantity),
                0
            ),
        };
    }

    /**
     * Create a new product
     * S-PRD-001: Add Product
     * S-PRD-022: Quick Add
     * @param {string} shopId - Shop UUID
     * @param {Object} productData - Product information
     * @returns {Object} Created product
     */
    async createProduct(shopId, productData) {
        const {
            product_name,
            category_id,
            sku,
            barcode,
            barcode_type = "EAN13",
            description,
            cost_price,
            selling_price,
            discount_price,
            discount_percent,
            unit = "piece",
            tax_rate = 0,
            is_taxable = false,
            track_inventory = true,
            low_stock_threshold = 10,
            initial_stock = 0,
            variants = [],
            images = [],
        } = productData;

        // Generate product code
        const productCode = await this.generateProductCode(shopId);

        // Generate barcode if not provided
        let finalBarcode = barcode;
        if (!finalBarcode) {
            finalBarcode = await this.generateBarcode(shopId);
        } else {
            // Check barcode uniqueness
            const barcodeCheck = await db.query(
                `SELECT id FROM products WHERE shop_id = $1 AND barcode = $2`,
                [shopId, barcode]
            );
            if (barcodeCheck.rows[0]) {
                throw new ApiError(400, "Barcode already exists");
            }
        }

        // Check SKU uniqueness if provided
        if (sku) {
            const skuCheck = await db.query(
                `SELECT id FROM products WHERE shop_id = $1 AND sku = $2`,
                [shopId, sku]
            );
            if (skuCheck.rows[0]) {
                throw new ApiError(400, "SKU already exists");
            }
        }

        // Validate category
        if (category_id) {
            const categoryCheck = await db.query(
                `SELECT id FROM product_categories WHERE id = $1 AND shop_id = $2`,
                [category_id, shopId]
            );
            if (!categoryCheck.rows[0]) {
                throw new ApiError(404, "Category not found");
            }
        }

        const client = await db.pool.connect();
        try {
            await client.query("BEGIN");

            // Create product
            const productResult = await client.query(
                `INSERT INTO products (
          shop_id, product_code, product_name, category_id, sku, barcode,
          barcode_type, description, cost_price, selling_price, discount_price,
          discount_percent, unit, tax_rate, is_taxable, track_inventory, low_stock_threshold
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *`,
                [
                    shopId,
                    productCode,
                    product_name,
                    category_id || null,
                    sku || null,
                    finalBarcode,
                    barcode_type,
                    description,
                    cost_price || null,
                    selling_price,
                    discount_price || null,
                    discount_percent || null,
                    unit,
                    tax_rate,
                    is_taxable,
                    track_inventory,
                    low_stock_threshold,
                ]
            );

            const product = productResult.rows[0];

            // Create initial inventory if tracking
            if (track_inventory) {
                await client.query(
                    `INSERT INTO inventory (shop_id, product_id, stock_quantity, available_quantity, last_restock_date, last_restock_quantity)
           VALUES ($1, $2, $3, $3, NOW(), $3)`,
                    [shopId, product.id, initial_stock]
                );

                // Record initial stock movement
                if (initial_stock > 0) {
                    const inventoryResult = await client.query(
                        `SELECT id FROM inventory WHERE shop_id = $1 AND product_id = $2`,
                        [shopId, product.id]
                    );

                    await client.query(
                        `INSERT INTO inventory_movements (
              inventory_id, product_id, shop_id, movement_type, quantity,
              quantity_before, quantity_after, reference_type, notes
            ) VALUES ($1, $2, $3, 'RESTOCK', $4, 0, $4, 'INITIAL', 'Initial stock')`,
                        [
                            inventoryResult.rows[0].id,
                            product.id,
                            shopId,
                            initial_stock,
                        ]
                    );
                }
            }

            // Create variants if provided
            for (const variant of variants) {
                const variantBarcode =
                    variant.barcode || (await this.generateBarcode(shopId));

                const variantResult = await client.query(
                    `INSERT INTO product_variants (product_id, variant_name, variant_value, sku, barcode, additional_price)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
                    [
                        product.id,
                        variant.variant_name,
                        variant.variant_value,
                        variant.sku || null,
                        variantBarcode,
                        variant.additional_price || 0,
                    ]
                );

                // Create variant inventory
                if (track_inventory) {
                    await client.query(
                        `INSERT INTO inventory (shop_id, product_id, variant_id, stock_quantity, available_quantity)
             VALUES ($1, $2, $3, $4, $4)`,
                        [
                            shopId,
                            product.id,
                            variantResult.rows[0].id,
                            variant.initial_stock || 0,
                        ]
                    );
                }
            }

            // Add images if provided
            for (let i = 0; i < images.length; i++) {
                await client.query(
                    `INSERT INTO product_images (product_id, image_path, is_primary, sort_order)
           VALUES ($1, $2, $3, $4)`,
                    [product.id, images[i], i === 0, i]
                );
            }

            await client.query("COMMIT");

            return this.getProductDetails(shopId, product.id);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Update a product
     * S-PRD-002: Edit Product
     * S-PRD-016: Set Price
     * @param {string} shopId - Shop UUID
     * @param {number} productId - Product ID
     * @param {Object} updateData - Update information
     * @returns {Object} Updated product
     */
    async updateProduct(shopId, productId, updateData) {
        // Check product exists
        const existing = await db.query(
            `SELECT * FROM products WHERE id = $1 AND shop_id = $2`,
            [productId, shopId]
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Product not found");
        }

        const allowedFields = [
            "product_name",
            "category_id",
            "sku",
            "barcode",
            "barcode_type",
            "description",
            "cost_price",
            "selling_price",
            "discount_price",
            "discount_percent",
            "unit",
            "tax_rate",
            "is_taxable",
            "track_inventory",
            "low_stock_threshold",
            "is_active",
        ];

        const updates = [];
        const params = [];
        let paramCount = 0;

        for (const field of allowedFields) {
            if (updateData[field] !== undefined) {
                paramCount++;
                updates.push(`${field} = $${paramCount}`);
                params.push(updateData[field]);
            }
        }

        if (updates.length === 0) {
            return this.getProductDetails(shopId, productId);
        }

        // Check SKU/barcode uniqueness if changed
        if (updateData.sku && updateData.sku !== existing.rows[0].sku) {
            const skuCheck = await db.query(
                `SELECT id FROM products WHERE shop_id = $1 AND sku = $2 AND id != $3`,
                [shopId, updateData.sku, productId]
            );
            if (skuCheck.rows[0]) {
                throw new ApiError(400, "SKU already exists");
            }
        }

        if (
            updateData.barcode &&
            updateData.barcode !== existing.rows[0].barcode
        ) {
            const barcodeCheck = await db.query(
                `SELECT id FROM products WHERE shop_id = $1 AND barcode = $2 AND id != $3`,
                [shopId, updateData.barcode, productId]
            );
            if (barcodeCheck.rows[0]) {
                throw new ApiError(400, "Barcode already exists");
            }
        }

        updates.push("updated_at = NOW()");
        params.push(productId, shopId);

        await db.query(
            `UPDATE products SET ${updates.join(", ")}
       WHERE id = $${paramCount + 1} AND shop_id = $${paramCount + 2}`,
            params
        );

        return this.getProductDetails(shopId, productId);
    }

    /**
     * Delete a product (soft delete)
     * S-PRD-003: Delete Product
     * @param {string} shopId - Shop UUID
     * @param {number} productId - Product ID
     * @returns {boolean} Success
     */
    async deleteProduct(shopId, productId) {
        // Check for active dues using this product
        const dueCheck = await db.query(
            `SELECT COUNT(*) FROM due_items di
       JOIN dues d ON d.id = di.due_id
       WHERE di.product_id = $1 AND d.status NOT IN ('PAID', 'CANCELLED')`,
            [productId]
        );

        if (parseInt(dueCheck.rows[0].count) > 0) {
            throw new ApiError(400, "Cannot delete product with active dues");
        }

        // Soft delete - set is_active to false
        await db.query(
            `UPDATE products SET is_active = false, updated_at = NOW()
       WHERE id = $1 AND shop_id = $2`,
            [productId, shopId]
        );

        return true;
    }

    /**
     * Clone a product
     * S-PRD-025: Clone Product
     * @param {string} shopId - Shop UUID
     * @param {number} productId - Product ID to clone
     * @returns {Object} Cloned product
     */
    async cloneProduct(shopId, productId) {
        const product = await this.getProductDetails(shopId, productId);

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        const cloneData = {
            product_name: `${product.product_name} (Copy)`,
            category_id: product.category_id,
            description: product.description,
            cost_price: product.cost_price,
            selling_price: product.selling_price,
            discount_price: product.discount_price,
            discount_percent: product.discount_percent,
            unit: product.unit,
            tax_rate: product.tax_rate,
            is_taxable: product.is_taxable,
            track_inventory: product.track_inventory,
            low_stock_threshold: product.low_stock_threshold,
            initial_stock: 0,
            variants: product.variants.map((v) => ({
                variant_name: v.variant_name,
                variant_value: v.variant_value,
                additional_price: v.additional_price,
                initial_stock: 0,
            })),
        };

        return this.createProduct(shopId, cloneData);
    }

    // ========================================
    // INVENTORY MANAGEMENT
    // ========================================

    /**
     * Adjust stock quantity
     * S-PRD-018: Stock Qty
     * S-PRD-020: Stock Adjust
     * @param {string} shopId - Shop UUID
     * @param {number} productId - Product ID
     * @param {Object} adjustData - Adjustment info
     * @returns {Object} Updated inventory
     */
    async adjustStock(shopId, productId, adjustData) {
        const {variant_id, adjustment, reason, notes} = adjustData;

        // Get current inventory
        let inventoryQuery = `
      SELECT i.* FROM inventory i
      WHERE i.shop_id = $1 AND i.product_id = $2
    `;
        const inventoryParams = [shopId, productId];

        if (variant_id) {
            inventoryQuery += ` AND i.variant_id = $3`;
            inventoryParams.push(variant_id);
        } else {
            inventoryQuery += ` AND i.variant_id IS NULL`;
        }

        const inventoryResult = await db.query(inventoryQuery, inventoryParams);

        if (!inventoryResult.rows[0]) {
            throw new ApiError(404, "Inventory record not found");
        }

        const inventory = inventoryResult.rows[0];
        const currentQty = parseInt(inventory.stock_quantity);
        const newQty = currentQty + adjustment;

        if (newQty < 0) {
            throw new ApiError(400, "Cannot reduce stock below 0");
        }

        const movementType =
            adjustment > 0 ? "ADJUSTMENT_IN" : "ADJUSTMENT_OUT";

        const client = await db.pool.connect();
        try {
            await client.query("BEGIN");

            // Update inventory
            await client.query(
                `UPDATE inventory SET
          stock_quantity = $1,
          available_quantity = $1 - COALESCE(reserved_quantity, 0),
          updated_at = NOW()
        WHERE id = $2`,
                [newQty, inventory.id]
            );

            // Record movement
            await client.query(
                `INSERT INTO inventory_movements (
          inventory_id, product_id, shop_id, movement_type, quantity,
          quantity_before, quantity_after, reference_type, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                [
                    inventory.id,
                    productId,
                    shopId,
                    movementType,
                    Math.abs(adjustment),
                    currentQty,
                    newQty,
                    reason || "MANUAL",
                    notes,
                ]
            );

            await client.query("COMMIT");

            return {
                product_id: productId,
                variant_id: variant_id || null,
                previous_quantity: currentQty,
                adjustment,
                new_quantity: newQty,
                movement_type: movementType,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get low stock products
     * S-PRD-019: Low Stock Alert
     * @param {string} shopId - Shop UUID
     * @returns {Array} Low stock products
     */
    async getLowStockProducts(shopId) {
        const result = await db.query(
            `SELECT 
        p.id, p.product_code, p.product_name, p.barcode, p.low_stock_threshold,
        p.selling_price, p.is_active,
        COALESCE(SUM(i.stock_quantity), 0) as stock_quantity
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      WHERE p.shop_id = $1 AND p.track_inventory = true AND p.is_active = true
      GROUP BY p.id
      HAVING COALESCE(SUM(i.stock_quantity), 0) <= p.low_stock_threshold
      ORDER BY COALESCE(SUM(i.stock_quantity), 0) ASC`,
            [shopId]
        );

        return {
            products: result.rows.map((p) => ({
                ...p,
                selling_price: parseFloat(p.selling_price),
                stock_quantity: parseInt(p.stock_quantity),
                shortage: p.low_stock_threshold - parseInt(p.stock_quantity),
            })),
            total: result.rows.length,
        };
    }

    /**
     * Get inventory movements history
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Paginated movements
     */
    async getInventoryMovements(shopId, options = {}) {
        const {
            page = 1,
            limit = 20,
            productId = null,
            movementType = null,
        } = options;
        const offset = (page - 1) * limit;
        const params = [shopId];
        let paramCount = 1;
        let whereConditions = ["im.shop_id = $1"];

        if (productId) {
            paramCount++;
            whereConditions.push(`im.product_id = $${paramCount}`);
            params.push(productId);
        }

        if (movementType) {
            paramCount++;
            whereConditions.push(`im.movement_type = $${paramCount}`);
            params.push(movementType);
        }

        const whereClause = whereConditions.join(" AND ");

        const countResult = await db.query(
            `SELECT COUNT(*) FROM inventory_movements im WHERE ${whereClause}`,
            params
        );
        const totalItems = parseInt(countResult.rows[0].count);

        const movementsResult = await db.query(
            `SELECT 
        im.id, im.movement_type, im.quantity, im.quantity_before, im.quantity_after,
        im.reference_type, im.notes, im.created_at,
        p.product_name, p.barcode
      FROM inventory_movements im
      JOIN products p ON p.id = im.product_id
      WHERE ${whereClause}
      ORDER BY im.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
            [...params, limit, offset]
        );

        return {
            movements: movementsResult.rows,
            pagination: {
                page,
                limit,
                totalItems,
                totalPages: Math.ceil(totalItems / limit),
            },
        };
    }

    /**
     * Lookup product by barcode
     * S-PRD-012: Scan to Add
     * @param {string} shopId - Shop UUID
     * @param {string} barcode - Barcode to search
     * @returns {Object} Product or variant
     */
    async lookupByBarcode(shopId, barcode) {
        // Check products
        const productResult = await db.query(
            `SELECT 
        p.id, p.product_code, p.product_name, p.barcode, p.sku,
        p.selling_price, p.discount_price, p.unit, p.is_active,
        COALESCE((SELECT SUM(stock_quantity) FROM inventory i WHERE i.product_id = p.id), 0) as stock_quantity
      FROM products p
      WHERE p.shop_id = $1 AND p.barcode = $2`,
            [shopId, barcode]
        );

        if (productResult.rows[0]) {
            return {
                type: "product",
                ...productResult.rows[0],
                selling_price: parseFloat(productResult.rows[0].selling_price),
                stock_quantity: parseInt(productResult.rows[0].stock_quantity),
            };
        }

        // Check variants
        const variantResult = await db.query(
            `SELECT 
        pv.id as variant_id, pv.variant_name, pv.variant_value, pv.barcode,
        pv.additional_price,
        p.id as product_id, p.product_name, p.selling_price, p.unit,
        COALESCE((SELECT stock_quantity FROM inventory i WHERE i.variant_id = pv.id), 0) as stock_quantity
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE p.shop_id = $1 AND pv.barcode = $2 AND pv.is_active = true`,
            [shopId, barcode]
        );

        if (variantResult.rows[0]) {
            const v = variantResult.rows[0];
            return {
                type: "variant",
                product_id: v.product_id,
                variant_id: v.variant_id,
                product_name: `${v.product_name} (${v.variant_value})`,
                barcode: v.barcode,
                selling_price:
                    parseFloat(v.selling_price) +
                    parseFloat(v.additional_price),
                unit: v.unit,
                stock_quantity: parseInt(v.stock_quantity),
            };
        }

        throw new ApiError(404, "Product not found with this barcode");
    }

    /**
     * Get products dashboard
     * @param {string} shopId - Shop UUID
     * @returns {Object} Dashboard stats
     */
    async getDashboard(shopId) {
        // Product stats
        const productStats = await db.query(
            `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE is_active = true) as active_products,
        COUNT(*) FILTER (WHERE is_active = false) as inactive_products
      FROM products WHERE shop_id = $1`,
            [shopId]
        );

        // Category stats
        const categoryStats = await db.query(
            `SELECT COUNT(*) as total_categories
       FROM product_categories WHERE shop_id = $1 AND is_active = true`,
            [shopId]
        );

        // Inventory stats
        const inventoryStats = await db.query(
            `SELECT 
        COALESCE(SUM(i.stock_quantity), 0) as total_stock,
        COALESCE(SUM(i.stock_quantity * p.cost_price), 0) as inventory_value,
        COUNT(DISTINCT p.id) FILTER (WHERE i.stock_quantity <= p.low_stock_threshold) as low_stock_count
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      WHERE p.shop_id = $1 AND p.is_active = true AND p.track_inventory = true`,
            [shopId]
        );

        // Recent movements
        const recentMovements = await db.query(
            `SELECT 
        im.id, im.movement_type, im.quantity, im.created_at,
        p.product_name
      FROM inventory_movements im
      JOIN products p ON p.id = im.product_id
      WHERE im.shop_id = $1
      ORDER BY im.created_at DESC
      LIMIT 5`,
            [shopId]
        );

        // Top selling products (from due_items)
        const topProducts = await db.query(
            `SELECT 
        p.id, p.product_name, p.selling_price,
        SUM(di.quantity) as total_sold,
        SUM(di.total_price) as total_revenue
      FROM products p
      JOIN due_items di ON di.product_id = p.id
      JOIN dues d ON d.id = di.due_id AND d.shop_id = $1
      WHERE d.created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 5`,
            [shopId]
        );

        const pStats = productStats.rows[0];
        const iStats = inventoryStats.rows[0];

        return {
            products: {
                total: parseInt(pStats.total_products) || 0,
                active: parseInt(pStats.active_products) || 0,
                inactive: parseInt(pStats.inactive_products) || 0,
            },
            categories: {
                total: parseInt(categoryStats.rows[0].total_categories) || 0,
            },
            inventory: {
                total_stock: parseInt(iStats.total_stock) || 0,
                inventory_value: parseFloat(iStats.inventory_value) || 0,
                low_stock_count: parseInt(iStats.low_stock_count) || 0,
            },
            recent_movements: recentMovements.rows,
            top_products: topProducts.rows.map((p) => ({
                ...p,
                selling_price: parseFloat(p.selling_price),
                total_sold: parseInt(p.total_sold),
                total_revenue: parseFloat(p.total_revenue),
            })),
        };
    }
}

module.exports = new ShopProductsService();
