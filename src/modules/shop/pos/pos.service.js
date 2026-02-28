/**
 * Shop POS (Point of Sale) Service
 * =================================
 * Business logic for shop point of sale operations
 *
 * Features:
 * - S-POS-001: Open POS [H]
 * - S-POS-002: Add to Cart [H]
 * - S-POS-003: Remove Item [H]
 * - S-POS-004: Edit Qty [H]
 * - S-POS-005: Clear Cart [M]
 * - S-POS-006: Discount [M]
 * - S-POS-007: Coupons [M]
 * - S-POS-008: Select User [H]
 * - S-POS-009: New User [H]
 * - S-POS-010: Cart Summary [H]
 * - S-POS-011: Cash Pay [H]
 * - S-POS-012: SSL Pay [H]
 * - S-POS-013: Due Pay [H]
 * - S-POS-014: Split Pay [M]
 * - S-POS-015: Send Due Req [H]
 * - S-POS-016: Wait Confirm [H]
 * - S-POS-017: Print Receipt [M]
 * - S-POS-018: Digital Receipt [H]
 * - S-POS-019: Sale History [H]
 * - S-POS-020: Void Txn [M]
 * - S-POS-021: Daily Summary [H]
 * - S-POS-022: Hold Txn [M]
 * - S-POS-023: Resume Txn [M]
 * - S-POS-024: Scan Barcode [M]
 * - S-POS-025: Quick Keys [L]
 *
 * Related User Features:
 * - U-TXN-004: Approve Transaction
 * - U-TXN-005: Reject Transaction
 */

const {db, pool} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const socketService = require("../../../services/socket.service");
const emailService = require("../../../services/email.service");
const logger = require("../../../utils/logger");
const {generateCode} = require("../../../utils/helpers");

class ShopPOSService {
    /**
     * Generate unique sale code
     * @returns {string} Sale code in format: POS-XXXXXXXX
     */
    async generateSaleCode() {
        return generateCode('POS', 8);
    }

    /**
     * Generate unique due code for POS
     * @returns {string} Due code
     */
    async generateDueCode() {
        return generateCode('DUE', 8);
    }

    // ========================================
    // S-POS-001: Open POS / Initialize Session
    // ========================================

    /**
     * Initialize POS session with shop info
     * @param {string} shopId - Shop UUID
     * @returns {Object} POS session data
     */
    async initializePOS(shopId) {
        // Get shop info
        const shopResult = await db.result(
            `SELECT s.id, s.shop_name, s.shop_code, s.shop_phone,
              st.type_name as shop_type,
              ss.allow_partial_payment, ss.max_due_amount
       FROM shops s
       LEFT JOIN shop_types st ON st.id = s.shop_type_id
       LEFT JOIN shop_settings ss ON ss.shop_id = s.id
       WHERE s.id = $1`,
            [shopId],
        );

        if (!shopResult.rows[0]) {
            throw new ApiError(404, "Shop not found");
        }

        // Get quick access products (favorites/frequently sold)
        const quickProducts = await db.result(
            `SELECT p.id, p.product_name, p.sku, p.selling_price, p.discount_price,
              COALESCE(p.discount_price, p.selling_price) as effective_price,
              pv.id as variant_id, pv.variant_name, pv.additional_price as variant_price,
              i.stock_quantity
       FROM products p
       LEFT JOIN product_variants pv ON pv.product_id = p.id AND pv.is_active = true
       LEFT JOIN inventory i ON i.product_id = p.id AND (i.variant_id = pv.id OR (i.variant_id IS NULL AND pv.id IS NULL))
       WHERE p.shop_id = $1 AND p.is_active = true AND p.is_favorite = true
       ORDER BY p.product_name
       LIMIT 20`,
            [shopId],
        );

        // Get active coupons
        const coupons = await db.result(
            `SELECT id, coupon_code, description, discount_type, discount_value,
              min_purchase_amount, max_discount_amount
       FROM coupons
       WHERE shop_id = $1 AND is_active = true
         AND valid_from <= NOW() AND valid_until >= NOW()
         AND (usage_limit IS NULL OR used_count < usage_limit)
       ORDER BY created_at DESC`,
            [shopId],
        );

        // Get today's stats
        const todayStats = await db.result(
            `SELECT 
        COUNT(*) as total_sales,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'PAID'), 0) as cash_collected
       FROM sales
       WHERE shop_id = $1 AND DATE(created_at) = CURRENT_DATE AND sale_type = 'POS'`,
            [shopId],
        );

        return {
            shop: shopResult.rows[0],
            quick_products: quickProducts.rows.map((p) => ({
                id: p.id,
                product_name: p.product_name,
                sku: p.sku,
                price: p.variant_id
                    ? parseFloat(p.effective_price) +
                      parseFloat(p.variant_price || 0)
                    : parseFloat(p.effective_price),
                variant_id: p.variant_id,
                variant_name: p.variant_name,
                stock_quantity: parseInt(p.stock_quantity) || 0,
            })),
            coupons: coupons.rows,
            today_stats: {
                total_sales: parseInt(todayStats.rows[0].total_sales),
                total_revenue: parseFloat(todayStats.rows[0].total_revenue),
                cash_collected: parseFloat(todayStats.rows[0].cash_collected),
            },
        };
    }

    // ========================================
    // S-POS-024: Scan Barcode / Search Product
    // ========================================

    /**
     * Search products by barcode or name
     * @param {string} shopId - Shop UUID
     * @param {Object} searchParams - Search parameters
     * @returns {Array} Matching products
     */
    async searchProducts(shopId, searchParams) {
        const {barcode, query, category_id, limit = 20} = searchParams;

        let sql = `
      SELECT p.id, p.product_name, p.sku, p.barcode, p.selling_price, p.discount_price,
             COALESCE(p.discount_price, p.selling_price) as effective_price,
             pc.category_name,
             pv.id as variant_id, pv.variant_name, pv.sku as variant_sku,
             pv.barcode as variant_barcode, pv.additional_price as variant_price,
             COALESCE(i.stock_quantity, 0) as stock_quantity
      FROM products p
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      LEFT JOIN product_variants pv ON pv.product_id = p.id AND pv.is_active = true
      LEFT JOIN inventory i ON i.product_id = p.id AND (i.variant_id = pv.id OR (i.variant_id IS NULL AND pv.id IS NULL)) AND i.shop_id = $1
      WHERE p.shop_id = $1 AND p.is_active = true
    `;
        const params = [shopId];
        let paramIndex = 2;

        if (barcode) {
            sql += ` AND (p.barcode = $${paramIndex} OR pv.barcode = $${paramIndex})`;
            params.push(barcode);
            paramIndex++;
        }

        if (query) {
            sql += ` AND (p.product_name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex} OR pv.variant_name ILIKE $${paramIndex})`;
            params.push(`%${query}%`);
            paramIndex++;
        }

        if (category_id) {
            sql += ` AND p.category_id = $${paramIndex}`;
            params.push(category_id);
            paramIndex++;
        }

        sql += ` ORDER BY p.product_name LIMIT $${paramIndex}`;
        params.push(limit);

        const result = await db.result(sql, params);

        // Group variants under products
        const productsMap = new Map();
        result.rows.forEach((row) => {
            if (!productsMap.has(row.id)) {
                productsMap.set(row.id, {
                    id: row.id,
                    product_name: row.product_name,
                    sku: row.sku,
                    barcode: row.barcode,
                    selling_price: parseFloat(row.effective_price),
                    category_name: row.category_name,
                    variants: [],
                });
            }
            if (row.variant_id) {
                productsMap.get(row.id).variants.push({
                    id: row.variant_id,
                    variant_name: row.variant_name,
                    sku: row.variant_sku,
                    barcode: row.variant_barcode,
                    price: parseFloat(row.variant_price),
                    stock_quantity: parseInt(row.stock_quantity),
                });
            } else {
                productsMap.get(row.id).stock_quantity = parseInt(
                    row.stock_quantity,
                );
            }
        });

        return Array.from(productsMap.values());
    }

