/**
 * Shop Customer Service
 * =====================
 * Business logic for shop customer management
 *
 * Features:
 * - S-CUS-001: View Customers [H]
 * - S-CUS-002: Customer Profile [H]
 * - S-CUS-003: Transaction History [H]
 * - S-CUS-004: Set Custom Limit [M]
 * - S-CUS-005: Block Customer [M]
 * - S-CUS-006: Favorites [L]
 * - S-CUS-007: Private Notes [L]
 * - S-CUS-008: Give Review [H]
 * - S-CUS-009: Search Customer [M]
 * - S-CUS-010: Payment Stats [M]
 *
 * Related: S-VER-001 to S-VER-007 (User Verification)
 */

const {db, pool} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");

class ShopCustomerService {
    /**
     * Get all customers for a shop with pagination and filters
     * S-CUS-001: View Customers
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Paginated customers list
     */
    async getCustomers(shopId, options = {}) {
        const {
            page = 1,
            limit = 20,
            search = "",
            status = "all", // all, active, blocked
            sortBy = "last_transaction_date",
            sortOrder = "DESC",
            hasOverdue = null,
            minBalance = null,
            maxBalance = null,
        } = options;

        const offset = (page - 1) * limit;
        const params = [shopId];
        let paramCount = 1;

        let whereConditions = ["sc.shop_id = $1"];

        // Search filter
        if (search) {
            paramCount++;
            whereConditions.push(`(
        u.first_name ILIKE $${paramCount} OR
        u.last_name ILIKE $${paramCount} OR
        u.username ILIKE $${paramCount} OR
        u.phone ILIKE $${paramCount}
      )`);
            params.push(`%${search}%`);
        }

        // Status filter
        if (status === "blocked") {
            whereConditions.push("sc.is_blocked = true");
        } else if (status === "active") {
            whereConditions.push("sc.is_blocked = false");
        }

        // Overdue filter
        if (hasOverdue === true) {
            whereConditions.push(`
        EXISTS (
          SELECT 1 FROM dues d 
          WHERE d.shop_id = sc.shop_id 
          AND d.user_id = sc.user_id 
          AND d.is_overdue = true 
          AND d.status = 'ACTIVE'
        )
      `);
        }

        // Balance filters
        if (minBalance !== null) {
            paramCount++;
            whereConditions.push(`sc.current_due_balance >= $${paramCount}`);
            params.push(minBalance);
        }

        if (maxBalance !== null) {
            paramCount++;
            whereConditions.push(`sc.current_due_balance <= $${paramCount}`);
            params.push(maxBalance);
        }

        // Validate sort fields
        const validSortFields = [
            "last_transaction_date",
            "current_due_balance",
            "transaction_count",
            "created_at",
            "average_payment_days",
        ];
        const sortField = validSortFields.includes(sortBy)
            ? sortBy
            : "last_transaction_date";
        const sortDir = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Count query
        const countQuery = `
      SELECT COUNT(*) as total
      FROM shop_customers sc
      JOIN users u ON sc.user_id = u.id
      WHERE ${whereConditions.join(" AND ")}
    `;

        const countResult = await db.result(countQuery, params);
        const total = parseInt(countResult.rows[0].total);

        // Main query with all customer details
        params.push(limit, offset);

        const customersQuery = `
      SELECT 
        sc.id,
        sc.user_id,
        u.username,
        CONCAT(u.first_name, ' ', u.last_name) as full_name,
        u.phone,
        u.profile_photo,
        sc.custom_credit_limit,
        sc.total_due_given,
        sc.total_due_paid,
        sc.current_due_balance,
        sc.transaction_count,
        sc.average_payment_days,
        sc.last_transaction_date,
        sc.shop_rating_for_user,
        sc.is_blocked,
        sc.blocked_reason,
        sc.notes,
        sc.created_at,
        cs.current_score as credit_score,
        cs.score_tier as credit_tier,
        cs.credit_limit as platform_credit_limit,
        (
          SELECT COUNT(*) FROM dues d 
          WHERE d.shop_id = sc.shop_id 
          AND d.user_id = sc.user_id 
          AND d.is_overdue = true 
          AND d.status = 'ACTIVE'
        ) as overdue_count,
        (
          SELECT COALESCE(SUM(current_balance), 0) FROM dues d 
          WHERE d.shop_id = sc.shop_id 
          AND d.user_id = sc.user_id 
          AND d.is_overdue = true 
          AND d.status = 'ACTIVE'
        ) as overdue_amount
      FROM shop_customers sc
      JOIN users u ON sc.user_id = u.id
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      WHERE ${whereConditions.join(" AND ")}
      ORDER BY sc.${sortField} ${sortDir} NULLS LAST
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

        const customersResult = await db.result(customersQuery, params);

        return {
            customers: customersResult.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }

    /**
     * Get single customer profile with detailed info
     * S-CUS-002: Customer Profile
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Customer profile
     */
    async getCustomerProfile(shopId, userId) {
        const client = await pool.connect();

        try {
            // Get customer relationship details
            const customerQuery = `
        SELECT 
          sc.id,
          sc.user_id,
          u.username,
          u.first_name,
          u.last_name,
          CONCAT(u.first_name, ' ', u.last_name) as full_name,
          u.phone,
          u.email,
          u.profile_photo,
          u.qr_code,
          sc.custom_credit_limit,
          sc.total_due_given,
          sc.total_due_paid,
          sc.current_due_balance,
          sc.transaction_count,
          sc.average_payment_days,
          sc.last_transaction_date,
          sc.shop_rating_for_user,
          sc.is_blocked,
          sc.blocked_reason,
          sc.notes,
          sc.created_at as customer_since,
          cs.current_score as credit_score,
          cs.score_tier as credit_tier,
          cs.credit_limit as platform_credit_limit,
          cs.on_time_payments,
          cs.late_payments,
          cs.total_transactions as shops_transacted
        FROM shop_customers sc
        JOIN users u ON sc.user_id = u.id
        LEFT JOIN credit_scores cs ON u.id = cs.user_id
        WHERE sc.shop_id = $1 AND sc.user_id = $2
      `;

            const customerResult = await client.query(customerQuery, [
                shopId,
                userId,
            ]);

            if (customerResult.rows.length === 0) {
                throw new ApiError(404, "Customer not found");
            }

            const customer = customerResult.rows[0];

            // Get active dues summary
            const duesQuery = `
        SELECT 
          COUNT(*) as total_active,
          COALESCE(SUM(current_balance), 0) as total_balance,
          COUNT(CASE WHEN is_overdue = true THEN 1 END) as overdue_count,
          COALESCE(SUM(CASE WHEN is_overdue = true THEN current_balance ELSE 0 END), 0) as overdue_amount,
          MIN(due_date) as earliest_due_date,
          MAX(due_date) as latest_due_date
        FROM dues
        WHERE shop_id = $1 AND user_id = $2 AND status = 'ACTIVE'
      `;

            const duesResult = await client.query(duesQuery, [shopId, userId]);

            // Get payment behavior stats
            const statsQuery = `
        SELECT 
          COUNT(*) as total_payments,
          COALESCE(SUM(amount), 0) as total_paid_amount,
          COUNT(CASE WHEN DATE(p.created_at) <= d.due_date THEN 1 END) as on_time_payments,
          COUNT(CASE WHEN DATE(p.created_at) > d.due_date THEN 1 END) as late_payments,
          ROUND(AVG(EXTRACT(DAY FROM (p.created_at - d.created_at))), 1) as avg_days_to_pay
        FROM payments p
        JOIN dues d ON p.due_id = d.id
        WHERE p.shop_id = $1 AND p.user_id = $2 AND p.status = 'COMPLETED'
      `;

            const statsResult = await client.query(statsQuery, [
                shopId,
                userId,
            ]);

            // Get monthly transaction trend (last 6 months)
            const trendQuery = `
        SELECT 
          TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') as month,
          COUNT(*) as transaction_count,
          COALESCE(SUM(original_amount), 0) as total_amount
        FROM dues
        WHERE shop_id = $1 AND user_id = $2
        AND created_at >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY month DESC
      `;

            const trendResult = await client.query(trendQuery, [
                shopId,
                userId,
            ]);

            return {
                ...customer,
                dues_summary: duesResult.rows[0],
                payment_stats: statsResult.rows[0],
                monthly_trend: trendResult.rows,
            };
        } finally {
            client.release();
        }
    }

    /**
     * Get customer transaction history
     * S-CUS-003: Transaction History
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @param {Object} options - Query options
     * @returns {Object} Paginated transactions
     */
    async getCustomerTransactions(shopId, userId, options = {}) {
        const {
            page = 1,
            limit = 20,
            type = "all", // all, dues, payments
            status = null,
            startDate = null,
            endDate = null,
        } = options;

        const offset = (page - 1) * limit;
        const params = [shopId, userId];
        let paramCount = 2;

        if (type === "dues" || type === "all") {
            let duesWhere = ["d.shop_id = $1", "d.user_id = $2"];

            if (status) {
                paramCount++;
                duesWhere.push(`d.status = $${paramCount}`);
                params.push(status);
            }

            if (startDate) {
                paramCount++;
                duesWhere.push(`d.created_at >= $${paramCount}`);
                params.push(startDate);
            }

            if (endDate) {
                paramCount++;
                duesWhere.push(`d.created_at <= $${paramCount}`);
                params.push(endDate);
            }

            const duesQuery = `
        SELECT 
          d.id,
          'DUE' as transaction_type,
          d.due_code as reference,
          d.original_amount as amount,
          d.current_balance as balance,
          d.status,
          d.is_overdue,
          d.due_date,
          d.description,
          d.created_at,
          (
            SELECT json_agg(json_build_object(
              'item_name', si.product_name,
              'quantity', si.quantity,
              'unit_price', si.unit_price,
              'total_price', si.total_price
            ))
            FROM sale_items si WHERE si.sale_id = d.sale_id
          ) as items
        FROM dues d
        WHERE ${duesWhere.join(" AND ")}
        ORDER BY d.created_at DESC
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;

            params.push(limit, offset);
            const duesResult = await db.result(duesQuery, params);

            // Count total
            const countQuery = `
        SELECT COUNT(*) as total FROM dues d WHERE ${duesWhere.join(" AND ")}
      `;
            const countResult = await db.result(
                countQuery,
                params.slice(0, -2),
            );

            return {
                transactions: duesResult.rows,
                pagination: {
                    page,
                    limit,
                    total: parseInt(countResult.rows[0].total),
                    totalPages: Math.ceil(
                        parseInt(countResult.rows[0].total) / limit,
                    ),
                },
            };
        }

