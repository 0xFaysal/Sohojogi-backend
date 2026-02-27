/**
 * Shop Due Management Service
 * ===========================
 * Business logic for shop due/credit management
 *
 * Features:
 * - S-DUE-001: Create New Due [H]
 * - S-DUE-002: View Active Dues [H]
 * - S-DUE-003: Due Details [H]
 * - S-DUE-004: Mark Paid [H]
 * - S-DUE-005: Partial Payment [H]
 * - S-DUE-006: Edit Amount [M]
 * - S-DUE-007: Cancel Due [M]
 * - S-DUE-008: Extend Date [M]
 * - S-DUE-009: Send Reminder [H]
 * - S-DUE-010: Search Dues [M]
 * - S-DUE-011: Overdue Mgmt [H]
 * - S-DUE-012: Bulk Payment [L]
 *
 * Related User Features:
 * - U-TXN-001: View Active Dues
 * - U-TXN-004: Approve Transaction
 * - U-TXN-005: Reject Transaction
 */

const {db, pool} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const socketService = require("../../../services/socket.service");
const logger = require("../../../utils/logger");

// Lazy-loaded to avoid circular deps
let _notificationsService = null;
function getNotificationsService() {
    if (!_notificationsService) {
        _notificationsService = require("../../common/notifications/notifications.service").notificationsService;
    }
    return _notificationsService;
}