    // ========================================
    // S-POS-007: Apply Coupon
    // ========================================

    /**
     * Validate and apply coupon
     * @param {string} shopId - Shop UUID
     * @param {string} couponCode - Coupon code
     * @param {number} cartTotal - Cart subtotal
     * @param {string} userId - Customer UUID (optional)
     * @returns {Object} Coupon details with discount
     */
    async validateCoupon(shopId, couponCode, cartTotal, userId = null) {
        const couponResult = await db.result(
            `SELECT * FROM coupons
       WHERE shop_id = $1 AND coupon_code = $2`,
            [shopId, couponCode.toUpperCase()],
        );

        if (!couponResult.rows[0]) {
            throw new ApiError(404, "Coupon not found");
        }

        const coupon = couponResult.rows[0];

        // Validate coupon
        if (!coupon.is_active) {
            throw new ApiError(400, "Coupon is not active");
        }

        const now = new Date();
        if (new Date(coupon.valid_from) > now) {
            throw new ApiError(400, "Coupon is not yet valid");
        }

        if (new Date(coupon.valid_until) < now) {
            throw new ApiError(400, "Coupon has expired");
        }

        if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
            throw new ApiError(400, "Coupon usage limit reached");
        }

        if (cartTotal < parseFloat(coupon.min_purchase_amount)) {
            throw new ApiError(
                400,
                `Minimum purchase amount is ৳${coupon.min_purchase_amount}`,
            );
        }

        // Check user-specific usage if userId provided
        if (userId) {
            const userUsage = await db.result(
                `SELECT COUNT(*) FROM coupon_usages WHERE coupon_id = $1 AND user_id = $2`,
                [coupon.id, userId],
            );
            if (parseInt(userUsage.rows[0].count) > 0) {
                throw new ApiError(400, "You have already used this coupon");
            }
        }

        // Calculate discount
        let discountAmount = 0;
        if (coupon.discount_type === "PERCENTAGE") {
            discountAmount =
                (cartTotal * parseFloat(coupon.discount_value)) / 100;
            if (coupon.max_discount_amount) {
                discountAmount = Math.min(
                    discountAmount,
                    parseFloat(coupon.max_discount_amount),
                );
            }
        } else {
            discountAmount = parseFloat(coupon.discount_value);
        }

        discountAmount = Math.min(discountAmount, cartTotal);

