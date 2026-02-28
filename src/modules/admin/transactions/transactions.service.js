/**
 * Admin Transaction Management Service
 * =====================================
 * Business logic for admin management of platform transactions
 *
 * Features:
 * - A-TXN-001: View Transactions [H]
 * - A-TXN-002: Transaction Details [H]
 * - A-TXN-003: Cancel Transaction [M]
 * - A-TXN-004: Refund Transaction [M]
 * - A-TXN-005: Adjust Transaction [M]
 * - A-TXN-006: View Payment History [H]
 * - A-TXN-007: Export Transactions [M]
 * - A-TXN-008: Transaction Statistics [H]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const {buildPaginationMeta, generateCode} = require("../../../utils/helpers");

class AdminTransactionService {
    /**
     * A-TXN-001: Get paginated list of transactions (dues)
     * @param {object} options - Query options
     * @returns {object} Transactions list with pagination
     */
    async getTransactions(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            shopId,
            userId,
            minAmount,
            maxAmount,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        // Build WHERE conditions
        if (search) {
            conditions.push(`(
        d.due_code ILIKE $${paramIndex} OR 
        s.shop_name ILIKE $${paramIndex} OR
        u.first_name ILIKE $${paramIndex} OR
        u.last_name ILIKE $${paramIndex} OR
        u.phone ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            conditions.push(`d.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (shopId) {
            conditions.push(`d.shop_id = $${paramIndex}`);
            params.push(shopId);
            paramIndex++;
        }

        if (userId) {
            conditions.push(`d.user_id = $${paramIndex}`);
            params.push(userId);
            paramIndex++;
        }

        if (minAmount) {
            conditions.push(`d.total_amount >= $${paramIndex}`);
            params.push(minAmount);
            paramIndex++;
        }

        if (maxAmount) {
            conditions.push(`d.total_amount <= $${paramIndex}`);
            params.push(maxAmount);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`d.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`d.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort column
        const validSortColumns = {
            created_at: "d.created_at",
            total_amount: "d.total_amount",
            due_date: "d.due_date",
            status: "d.status",
        };

        const sortColumn = validSortColumns[sortBy] || "d.created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get transactions
        const transactions = await db.manyOrNone(
            `
      SELECT 
        d.id,
        d.due_code,
        d.total_amount,
        d.current_balance,
        d.status,
        d.due_date,
        d.paid_at,
        d.created_at,
        d.updated_at,
        s.id as shop_id,
        s.shop_name,
        u.id as user_id,
        u.first_name as user_first_name,
        u.last_name as user_last_name,
        u.phone as user_phone,
        (SELECT COUNT(*) FROM payments WHERE due_id = d.id) as payment_count,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE due_id = d.id AND status = 'COMPLETED') as paid_amount
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      LEFT JOIN users u ON d.user_id = u.id
      ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        // Get total count
        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      LEFT JOIN users u ON d.user_id = u.id
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            transactions: transactions.map((txn) => ({
                id: txn.id,
                code: txn.due_code,
                totalAmount: parseFloat(txn.total_amount),
                currentAmount: parseFloat(txn.current_balance),
                paidAmount: parseFloat(txn.paid_amount),
                status: txn.status,
                dueDate: txn.due_date,
                paidDate: txn.paid_at,
                shop: {
                    id: txn.shop_id,
                    name: txn.shop_name,
                },
                user: txn.user_id
                    ? {
                          id: txn.user_id,
                          name: `${txn.user_first_name} ${txn.user_last_name}`,
                          phone: txn.user_phone,
                      }
                    : null,
                paymentCount: parseInt(txn.payment_count),
                createdAt: txn.created_at,
                updatedAt: txn.updated_at,
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * A-TXN-002: Get detailed transaction information
     * @param {string} transactionId - Transaction UUID
     * @returns {object} Complete transaction details
     */
    async getTransactionDetails(transactionId) {
        const transaction = await db.oneOrNone(
            `
      SELECT 
        d.*,
        s.id as shop_id,
        s.shop_name,
        s.shop_email,
        s.shop_phone,
        u.id as user_id,
        u.first_name as user_first_name,
        u.last_name as user_last_name,
        u.email as user_email,
        u.phone as user_phone,
        cs.current_score as user_credit_score
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      WHERE d.id = $1
    `,
            [transactionId],
        );

        if (!transaction) {
            throw ApiError.notFound("Transaction not found");
        }

        // Get due items
        const items = await db.manyOrNone(
            `
      SELECT 
        di.id,
        di.product_id,
        di.product_name,
        di.quantity,
        di.unit_price,
        di.total_price,
        p.sku,
        p.barcode
      FROM sale_items di
      LEFT JOIN products p ON di.product_id = p.id
      WHERE di.sale_id = (SELECT sale_id FROM dues WHERE id = $1)
    `,
            [transactionId],
        );

        // Get payments
        const payments = await db.manyOrNone(
            `
      SELECT 
        p.id,
        p.payment_code,
        p.amount,
        p.payment_method,
        p.status,
        p.created_at as payment_date,
        p.created_at,
        p.notes
      FROM payments p
      WHERE p.due_id = $1
      ORDER BY p.created_at DESC
    `,
            [transactionId],
        );

        // Get disputes
        const disputes = await db.manyOrNone(
            `
      SELECT 
        id,
        dispute_code,
        dispute_type,
        status,
        priority,
        created_at
      FROM disputes
      WHERE related_entity_type = 'DUE' AND related_entity_id = $1
      ORDER BY created_at DESC
    `,
            [transactionId],
        );

        // Get transaction history
        const history = await db.manyOrNone(
            `
      SELECT 
        at.action,
        at.new_values as metadata,
        at.created_at,
        COALESCE(a.full_name, 'System') as performed_by,
        CASE WHEN at.actor_type = 'ADMIN' THEN 'ADMIN' ELSE 'SYSTEM' END as performer_type
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_type = 'ADMIN' AND at.actor_id::text = a.id::text
      WHERE at.entity_type = 'DUE' AND at.entity_id = $1
      ORDER BY at.created_at DESC
      LIMIT 20
    `,
            [transactionId],
        );

        return {
            id: transaction.id,
            code: transaction.due_code,
            totalAmount: parseFloat(transaction.total_amount),
            currentAmount: parseFloat(transaction.current_balance),
            status: transaction.status,
            dueDate: transaction.due_date,
            paidDate: transaction.paid_at,
            notes: transaction.notes,
            shop: {
                id: transaction.shop_id,
                name: transaction.shop_name,
                email: transaction.shop_email,
                phone: transaction.shop_phone,
            },
            user: transaction.user_id
                ? {
                      id: transaction.user_id,
                      name: `${transaction.user_first_name} ${transaction.user_last_name}`,
                      email: transaction.user_email,
                      phone: transaction.user_phone,
                      creditScore: transaction.user_credit_score,
                  }
                : null,
            items: items.map((item) => ({
                id: item.id,
                productId: item.product_id,
                name: item.product_name,
                sku: item.sku,
                barcode: item.barcode,
                quantity: item.quantity,
                unitPrice: parseFloat(item.unit_price),
                totalPrice: parseFloat(item.total_price),
            })),
            payments: payments.map((payment) => ({
                id: payment.id,
                code: payment.payment_code,
                amount: parseFloat(payment.amount),
                method: payment.payment_method,
                status: payment.status,
                paymentDate: payment.payment_date,
                notes: payment.notes,
                createdAt: payment.created_at,
            })),
            disputes: disputes.map((dispute) => ({
                id: dispute.id,
                code: dispute.dispute_code,
                type: dispute.dispute_type,
                status: dispute.status,
                priority: dispute.priority,
                createdAt: dispute.created_at,
            })),
            history: history.map((event) => ({
                action: event.action,
                metadata: event.metadata,
                performedBy: event.performed_by,
                performerType: event.performer_type,
                timestamp: event.created_at,
            })),
            createdAt: transaction.created_at,
            updatedAt: transaction.updated_at,
        };
    }

    /**
     * A-TXN-003: Cancel transaction
     * @param {string} transactionId - Transaction UUID
     * @param {string} reason - Cancellation reason
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async cancelTransaction(transactionId, reason, adminId) {
        const transaction = await db.oneOrNone(
            `
      SELECT 
        d.id, d.due_code, d.status, d.total_amount, d.user_id, d.shop_id,
        s.shop_name
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      WHERE d.id = $1
    `,
            [transactionId],
        );

        if (!transaction) {
            throw ApiError.notFound("Transaction not found");
        }

        if (transaction.status === "CANCELLED") {
            throw ApiError.badRequest("Transaction is already cancelled");
        }

        if (transaction.status === "PAID") {
            throw ApiError.badRequest(
                "Cannot cancel a paid transaction. Use refund instead.",
            );
        }

        await db.tx(async (t) => {
            // Update transaction status
            await t.none(
                `
        UPDATE dues 
        SET status = 'CANCELLED',
            updated_at = NOW()
        WHERE id = $1
      `,
                [transactionId],
            );

            // Notify user if exists
            if (transaction.user_id) {
                await t.none(
                    `
          INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
          VALUES ('USER', $1, 'DUE_CANCELLED', 'Due Cancelled', $2, 'IN_APP')
        `,
                    [
                        transaction.user_id,
                        `Your due (${transaction.due_code}) at ${transaction.shop_name} has been cancelled. Reason: ${reason}`,
                    ],
                );
            }

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
        VALUES ('ADMIN', $1, 'TRANSACTION_CANCELLED', 'DUE', $2, $3)
      `,
                [
                    adminId,
                    transactionId,
                    JSON.stringify({
                        reason,
                        previousStatus: transaction.status,
                        amount: transaction.total_amount,
                    }),
                ],
            );
        });

        logger.info(`Transaction ${transactionId} cancelled by ${adminId}`);

        return {
            transactionId,
            code: transaction.due_code,
            status: "CANCELLED",
            reason,
        };
    }

    /**
     * A-TXN-004: Refund transaction
     * @param {string} transactionId - Transaction UUID
     * @param {number} refundAmount - Amount to refund
     * @param {string} reason - Refund reason
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async refundTransaction(transactionId, refundAmount, reason, adminId) {
        const transaction = await db.oneOrNone(
            `
      SELECT 
        d.id, d.due_code, d.status, d.total_amount, d.current_balance, d.user_id, d.shop_id,
        s.shop_name,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE due_id = d.id AND status = 'COMPLETED') as paid_amount
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      WHERE d.id = $1
    `,
            [transactionId],
        );

        if (!transaction) {
            throw ApiError.notFound("Transaction not found");
        }

        const paidAmount = parseFloat(transaction.paid_amount);

        if (paidAmount <= 0) {
            throw ApiError.badRequest("No payments to refund");
        }

        if (refundAmount > paidAmount) {
            throw ApiError.badRequest(
                `Refund amount cannot exceed paid amount (${paidAmount})`,
            );
        }

        const refundCode = generateCode("REF", 8);

        await db.tx(async (t) => {
            // Create refund record
            await t.none(
                `
        INSERT INTO payments (
          due_id, user_id, shop_id, payment_code, amount, payment_method, 
          status, payment_type, notes
        ) VALUES ($1, $2, $3, $4, $5, 'CASH', 'REFUNDED', 'FULL', $6)
      `,
                [
                    transactionId,
                    transaction.user_id,
                    transaction.shop_id,
                    refundCode,
                    -refundAmount,
                    reason,
                ],
            );

            // Update due amount
            const newCurrentBalance =
                parseFloat(transaction.current_balance) + refundAmount;
            let newStatus = transaction.status;

            if (newCurrentBalance >= parseFloat(transaction.total_amount)) {
                newStatus = "ACTIVE";
            } else if (newCurrentBalance > 0) {
                newStatus = "PARTIALLY_PAID";
            }

            await t.none(
                `
        UPDATE dues 
        SET current_balance = $1, status = $2, updated_at = NOW()
        WHERE id = $3
      `,
                [newCurrentBalance, newStatus, transactionId],
            );

            // Notify user if exists
            if (transaction.user_id) {
                await t.none(
                    `
          INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
          VALUES ('USER', $1, 'REFUND_PROCESSED', 'Refund Processed', $2, 'IN_APP')
        `,
                    [
                        transaction.user_id,
                        `A refund of ৳${refundAmount} has been processed for your transaction (${transaction.due_code}). Reason: ${reason}`,
                    ],
                );
            }

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
        VALUES ('ADMIN', $1, 'TRANSACTION_REFUNDED', 'DUE', $2, $3)
      `,
                [
                    adminId,
                    transactionId,
                    JSON.stringify({
                        refundCode,
                        refundAmount,
                        reason,
                        paidAmount,
                        newCurrentBalance,
                    }),
                ],
            );
        });

        logger.info(
            `Transaction ${transactionId} refunded ${refundAmount} by ${adminId}`,
        );

        return {
            transactionId,
            code: transaction.due_code,
            refundCode,
            refundAmount,
            reason,
        };
    }

    /**
     * A-TXN-005: Adjust transaction amount
     * @param {string} transactionId - Transaction UUID
     * @param {number} newAmount - New total amount
     * @param {string} reason - Adjustment reason
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async adjustTransaction(transactionId, newAmount, reason, adminId) {
        const transaction = await db.oneOrNone(
            `
      SELECT 
        d.id, d.due_code, d.status, d.total_amount, d.current_balance, d.user_id, d.shop_id,
        s.shop_name
      FROM dues d
      JOIN shops s ON d.shop_id = s.id
      WHERE d.id = $1
    `,
            [transactionId],
        );

        if (!transaction) {
            throw ApiError.notFound("Transaction not found");
        }

        if (["PAID", "CANCELLED"].includes(transaction.status)) {
            throw ApiError.badRequest(
                "Cannot adjust a paid or cancelled transaction",
            );
        }

        const previousAmount = parseFloat(transaction.total_amount);
        const paidAmount =
            previousAmount - parseFloat(transaction.current_balance);

        if (newAmount < paidAmount) {
            throw ApiError.badRequest(
                `New amount cannot be less than already paid amount (${paidAmount})`,
            );
        }

        const newCurrentBalance = newAmount - paidAmount;
        let newStatus = transaction.status;

        if (newCurrentBalance <= 0) {
            newStatus = "PAID";
        } else if (paidAmount > 0) {
            newStatus = "PARTIALLY_PAID";
        }

        await db.tx(async (t) => {
            // Update transaction
            await t.none(
                `
        UPDATE dues 
        SET total_amount = $1, current_balance = $2, status = $3, updated_at = NOW()
        WHERE id = $4
      `,
                [newAmount, newCurrentBalance, newStatus, transactionId],
            );

            // Notify user if exists
            if (transaction.user_id) {
                await t.none(
                    `
          INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
          VALUES ('USER', $1, 'DUE_ADJUSTED', 'Due Amount Adjusted', $2, 'IN_APP')
        `,
                    [
                        transaction.user_id,
                        `Your due (${transaction.due_code}) has been adjusted from ৳${previousAmount} to ৳${newAmount}. Reason: ${reason}`,
                    ],
                );
            }

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
        VALUES ('ADMIN', $1, 'TRANSACTION_ADJUSTED', 'DUE', $2, $3)
      `,
                [
                    adminId,
                    transactionId,
                    JSON.stringify({
                        previousAmount,
                        newAmount,
                        reason,
                        newStatus,
                    }),
                ],
            );
        });

        logger.info(
            `Transaction ${transactionId} adjusted from ${previousAmount} to ${newAmount} by ${adminId}`,
        );

        return {
            transactionId,
            code: transaction.due_code,
            previousAmount,
            newAmount,
            newStatus,
            reason,
        };
    }

    /**
     * A-TXN-006: Get payment history
     * @param {object} options - Query options
     * @returns {object} Payments list with pagination
     */
    async getPayments(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            paymentMethod,
            shopId,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (search) {
            conditions.push(`(
        p.payment_code ILIKE $${paramIndex} OR 
        d.due_code ILIKE $${paramIndex} OR
        s.shop_name ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            conditions.push(`p.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (paymentMethod) {
            conditions.push(`p.payment_method = $${paramIndex}`);
            params.push(paymentMethod);
            paramIndex++;
        }

        if (shopId) {
            conditions.push(`p.shop_id = $${paramIndex}`);
            params.push(shopId);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`p.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`p.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        const validSortColumns = {
            created_at: "p.created_at",
            amount: "p.amount",
            status: "p.status",
        };

        const sortColumn = validSortColumns[sortBy] || "p.created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const payments = await db.manyOrNone(
            `
      SELECT 
        p.id,
        p.payment_code,
        p.amount,
        p.payment_method,
        p.status,
        p.payment_type,
        p.notes,
        p.created_at,
        d.id as due_id,
        d.due_code,
        s.id as shop_id,
        s.shop_name
      FROM payments p
      JOIN dues d ON p.due_id = d.id
      JOIN shops s ON p.shop_id = s.id
      ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM payments p
      JOIN dues d ON p.due_id = d.id
      JOIN shops s ON p.shop_id = s.id
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            payments: payments.map((p) => ({
                id: p.id,
                code: p.payment_code,
                amount: parseFloat(p.amount),
                method: p.payment_method,
                status: p.status,
                type: p.payment_type,
                paymentDate: p.created_at,
                notes: p.notes,
                due: {
                    id: p.due_id,
                    code: p.due_code,
                },
                shop: {
                    id: p.shop_id,
                    name: p.shop_name,
                },
                createdAt: p.created_at,
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * A-TXN-008: Get transaction statistics for admin dashboard
     * @returns {object} Statistics
     */
    async getTransactionStats() {
        const stats = await db.one(`
      SELECT
        COUNT(*) as total_transactions,
        COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL') as pending_approval,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active,
        COUNT(*) FILTER (WHERE status = 'PARTIALLY_PAID') as partially_paid,
        COUNT(*) FILTER (WHERE status = 'PAID') as paid,
        COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') as cancelled,
        COUNT(*) FILTER (WHERE status = 'DISPUTED') as disputed,
        COALESCE(SUM(total_amount), 0) as total_value,
        COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as outstanding_value,
        COALESCE(SUM(total_amount - current_balance), 0) as collected_value,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as new_this_week,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_this_month
      FROM dues
    `);

        // Payment statistics
        const paymentStats = await db.one(`
      SELECT
        COUNT(*) as total_payments,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED' AND amount > 0), 0) as total_collected,
        COALESCE(SUM(ABS(amount)) FILTER (WHERE payment_type = 'REFUND'), 0) as total_refunded,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED' AND created_at >= NOW() - INTERVAL '30 days'), 0) as collected_this_month,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED' AND created_at >= NOW() - INTERVAL '7 days'), 0) as collected_this_week,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED' AND created_at >= DATE_TRUNC('day', NOW())), 0) as collected_today
      FROM payments
    `);

        // Payment method breakdown
        const paymentMethods = await db.manyOrNone(`
      SELECT payment_method, COUNT(*) as count, COALESCE(SUM(amount), 0) as total
      FROM payments
      WHERE status = 'COMPLETED' AND amount > 0
      GROUP BY payment_method
      ORDER BY total DESC
    `);

        // Top shops by transactions
        const topShops = await db.manyOrNone(`
      SELECT 
        s.id,
        s.shop_name,
        COUNT(d.id) as transaction_count,
        COALESCE(SUM(d.total_amount), 0) as total_value
      FROM shops s
      JOIN dues d ON d.shop_id = s.id
      GROUP BY s.id, s.shop_name
      ORDER BY total_value DESC
      LIMIT 10
    `);

        return {
            transactions: {
                total: parseInt(stats.total_transactions),
                pendingApproval: parseInt(stats.pending_approval),
                active: parseInt(stats.active),
                partiallyPaid: parseInt(stats.partially_paid),
                paid: parseInt(stats.paid),
                overdue: parseInt(stats.overdue),
                cancelled: parseInt(stats.cancelled),
                disputed: parseInt(stats.disputed),
            },
            values: {
                totalValue: parseFloat(stats.total_value),
                outstandingValue: parseFloat(stats.outstanding_value),
                collectedValue: parseFloat(stats.collected_value),
            },
            growth: {
                newThisWeek: parseInt(stats.new_this_week),
                newThisMonth: parseInt(stats.new_this_month),
            },
            payments: {
                total: parseInt(paymentStats.total_payments),
                totalCollected: parseFloat(paymentStats.total_collected),
                totalRefunded: parseFloat(paymentStats.total_refunded),
                collectedThisMonth: parseFloat(
                    paymentStats.collected_this_month,
                ),
                collectedThisWeek: parseFloat(paymentStats.collected_this_week),
                collectedToday: parseFloat(paymentStats.collected_today),
            },
            paymentMethods: paymentMethods.map((pm) => ({
                method: pm.payment_method,
                count: parseInt(pm.count),
                total: parseFloat(pm.total),
            })),
            topShops: topShops.map((shop) => ({
                id: shop.id,
                name: shop.shop_name,
                transactionCount: parseInt(shop.transaction_count),
                totalValue: parseFloat(shop.total_value),
            })),
        };
    }
}

module.exports = new AdminTransactionService();