class ShopDueService {
    /**
     * Generate unique due code
     * @returns {string} Due code in format: DUE-XXXXXXXX
     */
    async generateDueCode() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `DUE-${timestamp}${random}`;
    }

    /**
     * Generate unique payment code
     * @returns {string} Payment code in format: PAY-XXXXXXXX
     */
    async generatePaymentCode() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `PAY-${timestamp}${random}`;
    }

    /**
     * Create a new due/credit
     * S-DUE-001: Create New Due
     * @param {string} shopId - Shop UUID
     * @param {Object} dueData - Due information
     * @returns {Object} Created due
     */
    async createDue(shopId, dueData) {
        const {
            user_id,
            amount,
            description,
            due_date,
            grace_period_days = 3,
            items = [],
        } = dueData;

        // Verify user exists and is not blocked
        const userCheck = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.status,
        sc.is_blocked, sc.custom_credit_limit, sc.current_due_balance
      FROM users u
      LEFT JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
      WHERE u.id = $2`,
            [shopId, user_id],
        );

        if (!userCheck.rows[0]) {
            throw new ApiError(404, "User not found");
        }

        const user = userCheck.rows[0];

        if (user.status !== "ACTIVE") {
            throw new ApiError(400, "User account is not active");
        }

        if (user.is_blocked) {
            throw new ApiError(400, "This customer is blocked from your shop");
        }

        // Get shop settings for credit limits
        const shopSettings = await db.result(
            `SELECT max_due_amount, default_due_days, min_credit_score_required
       FROM shop_settings WHERE shop_id = $1`,
            [shopId],
        );

        const settings = shopSettings.rows[0] || {
            max_due_amount: 50000,
            default_due_days: 30,
            min_credit_score_required: 0,
        };

        // Check user's credit score if required
        if (settings.min_credit_score_required > 0) {
            const creditScore = await db.result(
                `SELECT current_score FROM credit_scores WHERE user_id = $1`,
                [user_id],
            );

            const score = creditScore.rows[0]?.current_score || 0;
            if (score < settings.min_credit_score_required) {
                throw new ApiError(
                    400,
                    `User's credit score (${score}) is below minimum requirement (${settings.min_credit_score_required})`,
                );
            }
        }

        // Calculate credit limit (custom or from credit tier)
        let creditLimit = user.custom_credit_limit;

        if (!creditLimit) {
            const tierLimit = await db.result(
                `SELECT ctb.credit_limit 
         FROM credit_scores cs
         JOIN credit_tiers ctb ON ctb.tier_name = cs.score_tier
         WHERE cs.user_id = $1`,
                [user_id],
            );
            creditLimit =
                tierLimit.rows[0]?.credit_limit || settings.max_due_amount;
        }

        // Check if new due exceeds credit limit
        const currentBalance = parseFloat(user.current_due_balance || 0);
        const newBalance = currentBalance + parseFloat(amount);

        if (newBalance > creditLimit) {
            throw new ApiError(
                400,
                `Due amount exceeds credit limit. Available credit: ${(creditLimit - currentBalance).toFixed(2)} BDT`,
            );
        }

        // Generate due code
        const dueCode = await this.generateDueCode();

        // Calculate due date if not provided
        const finalDueDate =
            due_date ||
            new Date(
                Date.now() + settings.default_due_days * 24 * 60 * 60 * 1000,
            );

        // Start transaction
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Create a standalone sales record (unifies dues with POS sales)
            const saleCode =
                "SD-" +
                Date.now().toString(36).toUpperCase() +
                Math.random().toString(36).substring(2, 5).toUpperCase();
            const saleResult = await client.query(
                `INSERT INTO sales (
          sale_code, shop_id, user_id,
          subtotal, discount_amount, discount_type, tax_amount, total_amount,
          payment_status, sale_status, notes, sale_type
        ) VALUES ($1, $2, $3, $4, 0, 'FIXED', 0, $4, 'DUE', 'COMPLETED', $5, 'STANDALONE_DUE')
        RETURNING id`,
                [saleCode, shopId, user_id, amount, description],
            );
            const saleId = saleResult.rows[0].id;

            // Create due linked to the sales record
            const dueResult = await client.query(
                `INSERT INTO dues (
          due_code, shop_id, user_id, original_amount, current_balance,
          total_amount, description, due_date, grace_period_days, status, sale_id
        ) VALUES ($1, $2, $3, $4, $4, $4, $5, $6, $7, 'PENDING_APPROVAL', $8)
        RETURNING *`,
                [
                    dueCode,
                    shopId,
                    user_id,
                    amount,
                    description,
                    finalDueDate,
                    grace_period_days,
                    saleId,
                ],
            );

            const due = dueResult.rows[0];

            // Insert items into sale_items (unified table)
            if (items.length > 0) {
                for (const item of items) {
                    await client.query(
                        `INSERT INTO sale_items (
             sale_id, product_id, product_name,
             quantity, unit_price, discount_amount, tax_amount, total_price
           ) VALUES ($1, $2, $3, $4, $5, 0, 0, $6)`,
                        [
                            saleId,
                            item.product_id || null,
                            item.item_name,
                            item.quantity,
                            item.unit_price,
                            item.quantity * item.unit_price,
                        ],
                    );
                }
            }

            // Update or create shop_customer relationship
            await client.query(
                `INSERT INTO shop_customers (shop_id, user_id, current_due_balance, transaction_count, last_transaction_date)
         VALUES ($1, $2, $3, 1, NOW())
         ON CONFLICT (shop_id, user_id) DO UPDATE SET
           current_due_balance = shop_customers.current_due_balance + $3,
           transaction_count = shop_customers.transaction_count + 1,
           last_transaction_date = NOW(),
           updated_at = NOW()`,
                [shopId, user_id, amount],
            );

            // Create notification for user
            const dueNotifMsg = `${user.first_name}, you have a new due of ৳${amount} from a shop. Please review and approve.`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type, 
          related_type, related_id, priority
        ) VALUES (
          'USER', $1, 'New Due Request', 
          $2, 'TRANSACTION', 'DUE', $3, 'HIGH'
        )`,
                [user_id, dueNotifMsg, due.id],
            );

            await client.query("COMMIT");

            // Push real-time notification
            try {
                socketService.sendToEntity("USER", user_id, "notification", {
                    type: "TRANSACTION",
                    title: "New Due Request",
                    message: dueNotifMsg,
                    data: {due_id: due.id, amount},
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to user (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("USER", user_id, "New Due Request", dueNotifMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            // Get complete due with items
            return this.getDueDetails(shopId, due.id);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get all dues for a shop with filters
     * S-DUE-002: View Active Dues
     * S-DUE-010: Search Dues
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Paginated dues list
     */
    async getDues(shopId, options = {}) {
        const {
            page = 1,
            limit = 20,
            search = "",
            status = "all",
            userId = null,
            isOverdue = null,
            startDate = null,
            endDate = null,
            minAmount = null,
            maxAmount = null,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [shopId];
        let paramCount = 1;
        let whereConditions = ["d.shop_id = $1"];

        // Search filter (due code, user name, phone)
        if (search) {
            paramCount++;
            whereConditions.push(`(
        d.due_code ILIKE $${paramCount} OR
        u.first_name ILIKE $${paramCount} OR
        u.last_name ILIKE $${paramCount} OR
        u.phone ILIKE $${paramCount}
      )`);
            params.push(`%${search}%`);
        }

        // Status filter
        if (status !== "all") {
            paramCount++;
            whereConditions.push(`d.status = $${paramCount}`);
            params.push(status);
        }

        // User filter
        if (userId) {
            paramCount++;
            whereConditions.push(`d.user_id = $${paramCount}`);
            params.push(userId);
        }

        // Overdue filter
        if (isOverdue !== null) {
            whereConditions.push(`d.is_overdue = ${isOverdue}`);
        }

        // Date range filter
        if (startDate) {
            paramCount++;
            whereConditions.push(`d.created_at >= $${paramCount}`);
            params.push(startDate);
        }

        if (endDate) {
            paramCount++;
            whereConditions.push(`d.created_at <= $${paramCount}`);
            params.push(endDate);
        }

        // Amount range filter
        if (minAmount !== null) {
            paramCount++;
            whereConditions.push(`d.total_amount >= $${paramCount}`);
            params.push(minAmount);
        }

        if (maxAmount !== null) {
            paramCount++;
            whereConditions.push(`d.total_amount <= $${paramCount}`);
            params.push(maxAmount);
        }

        // Validate sort fields
        const validSortFields = [
            "created_at",
            "due_date",
            "total_amount",
            "current_balance",
            "status",
        ];
        const safeSort = validSortFields.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const whereClause = whereConditions.join(" AND ");

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) FROM dues d 
       JOIN users u ON u.id = d.user_id
       WHERE ${whereClause}`,
            params,
        );
        const totalItems = parseInt(countResult.rows[0].count);

        // Get dues
        const duesResult = await db.result(
            `SELECT 
        d.id, d.due_code, d.original_amount, d.current_balance,
        d.late_fee, d.total_amount, d.description, d.due_date,
        d.grace_period_days, d.status, d.user_approved,
        d.is_overdue, d.overdue_days, d.created_at, d.paid_at,
        u.id as user_id, u.first_name, u.last_name, u.username,
        u.phone, u.profile_photo,
        (SELECT COUNT(*) FROM sale_items si
           JOIN sales s2 ON s2.id = si.sale_id
           WHERE s2.id = d.sale_id) as item_count,
        (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.due_id = d.id AND p.status = 'COMPLETED') as paid_amount
      FROM dues d
      JOIN users u ON u.id = d.user_id
      WHERE ${whereClause}
      ORDER BY d.${safeSort} ${safeOrder}
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
            [...params, limit, offset],
        );

        return {
            dues: duesResult.rows.map((due) => ({
                id: due.id,
                due_code: due.due_code,
                original_amount: parseFloat(due.original_amount),
                current_balance: parseFloat(due.current_balance),
                late_fee: parseFloat(due.late_fee || 0),
                total_amount: parseFloat(due.total_amount),
                paid_amount: parseFloat(due.paid_amount || 0),
                description: due.description,
                due_date: due.due_date,
                grace_period_days: due.grace_period_days,
                status: due.status,
                user_approved: due.user_approved,
                is_overdue: due.is_overdue,
                overdue_days: due.overdue_days,
                item_count: parseInt(due.item_count),
                created_at: due.created_at,
                paid_at: due.paid_at,
                customer: {
                    id: due.user_id,
                    name: `${due.first_name} ${due.last_name}`,
                    username: due.username,
                    phone: due.phone,
                    profile_photo: due.profile_photo,
                },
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
     * Get due details with items and payment history
     * S-DUE-003: Due Details
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @returns {Object} Due details
     */
    async getDueDetails(shopId, dueId) {
        // Get due
        const dueResult = await db.result(
            `SELECT 
        d.*,
        u.id as user_id, u.first_name, u.last_name, u.username,
        u.phone, u.email, u.profile_photo,
        s.shop_name
      FROM dues d
      JOIN users u ON u.id = d.user_id
      JOIN shops s ON s.id = d.shop_id
      WHERE d.id = $1 AND d.shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Get due items (via the linked sale_items record)
        const itemsResult = await db.result(
            `SELECT 
        si.id, si.product_id, si.product_name as item_name, si.quantity, 
        si.unit_price, si.total_price,
        p.product_name, p.barcode
      FROM sale_items si
      LEFT JOIN products p ON p.id = si.product_id
      WHERE si.sale_id = $1
      ORDER BY si.id`,
            [due.sale_id],
        );

        // Get payment history (DUE_REPAYMENT entries)
        const paymentsResult = await db.result(
            `SELECT 
        id, payment_code, amount, payment_method, payment_type,
        status, marked_by, notes, created_at, verified_at
      FROM payments
      WHERE due_id = $1 AND payment_type = 'DUE_REPAYMENT'
      ORDER BY created_at DESC`,
            [dueId],
        );

        return {
            id: due.id,
            due_code: due.due_code,
            shop_name: due.shop_name,
            original_amount: parseFloat(due.original_amount),
            current_balance: parseFloat(due.current_balance),
            late_fee: parseFloat(due.late_fee || 0),
            total_amount: parseFloat(due.total_amount),
            description: due.description,
            due_date: due.due_date,
            grace_period_days: due.grace_period_days,
            status: due.status,
            user_approved: due.user_approved,
            user_approved_at: due.user_approved_at,
            user_rejection_reason: due.user_rejection_reason,
            is_overdue: due.is_overdue,
            overdue_days: due.overdue_days,
            created_at: due.created_at,
            updated_at: due.updated_at,
            paid_at: due.paid_at,
            customer: {
                id: due.user_id,
                name: `${due.first_name} ${due.last_name}`,
                username: due.username,
                phone: due.phone,
                email: due.email,
                profile_photo: due.profile_photo,
            },
            items: itemsResult.rows.map((item) => ({
                id: item.id,
                product_id: item.product_id,
                product_name: item.product_name || item.item_name,
                barcode: item.barcode,
                item_name: item.item_name,
                quantity: parseFloat(item.quantity),
                unit_price: parseFloat(item.unit_price),
                total_price: parseFloat(item.total_price),
            })),
            payments: paymentsResult.rows.map((payment) => ({
                id: payment.id,
                payment_code: payment.payment_code,
                amount: parseFloat(payment.amount),
                payment_method: payment.payment_method,
                payment_type: payment.payment_type,
                status: payment.status,
                marked_by: payment.marked_by,
                notes: payment.notes,
                created_at: payment.created_at,
                verified_at: payment.verified_at,
            })),
            payment_summary: {
                total_paid: paymentsResult.rows
                    .filter((p) => p.status === "COMPLETED")
                    .reduce((sum, p) => sum + parseFloat(p.amount), 0),
                pending_payments: paymentsResult.rows.filter(
                    (p) => p.status === "PENDING",
                ).length,
                total_payments: paymentsResult.rows.length,
            },
        };
    }

    /**
     * Record a payment (full or partial)
     * S-DUE-004: Mark Paid
     * S-DUE-005: Partial Payment
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @param {Object} paymentData - Payment information
     * @returns {Object} Updated due with payment
     */
    async recordPayment(shopId, dueId, paymentData) {
        const {amount, payment_method = "CASH", notes = null} = paymentData;

        // Get current due
        const dueResult = await db.result(
            `SELECT d.*, u.first_name, u.last_name
       FROM dues d
       JOIN users u ON u.id = d.user_id
       WHERE d.id = $1 AND d.shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Validate status
        if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
            throw new ApiError(
                400,
                `Cannot record payment for due with status: ${due.status}`,
            );
        }

        const currentBalance = parseFloat(due.current_balance);
        const paymentAmount = parseFloat(amount);

        if (paymentAmount <= 0) {
            throw new ApiError(400, "Payment amount must be greater than 0");
        }

        if (paymentAmount > currentBalance) {
            throw new ApiError(
                400,
                `Payment amount (${paymentAmount}) exceeds balance (${currentBalance})`,
            );
        }

        // Generate payment code
        const paymentCode = await this.generatePaymentCode();

        // Determine new status
        const newBalance = currentBalance - paymentAmount;
        const isFullPayment = newBalance <= 0;
        const newStatus = isFullPayment ? "PAID" : "PARTIALLY_PAID";

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Create payment record in unified payments table
            const paymentResult = await client.query(
                `INSERT INTO payments (
          payment_code, due_id, user_id, shop_id, amount, 
          payment_method, payment_type, status, marked_by, notes, verified_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'DUE_REPAYMENT', 'COMPLETED', 'SHOP', $7, NOW())
        RETURNING *`,
                [
                    paymentCode,
                    dueId,
                    due.user_id,
                    shopId,
                    paymentAmount,
                    payment_method,
                    notes,
                ],
            );

            // Update due
            await client.query(
                `UPDATE dues SET
          current_balance = $1,
          status = $2::VARCHAR,
          paid_at = CASE WHEN $2::VARCHAR = 'PAID' THEN NOW() ELSE paid_at END,
          is_overdue = CASE WHEN $2::VARCHAR = 'PAID' THEN false ELSE is_overdue END,
          updated_at = NOW()
        WHERE id = $3`,
                [newBalance, newStatus, dueId],
            );

            // Update shop_customer balance
            await client.query(
                `UPDATE shop_customers SET
          current_due_balance = current_due_balance - $1,
          total_due_paid = COALESCE(total_due_paid, 0) + $1,
          updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3`,
                [paymentAmount, shopId, due.user_id],
            );

            // Create notification for user
            const payNotifMsg = `Payment of ৳${paymentAmount} has been recorded for your due. Remaining: ৳${newBalance}`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES (
          'USER', $1, 'Payment Recorded',
          $2, 'PAYMENT', 'DUE', $3, 'MEDIUM'
        )`,
                [due.user_id, payNotifMsg, dueId],
            );

            await client.query("COMMIT");

            // Push real-time notification
            try {
                socketService.sendToEntity(
                    "USER",
                    due.user_id,
                    "notification",
                    {
                        type: "PAYMENT",
                        title: "Payment Recorded",
                        message: payNotifMsg,
                        data: {due_id: dueId, amount: paymentAmount},
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to user (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("USER", due.user_id, "Payment Recorded", payNotifMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            return this.getDueDetails(shopId, dueId);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Edit due amount (only if not approved yet)
     * S-DUE-006: Edit Amount
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @param {Object} updateData - Update information
     * @returns {Object} Updated due
     */
    async editDue(shopId, dueId, updateData) {
        const {amount, description, due_date} = updateData;

        // Get current due
        const dueResult = await db.result(
            `SELECT * FROM dues WHERE id = $1 AND shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Can only edit pending dues
        if (due.status !== "PENDING_APPROVAL") {
            throw new ApiError(
                400,
                "Can only edit dues that are pending approval",
            );
        }

        // Build update query
        const updates = [];
        const params = [];
        let paramCount = 0;

        if (amount !== undefined) {
            paramCount++;
            updates.push(`original_amount = $${paramCount}`);
            updates.push(`current_balance = $${paramCount}`);
            updates.push(`total_amount = $${paramCount}`);
            params.push(amount);
        }

        if (description !== undefined) {
            paramCount++;
            updates.push(`description = $${paramCount}`);
            params.push(description);
        }

        if (due_date !== undefined) {
            paramCount++;
            updates.push(`due_date = $${paramCount}`);
            params.push(due_date);
        }

        if (updates.length === 0) {
            throw new ApiError(400, "No valid fields to update");
        }

        updates.push("updated_at = NOW()");
        params.push(dueId, shopId);

        await db.result(
            `UPDATE dues SET ${updates.join(", ")}
       WHERE id = $${paramCount + 1} AND shop_id = $${paramCount + 2}`,
            params,
        );

        // If amount changed, update customer balance
        if (amount !== undefined) {
            const amountDiff =
                parseFloat(amount) - parseFloat(due.original_amount);
            await db.result(
                `UPDATE shop_customers SET
          current_due_balance = current_due_balance + $1,
          updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3`,
                [amountDiff, shopId, due.user_id],
            );
        }

        return this.getDueDetails(shopId, dueId);
    }

    /**
     * Cancel a due
     * S-DUE-007: Cancel Due
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @param {string} reason - Cancellation reason
     * @returns {Object} Cancelled due
     */
    async cancelDue(shopId, dueId, reason) {
        // Get current due
        const dueResult = await db.result(
            `SELECT * FROM dues WHERE id = $1 AND shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Can only cancel pending or active dues
        if (!["PENDING_APPROVAL", "ACTIVE"].includes(due.status)) {
            throw new ApiError(400, "Can only cancel pending or active dues");
        }

        // Check if any payments exist
        const paymentsCheck = await db.result(
            `SELECT COUNT(*) FROM payments WHERE due_id = $1 AND status = 'COMPLETED'`,
            [dueId],
        );

        if (parseInt(paymentsCheck.rows[0].count) > 0) {
            throw new ApiError(
                400,
                "Cannot cancel due with completed payments. Use refund instead.",
            );
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Update due status
            await client.query(
                `UPDATE dues SET
          status = 'CANCELLED',
          description = CASE 
            WHEN description IS NULL THEN $1 
            ELSE description || ' [Cancelled: ' || $1 || ']'
          END,
          updated_at = NOW()
        WHERE id = $2`,
                [reason, dueId],
            );

            // Update customer balance
            await client.query(
                `UPDATE shop_customers SET
          current_due_balance = current_due_balance - $1,
          updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3`,
                [due.current_balance, shopId, due.user_id],
            );

            // Notify user
            const cancelMsg = `A due of ৳${due.current_balance} has been cancelled. Reason: ${reason}`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES ('USER', $1, 'Due Cancelled', $2, 'TRANSACTION', 'DUE', $3, 'MEDIUM')`,
                [due.user_id, cancelMsg, dueId],
            );

            await client.query("COMMIT");

            // Push real-time notification
            try {
                socketService.sendToEntity(
                    "USER",
                    due.user_id,
                    "notification",
                    {
                        type: "TRANSACTION",
                        title: "Due Cancelled",
                        message: cancelMsg,
                        data: {due_id: dueId},
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to user (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("USER", due.user_id, "Due Cancelled", cancelMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            return this.getDueDetails(shopId, dueId);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Extend due date
     * S-DUE-008: Extend Date
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @param {Object} extendData - Extension information
     * @returns {Object} Updated due
     */
    async extendDueDate(shopId, dueId, extendData) {
        const {new_due_date, extend_days, reason} = extendData;

        // Get current due
        const dueResult = await db.result(
            `SELECT * FROM dues WHERE id = $1 AND shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Cannot extend paid or cancelled dues
        if (["PAID", "CANCELLED"].includes(due.status)) {
            throw new ApiError(400, "Cannot extend paid or cancelled dues");
        }

        // Calculate new due date
        let newDueDate;
        if (new_due_date) {
            newDueDate = new Date(new_due_date);
        } else if (extend_days) {
            newDueDate = new Date(due.due_date);
            newDueDate.setDate(newDueDate.getDate() + extend_days);
        } else {
            throw new ApiError(
                400,
                "Provide either new_due_date or extend_days",
            );
        }

        // New date must be in future
        if (newDueDate <= new Date()) {
            throw new ApiError(400, "New due date must be in the future");
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Update due date
            await client.query(
                `UPDATE dues SET
          due_date = $1,
          is_overdue = false,
          overdue_days = 0,
          description = CASE 
            WHEN $2 IS NOT NULL THEN COALESCE(description, '') || ' [Extended: ' || $2 || ']'
            ELSE description
          END,
          updated_at = NOW()
        WHERE id = $3`,
                [newDueDate, reason, dueId],
            );

            // If was overdue, update status back to active
            if (due.status === "OVERDUE") {
                await client.query(
                    `UPDATE dues SET status = 'ACTIVE' WHERE id = $1`,
                    [dueId],
                );
            }

            // Notify user
            const extendMsg = `Your due date has been extended to ${newDueDate.toLocaleDateString()}`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES ('USER', $1, 'Due Date Extended', $2, 'TRANSACTION', 'DUE', $3, 'MEDIUM')`,
                [due.user_id, extendMsg, dueId],
            );

            await client.query("COMMIT");

            // Push real-time notification
            try {
                socketService.sendToEntity(
                    "USER",
                    due.user_id,
                    "notification",
                    {
                        type: "TRANSACTION",
                        title: "Due Date Extended",
                        message: extendMsg,
                        data: {due_id: dueId},
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to user (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("USER", due.user_id, "Due Date Extended", extendMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            return this.getDueDetails(shopId, dueId);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Send payment reminder to user
     * S-DUE-009: Send Reminder
     * @param {string} shopId - Shop UUID
     * @param {string} dueId - Due UUID
     * @param {string} message - Custom reminder message
     * @returns {Object} Reminder result
     */
    async sendReminder(shopId, dueId, message = null) {
        // Get due
        const dueResult = await db.result(
            `SELECT d.*, u.first_name, u.phone, s.shop_name
       FROM dues d
       JOIN users u ON u.id = d.user_id
       JOIN shops s ON s.id = d.shop_id
       WHERE d.id = $1 AND d.shop_id = $2`,
            [dueId, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        // Can only remind for active/partially_paid/overdue
        if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
            throw new ApiError(400, "Cannot send reminder for this due status");
        }

        const defaultMessage = `Hi ${due.first_name}, this is a reminder for your due of ৳${due.current_balance} at ${due.shop_name}. Due date: ${new Date(due.due_date).toLocaleDateString()}`;
        const reminderMessage = message || defaultMessage;

        // Create notification
        await db.result(
            `INSERT INTO notifications (
        recipient_type, recipient_id, title, message, notification_type,
        related_type, related_id, priority
      ) VALUES ('USER', $1, 'Payment Reminder', $2, 'REMINDER', 'DUE', $3, 'HIGH')`,
            [due.user_id, reminderMessage, dueId],
        );

        // Push real-time notification
        try {
            socketService.sendToEntity("USER", due.user_id, "notification", {
                type: "REMINDER",
                title: "Payment Reminder",
                message: reminderMessage,
                data: {due_id: dueId, amount: due.current_balance},
                created_at: new Date().toISOString(),
            });
        } catch (e) {
            logger.warn("Socket emit failed:", e.message);
        }

        // Send email notification to user (non-blocking)
        getNotificationsService()
            .sendEmailToEntity("USER", due.user_id, "Payment Reminder", reminderMessage)
            .catch((e) => logger.warn("Email notify failed:", e.message));

        return {
            success: true,
            message: "Reminder sent successfully",
            due_id: dueId,
            user_id: due.user_id,
            reminder_message: reminderMessage,
        };
    }

    /**
     * Get overdue dues for a shop
     * S-DUE-011: Overdue Management
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Overdue dues with statistics
     */
    async getOverdueDues(shopId, options = {}) {
        const {
            page = 1,
            limit = 20,
            sortBy = "overdue_days",
            sortOrder = "DESC",
        } = options;
        const offset = (page - 1) * limit;

        // Get overdue statistics
        const statsResult = await db.result(
            `SELECT 
        COUNT(*) as total_overdue,
        SUM(current_balance) as total_overdue_amount,
        SUM(late_fee) as total_late_fees,
        AVG(overdue_days) as avg_overdue_days,
        MAX(overdue_days) as max_overdue_days
      FROM dues
      WHERE shop_id = $1 AND is_overdue = true AND status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')`,
            [shopId],
        );

        // Get overdue dues by severity
        const severityResult = await db.result(
            `SELECT 
        CASE 
          WHEN overdue_days <= 7 THEN 'mild'
          WHEN overdue_days <= 30 THEN 'moderate'
          WHEN overdue_days <= 90 THEN 'severe'
          ELSE 'critical'
        END as severity,
        COUNT(*) as count,
        SUM(current_balance) as amount
      FROM dues
      WHERE shop_id = $1 AND is_overdue = true AND status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')
      GROUP BY severity
      ORDER BY 
        CASE severity 
          WHEN 'critical' THEN 1 
          WHEN 'severe' THEN 2 
          WHEN 'moderate' THEN 3 
          ELSE 4 
        END`,
            [shopId],
        );

        // Get overdue dues list
        const validSortFields = ["overdue_days", "current_balance", "due_date"];
        const safeSort = validSortFields.includes(sortBy)
            ? sortBy
            : "overdue_days";
        const safeOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const duesResult = await db.result(
            `SELECT 
        d.id, d.due_code, d.original_amount, d.current_balance,
        d.late_fee, d.due_date, d.overdue_days, d.status,
        u.id as user_id, u.first_name, u.last_name, u.phone, u.profile_photo,
        cs.current_score as credit_score
      FROM dues d
      JOIN users u ON u.id = d.user_id
      LEFT JOIN credit_scores cs ON cs.user_id = u.id
      WHERE d.shop_id = $1 AND d.is_overdue = true AND d.status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')
      ORDER BY d.${safeSort} ${safeOrder}
      LIMIT $2 OFFSET $3`,
            [shopId, limit, offset],
        );

        const stats = statsResult.rows[0];

        return {
            statistics: {
                total_overdue: parseInt(stats.total_overdue) || 0,
                total_overdue_amount:
                    parseFloat(stats.total_overdue_amount) || 0,
                total_late_fees: parseFloat(stats.total_late_fees) || 0,
                avg_overdue_days: Math.round(
                    parseFloat(stats.avg_overdue_days) || 0,
                ),
                max_overdue_days: parseInt(stats.max_overdue_days) || 0,
            },
            severity_breakdown: severityResult.rows.map((s) => ({
                severity: s.severity,
                count: parseInt(s.count),
                amount: parseFloat(s.amount),
            })),
            dues: duesResult.rows.map((due) => ({
                id: due.id,
                due_code: due.due_code,
                original_amount: parseFloat(due.original_amount),
                current_balance: parseFloat(due.current_balance),
                late_fee: parseFloat(due.late_fee || 0),
                due_date: due.due_date,
                overdue_days: due.overdue_days,
                status: due.status,
                customer: {
                    id: due.user_id,
                    name: `${due.first_name} ${due.last_name}`,
                    phone: due.phone,
                    profile_photo: due.profile_photo,
                    credit_score: due.credit_score,
                },
            })),
            pagination: {
                page,
                limit,
                totalItems: parseInt(stats.total_overdue) || 0,
                totalPages: Math.ceil(
                    (parseInt(stats.total_overdue) || 0) / limit,
                ),
            },
        };
    }

    /**
     * Bulk record payments for multiple dues
     * S-DUE-012: Bulk Payment
     * @param {string} shopId - Shop UUID
     * @param {Object} bulkData - Bulk payment data
     * @returns {Object} Bulk payment results
     */
    async recordBulkPayment(shopId, bulkData) {
        const {user_id, payments} = bulkData;

        if (!payments || payments.length === 0) {
            throw new ApiError(400, "No payments provided");
        }

        const results = {
            successful: [],
            failed: [],
            total_amount: 0,
        };

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            for (const payment of payments) {
                try {
                    // Verify due belongs to shop and user
                    const dueCheck = await client.query(
                        `SELECT id, current_balance, status FROM dues 
             WHERE id = $1 AND shop_id = $2 AND user_id = $3`,
                        [payment.due_id, shopId, user_id],
                    );

                    if (!dueCheck.rows[0]) {
                        results.failed.push({
                            due_id: payment.due_id,
                            error: "Due not found or does not belong to this user",
                        });
                        continue;
                    }

                    const due = dueCheck.rows[0];

                    if (
                        !["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(
                            due.status,
                        )
                    ) {
                        results.failed.push({
                            due_id: payment.due_id,
                            error: `Invalid status: ${due.status}`,
                        });
                        continue;
                    }

                    const paymentAmount = Math.min(
                        parseFloat(payment.amount),
                        parseFloat(due.current_balance),
                    );
                    const newBalance =
                        parseFloat(due.current_balance) - paymentAmount;
                    const newStatus =
                        newBalance <= 0 ? "PAID" : "PARTIALLY_PAID";
                    const paymentCode = await this.generatePaymentCode();

                    // Record payment
                    await client.query(
                        `INSERT INTO payments (
              payment_code, due_id, user_id, shop_id, amount,
              payment_method, payment_type, status, marked_by, verified_at
            ) VALUES ($1, $2, $3, $4, $5, $6, 'PARTIAL', 'COMPLETED', 'SHOP', NOW())`,
                        [
                            paymentCode,
                            payment.due_id,
                            user_id,
                            shopId,
                            paymentAmount,
                            payment.payment_method || "CASH",
                        ],
                    );

                    // Update due
                    await client.query(
                        `UPDATE dues SET
              current_balance = $1,
              status = $2,
              paid_at = CASE WHEN $2 = 'PAID' THEN NOW() ELSE paid_at END,
              is_overdue = CASE WHEN $2 = 'PAID' THEN false ELSE is_overdue END,
              updated_at = NOW()
            WHERE id = $3`,
                        [newBalance, newStatus, payment.due_id],
                    );

                    results.successful.push({
                        due_id: payment.due_id,
                        payment_code: paymentCode,
                        amount: paymentAmount,
                        new_balance: newBalance,
                        new_status: newStatus,
                    });

                    results.total_amount += paymentAmount;
                } catch (error) {
                    results.failed.push({
                        due_id: payment.due_id,
                        error: error.message,
                    });
                }
            }

            // Update customer balance
            if (results.successful.length > 0) {
                await client.query(
                    `UPDATE shop_customers SET
            current_due_balance = current_due_balance - $1,
            total_due_paid = COALESCE(total_due_paid, 0) + $1,
            updated_at = NOW()
          WHERE shop_id = $2 AND user_id = $3`,
                    [results.total_amount, shopId, user_id],
                );
            }

            await client.query("COMMIT");

            return {
                success: results.failed.length === 0,
                message: `${results.successful.length} payments processed, ${results.failed.length} failed`,
                ...results,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get due dashboard statistics
     * @param {string} shopId - Shop UUID
     * @returns {Object} Dashboard stats
     */
    async getDashboard(shopId) {
        // Get overall statistics
        const statsResult = await db.result(
            `SELECT 
        COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL') as pending_count,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_count,
        COUNT(*) FILTER (WHERE status = 'PARTIALLY_PAID') as partial_count,
        COUNT(*) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE') AND is_overdue = true) as overdue_count,
        COUNT(*) FILTER (WHERE status = 'PAID' AND paid_at >= CURRENT_DATE - INTERVAL '30 days') as paid_this_month,
        
        COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as total_outstanding,
        COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE') AND is_overdue = true), 0) as total_overdue_amount,
        COALESCE(SUM(late_fee) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as total_late_fees
      FROM dues
      WHERE shop_id = $1`,
            [shopId],
        );

        // Get today's collections
        const todayResult = await db.result(
            `SELECT COALESCE(SUM(amount), 0) as today_collected
       FROM payments
       WHERE shop_id = $1 AND status = 'COMPLETED' AND DATE(created_at) = CURRENT_DATE`,
            [shopId],
        );

        // Get this month's collections
        const monthResult = await db.result(
            `SELECT COALESCE(SUM(amount), 0) as month_collected
       FROM payments
       WHERE shop_id = $1 AND status = 'COMPLETED' 
       AND created_at >= DATE_TRUNC('month', CURRENT_DATE)`,
            [shopId],
        );

        // Get recent dues
        const recentDues = await db.result(
            `SELECT 
        d.id, d.due_code, d.current_balance, d.status, d.created_at,
        u.first_name, u.last_name
       FROM dues d
       JOIN users u ON u.id = d.user_id
       WHERE d.shop_id = $1
       ORDER BY d.created_at DESC
       LIMIT 5`,
            [shopId],
        );

        // Get weekly trend
        const weeklyTrend = await db.result(
            `SELECT 
        DATE(created_at) as date,
        COUNT(*) as dues_created,
        COALESCE(SUM(original_amount), 0) as amount
       FROM dues
       WHERE shop_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY date`,
            [shopId],
        );

        const stats = statsResult.rows[0];

        return {
            counts: {
                pending: parseInt(stats.pending_count) || 0,
                active: parseInt(stats.active_count) || 0,
                partially_paid: parseInt(stats.partial_count) || 0,
                overdue: parseInt(stats.overdue_count) || 0,
                paid_this_month: parseInt(stats.paid_this_month) || 0,
            },
            amounts: {
                total_outstanding: parseFloat(stats.total_outstanding) || 0,
                total_overdue: parseFloat(stats.total_overdue_amount) || 0,
                total_late_fees: parseFloat(stats.total_late_fees) || 0,
                collected_today:
                    parseFloat(todayResult.rows[0].today_collected) || 0,
                collected_this_month:
                    parseFloat(monthResult.rows[0].month_collected) || 0,
            },
            recent_dues: recentDues.rows.map((d) => ({
                id: d.id,
                due_code: d.due_code,
                amount: parseFloat(d.current_balance),
                status: d.status,
                customer_name: `${d.first_name} ${d.last_name}`,
                created_at: d.created_at,
            })),
            weekly_trend: weeklyTrend.rows.map((w) => ({
                date: w.date,
                dues_created: parseInt(w.dues_created),
                amount: parseFloat(w.amount),
            })),
        };
    }
}

module.exports = new ShopDueService();