        if (type === "payments") {
            let paymentsWhere = ["p.shop_id = $1", "p.user_id = $2"];

            if (status) {
                paramCount++;
                paymentsWhere.push(`p.status = $${paramCount}`);
                params.push(status);
            }

            if (startDate) {
                paramCount++;
                paymentsWhere.push(`p.created_at >= $${paramCount}`);
                params.push(startDate);
            }

            if (endDate) {
                paramCount++;
                paymentsWhere.push(`p.created_at <= $${paramCount}`);
                params.push(endDate);
            }

            const paymentsQuery = `
        SELECT 
          p.id,
          'PAYMENT' as transaction_type,
          p.payment_code as reference,
          p.amount,
          p.payment_method,
          p.payment_type,
          p.status,
          p.receipt_number,
          p.notes,
          p.created_at,
          d.due_code,
          d.original_amount as due_amount
        FROM payments p
        JOIN dues d ON p.due_id = d.id
        WHERE ${paymentsWhere.join(" AND ")}
        ORDER BY p.created_at DESC
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;

            params.push(limit, offset);
            const paymentsResult = await db.result(paymentsQuery, params);

            const countQuery = `
        SELECT COUNT(*) as total FROM payments p WHERE ${paymentsWhere.join(" AND ")}
      `;
            const countResult = await db.result(
                countQuery,
                params.slice(0, -2),
            );

            return {
                transactions: paymentsResult.rows,
                pagination: {
                    page,
                    limit,
                    total: parseInt(countResult.rows[0].total),
                    totalPages: Math.ceil(
                        parseInt(countResult.rows[0].total) / limit,
                    ),
                },
            };
        }

        return {
            transactions: [],
            pagination: {page, limit, total: 0, totalPages: 0},
        };
    }

    /**
     * Set custom credit limit for customer
     * S-CUS-004: Set Custom Limit
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @param {number} limit - Credit limit amount
     * @returns {Object} Updated customer
     */
    async setCustomCreditLimit(shopId, userId, limit) {
        const query = `
      UPDATE shop_customers
      SET custom_credit_limit = $1, updated_at = NOW()
      WHERE shop_id = $2 AND user_id = $3
      RETURNING id, custom_credit_limit
    `;

        const result = await db.result(query, [limit, shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return result.rows[0];
    }

    /**
     * Remove custom credit limit (use platform default)
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Updated customer
     */
    async removeCustomCreditLimit(shopId, userId) {
        const query = `
      UPDATE shop_customers
      SET custom_credit_limit = NULL, updated_at = NOW()
      WHERE shop_id = $1 AND user_id = $2
      RETURNING id, custom_credit_limit
    `;

        const result = await db.result(query, [shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return {
            message:
                "Custom credit limit removed. Platform default will be used.",
        };
    }

    /**
     * Block a customer
     * S-CUS-005: Block Customer
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @param {string} reason - Block reason
     * @returns {Object} Updated customer
     */
    async blockCustomer(shopId, userId, reason) {
        const query = `
      UPDATE shop_customers
      SET is_blocked = true, blocked_reason = $1, updated_at = NOW()
      WHERE shop_id = $2 AND user_id = $3
      RETURNING id, is_blocked, blocked_reason
    `;

        const result = await db.result(query, [reason, shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return result.rows[0];
    }

    /**
     * Unblock a customer
     * S-CUS-005: Block Customer (unblock action)
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Updated customer
     */
    async unblockCustomer(shopId, userId) {
        const query = `
      UPDATE shop_customers
      SET is_blocked = false, blocked_reason = NULL, updated_at = NOW()
      WHERE shop_id = $1 AND user_id = $2
      RETURNING id, is_blocked
    `;

        const result = await db.result(query, [shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return result.rows[0];
    }

    /**
     * Update customer notes
     * S-CUS-007: Private Notes
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @param {string} notes - Notes text
     * @returns {Object} Updated customer
     */
    async updateCustomerNotes(shopId, userId, notes) {
        const query = `
      UPDATE shop_customers
      SET notes = $1, updated_at = NOW()
      WHERE shop_id = $2 AND user_id = $3
      RETURNING id, notes
    `;

        const result = await db.result(query, [notes, shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return result.rows[0];
    }

    /**
     * Rate a customer
     * S-CUS-008: Give Review (Rating for customer)
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @param {number} rating - Rating (1-5)
     * @returns {Object} Updated customer
     */
    async rateCustomer(shopId, userId, rating) {
        if (rating < 1 || rating > 5) {
            throw new ApiError(400, "Rating must be between 1 and 5");
        }

        const query = `
      UPDATE shop_customers
      SET shop_rating_for_user = $1, updated_at = NOW()
      WHERE shop_id = $2 AND user_id = $3
      RETURNING id, shop_rating_for_user
    `;

        const result = await db.result(query, [rating, shopId, userId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Customer not found");
        }

        return result.rows[0];
    }

    /**
     * Search customers by QR code or phone
     * S-CUS-009: Search Customer + S-VER-001/002
     * @param {string} shopId - Shop UUID
     * @param {Object} searchParams - Search parameters
     * @returns {Object} Customer or user info
     */
    async searchCustomer(shopId, searchParams) {
        const {phone, qr_code, username} = searchParams;

        if (!phone && !qr_code && !username) {
            throw new ApiError(400, "Phone, QR code, or username is required");
        }

        let whereCondition;
        let param;

        if (phone) {
            // Normalize phone number
            const normalizedPhone = phone
                .replace(/\D/g, "")
                .replace(/^(880|0)/, "");
            whereCondition = `u.phone LIKE '%' || $1`;
            param = normalizedPhone;
        } else if (qr_code) {
            whereCondition = `u.qr_code = $1`;
            param = qr_code;
        } else {
            whereCondition = `u.username = $1`;
            param = username;
        }

        // First check if already a customer
        const customerQuery = `
      SELECT 
        sc.id,
        sc.user_id,
        u.username,
        CONCAT(u.first_name, ' ', u.last_name) as full_name,
        u.phone,
        u.profile_photo,
        u.qr_code,
        sc.custom_credit_limit,
        sc.current_due_balance,
        sc.transaction_count,
        sc.average_payment_days,
        sc.is_blocked,
        cs.current_score as credit_score,
        cs.score_tier as credit_tier,
        cs.credit_limit as platform_credit_limit,
        true as is_existing_customer
      FROM users u
      LEFT JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $2
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      WHERE ${whereCondition} AND u.status = 'ACTIVE'
    `;

        const result = await db.result(customerQuery, [param, shopId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "User not found");
        }

        const user = result.rows[0];

        // If not existing customer, return basic info
        if (!user.id) {
            return {
                user_id: user.user_id,
                username: user.username,
                full_name: user.full_name,
                phone: user.phone,
                profile_photo: user.profile_photo,
                credit_score: user.credit_score,
                credit_tier: user.credit_tier,
                platform_credit_limit: user.platform_credit_limit,
                is_existing_customer: false,
            };
        }

        return user;
    }

    /**
     * Get customer payment statistics
     * S-CUS-010: Payment Stats
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Payment statistics
     */
    async getCustomerPaymentStats(shopId, userId) {
        const query = `
      WITH payment_data AS (
        SELECT 
          p.id,
          p.amount,
          p.payment_method,
          p.status,
          p.created_at,
          d.due_date,
          CASE 
            WHEN DATE(p.created_at) <= d.due_date THEN 'ON_TIME'
            ELSE 'LATE'
          END as payment_timing,
          EXTRACT(DAY FROM (p.created_at - d.created_at)) as days_to_pay
        FROM payments p
        JOIN dues d ON p.due_id = d.id
        WHERE p.shop_id = $1 AND p.user_id = $2 AND p.status = 'COMPLETED'
      )
      SELECT 
        COUNT(*) as total_payments,
        COALESCE(SUM(amount), 0) as total_amount_paid,
        COUNT(CASE WHEN payment_timing = 'ON_TIME' THEN 1 END) as on_time_payments,
        COUNT(CASE WHEN payment_timing = 'LATE' THEN 1 END) as late_payments,
        ROUND(
          COUNT(CASE WHEN payment_timing = 'ON_TIME' THEN 1 END)::DECIMAL / 
          NULLIF(COUNT(*), 0) * 100, 
          2
        ) as on_time_rate,
        ROUND(AVG(days_to_pay), 1) as avg_days_to_pay,
        MIN(days_to_pay) as min_days_to_pay,
        MAX(days_to_pay) as max_days_to_pay,
        json_object_agg(
          COALESCE(payment_method, 'UNKNOWN'),
          COUNT(*) 
        ) FILTER (WHERE payment_method IS NOT NULL) as payment_methods_breakdown
      FROM payment_data
    `;

        const result = await db.result(query, [shopId, userId]);

        // Get monthly payment trend
        const trendQuery = `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', p.created_at), 'YYYY-MM') as month,
        COUNT(*) as payment_count,
        COALESCE(SUM(p.amount), 0) as amount
      FROM payments p
      WHERE p.shop_id = $1 AND p.user_id = $2 AND p.status = 'COMPLETED'
      AND p.created_at >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', p.created_at)
      ORDER BY month DESC
    `;

        const trendResult = await db.result(trendQuery, [shopId, userId]);

        return {
            summary: result.rows[0],
            monthly_trend: trendResult.rows,
        };
    }

    /**
     * Add new customer relationship (when creating first due)
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Created customer relationship
     */
    async addCustomer(shopId, userId) {
        // Check if user exists and is active
        const userCheck = await db.result(
            "SELECT id, status FROM users WHERE id = $1",
            [userId],
        );

        if (userCheck.rows.length === 0) {
            throw new ApiError(404, "User not found");
        }

        if (userCheck.rows[0].status !== "ACTIVE") {
            throw new ApiError(400, "User account is not active");
        }

        // Check if already a customer
        const existingCheck = await db.result(
            "SELECT id FROM shop_customers WHERE shop_id = $1 AND user_id = $2",
            [shopId, userId],
        );

        if (existingCheck.rows.length > 0) {
            throw new ApiError(409, "User is already a customer");
        }

        const insertQuery = `
      INSERT INTO shop_customers (shop_id, user_id)
      VALUES ($1, $2)
      RETURNING id, shop_id, user_id, created_at
    `;

        const result = await db.result(insertQuery, [shopId, userId]);
        return result.rows[0];
    }

    /**
     * Verify user credit score (S-VER-001 to S-VER-004)
     * @param {string} shopId - Shop UUID
     * @param {string} userId - User UUID
     * @returns {Object} Credit verification result
     */
    async verifyUserCredit(shopId, userId) {
        const client = await pool.connect();

        try {
            // Get user credit info
            const creditQuery = `
        SELECT 
          u.id as user_id,
          u.username,
          CONCAT(u.first_name, ' ', u.last_name) as full_name,
          u.phone,
          u.profile_photo,
          cs.current_score as score,
          cs.score_tier as tier,
          cs.credit_limit,
          cs.on_time_payments,
          cs.late_payments,
          cs.used_credit,
          cs.available_credit,
          cs.total_transactions,
          cs.updated_at as last_updated,
          (SELECT COALESCE(SUM(total_amount), 0) FROM dues WHERE user_id = u.id) as total_due_amount,
          (SELECT COALESCE(SUM(original_amount - current_balance), 0) FROM dues WHERE user_id = u.id) as total_paid_amount,
          (SELECT COUNT(DISTINCT shop_id) FROM shop_customers WHERE user_id = u.id) as total_shops_transacted
        FROM users u
        LEFT JOIN credit_scores cs ON u.id = cs.user_id
        WHERE u.id = $1 AND u.status = 'ACTIVE'
      `;

            const creditResult = await client.query(creditQuery, [userId]);

            if (creditResult.rows.length === 0) {
                throw new ApiError(404, "User not found or inactive");
            }

            const creditInfo = creditResult.rows[0];

            // Get shop settings for minimum score requirement
            const settingsQuery = `
        SELECT min_credit_score_required, max_due_amount
        FROM shop_settings
        WHERE shop_id = $1
      `;
            const settingsResult = await client.query(settingsQuery, [shopId]);
            const settings = settingsResult.rows[0] || {
                min_credit_score_required: 400,
                max_due_amount: 5000,
            };

            // Check if customer exists and get custom limit
            const customerQuery = `
        SELECT custom_credit_limit, is_blocked, current_due_balance
        FROM shop_customers
        WHERE shop_id = $1 AND user_id = $2
      `;
            const customerResult = await client.query(customerQuery, [
                shopId,
                userId,
            ]);
            const customer = customerResult.rows[0];

            // Calculate effective credit limit
            const platformLimit = creditInfo.credit_limit || 0;
            const customLimit = customer?.custom_credit_limit;
            const effectiveLimit =
                customLimit !== null
                    ? customLimit
                    : Math.min(platformLimit, settings.max_due_amount);
            const currentBalance = customer?.current_due_balance || 0;
            const availableCredit = Math.max(
                0,
                effectiveLimit - currentBalance,
            );

            // Determine eligibility
            const isBlocked = customer?.is_blocked || false;
            const meetsMinScore =
                (creditInfo.score || 0) >= settings.min_credit_score_required;
            const hasAvailableCredit = availableCredit > 0;
            const isEligible =
                !isBlocked && meetsMinScore && hasAvailableCredit;

            // Log verification
            // score_verification_logs table has been dropped — skipping INSERT
            // await client.query(
            //     `
            // INSERT INTO score_verification_logs
            // (user_id, verified_by_type, verified_by_id, score_at_verification,
            //  tier_at_verification, credit_limit_shown, verification_method)
            // VALUES ($1, 'SHOP', $2, $3, $4, $5, 'API')
            //   `,
            //     [
            //         userId,
            //         shopId,
            //         creditInfo.score || 0,
            //         creditInfo.tier || "NONE",
            //         effectiveLimit,
            //     ],
            // );

            return {
                user: {
                    id: creditInfo.user_id,
                    username: creditInfo.username,
                    full_name: creditInfo.full_name,
                    phone: creditInfo.phone,
                    profile_photo: creditInfo.profile_photo,
                },
                credit: {
                    score: creditInfo.score || 0,
                    tier: creditInfo.tier || "NONE",
                    platform_limit: platformLimit,
                    custom_limit: customLimit,
                    effective_limit: effectiveLimit,
                    current_balance: currentBalance,
                    available_credit: availableCredit,
                },
                history: {
                    on_time_payments: creditInfo.on_time_payments || 0,
                    late_payments: creditInfo.late_payments || 0,
                    total_due_amount: creditInfo.total_due_amount || 0,
                    total_paid_amount: creditInfo.total_paid_amount || 0,
                    shops_transacted: creditInfo.total_shops_transacted || 0,
                },
                eligibility: {
                    is_eligible: isEligible,
                    is_blocked: isBlocked,
                    meets_min_score: meetsMinScore,
                    has_available_credit: hasAvailableCredit,
                    min_score_required: settings.min_credit_score_required,
                    reasons: isEligible
                        ? []
                        : [
                              isBlocked ? "Customer is blocked" : null,
                              !meetsMinScore
                                  ? `Credit score below minimum (${settings.min_credit_score_required})`
                                  : null,
                              !hasAvailableCredit
                                  ? "No available credit limit"
                                  : null,
                          ].filter(Boolean),
                },
                verified_at: new Date().toISOString(),
            };
        } finally {
            client.release();
        }
    }

    /**
     * Get dashboard statistics for customers
     * @param {string} shopId - Shop UUID
     * @returns {Object} Customer dashboard stats
     */
    async getCustomerDashboard(shopId) {
        const query = `
      SELECT 
        COUNT(*) as total_customers,
        COUNT(CASE WHEN is_blocked = true THEN 1 END) as blocked_customers,
        COUNT(CASE WHEN current_due_balance > 0 THEN 1 END) as customers_with_dues,
        COALESCE(SUM(current_due_balance), 0) as total_outstanding,
        COALESCE(SUM(total_due_given), 0) as total_credit_given,
        COALESCE(SUM(total_due_paid), 0) as total_collected,
        COALESCE(AVG(average_payment_days), 0) as avg_payment_days,
        COUNT(CASE WHEN last_transaction_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as active_last_30_days,
        (
          SELECT COUNT(DISTINCT user_id) FROM dues 
          WHERE shop_id = $1 AND is_overdue = true AND status = 'ACTIVE'
        ) as customers_with_overdue
      FROM shop_customers
      WHERE shop_id = $1
    `;

        const result = await db.result(query, [shopId]);

        // Get top customers by transaction volume
        const topCustomersQuery = `
      SELECT 
        sc.user_id,
        CONCAT(u.first_name, ' ', u.last_name) as full_name,
        u.username,
        sc.total_due_given,
        sc.total_due_paid,
        sc.transaction_count,
        sc.average_payment_days
      FROM shop_customers sc
      JOIN users u ON sc.user_id = u.id
      WHERE sc.shop_id = $1
      ORDER BY sc.total_due_given DESC
      LIMIT 5
    `;

        const topCustomersResult = await db.result(topCustomersQuery, [shopId]);

        return {
            summary: result.rows[0],
            top_customers: topCustomersResult.rows,
        };
    }
}

module.exports = new ShopCustomerService();