        return {
            coupon_id: coupon.id,
            coupon_code: coupon.coupon_code,
            description: coupon.description,
            discount_type: coupon.discount_type,
            discount_value: parseFloat(coupon.discount_value),
            discount_amount: discountAmount,
            final_total: cartTotal - discountAmount,
        };
    }

    // ========================================
    // S-POS-008/009: Select/Add Customer
    // ========================================

    /**
     * Search customers for POS
     * @param {string} shopId - Shop UUID
     * @param {string} query - Search query (phone/name)
     * @returns {Array} Matching customers
     */
    async searchCustomers(shopId, query) {
        const result = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.username, u.email, u.phone, u.profile_photo,
        sc.custom_credit_limit, sc.current_due_balance, sc.is_blocked,
        cs.current_score as credit_score, cs.score_tier as tier
       FROM users u
       LEFT JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
       LEFT JOIN credit_scores cs ON cs.user_id = u.id
       WHERE u.status = 'ACTIVE'
         AND (u.phone ILIKE $2 OR u.first_name ILIKE $2 OR u.last_name ILIKE $2 OR u.email ILIKE $2 OR u.username ILIKE $2)
       ORDER BY sc.last_transaction_date DESC NULLS LAST
       LIMIT 10`,
            [shopId, `%${query}%`],
        );

        return result.rows.map((c) => ({
            id: c.id,
            name: `${c.first_name} ${c.last_name}`,
            username: c.username,
            email: c.email,
            phone: c.phone,
            profile_photo: c.profile_photo,
            credit_limit: c.custom_credit_limit
                ? parseFloat(c.custom_credit_limit)
                : null,
            current_due: c.current_due_balance
                ? parseFloat(c.current_due_balance)
                : 0,
            is_blocked: c.is_blocked || false,
            credit_score: c.credit_score,
            tier: c.tier,
        }));
    }

    /**
     * Get customer details for credit check
     * @param {string} shopId - Shop UUID
     * @param {string} userId - Customer UUID
     * @returns {Object} Customer credit info
     */
    async getCustomerForPOS(shopId, userId) {
        const result = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.phone, u.profile_photo,
        sc.custom_credit_limit, sc.current_due_balance, sc.total_due_given,
        sc.total_due_paid, sc.is_blocked, sc.blocked_reason,
        cs.current_score as credit_score, cs.score_tier as tier, cs.available_credit
       FROM users u
       LEFT JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
       LEFT JOIN credit_scores cs ON cs.user_id = u.id
       WHERE u.id = $2`,
            [shopId, userId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Customer not found");
        }

        const c = result.rows[0];

        if (c.is_blocked) {
            throw new ApiError(
                400,
                `Customer is blocked: ${c.blocked_reason || "No reason specified"}`,
            );
        }

        // Get shop settings for credit limit
        const settings = await db.result(
            `SELECT max_due_amount, min_credit_score_required FROM shop_settings WHERE shop_id = $1`,
            [shopId],
        );
        const shopMaxDue = settings.rows[0]?.max_due_amount || 50000;
        const minScore = settings.rows[0]?.min_credit_score_required || 300;

        // Calculate available credit
        const customLimit = c.custom_credit_limit
            ? parseFloat(c.custom_credit_limit)
            : null;
        const platformLimit = c.available_credit
            ? parseFloat(c.available_credit)
            : shopMaxDue;
        const effectiveLimit =
            customLimit !== null
                ? Math.min(customLimit, shopMaxDue)
                : Math.min(platformLimit, shopMaxDue);
        const currentDue = c.current_due_balance
            ? parseFloat(c.current_due_balance)
            : 0;
        const availableCredit = Math.max(0, effectiveLimit - currentDue);

        const canUseCredit = (c.credit_score || 0) >= minScore;

        return {
            id: c.id,
            name: `${c.first_name} ${c.last_name}`,
            phone: c.phone,
            profile_photo: c.profile_photo,
            credit: {
                score: c.credit_score,
                tier: c.tier,
                custom_limit: customLimit,
                effective_limit: effectiveLimit,
                current_due: currentDue,
                available_credit: availableCredit,
                can_use_credit: canUseCredit,
                min_score_required: minScore,
            },
            transaction_history: {
                total_due_given: c.total_due_given
                    ? parseFloat(c.total_due_given)
                    : 0,
                total_due_paid: c.total_due_paid
                    ? parseFloat(c.total_due_paid)
                    : 0,
            },
        };
    }

    // ========================================
    // S-POS-011/012/013/014: Process Sale
    // ========================================

    /**
     * Complete POS sale with payment
     * @param {string} shopId - Shop UUID
     * @param {Object} saleData - Sale data with items and payments
     * @returns {Object} Completed sale
     */
    async completeSale(shopId, saleData) {
        const {
            items,
            customer_id = null,
            customer_name = null,
            customer_phone = null,
            discount_amount = 0,
            discount_type = null,
            coupon_id = null,
            payments,
            notes = null,
            due_days = 30,
            idempotency_key = null,
        } = saleData;

        if (!items || items.length === 0) {
            throw new ApiError(400, "Sale must have at least one item");
        }

        if (!payments || payments.length === 0) {
            throw new ApiError(400, "At least one payment method is required");
        }

        // Calculate totals
        let subtotal = 0;
        const processedItems = [];

        for (const item of items) {
            const productResult = await db.result(
                `SELECT p.id, p.product_name, p.selling_price, p.discount_price,
                COALESCE(p.discount_price, p.selling_price) as effective_price,
                pv.id as variant_id, pv.variant_name, pv.additional_price as variant_price,
                i.stock_quantity
         FROM products p
         LEFT JOIN product_variants pv ON pv.id = $2 AND pv.product_id = p.id
         LEFT JOIN inventory i ON i.product_id = p.id AND i.shop_id = $3 
           AND (i.variant_id = $2 OR (i.variant_id IS NULL AND $2 IS NULL))
         WHERE p.id = $1 AND p.shop_id = $3`,
                [item.product_id, item.variant_id || null, shopId],
            );

            if (!productResult.rows[0]) {
                throw new ApiError(404, `Product ${item.product_id} not found`);
            }

            const product = productResult.rows[0];
            const unitPrice = item.variant_id
                ? parseFloat(product.effective_price) +
                  parseFloat(product.variant_price || 0)
                : parseFloat(product.effective_price);
            const quantity = parseFloat(item.quantity);
            const itemDiscount = parseFloat(item.discount_amount || 0);
            const itemTotal = unitPrice * quantity - itemDiscount;

            // Check stock
            const currentStock = parseInt(product.stock_quantity) || 0;
            if (currentStock < quantity) {
                throw new ApiError(
                    400,
                    `Insufficient stock for ${product.product_name}. Available: ${currentStock}`,
                );
            }

            subtotal += itemTotal;
            processedItems.push({
                product_id: product.id,
                variant_id: item.variant_id || null,
                product_name: item.variant_id
                    ? `${product.product_name} - ${product.variant_name}`
                    : product.product_name,
                quantity,
                unit_price: unitPrice,
                discount_amount: itemDiscount,
                tax_amount: 0,
                total_price: itemTotal,
                stock_before: currentStock,
            });
        }

        // Apply coupon discount
        let appliedDiscount = parseFloat(discount_amount);
        let couponDiscount = 0;
        if (coupon_id) {
            const couponResult = await db.result(
                `SELECT * FROM coupons WHERE id = $1 AND shop_id = $2`,
                [coupon_id, shopId],
            );
            if (couponResult.rows[0]) {
                const coupon = couponResult.rows[0];
                if (coupon.discount_type === "PERCENTAGE") {
                    couponDiscount =
                        (subtotal * parseFloat(coupon.discount_value)) / 100;
                    if (coupon.max_discount_amount) {
                        couponDiscount = Math.min(
                            couponDiscount,
                            parseFloat(coupon.max_discount_amount),
                        );
                    }
                } else {
                    couponDiscount = parseFloat(coupon.discount_value);
                }
                appliedDiscount += couponDiscount;
            }
        }

        const totalAmount = subtotal - appliedDiscount;

        // Validate payments
        let totalPayment = 0;
        let dueAmount = 0;
        let sslAmount = 0;
        const processedPayments = [];

        // If single payment with no amount or amount=0, auto-fill with totalAmount
        if (
            payments.length === 1 &&
            (!payments[0].amount || parseFloat(payments[0].amount) === 0)
        ) {
            payments[0].amount = totalAmount;
        }

        for (const payment of payments) {
            const amount = parseFloat(payment.amount);
            totalPayment += amount;

            if (payment.method === "DUE") {
                if (!customer_id) {
                    throw new ApiError(
                        400,
                        "Customer is required for due payment",
                    );
                }
                dueAmount += amount;
            } else if (payment.method === "SSL_COMMERZ") {
                if (!customer_id) {
                    throw new ApiError(
                        400,
                        "Customer is required for SSL payment",
                    );
                }
                sslAmount += amount;
            }

            processedPayments.push({
                method: payment.method,
                amount,
                transaction_id: payment.transaction_id || null,
            });
        }

        // Check if payment covers total
        if (Math.abs(totalPayment - totalAmount) > 0.01) {
            throw new ApiError(
                400,
                `Payment total (৳${totalPayment}) doesn't match sale total (৳${totalAmount})`,
            );
        }

        // Verify customer has credit for due/SSL payment (both create a due record)
        const totalCreditNeeded = dueAmount + sslAmount;
        if (totalCreditNeeded > 0 && customer_id) {
            const customerCredit = await this.getCustomerForPOS(
                shopId,
                customer_id,
            );
            if (!customerCredit.credit.can_use_credit) {
                throw new ApiError(
                    400,
                    "Customer does not meet credit score requirements",
                );
            }
            if (totalCreditNeeded > customerCredit.credit.available_credit) {
                throw new ApiError(
                    400,
                    `Credit needed (৳${totalCreditNeeded}) exceeds available credit (৳${customerCredit.credit.available_credit})`,
                );
            }
        }

        const saleCode = await this.generateSaleCode();
        const paymentStatus =
            dueAmount >= totalAmount
                ? "DUE"
                : dueAmount > 0
                  ? "PARTIAL"
                  : sslAmount > 0
                    ? "PENDING"
                    : "PAID";

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Create sale record
            const saleResult = await client.query(
                `INSERT INTO sales (
          sale_code, shop_id, user_id, customer_name, customer_phone,
          subtotal, discount_amount, discount_type, tax_amount, total_amount,
          payment_status, sale_status, notes, sale_type, idempotency_key
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, 'COMPLETED', $11, 'POS', $12)
        RETURNING *`,
                [
                    saleCode,
                    shopId,
                    customer_id,
                    customer_name,
                    customer_phone,
                    subtotal,
                    appliedDiscount,
                    discount_type,
                    totalAmount,
                    paymentStatus,
                    notes,
                    idempotency_key,
                ],
            );

            const saleId = saleResult.rows[0].id;
            let dueId = null;

            // Create sale items and deduct inventory
            for (const item of processedItems) {
                await client.query(
                    `INSERT INTO sale_items (
            sale_id, product_id, variant_id, product_name, quantity,
            unit_price, discount_amount, tax_amount, total_price
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [
                        saleId,
                        item.product_id,
                        item.variant_id,
                        item.product_name,
                        item.quantity,
                        item.unit_price,
                        item.discount_amount,
                        item.tax_amount,
                        item.total_price,
                    ],
                );

                // Deduct inventory (atomic guard prevents negative stock)
                const deductResult = await client.query(
                    `UPDATE inventory SET
            stock_quantity = stock_quantity - $1,
            updated_at = NOW()
          WHERE shop_id = $2 AND product_id = $3 
            AND (variant_id = $4 OR (variant_id IS NULL AND $4 IS NULL))
            AND stock_quantity >= $1
          RETURNING id, stock_quantity + $1 AS stock_before, stock_quantity AS stock_after`,
                    [item.quantity, shopId, item.product_id, item.variant_id],
                );

                if (deductResult.rowCount === 0) {
                    throw new ApiError(
                        409,
                        `Insufficient stock for ${item.product_name}. Another sale may have claimed it.`,
                    );
                }

                // Record inventory movement
                const invRow = deductResult.rows[0];

                if (invRow) {
                    await client.query(
                        `INSERT INTO inventory_movements (
              inventory_id, product_id, shop_id, movement_type, quantity,
              quantity_before, quantity_after, reference_type, reference_id
            ) VALUES ($1, $2, $3, 'SALE', $4, $5, $6, 'SALE', $7)`,
                        [
                            invRow.id,
                            item.product_id,
                            shopId,
                            item.quantity,
                            invRow.stock_before,
                            invRow.stock_after,
                            saleId,
                        ],
                    );
                }
            }

            // Always upsert shop_customers when a customer is selected
            if (customer_id) {
                await client.query(
                    `INSERT INTO shop_customers (shop_id, user_id, transaction_count, last_transaction_date)
           VALUES ($1, $2, 1, NOW())
           ON CONFLICT (shop_id, user_id) DO UPDATE SET
             transaction_count = shop_customers.transaction_count + 1,
             last_transaction_date = NOW(),
             updated_at = NOW()`,
                    [shopId, customer_id],
                );
            }

            // Get shop name for notifications
            let shopName = "Shop";
            if (customer_id) {
                const shopInfo = await client.query(
                    "SELECT shop_name FROM shops WHERE id = $1",
                    [shopId],
                );
                shopName = shopInfo.rows[0]?.shop_name || "Shop";
            }

            // Build product list string for notifications
            const itemsList = processedItems
                .map(
                    (i) =>
                        `${i.product_name}${i.quantity > 1 ? ` x${i.quantity}` : ""}`,
                )
                .join(", ");

            // Build items data for socket payload
            const itemsData = processedItems.map((i) => ({
                product_name: i.product_name,
                quantity: i.quantity,
                unit_price: i.unit_price,
                total_price: i.total_price,
            }));

            // Create due if payment includes DUE or SSL_COMMERZ
            const totalDueOrSSL = dueAmount + sslAmount;
            if (totalDueOrSSL > 0 && customer_id) {
                const isSSLPayment = sslAmount > 0 && dueAmount === 0;
                const dueCode = await this.generateDueCode();
                const dueDays = Math.min(
                    Math.max(parseInt(due_days) || 30, 1),
                    90,
                );
                const dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + dueDays);

                // For SSL: auto-approve (ACTIVE), for DUE: pending approval
                const dueStatus = isSSLPayment ? "ACTIVE" : "PENDING_APPROVAL";
                const userApproved = isSSLPayment;

                // Build description
                const cashPaid = totalAmount - totalDueOrSSL;
                let dueDescription;
                if (isSSLPayment) {
                    dueDescription = `POS Sale: ${saleCode} - Pay via SSLCommerz`;
                } else if (cashPaid > 0) {
                    dueDescription = `POS Sale: ${saleCode} (Total: ৳${totalAmount}, Cash Paid: ৳${cashPaid}, Due: ৳${dueAmount})`;
                } else {
                    dueDescription = `POS Sale: ${saleCode} (Full Due: ৳${dueAmount})`;
                }

                const dueResult = await client.query(
                    `INSERT INTO dues (
            due_code, shop_id, user_id, original_amount, current_balance,
            total_amount, description, due_date, status, user_approved, pos_sale_id
          ) VALUES ($1, $2, $3, $4, $4, $4, $5, $6, $7, $8, $9)
          RETURNING id`,
                    [
                        dueCode,
                        shopId,
                        customer_id,
                        totalDueOrSSL,
                        dueDescription,
                        dueDate,
                        dueStatus,
                        userApproved,
                        saleId,
                    ],
                );

                dueId = dueResult.rows[0].id;

                // Items are already recorded in sale_items for this sale.
                // dues.sale_id links back to the sale so no separate due_items needed.

                // For SSL: update shop_customers balance immediately (auto-approved)
                if (isSSLPayment) {
                    await client.query(
                        `UPDATE shop_customers SET
                current_due_balance = current_due_balance + $3,
                total_due_given = total_due_given + $3,
                updated_at = NOW()
              WHERE shop_id = $1 AND user_id = $2`,
                        [shopId, customer_id, totalDueOrSSL],
                    );
                }

                // Build notification message based on type
                let notifTitle, notifMsg, notifType;
                if (isSSLPayment) {
                    notifTitle = "Payment Request";
                    notifMsg = `${shopName} requests payment of ৳${totalDueOrSSL} for: ${itemsList}. Pay now via SSLCommerz.`;
                    notifType = "PAYMENT";
                } else if (cashPaid > 0) {
                    notifTitle = "New Due - Partial Payment";
                    notifMsg = `${shopName} added a due. Items: ${itemsList}. You paid ৳${cashPaid} cash, ৳${dueAmount} is due. Please review and approve.`;
                    notifType = "DUE";
                } else {
                    notifTitle = "New Due Request";
                    notifMsg = `${shopName} added a due of ৳${dueAmount}. Items: ${itemsList}. Please review and approve.`;
                    notifType = "DUE";
                }

                // Insert notification
                await client.query(
                    `INSERT INTO notifications (
            recipient_type, recipient_id, title, message, notification_type,
            related_type, related_id, priority
          ) VALUES ('USER', $1, $2, $3, $4, 'DUE', $5, 'HIGH')`,
                    [customer_id, notifTitle, notifMsg, notifType, dueId],
                );

                // Push real-time notification via socket
                try {
                    socketService.sendToEntity(
                        "USER",
                        customer_id,
                        "notification",
                        {
                            type: notifType,
                            title: notifTitle,
                            message: notifMsg,
                            data: {
                                due_id: dueId,
                                due_code: dueCode,
                                sale_code: saleCode,
                                amount: totalDueOrSSL,
                                cash_paid: cashPaid,
                                total_amount: totalAmount,
                                shop_name: shopName,
                                shop_id: shopId,
                                payment_type: isSSLPayment
                                    ? "SSL_COMMERZ"
                                    : cashPaid > 0
                                      ? "PARTIAL_DUE"
                                      : "FULL_DUE",
                                items: itemsData,
                            },
                            created_at: new Date().toISOString(),
                        },
                    );
                } catch (e) {
                    logger.warn("Socket emit failed:", e.message);
                }
            }

            // For CASH-only sale with registered customer: send purchase notification
            if (totalDueOrSSL === 0 && customer_id) {
                const cashNotifTitle = "Purchase Complete";
                const cashNotifMsg = `You purchased from ${shopName}. Items: ${itemsList}. Total: ৳${totalAmount}. Paid in cash.`;

                await client.query(
                    `INSERT INTO notifications (
            recipient_type, recipient_id, title, message, notification_type,
            related_type, related_id, priority
          ) VALUES ('USER', $1, $2, $3, 'TRANSACTION', 'POS_SALE', $4, 'LOW')`,
                    [customer_id, cashNotifTitle, cashNotifMsg, saleId],
                );

                // Push real-time notification
                try {
                    socketService.sendToEntity(
                        "USER",
                        customer_id,
                        "notification",
                        {
                            type: "TRANSACTION",
                            title: cashNotifTitle,
                            message: cashNotifMsg,
                            data: {
                                sale_id: saleId,
                                sale_code: saleCode,
                                amount: totalAmount,
                                shop_name: shopName,
                                shop_id: shopId,
                                payment_type: "CASH",
                                items: itemsData,
                            },
                            created_at: new Date().toISOString(),
                        },
                    );
                } catch (e) {
                    logger.warn("Socket emit failed:", e.message);
                }
            }

            // Create payment records
            // Skip method='DUE' — no cash collected; tracked via dues table
            for (const payment of processedPayments) {
                if (payment.method === "DUE") continue;
                const paymentStatus =
                    payment.method === "SSL_COMMERZ" ? "PENDING" : "COMPLETED";
                await client.query(
                    `INSERT INTO payments (
             sale_id, due_id, user_id, shop_id,
             payment_method, payment_type,
             amount, transaction_id, marked_by, status
           ) VALUES ($1, $2, $3, $4, $5, 'SALE_PAYMENT', $6, $7, 'SHOP', $8)`,
                    [
                        saleId,
                        payment.method === "SSL_COMMERZ" ? dueId : null,
                        customer_id,
                        shopId,
                        payment.method,
                        payment.amount,
                        payment.transaction_id,
                        paymentStatus,
                    ],
                );
            }

            // Update coupon usage (atomic guard prevents over-use)
            if (coupon_id && couponDiscount > 0) {
                const couponUpdate = await client.query(
                    `UPDATE coupons SET used_count = used_count + 1
                     WHERE id = $1 AND (usage_limit IS NULL OR used_count < usage_limit)
                     RETURNING id`,
                    [coupon_id],
                );

                if (couponUpdate.rowCount === 0) {
                    throw new ApiError(400, "Coupon usage limit has been reached");
                }

                await client.query(
                    `INSERT INTO coupon_usages (coupon_id, user_id, sale_id, discount_amount, original_amount)
           VALUES ($1, $2, $3, $4, $5)`,
                    [coupon_id, customer_id, saleId, couponDiscount, subtotal],
                );
            }

            // Log POS sale to transaction_logs
            try {
                await client.query(
                    `INSERT INTO transaction_logs (
                        entity_type, entity_id, action, new_status,
                        changed_by_type, changed_by_id,
                        shop_id, user_id, description
                     ) VALUES ('POS_SALE', $1, 'SALE_COMPLETED', $2, 'SHOP', $3, $4, $5, $6)`,
                    [
                        saleId,
                        paymentStatus,
                        shopId,
                        shopId,
                        customer_id,
                        `POS Sale ${saleCode}: ৳${totalAmount} (${paymentStatus}). Items: ${processedItems.length}` +
                            (dueId ? `. Due: ${dueCode}` : ""),
                    ],
                );
            } catch (logErr) {
                logger.warn(
                    "Failed to log POS sale to transaction_logs:",
                    logErr.message,
                );
            }

            await client.query("COMMIT");

            // Send purchase receipt email to customer (non-blocking)
            if (customer_id) {
                db.result(
                    "SELECT email, first_name, last_name FROM users WHERE id = $1",
                    [customer_id],
                )
                    .then((result) => {
                        const user = result.rows[0];
                        if (user?.email) {
                            emailService
                                .sendPurchaseReceiptEmail(user.email, {
                                    sale_code: saleCode,
                                    shop_name: shopName,
                                    items: processedItems.map((i) => ({
                                        product_name: i.product_name,
                                        quantity: i.quantity,
                                        unit_price: i.unit_price,
                                        total_price: i.total_price,
                                    })),
                                    payments: processedPayments,
                                    subtotal,
                                    discount_amount: appliedDiscount,
                                    total_amount: totalAmount,
                                    payment_status: paymentStatus,
                                    due_amount: dueAmount,
                                    customer_name:
                                        (user.first_name
                                            ? `${user.first_name} ${user.last_name || ""}`.trim()
                                            : null) ||
                                        customer_name ||
                                        "Valued Customer",
                                    created_at: saleResult.rows[0].created_at,
                                })
                                .catch((err) =>
                                    logger.warn(
                                        "Failed to send purchase receipt email:",
                                        err.message,
                                    ),
                                );
                        }
                    })
                    .catch((err) =>
                        logger.warn(
                            "Failed to fetch customer email for receipt:",
                            err.message,
                        ),
                    );
            }

            // Trigger credit score recalculation if a due was created (non-blocking)
            if (dueId && customer_id) {
                try {
                    const creditScoreService = require("../../user/credit-score/creditScore.service");
                    creditScoreService
                        .calculateUserScore(customer_id)
                        .catch((err) =>
                            logger.warn(
                                "Failed to recalculate credit score after POS sale:",
                                err.message,
                            ),
                        );
                } catch (err) {
                    logger.warn(
                        "Credit score service not available:",
                        err.message,
                    );
                }
            }

            return {
                sale_id: saleId,
                sale_code: saleCode,
                subtotal,
                discount_amount: appliedDiscount,
                total_amount: totalAmount,
                payment_status: paymentStatus,
                items: processedItems.map((i) => ({
                    product_name: i.product_name,
                    quantity: i.quantity,
                    unit_price: i.unit_price,
                    total_price: i.total_price,
                })),
                payments: processedPayments,
                due_id: dueId,
                due_amount: dueAmount,
                customer: customer_id
                    ? {
                          id: customer_id,
                          name: customer_name,
                          phone: customer_phone,
                      }
                    : null,
                created_at: saleResult.rows[0].created_at,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // S-POS-019: Sale History
    // ========================================

    /**
     * Get sale history
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Paginated sales
     */
    async getSaleHistory(shopId, filters = {}) {
        const {
            page = 1,
            limit = 20,
            date_from,
            date_to,
            payment_status,
            sale_status,
            customer_id,
            search,
            sort_by = "created_at",
            sort_order = "DESC",
        } = filters;

        const offset = (page - 1) * limit;
        const conditions = ["ps.shop_id = $1"];
        const params = [shopId];
        let paramIndex = 2;

        if (date_from) {
            conditions.push(`ps.created_at >= $${paramIndex}`);
            params.push(date_from);
            paramIndex++;
        }

        if (date_to) {
            conditions.push(`ps.created_at <= $${paramIndex}`);
            params.push(date_to);
            paramIndex++;
        }

        if (payment_status) {
            conditions.push(`ps.payment_status = $${paramIndex}`);
            params.push(payment_status);
            paramIndex++;
        }

        if (sale_status) {
            conditions.push(`ps.sale_status = $${paramIndex}`);
            params.push(sale_status);
            paramIndex++;
        }

        if (customer_id) {
            conditions.push(`ps.user_id = $${paramIndex}`);
            params.push(customer_id);
            paramIndex++;
        }

        if (search) {
            conditions.push(
                `(ps.sale_code ILIKE $${paramIndex} OR ps.customer_name ILIKE $${paramIndex} OR ps.customer_phone ILIKE $${paramIndex})`,
            );
            params.push(`%${search}%`);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");
        const validSortColumns = ["created_at", "total_amount", "sale_code"];
        const orderBy = validSortColumns.includes(sort_by)
            ? sort_by
            : "created_at";
        const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as total FROM sales ps WHERE ${whereClause}`,
            params,
        );

        // Get sales with payment breakdown
        const salesResult = await db.result(
            `SELECT 
        ps.id, ps.sale_code, ps.subtotal, ps.discount_amount, ps.total_amount,
        ps.payment_status, ps.sale_status, ps.customer_name, ps.customer_phone,
        ps.notes, ps.created_at,
        u.id as customer_id, u.first_name, u.last_name,
        (SELECT COUNT(*) FROM sale_items WHERE sale_id = ps.id) as item_count,
        (SELECT COALESCE(SUM(pp.amount), 0) FROM payments pp WHERE pp.sale_id = ps.id AND pp.payment_method = 'CASH' AND pp.status = 'COMPLETED') as cash_paid,
        (SELECT COALESCE(SUM(d.original_amount), 0) FROM dues d WHERE d.sale_id = ps.id) as due_amount,
        (SELECT COALESCE(SUM(pp.amount), 0) FROM payments pp WHERE pp.sale_id = ps.id AND pp.payment_method = 'SSL_COMMERZ') as ssl_amount,
        (SELECT d.due_code FROM dues d WHERE d.sale_id = ps.id LIMIT 1) as due_code,
        (SELECT d.status FROM dues d WHERE d.sale_id = ps.id LIMIT 1) as due_status
       FROM sales ps
       LEFT JOIN users u ON u.id = ps.user_id
       WHERE ${whereClause}
       ORDER BY ps.${orderBy} ${order}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].total);

        return {
            sales: salesResult.rows.map((s) => ({
                id: s.id,
                sale_code: s.sale_code,
                subtotal: parseFloat(s.subtotal),
                discount_amount: parseFloat(s.discount_amount),
                total_amount: parseFloat(s.total_amount),
                payment_status: s.payment_status,
                sale_status: s.sale_status,
                item_count: parseInt(s.item_count),
                cash_paid: parseFloat(s.cash_paid || 0),
                due_amount: parseFloat(s.due_amount || 0),
                ssl_amount: parseFloat(s.ssl_amount || 0),
                due_code: s.due_code || null,
                due_status: s.due_status || null,
                notes: s.notes,
                customer: s.customer_id
                    ? {
                          id: s.customer_id,
                          name: `${s.first_name} ${s.last_name}`,
                      }
                    : {
                          name: s.customer_name,
                          phone: s.customer_phone,
                      },
                created_at: s.created_at,
            })),
            pagination: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: limit,
                has_next: page * limit < total,
                has_prev: page > 1,
            },
        };
    }

    /**
     * Get sale details
     * @param {string} shopId - Shop UUID
     * @param {string} saleId - Sale UUID
     * @returns {Object} Sale details
     */
    async getSaleDetails(shopId, saleId) {
        const saleResult = await db.result(
            `SELECT 
        ps.*,
        u.id as customer_id, u.first_name, u.last_name, u.phone as user_phone
       FROM sales ps
       LEFT JOIN users u ON u.id = ps.user_id
       WHERE ps.id = $1 AND ps.shop_id = $2`,
            [saleId, shopId],
        );

        if (!saleResult.rows[0]) {
            throw new ApiError(404, "Sale not found");
        }

        const sale = saleResult.rows[0];

        // Get sale items
        const itemsResult = await db.result(
            `SELECT 
        psi.*, p.sku, p.barcode
       FROM sale_items psi
       LEFT JOIN products p ON p.id = psi.product_id
       WHERE psi.sale_id = $1
       ORDER BY psi.id`,
            [saleId],
        );

        // Get payments
        const paymentsResult = await db.result(
            `SELECT pp.*, d.due_code
       FROM payments pp
       LEFT JOIN dues d ON d.id = pp.due_id
       WHERE pp.sale_id = $1 AND pp.payment_type = 'SALE_PAYMENT'`,
            [saleId],
        );

        return {
            id: sale.id,
            sale_code: sale.sale_code,
            subtotal: parseFloat(sale.subtotal),
            discount_amount: parseFloat(sale.discount_amount),
            discount_type: sale.discount_type,
            tax_amount: parseFloat(sale.tax_amount),
            total_amount: parseFloat(sale.total_amount),
            payment_status: sale.payment_status,
            sale_status: sale.sale_status,
            notes: sale.notes,
            created_at: sale.created_at,
            customer: sale.customer_id
                ? {
                      id: sale.customer_id,
                      name: `${sale.first_name} ${sale.last_name}`,
                      phone: sale.user_phone,
                  }
                : {
                      name: sale.customer_name,
                      phone: sale.customer_phone,
                  },
            items: itemsResult.rows.map((i) => ({
                id: i.id,
                product_id: i.product_id,
                variant_id: i.variant_id,
                product_name: i.product_name,
                sku: i.sku,
                quantity: parseFloat(i.quantity),
                unit_price: parseFloat(i.unit_price),
                discount_amount: parseFloat(i.discount_amount),
                total_price: parseFloat(i.total_price),
            })),
            payments: paymentsResult.rows.map((p) => ({
                id: p.id,
                method: p.payment_method,
                amount: parseFloat(p.amount),
                transaction_id: p.transaction_id,
                due_code: p.due_code,
                status: p.status,
            })),
        };
    }

    // ========================================
    // S-POS-020: Void Transaction
    // ========================================

    /**
     * Void a sale transaction
     * @param {string} shopId - Shop UUID
     * @param {string} saleId - Sale UUID
     * @param {string} reason - Void reason
     * @returns {Object} Voided sale
     */
    async voidSale(shopId, saleId, reason) {
        const saleResult = await db.result(
            `SELECT ps.*, u.id as customer_id
       FROM sales ps
       LEFT JOIN users u ON u.id = ps.user_id
       WHERE ps.id = $1 AND ps.shop_id = $2`,
            [saleId, shopId],
        );

        if (!saleResult.rows[0]) {
            throw new ApiError(404, "Sale not found");
        }

        const sale = saleResult.rows[0];

        if (sale.sale_status === "VOIDED") {
            throw new ApiError(400, "Sale is already voided");
        }

        // Check if sale is within void window (e.g., 24 hours)
        const saleDate = new Date(sale.created_at);
        const now = new Date();
        const hoursDiff = (now - saleDate) / (1000 * 60 * 60);
        if (hoursDiff > 24) {
            throw new ApiError(400, "Sales can only be voided within 24 hours");
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Update sale status
            await client.query(
                `UPDATE sales SET
          sale_status = 'VOIDED',
          notes = COALESCE(notes, '') || ' | VOID REASON: ' || $1,
          updated_at = NOW()
        WHERE id = $2`,
                [reason, saleId],
            );

            // Restore inventory
            const itemsResult = await client.query(
                `SELECT product_id, variant_id, quantity FROM sale_items WHERE sale_id = $1`,
                [saleId],
            );

            for (const item of itemsResult.rows) {
                await client.query(
                    `UPDATE inventory SET
            stock_quantity = stock_quantity + $1,
            updated_at = NOW()
          WHERE shop_id = $2 AND product_id = $3
            AND (variant_id = $4 OR (variant_id IS NULL AND $4 IS NULL))`,
                    [item.quantity, shopId, item.product_id, item.variant_id],
                );

                // Record reversal movement
                const invResult = await client.query(
                    `SELECT id, stock_quantity FROM inventory 
           WHERE shop_id = $1 AND product_id = $2 
             AND (variant_id = $3 OR (variant_id IS NULL AND $3 IS NULL))`,
                    [shopId, item.product_id, item.variant_id],
                );

                if (invResult.rows[0]) {
                    await client.query(
                        `INSERT INTO inventory_movements (
              inventory_id, product_id, shop_id, movement_type, quantity,
              quantity_before, quantity_after, reference_type, reference_id, notes
            ) VALUES ($1, $2, $3, 'RETURN', $4, $5, $6, 'RETURN', $7, $8)`,
                        [
                            invResult.rows[0].id,
                            item.product_id,
                            shopId,
                            item.quantity,
                            invResult.rows[0].stock_quantity - item.quantity,
                            invResult.rows[0].stock_quantity,
                            saleId,
                            reason,
                        ],
                    );
                }
            }

            // Cancel associated due if exists
            const dueResult = await client.query(
                `SELECT due_id FROM dues WHERE sale_id = $1 AND status NOT IN ('CANCELLED', 'PAID')`,
                [saleId],
            );

            for (const row of dueResult.rows) {
                if (row.due_id) {
                    const dueInfo = await client.query(
                        `SELECT original_amount, user_id FROM dues WHERE id = $1`,
                        [row.due_id],
                    );

                    if (dueInfo.rows[0]) {
                        await client.query(
                            `UPDATE dues SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1`,
                            [row.due_id],
                        );

                        // Revert shop_customers balance
                        await client.query(
                            `UPDATE shop_customers SET
                current_due_balance = current_due_balance - $1,
                total_due_given = total_due_given - $1,
                updated_at = NOW()
              WHERE shop_id = $2 AND user_id = $3`,
                            [
                                dueInfo.rows[0].original_amount,
                                shopId,
                                dueInfo.rows[0].user_id,
                            ],
                        );
                    }
                } else if (row.id) {
                    // Direct due_id from dues table query
                    const dueInfo = await client.query(
                        `SELECT id, original_amount, user_id FROM dues WHERE id = $1`,
                        [row.id],
                    );

                    if (dueInfo.rows[0]) {
                        await client.query(
                            `UPDATE dues SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1`,
                            [dueInfo.rows[0].id],
                        );

                        await client.query(
                            `UPDATE shop_customers SET
                current_due_balance = current_due_balance - $1,
                total_due_given = total_due_given - $1,
                updated_at = NOW()
              WHERE shop_id = $2 AND user_id = $3`,
                            [
                                dueInfo.rows[0].original_amount,
                                shopId,
                                dueInfo.rows[0].user_id,
                            ],
                        );
                    }
                }
            }

            // Revert coupon usage if applicable
            await client.query(
                `UPDATE coupons c SET used_count = used_count - 1
         FROM coupon_usages cu
         WHERE cu.sale_id = $1 AND cu.coupon_id = c.id`,
                [saleId],
            );

            await client.query("COMMIT");

            return {
                sale_id: saleId,
                sale_code: sale.sale_code,
                status: "VOIDED",
                void_reason: reason,
                items_restored: itemsResult.rows.length,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // S-POS-021: Daily Summary
    // ========================================

    /**
     * Get daily sales summary
     * @param {string} shopId - Shop UUID
     * @param {string} date - Date (YYYY-MM-DD)
     * @returns {Object} Daily summary
     */
    async getDailySummary(shopId, date = null) {
        const targetDate = date || new Date().toISOString().split("T")[0];

        const summaryResult = await db.result(
            `SELECT 
        COUNT(*) as total_sales,
        COUNT(*) FILTER (WHERE sale_status = 'COMPLETED') as completed_sales,
        COUNT(*) FILTER (WHERE sale_status = 'VOIDED') as voided_sales,
        COALESCE(SUM(total_amount) FILTER (WHERE sale_status = 'COMPLETED'), 0) as gross_revenue,
        COALESCE(SUM(discount_amount) FILTER (WHERE sale_status = 'COMPLETED'), 0) as total_discounts,
        COALESCE(SUM(subtotal) FILTER (WHERE sale_status = 'COMPLETED'), 0) as subtotal
       FROM sales
       WHERE shop_id = $1 AND DATE(created_at) = $2 AND sale_type = 'POS'`,
            [shopId, targetDate],
        );

        // Get payment method breakdown
        const paymentsResult = await db.result(
            `SELECT 
        pp.payment_method,
        COUNT(*) as count,
        SUM(pp.amount) as total
       FROM payments pp
       JOIN sales ps ON ps.id = pp.sale_id
       WHERE ps.shop_id = $1 AND DATE(ps.created_at) = $2 AND ps.sale_status = 'COMPLETED'
         AND pp.payment_type = 'SALE_PAYMENT' AND pp.status = 'COMPLETED'
       GROUP BY pp.payment_method`,
            [shopId, targetDate],
        );

        // Get top selling items
        const topItemsResult = await db.result(
            `SELECT 
        psi.product_name,
        SUM(psi.quantity) as total_quantity,
        SUM(psi.total_price) as total_revenue
       FROM sale_items psi
       JOIN sales ps ON ps.id = psi.sale_id
       WHERE ps.shop_id = $1 AND DATE(ps.created_at) = $2 AND ps.sale_status = 'COMPLETED'
       GROUP BY psi.product_name
       ORDER BY total_quantity DESC
       LIMIT 10`,
            [shopId, targetDate],
        );

        // Get hourly breakdown
        const hourlyResult = await db.result(
            `SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as sales_count,
        SUM(total_amount) as revenue
       FROM sales
       WHERE shop_id = $1 AND DATE(created_at) = $2 AND sale_status = 'COMPLETED' AND sale_type = 'POS'
       GROUP BY EXTRACT(HOUR FROM created_at)
       ORDER BY hour`,
            [shopId, targetDate],
        );

        const summary = summaryResult.rows[0];

        return {
            date: targetDate,
            overview: {
                total_sales: parseInt(summary.total_sales),
                completed_sales: parseInt(summary.completed_sales),
                voided_sales: parseInt(summary.voided_sales),
                gross_revenue: parseFloat(summary.gross_revenue),
                total_discounts: parseFloat(summary.total_discounts),
                net_revenue: parseFloat(summary.subtotal),
            },
            payment_methods: paymentsResult.rows.map((p) => ({
                method: p.payment_method,
                count: parseInt(p.count),
                total: parseFloat(p.total),
            })),
            top_items: topItemsResult.rows.map((i) => ({
                product_name: i.product_name,
                quantity: parseFloat(i.total_quantity),
                revenue: parseFloat(i.total_revenue),
            })),
            hourly_breakdown: hourlyResult.rows.map((h) => ({
                hour: parseInt(h.hour),
                sales_count: parseInt(h.sales_count),
                revenue: parseFloat(h.revenue),
            })),
        };
    }

    // ========================================
    // S-POS-022/023: Hold & Resume Transaction
    // ========================================

    /**
     * Hold current transaction for later
     * @param {string} shopId - Shop UUID
     * @param {Object} holdData - Transaction data to hold
     * @returns {Object} Held transaction
     */
    async holdTransaction(shopId, holdData) {
        const {hold_name, cart_data, customer_id, customer_name, notes} =
            holdData;

        // Set expiry (default 24 hours)
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        const result = await db.result(
            `INSERT INTO held_carts (
        shop_id, hold_name, cart_data, customer_id, customer_name, notes, expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
            [
                shopId,
                hold_name || `Hold-${Date.now()}`,
                JSON.stringify(cart_data),
                customer_id,
                customer_name,
                notes,
                expiresAt,
            ],
        );

        return {
            id: result.rows[0].id,
            hold_name: result.rows[0].hold_name,
            cart_data: result.rows[0].cart_data,
            customer_id: result.rows[0].customer_id,
            customer_name: result.rows[0].customer_name,
            expires_at: result.rows[0].expires_at,
            created_at: result.rows[0].created_at,
        };
    }

    /**
     * Get held transactions
     * @param {string} shopId - Shop UUID
     * @returns {Array} Held transactions
     */
    async getHeldTransactions(shopId) {
        const result = await db.result(
            `SELECT pht.*, u.first_name, u.last_name
       FROM held_carts pht
       LEFT JOIN users u ON u.id = pht.customer_id
       WHERE pht.shop_id = $1 AND pht.is_active = true AND pht.expires_at > NOW()
       ORDER BY pht.created_at DESC`,
            [shopId],
        );

        return result.rows.map((h) => ({
            id: h.id,
            hold_name: h.hold_name,
            cart_data: h.cart_data,
            customer: h.customer_id
                ? {
                      id: h.customer_id,
                      name: `${h.first_name} ${h.last_name}`,
                  }
                : {
                      name: h.customer_name,
                  },
            notes: h.notes,
            expires_at: h.expires_at,
            created_at: h.created_at,
        }));
    }

    /**
     * Resume held transaction
     * @param {string} shopId - Shop UUID
     * @param {number} holdId - Hold ID
     * @returns {Object} Held transaction data
     */
    async resumeTransaction(shopId, holdId) {
        const result = await db.result(
            `SELECT pht.*, u.first_name, u.last_name, u.phone
       FROM held_carts pht
       LEFT JOIN users u ON u.id = pht.customer_id
       WHERE pht.id = $1 AND pht.shop_id = $2 AND pht.is_active = true`,
            [holdId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Held transaction not found or expired");
        }

        const hold = result.rows[0];

        // Deactivate the hold
        await db.result(
            `UPDATE held_carts SET is_active = false WHERE id = $1`,
            [holdId],
        );

        return {
            id: hold.id,
            hold_name: hold.hold_name,
            cart_data: hold.cart_data,
            customer: hold.customer_id
                ? {
                      id: hold.customer_id,
                      name: `${hold.first_name} ${hold.last_name}`,
                      phone: hold.phone,
                  }
                : {
                      name: hold.customer_name,
                  },
            notes: hold.notes,
        };
    }

    /**
     * Delete held transaction
     * @param {string} shopId - Shop UUID
     * @param {number} holdId - Hold ID
     * @returns {Object} Deletion result
     */
    async deleteHeldTransaction(shopId, holdId) {
        const result = await db.result(
            `DELETE FROM held_carts WHERE id = $1 AND shop_id = $2 RETURNING id`,
            [holdId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Held transaction not found");
        }

        return {deleted: true, id: holdId};
    }

    // ========================================
    // S-POS-017/018: Receipt Generation
    // ========================================

    /**
     * Generate receipt data for print/digital
     * @param {string} shopId - Shop UUID
     * @param {string} saleId - Sale UUID
     * @returns {Object} Receipt data
     */
    async generateReceipt(shopId, saleId) {
        const sale = await this.getSaleDetails(shopId, saleId);

        // Get shop info for receipt header
        const shopResult = await db.result(
            `SELECT s.shop_name, s.shop_phone, s.shop_email, s.shop_logo,
              s.address_details  AS address_line,
              s.address_district AS city
       FROM shops s
       WHERE s.id = $1`,
            [shopId],
        );

        const shop = shopResult.rows[0];

        return {
            receipt_type: "POS_SALE",
            shop: {
                name: shop.shop_name,
                phone: shop.shop_phone,
                email: shop.shop_email,
                logo: shop.shop_logo,
                address: shop.address_line
                    ? `${shop.address_line}, ${shop.city}`
                    : null,
            },
            sale: {
                code: sale.sale_code,
                date: sale.created_at,
                cashier: "Shop",
                customer: sale.customer,
            },
            items: sale.items.map((i) => ({
                name: i.product_name,
                qty: i.quantity,
                price: i.unit_price,
                total: i.total_price,
            })),
            totals: {
                subtotal: sale.subtotal,
                discount: sale.discount_amount,
                tax: sale.tax_amount,
                total: sale.total_amount,
            },
            payments: sale.payments,
            footer: {
                message: "Thank you for shopping with us!",
                return_policy: "Returns within 7 days with receipt",
            },
        };
    }
}

module.exports = new ShopPOSService();
