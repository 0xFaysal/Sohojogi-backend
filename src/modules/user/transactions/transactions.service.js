/**
 * User Transactions Service
 * =========================
 * Business logic for users managing their dues (Baki) and payments
 *
 * Features (U-TXN-*):
 * - U-TXN-001: View Active Dues [H]
 * - U-TXN-002: Transaction History [H]
 * - U-TXN-003: Transaction Details [H]
 * - U-TXN-004: Approve Transaction [H]
 * - U-TXN-005: Reject Transaction [H]
 * - U-TXN-006: View Due Items [M]
 * - U-TXN-007: View Payment History [H]
 * - U-TXN-008: Payment Details [M]
 * - U-TXN-009: Download Receipt [M]
 * - U-TXN-010: Request Receipt Resend [L]
 * - U-TXN-011: Dispute Transaction [H]
 * - U-TXN-012: View Dispute Status [M]
 * - U-TXN-013: Add Dispute Message [M]
 * - U-TXN-014: Mark Payment (Cash) [H]
 * - U-TXN-015: Due Summary Dashboard [H]
 * - U-TXN-016: Overdue Notifications [H]
 * - U-TXN-017: Payment Reminders [M]
 * - U-TXN-018: Transaction Analytics [M]
 * - U-TXN-019: Pay via SSLCommerz [H]
 * - U-TXN-020: Pay via bKash/Nagad [H]
 * - U-TXN-021: Partial Payment [H]
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const sslcommerzService = require("../../../services/sslcommerz.service");
const socketService = require("../../../services/socket.service");

// Lazy-loaded to avoid circular deps
let _notificationsService = null;
function getNotificationsService() {
    if (!_notificationsService) {
        _notificationsService = require("../../common/notifications/notifications.service").notificationsService;
    }
    return _notificationsService;
}

// Lazy-loaded to avoid circular dependency
let _creditScoreService = null;
function getCreditScoreService() {
    if (!_creditScoreService) {
        _creditScoreService = require("../credit-score/creditScore.service");
    }
    return _creditScoreService;
}

class TransactionsService {
    /**
     * ==========================================
     * DUES MANAGEMENT
     * ==========================================
     */

    /**
     * U-TXN-001: Get Active Dues
     * Get all active/pending dues for a user
     */
    async getActiveDues(userId, filters = {}, limit = 20, offset = 0) {
        try {
            const {
                shopId,
                status,
                sortBy = "due_date",
                sortOrder = "ASC",
            } = filters;

            const conditions = [
                `d.user_id = $1`,
                `d.status IN ('PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')`,
            ];
            const params = [userId];
            let paramIndex = 2;

            if (shopId) {
                conditions.push(`d.shop_id = $${paramIndex++}`);
                params.push(shopId);
            }

            if (status) {
                // Override default status filter if specific status requested
                conditions[1] = `d.status = $${paramIndex++}`;
                params.push(status);
            }

            const validSortColumns = {
                due_date: "d.due_date",
                created_at: "d.created_at",
                amount: "d.total_amount",
                shop_name: "s.shop_name",
            };
            const sortColumn = validSortColumns[sortBy] || "d.due_date";
            const order = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

            params.push(limit, offset);

            const query = `
        SELECT 
          d.id,
          d.due_code,
          d.original_amount,
          d.current_balance,
          d.late_fee,
          d.total_amount,
          d.description,
          d.due_date,
          d.grace_period_days,
          d.status,
          d.user_approved,
          d.user_approved_at,
          d.is_overdue,
          d.overdue_days,
          d.created_at,
          s.id as shop_id,
          s.shop_name,
          s.shop_logo,
          s.shop_phone,
          st.type_name as shop_type,
          (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = d.sale_id) as item_count,
          (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.due_id = d.id AND p.status = 'COMPLETED') as paid_amount
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM dues d
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [dues, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                dues,
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching active dues:", error);
            throw error;
        }
    }

    /**
     * U-TXN-002: Transaction History
     * Get all transactions (dues) for a user with various filters
     */
    async getTransactionHistory(userId, filters = {}, limit = 20, offset = 0) {
        try {
            const {
                shopId,
                status,
                startDate,
                endDate,
                minAmount,
                maxAmount,
                sortBy = "created_at",
                sortOrder = "DESC",
            } = filters;

            const conditions = [`d.user_id = $1`];
            const params = [userId];
            let paramIndex = 2;

            if (shopId) {
                conditions.push(`d.shop_id = $${paramIndex++}`);
                params.push(shopId);
            }

            if (status) {
                conditions.push(`d.status = $${paramIndex++}`);
                params.push(status);
            }

            if (startDate) {
                conditions.push(`d.created_at >= $${paramIndex++}`);
                params.push(startDate);
            }

            if (endDate) {
                conditions.push(`d.created_at <= $${paramIndex++}`);
                params.push(endDate);
            }

            if (minAmount) {
                conditions.push(`d.total_amount >= $${paramIndex++}`);
                params.push(minAmount);
            }

            if (maxAmount) {
                conditions.push(`d.total_amount <= $${paramIndex++}`);
                params.push(maxAmount);
            }

            const validSortColumns = {
                due_date: "d.due_date",
                created_at: "d.created_at",
                amount: "d.total_amount",
                status: "d.status",
            };
            const sortColumn = validSortColumns[sortBy] || "d.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          d.id,
          d.due_code,
          d.original_amount,
          d.current_balance,
          d.late_fee,
          d.total_amount,
          d.description,
          d.due_date,
          d.status,
          d.user_approved,
          d.is_overdue,
          d.overdue_days,
          d.created_at,
          d.paid_at,
          s.id as shop_id,
          s.shop_name,
          s.shop_logo,
          st.type_name as shop_type,
          (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.due_id = d.id AND p.status = 'COMPLETED') as paid_amount
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM dues d
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [transactions, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            // Also fetch cash-only POS purchases (no due created) for this user
            // Only when no status filter is applied or status is 'PAID'
            let purchases = [];
            if (!status || status === "PAID") {
                const purchasesQuery = `
        SELECT
          ps.id,
          ps.sale_code as due_code,
          ps.total_amount as original_amount,
          0 as current_balance,
          0 as late_fee,
          ps.total_amount,
          'Cash Purchase: ' || ps.sale_code as description,
          NULL as due_date,
          'PAID' as status,
          true as user_approved,
          false as is_overdue,
          0 as overdue_days,
          ps.created_at,
          ps.created_at as paid_at,
          s.id as shop_id,
          s.shop_name,
          s.shop_logo,
          st.type_name as shop_type,
          ps.total_amount as paid_amount,
          'PURCHASE' as transaction_type
        FROM sales ps
        INNER JOIN shops s ON ps.shop_id = s.id
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        WHERE ps.user_id = $1
          AND ps.payment_status = 'PAID'
          AND ps.sale_status = 'COMPLETED'
          AND ps.sale_type = 'POS'
          AND NOT EXISTS (SELECT 1 FROM dues d2 WHERE d2.sale_id = ps.id)
        ORDER BY ps.created_at DESC
      `;
                purchases = await db.manyOrNone(purchasesQuery, [userId]);
            }

            // Tag dues as 'DUE' type and merge
            const taggedTransactions = transactions.map((t) => ({
                ...t,
                transaction_type: t.transaction_type || "DUE",
            }));
            const allTransactions = [...taggedTransactions, ...purchases];

            // Sort combined by created_at descending
            allTransactions.sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at),
            );

            // Apply pagination to combined results
            const paginatedTransactions = allTransactions.slice(
                parseInt(offset),
                parseInt(offset) + parseInt(limit),
            );

            return {
                transactions: paginatedTransactions,
                total: parseInt(countResult.total) + (purchases?.length || 0),
            };
        } catch (error) {
            logger.error("Error fetching transaction history:", error);
            throw error;
        }
    }

    /**
     * U-TXN-003: Transaction Details
     * Get detailed information about a specific due/transaction
     */
    async getTransactionDetails(userId, dueId) {
        try {
            const query = `
        SELECT 
          d.id,
          d.due_code,
          d.original_amount,
          d.current_balance,
          d.late_fee,
          d.total_amount,
          d.description,
          d.due_date,
          d.grace_period_days,
          d.status,
          d.user_approved,
          d.user_approved_at,
          d.user_rejection_reason,
          d.is_overdue,
          d.overdue_days,
          d.created_at,
          d.updated_at,
          d.paid_at,
          s.id as shop_id,
          s.shop_code,
          s.shop_name,
          s.shop_logo,
          s.shop_phone,
          s.shop_email,
          st.type_name as shop_type,
          s.address_details AS shop_address,
          s.address_district AS district_name,
          s.address_thana    AS thana_name
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        WHERE d.id = $1 AND d.user_id = $2
      `;

            const due = await db.oneOrNone(query, [dueId, userId]);

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            // Get due items (via unified sale_items)
            const items = await db.manyOrNone(
                `SELECT 
          di.id,
          di.product_name as item_name,
          di.quantity,
          di.unit_price,
          di.total_price,
          p.id as product_id,
          p.product_name,
          p.product_code
        FROM sale_items di
        LEFT JOIN products p ON di.product_id = p.id
        WHERE di.sale_id = $1
        ORDER BY di.id`,
                [dueId],
            );

            // Get payment history for this due
            const payments = await db.manyOrNone(
                `SELECT 
          p.id as payment_id,
          p.payment_code,
          p.amount,
          p.payment_method,
          p.payment_type,
          p.status,
          p.transaction_id,
          p.marked_by,
          p.receipt_number,
          p.created_at
        FROM payments p
        WHERE p.due_id = $1
        ORDER BY p.created_at DESC`,
                [dueId],
            );

            // Check for active disputes
            const activeDispute = await db.oneOrNone(
                `SELECT 
          id as dispute_id,
          dispute_code,
          dispute_type,
          status,
          created_at
        FROM disputes
        WHERE related_entity_type = 'DUE' 
          AND related_entity_id = $1
          AND filed_by_type = 'USER'
          AND filed_by_id = $2
          AND status NOT IN ('RESOLVED', 'CLOSED')`,
                [dueId, userId],
            );

            // Calculate summary
            const totalPaid = payments
                .filter((p) => p.status === "COMPLETED")
                .reduce((sum, p) => sum + parseFloat(p.amount), 0);

            return {
                ...due,
                items,
                payments,
                active_dispute: activeDispute,
                summary: {
                    total_amount: parseFloat(due.total_amount),
                    total_paid: totalPaid,
                    remaining: parseFloat(due.current_balance),
                    payment_count: payments.filter(
                        (p) => p.status === "COMPLETED",
                    ).length,
                },
            };
        } catch (error) {
            logger.error("Error fetching transaction details:", error);
            throw error;
        }
    }

    /**
     * U-TXN-004: Approve Transaction
     * User approves a pending due created by shop
     */
    async approveTransaction(userId, dueId) {
        try {
            // Verify due exists and belongs to user
            const due = await db.oneOrNone(
                `SELECT id, status, shop_id FROM dues WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            if (due.status !== "PENDING_APPROVAL") {
                throw ApiError.badRequest(
                    "Transaction cannot be approved. Current status: " +
                        due.status,
                );
            }

            // Get the due amount for updating customer stats
            const dueDetail = await db.oneOrNone(
                `SELECT original_amount FROM dues WHERE id = $1`,
                [dueId],
            );

            // Update due status
            const result = await db.one(
                `UPDATE dues 
         SET status = 'ACTIVE',
             user_approved = true,
             user_approved_at = NOW(),
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, due_code, status, user_approved_at`,
                [dueId],
            );

            // Log the transaction
            await this._logTransaction(
                "DUE",
                dueId,
                "USER_APPROVED",
                "PENDING_APPROVAL",
                "ACTIVE",
                userId,
                "USER",
            );

            // Update shop_customers stats
            await this._updateCustomerStats(due.shop_id, userId);

            // Update shop_customers due balance now that user approved
            if (dueDetail) {
                await db.none(
                    `UPDATE shop_customers SET
             current_due_balance = current_due_balance + $3,
             total_due_given = total_due_given + $3,
             updated_at = NOW()
           WHERE shop_id = $1 AND user_id = $2`,
                    [due.shop_id, userId, dueDetail.original_amount],
                );
            }

            // Notify shop that user approved
            const approveMsg = `User approved due ${result.due_code} of ৳${dueDetail?.original_amount || 0}.`;
            await db.none(
                `INSERT INTO notifications (
           recipient_type, recipient_id, title, message, notification_type,
           related_type, related_id, priority
         ) VALUES ('SHOP', $1, 'Due Approved', $2, 'DUE', 'DUE', $3, 'MEDIUM')`,
                [due.shop_id, approveMsg, dueId],
            );

            // Push real-time notification to shop
            try {
                socketService.sendToEntity(
                    "SHOP",
                    due.shop_id,
                    "notification",
                    {
                        type: "DUE",
                        title: "Due Approved",
                        message: approveMsg,
                        data: {due_id: dueId, due_code: result.due_code},
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to shop (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("SHOP", due.shop_id, "Due Approved", approveMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            return result;
        } catch (error) {
            logger.error("Error approving transaction:", error);
            throw error;
        }
    }

    /**
     * U-TXN-005: Reject Transaction
     * User rejects a pending due
     */
    async rejectTransaction(userId, dueId, rejectionReason) {
        try {
            const due = await db.oneOrNone(
                `SELECT id, status, shop_id FROM dues WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            if (due.status !== "PENDING_APPROVAL") {
                throw ApiError.badRequest(
                    "Transaction cannot be rejected. Current status: " +
                        due.status,
                );
            }

            const result = await db.one(
                `UPDATE dues 
         SET status = 'CANCELLED',
             user_approved = false,
             user_rejection_reason = $2,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, due_code, status, user_rejection_reason`,
                [dueId, rejectionReason],
            );

            // Log the transaction
            await this._logTransaction(
                "DUE",
                dueId,
                "USER_REJECTED",
                "PENDING_APPROVAL",
                "CANCELLED",
                userId,
                "USER",
            );

            // Notify shop that user rejected
            const rejectMsg = `User rejected due ${result.due_code}. Reason: ${rejectionReason}`;
            await db.none(
                `INSERT INTO notifications (
           recipient_type, recipient_id, title, message, notification_type,
           related_type, related_id, priority
         ) VALUES ('SHOP', $1, 'Due Rejected', $2, 'DUE', 'DUE', $3, 'HIGH')`,
                [due.shop_id, rejectMsg, dueId],
            );

            // Push real-time notification to shop
            try {
                socketService.sendToEntity(
                    "SHOP",
                    due.shop_id,
                    "notification",
                    {
                        type: "DUE",
                        title: "Due Rejected",
                        message: rejectMsg,
                        data: {
                            due_id: dueId,
                            due_code: result.due_code,
                            reason: rejectionReason,
                        },
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            // Send email notification to shop (non-blocking)
            getNotificationsService()
                .sendEmailToEntity("SHOP", due.shop_id, "Due Rejected", rejectMsg)
                .catch((e) => logger.warn("Email notify failed:", e.message));

            return result;
        } catch (error) {
            logger.error("Error rejecting transaction:", error);
            throw error;
        }
    }

    /**
     * U-TXN-006: Get Due Items
     */
    async getDueItems(userId, dueId) {
        try {
            // Verify due belongs to user
            const due = await db.oneOrNone(
                `SELECT id FROM dues WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            const items = await db.manyOrNone(
                `SELECT 
          si.id,
          si.product_name as item_name,
          si.quantity,
          si.unit_price,
          si.total_price,
          si.created_at,
          p.id as product_id,
          p.product_name,
          p.product_code
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = (SELECT sale_id FROM dues WHERE id = $1)
        ORDER BY si.id`,
                [dueId],
            );

            const totals = items.reduce(
                (acc, item) => ({
                    total_items: acc.total_items + 1,
                    total_quantity:
                        acc.total_quantity + parseFloat(item.quantity),
                    total_amount:
                        acc.total_amount + parseFloat(item.total_price),
                }),
                {total_items: 0, total_quantity: 0, total_amount: 0},
            );

            return {
                items,
                summary: totals,
            };
        } catch (error) {
            logger.error("Error fetching due items:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PAYMENTS
     * ==========================================
     */

    /**
     * U-TXN-007: Get Payment History
     */
    async getPaymentHistory(userId, filters = {}, limit = 20, offset = 0) {
        try {
            const {
                shopId,
                status,
                paymentMethod,
                startDate,
                endDate,
                sortBy = "created_at",
                sortOrder = "DESC",
            } = filters;

            const conditions = [`p.user_id = $1`];
            const params = [userId];
            let paramIndex = 2;

            if (shopId) {
                conditions.push(`p.shop_id = $${paramIndex++}`);
                params.push(shopId);
            }

            if (status) {
                conditions.push(`p.status = $${paramIndex++}`);
                params.push(status);
            }

            if (paymentMethod) {
                conditions.push(`p.payment_method = $${paramIndex++}`);
                params.push(paymentMethod);
            }

            if (startDate) {
                conditions.push(`p.created_at >= $${paramIndex++}`);
                params.push(startDate);
            }

            if (endDate) {
                conditions.push(`p.created_at <= $${paramIndex++}`);
                params.push(endDate);
            }

            const validSortColumns = {
                created_at: "p.created_at",
                amount: "p.amount",
                status: "p.status",
            };
            const sortColumn = validSortColumns[sortBy] || "p.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          p.id as payment_id,
          p.payment_code,
          p.amount,
          p.payment_method,
          p.payment_type,
          p.status,
          p.transaction_id,
          p.marked_by,
          p.receipt_number,
          p.created_at,
          d.id as due_id,
          d.due_code,
          d.total_amount as due_amount,
          s.id as shop_id,
          s.shop_name,
          s.shop_logo
        FROM payments p
        INNER JOIN dues d ON p.due_id = d.id
        INNER JOIN shops s ON p.shop_id = s.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM payments p
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [payments, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                payments,
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching payment history:", error);
            throw error;
        }
    }

    /**
     * U-TXN-008: Payment Details
     */
    async getPaymentDetails(userId, paymentId) {
        try {
            const query = `
        SELECT 
          p.id as payment_id,
          p.payment_code,
          p.amount,
          p.payment_method,
          p.payment_type,
          p.status,
          p.transaction_id,
          p.gateway_response,
          p.marked_by,
          p.verified_at,
          p.receipt_number,
          p.notes,
          p.created_at,
          p.updated_at,
          d.id as due_id,
          d.due_code,
          d.original_amount,
          d.current_balance,
          d.total_amount as due_total,
          d.status as due_status,
          s.id as shop_id,
          s.shop_code,
          s.shop_name,
          s.shop_logo,
          s.shop_phone
        FROM payments p
        INNER JOIN dues d ON p.due_id = d.id
        INNER JOIN shops s ON p.shop_id = s.id
        WHERE p.id = $1 AND p.user_id = $2
      `;

            const payment = await db.oneOrNone(query, [paymentId, userId]);

            if (!payment) {
                throw ApiError.notFound("Payment not found");
            }

            // payment_receipts table has been dropped
            const receipt = null;

            return {
                ...payment,
                receipt,
            };
        } catch (error) {
            logger.error("Error fetching payment details:", error);
            throw error;
        }
    }

    /**
     * U-TXN-014: Mark Payment (Cash)
     * User marks a cash payment they made to the shop
     */
    async markCashPayment(userId, dueId, paymentData) {
        try {
            const {amount, notes} = paymentData;

            // Verify due exists and is payable
            const due = await db.oneOrNone(
                `SELECT id, shop_id, current_balance, status FROM dues 
         WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
                throw ApiError.badRequest(
                    "Cannot make payment. Transaction status: " + due.status,
                );
            }

            if (amount > parseFloat(due.current_balance)) {
                throw ApiError.badRequest(
                    "Payment amount exceeds remaining balance",
                );
            }

            // Determine payment type
            const paymentType =
                amount >= parseFloat(due.current_balance) ? "FULL" : "PARTIAL";

            // Generate payment code
            const paymentCode = `PAY${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

            // Create payment record (pending shop confirmation)
            const payment = await db.one(
                `INSERT INTO payments (
          payment_code, due_id, user_id, shop_id, amount,
          payment_method, payment_type, status, marked_by, notes
        ) VALUES ($1, $2, $3, $4, $5, 'CASH', $6, 'PENDING', 'USER', $7)
        RETURNING id as payment_id, payment_code, amount, payment_type, status, created_at`,
                [
                    paymentCode,
                    dueId,
                    userId,
                    due.shop_id,
                    amount,
                    paymentType,
                    notes,
                ],
            );

            // Log the transaction
            await this._logTransaction(
                "PAYMENT",
                payment.payment_id,
                "CASH_PAYMENT_MARKED",
                null,
                "PENDING",
                userId,
                "USER",
            );

            return payment;
        } catch (error) {
            logger.error("Error marking cash payment:", error);
            throw error;
        }
    }

    /**
     * U-TXN-021: Partial Payment
     * Process a partial payment for a due
     */
    async processPartialPayment(
        userId,
        dueId,
        amount,
        paymentMethod,
        transactionId = null,
    ) {
        try {
            const due = await db.oneOrNone(
                `SELECT id, shop_id, current_balance, status FROM dues 
         WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
                throw ApiError.badRequest(
                    "Cannot make payment. Transaction status: " + due.status,
                );
            }

            if (amount > parseFloat(due.current_balance)) {
                throw ApiError.badRequest(
                    "Payment amount exceeds remaining balance",
                );
            }

            const paymentCode = `PAY${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
            const newBalance = parseFloat(due.current_balance) - amount;
            const paymentType = newBalance === 0 ? "FULL" : "PARTIAL";
            const newStatus = newBalance === 0 ? "PAID" : "PARTIALLY_PAID";

            // Start transaction
            const result = await db.tx(async (t) => {
                // Create payment record
                const payment = await t.one(
                    `INSERT INTO payments (
            payment_code, due_id, user_id, shop_id, amount,
            payment_method, payment_type, transaction_id, status, marked_by
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'COMPLETED', 'USER')
          RETURNING id as payment_id, payment_code, amount, status`,
                    [
                        paymentCode,
                        dueId,
                        userId,
                        due.shop_id,
                        amount,
                        paymentMethod,
                        paymentType,
                        transactionId,
                    ],
                );

                // Update due balance
                const updatedDue = await t.one(
                    `UPDATE dues 
           SET current_balance = $1,
               status = $2,
               paid_at = CASE WHEN $2 = 'PAID' THEN NOW() ELSE paid_at END,
               updated_at = NOW()
           WHERE id = $3
           RETURNING id, current_balance, status`,
                    [newBalance, newStatus, dueId],
                );

                return {payment, due: updatedDue};
            });

            // Log the transaction
            await this._logTransaction(
                "PAYMENT",
                result.payment.payment_id,
                "PAYMENT_COMPLETED",
                null,
                "COMPLETED",
                userId,
                "USER",
            );

            // Update customer stats
            await this._updateCustomerStats(due.shop_id, userId);

            // Auto-recalculate credit score after payment (non-blocking)
            try {
                getCreditScoreService()
                    .calculateUserScore(userId)
                    .catch((err) =>
                        logger.warn(
                            "Credit score recalc after payment failed:",
                            err.message,
                        ),
                    );
            } catch (err) {
                logger.warn("Credit score service not available:", err.message);
            }

            return result;
        } catch (error) {
            logger.error("Error processing partial payment:", error);
            throw error;
        }
    }

    /**
     * U-TXN-019: Initiate SSLCommerz Payment
     * Creates a PENDING payment record and returns SSLCommerz gateway URL
     */
    async initiateSSLPayment(userId, dueId, amount) {
        try {
            // Verify due
            const due = await db.oneOrNone(
                `SELECT d.id, d.shop_id, d.current_balance, d.status, d.due_code,
                        s.shop_name, s.shop_email,
                        u.first_name, u.last_name, u.email, u.phone
                 FROM dues d
                 JOIN shops s ON s.id = d.shop_id
                 JOIN users u ON u.id = d.user_id
                 WHERE d.id = $1 AND d.user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
                throw ApiError.badRequest(
                    "Cannot make payment. Transaction status: " + due.status,
                );
            }

            const paymentAmount = parseFloat(amount);
            const currentBalance = parseFloat(due.current_balance);

            if (paymentAmount <= 0) {
                throw ApiError.badRequest(
                    "Payment amount must be greater than 0",
                );
            }

            if (paymentAmount > currentBalance) {
                throw ApiError.badRequest(
                    "Payment amount exceeds remaining balance",
                );
            }

            // Generate unique transaction ID for SSLCommerz
            const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            const paymentCode = `PAY${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
            const paymentType =
                paymentAmount >= currentBalance ? "FULL" : "PARTIAL";

            // Create PENDING payment record
            const payment = await db.one(
                `INSERT INTO payments (
                    payment_code, due_id, user_id, shop_id, amount,
                    payment_method, payment_type, transaction_id, status, marked_by
                 ) VALUES ($1, $2, $3, $4, $5, 'SSL_COMMERZ', $6, $7, 'PENDING', 'USER')
                 RETURNING id as payment_id, payment_code, amount, status, transaction_id`,
                [
                    paymentCode,
                    dueId,
                    userId,
                    due.shop_id,
                    paymentAmount,
                    paymentType,
                    transactionId,
                ],
            );

            // Initiate SSLCommerz session
            let sslResult = {success: false, redirectGatewayURL: null};

            if (sslcommerzService.isConfigured()) {
                try {
                    sslResult = await sslcommerzService.initiatePayment({
                        transactionId,
                        amount: paymentAmount,
                        customerName: `${due.first_name} ${due.last_name}`,
                        customerEmail: due.email,
                        customerPhone: due.phone,
                        shopName: due.shop_name,
                        dueCode: due.due_code,
                    });
                } catch (err) {
                    logger.error(
                        "SSLCommerz initiation failed for user payment:",
                        err,
                    );
                }
            } else {
                logger.warn(
                    "SSLCommerz not configured — cannot process online payment",
                );
            }

            // Log the transaction
            await this._logTransaction(
                "PAYMENT",
                payment.payment_id,
                "SSL_PAYMENT_INITIATED",
                null,
                "PENDING",
                userId,
                "USER",
            );

            const gatewayUrl =
                sslResult.redirectGatewayURL ||
                sslResult.GatewayPageURL ||
                null;
            return {
                payment: {
                    id: payment.payment_id,
                    payment_code: payment.payment_code,
                    amount: paymentAmount,
                    status: sslResult.success ? "INITIATED" : "PENDING",
                    transaction_id: transactionId,
                },
                redirect_url: gatewayUrl,
                gateway_url: gatewayUrl,
                ssl_configured: sslcommerzService.isConfigured(),
            };
        } catch (error) {
            logger.error("Error initiating SSL payment:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * DISPUTES
     * ==========================================
     */

    /**
     * U-TXN-011: Dispute Transaction
     */
    async createDispute(userId, dueId, disputeData) {
        try {
            const {dispute_type, amount_disputed, description, evidence_files} =
                disputeData;

            // Verify due exists
            const due = await db.oneOrNone(
                `SELECT id, shop_id, total_amount, status FROM dues WHERE id = $1 AND user_id = $2`,
                [dueId, userId],
            );

            if (!due) {
                throw ApiError.notFound("Transaction not found");
            }

            // Check for existing active dispute
            const existingDispute = await db.oneOrNone(
                `SELECT id as dispute_id FROM disputes 
         WHERE related_entity_type = 'DUE' 
           AND related_entity_id = $1 
           AND filed_by_type = 'USER'
           AND filed_by_id = $2
           AND status NOT IN ('RESOLVED', 'CLOSED')`,
                [dueId, userId],
            );

            if (existingDispute) {
                throw ApiError.conflict(
                    "An active dispute already exists for this transaction",
                );
            }

            // Generate dispute code
            const disputeCode = `DSP${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

            const dispute = await db.one(
                `INSERT INTO disputes (
          dispute_code, filed_by_type, filed_by_id, against_type, against_id,
          dispute_type, related_entity_type, related_entity_id,
          amount_disputed, description, evidence_files, status, priority
        ) VALUES ($1, 'USER', $2, 'SHOP', $3, $4, 'DUE', $5, $6, $7, $8, 'OPEN', 'MEDIUM')
        RETURNING id as dispute_id, dispute_code, dispute_type, status, priority, created_at`,
                [
                    disputeCode,
                    userId,
                    due.shop_id,
                    dispute_type,
                    dueId,
                    amount_disputed || due.total_amount,
                    description,
                    evidence_files ? JSON.stringify(evidence_files) : null,
                ],
            );

            // Update due status
            await db.none(
                `UPDATE dues SET status = 'DISPUTED', updated_at = NOW() WHERE id = $1`,
                [dueId],
            );

            // Log the transaction
            await this._logTransaction(
                "DUE",
                dueId,
                "DISPUTE_FILED",
                due.status,
                "DISPUTED",
                userId,
                "USER",
            );

            return dispute;
        } catch (error) {
            logger.error("Error creating dispute:", error);
            throw error;
        }
    }

    /**
     * U-TXN-012: View Dispute Status
     */
    async getDisputeDetails(userId, disputeId) {
        try {
            const query = `
        SELECT 
          d.id as dispute_id,
          d.dispute_code,
          d.dispute_type,
          d.amount_disputed,
          d.description,
          d.evidence_files,
          d.status,
          d.priority,
          d.resolution,
          d.resolution_notes,
          d.resolved_at,
          d.created_at,
          d.updated_at,
          d.related_entity_type,
          d.related_entity_id,
          s.id as shop_id,
          s.shop_name,
          s.shop_logo
        FROM disputes d
        INNER JOIN shops s ON d.against_id = s.id AND d.against_type = 'SHOP'
        WHERE d.id = $1 
          AND d.filed_by_type = 'USER' 
          AND d.filed_by_id = $2
      `;

            const dispute = await db.oneOrNone(query, [disputeId, userId]);

            if (!dispute) {
                throw ApiError.notFound("Dispute not found");
            }

            // Get messages
            const messages = await db.manyOrNone(
                `SELECT 
          dm.id as message_id,
          dm.sender_type,
          dm.message,
          dm.attachments,
          dm.created_at,
          CASE 
            WHEN dm.sender_type = 'USER' THEN u.first_name || ' ' || u.last_name
            WHEN dm.sender_type = 'SHOP' THEN s.shop_name
            WHEN dm.sender_type = 'ADMIN' THEN 'Support Team'
          END as sender_name
        FROM dispute_messages dm
        LEFT JOIN users u ON dm.sender_type = 'USER' AND dm.sender_id = u.id
        LEFT JOIN shops s ON dm.sender_type = 'SHOP' AND dm.sender_id = s.id
        WHERE dm.dispute_id = $1 AND dm.is_internal = false
        ORDER BY dm.created_at ASC`,
                [disputeId],
            );

            // Get related due info if applicable
            let relatedDue = null;
            if (dispute.related_entity_type === "DUE") {
                relatedDue = await db.oneOrNone(
                    `SELECT due_code, total_amount, status, due_date FROM dues WHERE id = $1`,
                    [dispute.related_entity_id],
                );
            }

            return {
                ...dispute,
                messages,
                related_due: relatedDue,
            };
        } catch (error) {
            logger.error("Error fetching dispute details:", error);
            throw error;
        }
    }

    /**
     * U-TXN-013: Add Dispute Message
     */
    async addDisputeMessage(userId, disputeId, messageData) {
        try {
            const {message, attachments} = messageData;

            // Verify dispute belongs to user and is open
            const dispute = await db.oneOrNone(
                `SELECT id as dispute_id, status FROM disputes 
         WHERE id = $1 
           AND filed_by_type = 'USER' 
           AND filed_by_id = $2`,
                [disputeId, userId],
            );

            if (!dispute) {
                throw ApiError.notFound("Dispute not found");
            }

            if (["RESOLVED", "CLOSED"].includes(dispute.status)) {
                throw ApiError.badRequest(
                    "Cannot add message to resolved/closed dispute",
                );
            }

            const result = await db.one(
                `INSERT INTO dispute_messages (
          dispute_id, sender_type, sender_id, message, attachments
        ) VALUES ($1, 'USER', $2, $3, $4)
        RETURNING id as message_id, message, created_at`,
                [
                    disputeId,
                    userId,
                    message,
                    attachments ? JSON.stringify(attachments) : null,
                ],
            );

            // Update dispute timestamp
            await db.none(
                `UPDATE disputes SET updated_at = NOW() WHERE id = $1`,
                [disputeId],
            );

            return result;
        } catch (error) {
            logger.error("Error adding dispute message:", error);
            throw error;
        }
    }

    /**
     * Get user's disputes list
     */
    async getUserDisputes(userId, filters = {}, limit = 20, offset = 0) {
        try {
            const {status, sortBy = "created_at", sortOrder = "DESC"} = filters;

            const conditions = [
                `d.filed_by_type = 'USER'`,
                `d.filed_by_id = $1`,
            ];
            const params = [userId];
            let paramIndex = 2;

            if (status) {
                conditions.push(`d.status = $${paramIndex++}`);
                params.push(status);
            }

            const validSortColumns = {
                created_at: "d.created_at",
                status: "d.status",
                priority: "d.priority",
            };
            const sortColumn = validSortColumns[sortBy] || "d.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          d.id as dispute_id,
          d.dispute_code,
          d.dispute_type,
          d.amount_disputed,
          d.status,
          d.priority,
          d.resolution,
          d.created_at,
          d.resolved_at,
          s.shop_name,
          s.shop_logo,
          du.due_code,
          du.total_amount as due_amount
        FROM disputes d
        INNER JOIN shops s ON d.against_id = s.id AND d.against_type = 'SHOP'
        LEFT JOIN dues du ON d.related_entity_type = 'DUE' AND d.related_entity_id = du.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM disputes d
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [disputes, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                disputes,
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching user disputes:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * DASHBOARD & ANALYTICS
     * ==========================================
     */

    /**
     * U-TXN-015: Due Summary Dashboard
     */
    async getDueSummary(userId) {
        try {
            const summary = await db.one(
                `SELECT 
          COUNT(*) FILTER (WHERE status IN ('PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')) as active_dues,
          COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL') as pending_approval,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_count,
          COUNT(*) FILTER (WHERE status = 'PAID') as paid_count,
          COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as total_outstanding,
          COALESCE(SUM(current_balance) FILTER (WHERE status = 'OVERDUE'), 0) as overdue_amount,
          COALESCE(SUM(late_fee) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as total_late_fees,
          COUNT(DISTINCT shop_id) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')) as active_shop_count,
          COUNT(*) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID') AND due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days') as upcoming_count
        FROM dues
        WHERE user_id = $1`,
                [userId],
            );

            // Get paid this month (from payments table)
            const paidThisMonth = await db.one(
                `SELECT COALESCE(SUM(amount), 0) as paid_this_month
        FROM payments
        WHERE user_id = $1 
          AND status = 'COMPLETED'
          AND created_at >= DATE_TRUNC('month', CURRENT_DATE)`,
                [userId],
            );

            // Get upcoming dues (next 7 days)
            const upcomingDues = await db.manyOrNone(
                `SELECT 
          d.id,
          d.due_code,
          d.current_balance,
          d.due_date,
          s.shop_name,
          s.shop_logo,
          (d.due_date - CURRENT_DATE) as days_until_due
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        WHERE d.user_id = $1 
          AND d.status IN ('ACTIVE', 'PARTIALLY_PAID')
          AND d.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
        ORDER BY d.due_date ASC
        LIMIT 5`,
                [userId],
            );

            // Get overdue dues
            const overdueDues = await db.manyOrNone(
                `SELECT 
          d.id,
          d.due_code,
          d.current_balance,
          d.late_fee,
          d.due_date,
          d.overdue_days,
          s.shop_name,
          s.shop_logo
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        WHERE d.user_id = $1 AND d.status = 'OVERDUE'
        ORDER BY d.overdue_days DESC
        LIMIT 5`,
                [userId],
            );

            // Monthly spending trend (last 6 months)
            const monthlyTrend = await db.manyOrNone(
                `SELECT 
          TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') as month,
          COUNT(*) as transaction_count,
          SUM(original_amount) as total_amount,
          SUM(CASE WHEN status = 'PAID' THEN original_amount ELSE 0 END) as paid_amount
        FROM dues
        WHERE user_id = $1 
          AND created_at > NOW() - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY month DESC`,
                [userId],
            );

            return {
                summary: {
                    active_dues: parseInt(summary.active_dues),
                    pending_approval: parseInt(summary.pending_approval),
                    overdue_count: parseInt(summary.overdue_count),
                    paid_count: parseInt(summary.paid_count),
                    total_outstanding: parseFloat(summary.total_outstanding),
                    overdue_amount: parseFloat(summary.overdue_amount),
                    total_late_fees: parseFloat(summary.total_late_fees),
                    active_shop_count: parseInt(summary.active_shop_count),
                    upcoming_count: parseInt(summary.upcoming_count),
                    paid_this_month: parseFloat(paidThisMonth.paid_this_month),
                },
                upcoming_dues: upcomingDues,
                overdue_dues: overdueDues,
                monthly_trend: monthlyTrend,
            };
        } catch (error) {
            logger.error("Error fetching due summary:", error);
            throw error;
        }
    }

    /**
     * U-TXN-018: Transaction Analytics
     */
    async getTransactionAnalytics(userId, period = "6months") {
        try {
            const intervalMap = {
                "1month": "1 month",
                "3months": "3 months",
                "6months": "6 months",
                "1year": "1 year",
            };
            const interval = intervalMap[period] || "6 months";

            // Overall stats
            const stats = await db.one(
                `SELECT 
          COUNT(*) as total_transactions,
          COALESCE(SUM(original_amount), 0) as total_amount,
          COALESCE(AVG(original_amount), 0) as avg_transaction,
          COUNT(DISTINCT shop_id) as unique_shops,
          COUNT(*) FILTER (WHERE status = 'PAID') as completed_count,
          COUNT(*) FILTER (WHERE is_overdue = true OR status = 'OVERDUE') as overdue_count
        FROM dues
        WHERE user_id = $1 AND created_at > NOW() - INTERVAL '${interval}'`,
                [userId],
            );

            // Payment method breakdown
            const paymentMethods = await db.manyOrNone(
                `SELECT 
          payment_method,
          COUNT(*) as count,
          SUM(amount) as total_amount
        FROM payments
        WHERE user_id = $1 
          AND status = 'COMPLETED'
          AND created_at > NOW() - INTERVAL '${interval}'
        GROUP BY payment_method
        ORDER BY total_amount DESC`,
                [userId],
            );

            // Top shops by transaction volume
            const topShops = await db.manyOrNone(
                `SELECT 
          s.id as shop_id,
          s.shop_name,
          s.shop_logo,
          COUNT(*) as transaction_count,
          SUM(d.original_amount) as total_amount
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        WHERE d.user_id = $1 AND d.created_at > NOW() - INTERVAL '${interval}'
        GROUP BY s.id, s.shop_name, s.shop_logo
        ORDER BY total_amount DESC
        LIMIT 5`,
                [userId],
            );

            // Payment timeliness
            const paymentTimeliness = await db.one(
                `SELECT 
          COUNT(*) FILTER (WHERE paid_at IS NOT NULL AND paid_at <= due_date + (grace_period_days || ' days')::interval) as on_time,
          COUNT(*) FILTER (WHERE paid_at IS NOT NULL AND paid_at > due_date + (grace_period_days || ' days')::interval) as late,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as still_overdue
        FROM dues
        WHERE user_id = $1 AND created_at > NOW() - INTERVAL '${interval}'`,
                [userId],
            );

            // Spending by shop (used as category breakdown in dashboard)
            const spendingByShop = await db.manyOrNone(
                `SELECT 
          s.shop_name as name,
          SUM(d.original_amount) as amount,
          COUNT(*) as transaction_count
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        WHERE d.user_id = $1 AND d.created_at > NOW() - INTERVAL '${interval}'
        GROUP BY s.id, s.shop_name
        ORDER BY amount DESC
        LIMIT 5`,
                [userId],
            );

            // Calculate percentages for spending breakdown
            const totalSpent = spendingByShop.reduce(
                (sum, row) => sum + parseFloat(row.amount || 0),
                0,
            );
            const spendingByCategory = spendingByShop.map((row) => ({
                name: row.name,
                amount: parseFloat(row.amount || 0),
                percentage:
                    totalSpent > 0
                        ? Math.round(
                              (parseFloat(row.amount || 0) / totalSpent) * 100,
                          )
                        : 0,
                transaction_count: parseInt(row.transaction_count),
            }));

            // Top 5 purchased products
            const topProducts = await db.manyOrNone(
                `SELECT 
                    si.product_name,
                    SUM(si.quantity) as total_quantity,
                    SUM(si.total_price) as total_spent,
                    COUNT(DISTINCT s.id) as purchase_count,
                    MAX(s.created_at) as last_purchased
                FROM sale_items si
                INNER JOIN sales s ON si.sale_id = s.id
                WHERE s.user_id = $1 
                  AND s.created_at > NOW() - INTERVAL '${interval}'
                  AND s.payment_status != 'CANCELLED'
                GROUP BY si.product_name
                ORDER BY total_quantity DESC
                LIMIT 5`,
                [userId],
            );

            // Monthly spending trend (last 12 months)
            const monthlyTrend = await db.manyOrNone(
                `SELECT 
                    DATE_TRUNC('month', created_at) as month,
                    TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') as month_label,
                    COALESCE(SUM(original_amount), 0) as total_amount,
                    COUNT(*) as transaction_count
                FROM dues
                WHERE user_id = $1 
                  AND created_at > NOW() - INTERVAL '12 months'
                GROUP BY DATE_TRUNC('month', created_at)
                ORDER BY month ASC`,
                [userId],
            );

            return {
                period,
                stats: {
                    total_transactions: parseInt(stats.total_transactions),
                    total_amount: parseFloat(stats.total_amount),
                    avg_transaction: parseFloat(stats.avg_transaction),
                    unique_shops: parseInt(stats.unique_shops),
                    completed_count: parseInt(stats.completed_count),
                    overdue_count: parseInt(stats.overdue_count),
                },
                payment_methods: paymentMethods,
                top_shops: topShops,
                spending_by_category: spendingByCategory,
                total_spent: totalSpent,
                top_products: topProducts.map((p) => ({
                    product_name: p.product_name,
                    total_quantity: parseInt(p.total_quantity),
                    total_spent: parseFloat(p.total_spent),
                    purchase_count: parseInt(p.purchase_count),
                    last_purchased: p.last_purchased,
                })),
                monthly_trend: monthlyTrend.map((m) => ({
                    month: m.month,
                    month_label: m.month_label,
                    total_amount: parseFloat(m.total_amount),
                    transaction_count: parseInt(m.transaction_count),
                })),
                payment_timeliness: {
                    on_time: parseInt(paymentTimeliness.on_time),
                    late: parseInt(paymentTimeliness.late),
                    still_overdue: parseInt(paymentTimeliness.still_overdue),
                },
            };
        } catch (error) {
            logger.error("Error fetching transaction analytics:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * HELPER METHODS
     * ==========================================
     */

    /**
     * Log transaction changes
     */
    async _logTransaction(
        entityType,
        entityId,
        action,
        oldStatus,
        newStatus,
        changedById,
        changedByType,
    ) {
        try {
            await db.none(
                `INSERT INTO transaction_logs (
          entity_type, entity_id, action, old_status, new_status, 
          changed_by_type, changed_by_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [
                    entityType,
                    entityId,
                    action,
                    oldStatus,
                    newStatus,
                    changedByType,
                    changedById,
                ],
            );
        } catch (error) {
            logger.error("Error logging transaction:", error);
            // Don't throw - logging failure shouldn't break main operation
        }
    }

    /**
     * Update shop_customers statistics
     */
    async _updateCustomerStats(shopId, userId) {
        try {
            await db.none(
                `INSERT INTO shop_customers (shop_id, user_id, transaction_count, last_transaction_date)
         VALUES ($1, $2, 1, NOW())
         ON CONFLICT (shop_id, user_id) DO UPDATE SET
           transaction_count = shop_customers.transaction_count + 1,
           last_transaction_date = NOW(),
           updated_at = NOW()`,
                [shopId, userId],
            );
        } catch (error) {
            logger.error("Error updating customer stats:", error);
        }
    }
}

module.exports = new TransactionsService();
