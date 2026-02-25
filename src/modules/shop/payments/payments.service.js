/**
 * Shop Payments Service
 * =====================
 * Business logic for shop payment management
 *
 * Features:
 * - S-PAY-001: Receive SSL Pay [H]
 * - S-PAY-002: Payment History [H]
 * - S-PAY-003: Bank Settlement [H]
 * - S-PAY-004: Settle History [M]
 * - S-PAY-005: Pay Alerts [H]
 * - S-PAY-006: Refund Request [M]
 * - S-PAY-007: Loan Disbursement [H]
 * - S-PAY-008: Cash Receipt [M]
 *
 * Related User Features:
 * - U-TXN-019: Pay via SSLCommerz
 * - U-TXN-020: Multi-Method Pay
 * - U-TXN-021: Payment Receipt
 */

const {db, pool} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const sslcommerzService = require("../../../services/sslcommerz.service");
const logger = require("../../../utils/logger");
const socketService = require("../../../services/socket.service");

class ShopPaymentsService {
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
     * Generate unique settlement code
     * @returns {string} Settlement code in format: SET-XXXXXXXX
     */
    async generateSettlementCode() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `SET-${timestamp}${random}`;
    }

    /**
     * Generate unique receipt number
     * @returns {string} Receipt number in format: RCP-XXXXXXXX
     */
    async generateReceiptNumber() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `RCP-${timestamp}${random}`;
    }

    // ========================================
    // S-PAY-001: Receive SSL Pay
    // ========================================

    /**
     * Initiate SSL payment for a due
     * @param {string} shopId - Shop UUID
     * @param {Object} paymentData - Payment details
     * @returns {Object} Payment initiation response
     */
    async initiateSSLPayment(shopId, paymentData) {
        const {due_id, amount} = paymentData;

        // Verify due exists and belongs to shop
        const dueResult = await db.result(
            `SELECT d.*, u.first_name, u.last_name, u.email, u.phone,
              s.shop_name, s.shop_email
       FROM dues d
       JOIN users u ON u.id = d.user_id
       JOIN shops s ON s.id = d.shop_id
       WHERE d.id = $1 AND d.shop_id = $2`,
            [due_id, shopId],
        );

        if (!dueResult.rows[0]) {
            throw new ApiError(404, "Due not found");
        }

        const due = dueResult.rows[0];

        if (!["ACTIVE", "PARTIALLY_PAID", "OVERDUE"].includes(due.status)) {
            throw new ApiError(
                400,
                `Cannot accept payment for due with status: ${due.status}`,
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
                `Payment amount (৳${paymentAmount}) exceeds balance (৳${currentBalance})`,
            );
        }

        // Generate transaction reference for SSL
        const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        const paymentCode = await this.generatePaymentCode();

        // Create pending payment record
        const paymentResult = await db.result(
            `INSERT INTO payments (
        payment_code, due_id, user_id, shop_id, amount,
        payment_method, payment_type, transaction_id, status, marked_by
      ) VALUES ($1, $2, $3, $4, $5, 'SSL_COMMERZ', 'FULL', $6, 'PENDING', 'SYSTEM')
      RETURNING *`,
            [
                paymentCode,
                due_id,
                due.user_id,
                shopId,
                paymentAmount,
                transactionId,
            ],
        );

        // Initiate SSLCommerz payment session
        let sslResult = {
            success: false,
            sessionKey: null,
            redirectGatewayURL: null,
        };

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
                logger.error("SSLCommerz initiation failed:", err);
                // Payment record already created as PENDING — caller can retry
            }
        } else {
            logger.warn(
                "SSLCommerz not configured — returning payment record without gateway redirect",
            );
        }

        return {
            payment_id: paymentResult.rows[0].id,
            payment_code: paymentCode,
            transaction_id: transactionId,
            amount: paymentAmount,
            currency: "BDT",
            due: {
                id: due.id,
                due_code: due.due_code,
                current_balance: currentBalance,
            },
            customer: {
                name: `${due.first_name} ${due.last_name}`,
                email: due.email,
                phone: due.phone,
            },
            shop: {
                name: due.shop_name,
                email: due.shop_email,
            },
            status: sslResult.success ? "INITIATED" : "PENDING",
            ssl_session_key: sslResult.sessionKey || null,
            redirect_url: sslResult.redirectGatewayURL || null,
        };
    }

    /**
     * Handle SSL payment callback/webhook
     * @param {string} shopId - Shop UUID
     * @param {Object} callbackData - SSL callback data
     * @returns {Object} Updated payment
     */
    async handleSSLCallback(shopId, callbackData) {
        const {payment_id, transaction_id, status, gateway_response} =
            callbackData;

        // Find the pending payment
        const paymentResult = await db.result(
            `SELECT p.*, d.current_balance, d.status as due_status
       FROM payments p
       JOIN dues d ON d.id = p.due_id
       WHERE p.id = $1 AND p.shop_id = $2 AND p.status = 'PENDING'`,
            [payment_id, shopId],
        );

        if (!paymentResult.rows[0]) {
            throw new ApiError(404, "Pending payment not found");
        }

        const payment = paymentResult.rows[0];
        const paymentAmount = parseFloat(payment.amount);
        const currentBalance = parseFloat(payment.current_balance);

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            if (status === "SUCCESS" || status === "VALID") {
                // Calculate new balance
                const newBalance = currentBalance - paymentAmount;
                const isFullPayment = newBalance <= 0;
                const newStatus = isFullPayment ? "PAID" : "PARTIALLY_PAID";

                // Update payment record
                await client.query(
                    `UPDATE payments SET
            status = 'COMPLETED',
            gateway_response = $1,
            verified_at = NOW(),
            updated_at = NOW()
          WHERE id = $2`,
                    [JSON.stringify(gateway_response), payment_id],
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

                // Update shop_customer balance
                await client.query(
                    `UPDATE shop_customers SET
            current_due_balance = current_due_balance - $1,
            total_due_paid = COALESCE(total_due_paid, 0) + $1,
            updated_at = NOW()
          WHERE shop_id = $2 AND user_id = $3`,
                    [paymentAmount, shopId, payment.user_id],
                );

                // Create notification for user
                const paySuccessMsg = `Your payment of ৳${paymentAmount} has been completed successfully. Remaining balance: ৳${newBalance}`;
                await client.query(
                    `INSERT INTO notifications (
            recipient_type, recipient_id, title, message, notification_type,
            related_type, related_id, priority
          ) VALUES (
            'USER', $1, 'Payment Successful',
            $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
          )`,
                    [payment.user_id, paySuccessMsg, payment_id],
                );

                // Create notification for shop
                const shopPayMsg = `Payment of ৳${paymentAmount} received via SSL for due ${payment.due_id}`;
                await client.query(
                    `INSERT INTO notifications (
            recipient_type, recipient_id, title, message, notification_type,
            related_type, related_id, priority
          ) VALUES (
            'SHOP', $1, 'Payment Received',
            $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
          )`,
                    [shopId, shopPayMsg, payment_id],
                );

                await client.query("COMMIT");

                // Push real-time notifications
                try {
                    socketService.sendToEntity(
                        "USER",
                        payment.user_id,
                        "notification",
                        {
                            type: "PAYMENT",
                            title: "Payment Successful",
                            message: paySuccessMsg,
                            data: {payment_id, amount: paymentAmount},
                            created_at: new Date().toISOString(),
                        },
                    );
                    socketService.sendToEntity("SHOP", shopId, "notification", {
                        type: "PAYMENT",
                        title: "Payment Received",
                        message: shopPayMsg,
                        data: {payment_id, amount: paymentAmount},
                        created_at: new Date().toISOString(),
                    });
                } catch (e) {
                    logger.warn("Socket emit failed:", e.message);
                }

                return {
                    success: true,
                    payment_id: payment_id,
                    status: "COMPLETED",
                    amount: paymentAmount,
                    new_balance: newBalance,
                    due_status: newStatus,
                };
            } else {
                // Payment failed
                await client.query(
                    `UPDATE payments SET
            status = 'FAILED',
            gateway_response = $1,
            updated_at = NOW()
          WHERE id = $2`,
                    [JSON.stringify(gateway_response), payment_id],
                );

                // Create failure notification
                const failMsg = `Your payment of ৳${paymentAmount} failed. Please try again.`;
                await client.query(
                    `INSERT INTO notifications (
            recipient_type, recipient_id, title, message, notification_type,
            related_type, related_id, priority
          ) VALUES (
            'USER', $1, 'Payment Failed',
            $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
          )`,
                    [payment.user_id, failMsg, payment_id],
                );

                await client.query("COMMIT");

                // Push real-time notification
                try {
                    socketService.sendToEntity(
                        "USER",
                        payment.user_id,
                        "notification",
                        {
                            type: "PAYMENT",
                            title: "Payment Failed",
                            message: failMsg,
                            data: {payment_id},
                            created_at: new Date().toISOString(),
                        },
                    );
                } catch (e) {
                    logger.warn("Socket emit failed:", e.message);
                }

                return {
                    success: false,
                    payment_id: payment_id,
                    status: "FAILED",
                    message: "Payment was not successful",
                };
            }
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // S-PAY-002: Payment History
    // ========================================

    /**
     * Get payment history for shop
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Paginated payment history
     */
    async getPaymentHistory(shopId, filters = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            payment_method,
            customer_id,
            due_id,
            date_from,
            date_to,
            search,
            sort_by = "created_at",
            sort_order = "DESC",
        } = filters;

        const offset = (page - 1) * limit;
        const conditions = ["p.shop_id = $1"];
        const params = [shopId];
        let paramIndex = 2;

        if (status) {
            conditions.push(`p.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (payment_method) {
            conditions.push(`p.payment_method = $${paramIndex}`);
            params.push(payment_method);
            paramIndex++;
        }

        if (customer_id) {
            conditions.push(`p.user_id = $${paramIndex}`);
            params.push(customer_id);
            paramIndex++;
        }

        if (due_id) {
            conditions.push(`p.due_id = $${paramIndex}`);
            params.push(due_id);
            paramIndex++;
        }

        if (date_from) {
            conditions.push(`p.created_at >= $${paramIndex}`);
            params.push(date_from);
            paramIndex++;
        }

        if (date_to) {
            conditions.push(`p.created_at <= $${paramIndex}`);
            params.push(date_to);
            paramIndex++;
        }

        if (search) {
            conditions.push(`(
        p.payment_code ILIKE $${paramIndex} OR
        u.first_name ILIKE $${paramIndex} OR
        u.last_name ILIKE $${paramIndex} OR
        u.phone ILIKE $${paramIndex} OR
        d.due_code ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");
        const validSortColumns = [
            "created_at",
            "amount",
            "status",
            "payment_method",
        ];
        const orderBy = validSortColumns.includes(sort_by)
            ? sort_by
            : "created_at";
        const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as total
       FROM payments p
       JOIN users u ON u.id = p.user_id
       JOIN dues d ON d.id = p.due_id
       WHERE ${whereClause}`,
            params,
        );

        // Get paginated payments
        const paymentsResult = await db.result(
            `SELECT 
        p.id, p.payment_code, p.amount, p.payment_method, p.payment_type,
        p.transaction_id, p.status, p.marked_by, p.verified_at, p.receipt_number,
        p.notes, p.created_at,
        d.id as due_id, d.due_code, d.original_amount as due_original_amount,
        d.current_balance as due_current_balance, d.status as due_status,
        u.id as customer_id, u.first_name, u.last_name, u.phone, u.profile_photo
       FROM payments p
       JOIN users u ON u.id = p.user_id
       JOIN dues d ON d.id = p.due_id
       WHERE ${whereClause}
       ORDER BY p.${orderBy} ${order}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].total);

        // Calculate summary
        const summaryResult = await db.result(
            `SELECT 
        COUNT(*) as total_payments,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0) as total_received,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_count,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending_count,
        COUNT(*) FILTER (WHERE status = 'FAILED') as failed_count,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH' AND status = 'COMPLETED'), 0) as cash_total,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'SSL_COMMERZ' AND status = 'COMPLETED'), 0) as ssl_total,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'BANK_TRANSFER' AND status = 'COMPLETED'), 0) as bank_total
       FROM payments p
       WHERE p.shop_id = $1`,
            [shopId],
        );

        return {
            payments: paymentsResult.rows.map((p) => ({
                id: p.id,
                payment_code: p.payment_code,
                amount: parseFloat(p.amount),
                payment_method: p.payment_method,
                payment_type: p.payment_type,
                transaction_id: p.transaction_id,
                status: p.status,
                marked_by: p.marked_by,
                verified_at: p.verified_at,
                receipt_number: p.receipt_number,
                notes: p.notes,
                created_at: p.created_at,
                due: {
                    id: p.due_id,
                    due_code: p.due_code,
                    original_amount: parseFloat(p.due_original_amount),
                    current_balance: parseFloat(p.due_current_balance),
                    status: p.due_status,
                },
                customer: {
                    id: p.customer_id,
                    name: `${p.first_name} ${p.last_name}`,
                    phone: p.phone,
                    profile_photo: p.profile_photo,
                },
            })),
            pagination: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: limit,
                has_next: page * limit < total,
                has_prev: page > 1,
            },
            summary: {
                total_payments: parseInt(summaryResult.rows[0].total_payments),
                total_received: parseFloat(
                    summaryResult.rows[0].total_received,
                ),
                completed_count: parseInt(
                    summaryResult.rows[0].completed_count,
                ),
                pending_count: parseInt(summaryResult.rows[0].pending_count),
                failed_count: parseInt(summaryResult.rows[0].failed_count),
                by_method: {
                    cash: parseFloat(summaryResult.rows[0].cash_total),
                    ssl: parseFloat(summaryResult.rows[0].ssl_total),
                    bank: parseFloat(summaryResult.rows[0].bank_total),
                },
            },
        };
    }

    /**
     * Get single payment details
     * @param {string} shopId - Shop UUID
     * @param {string} paymentId - Payment UUID
     * @returns {Object} Payment details
     */
    async getPaymentDetails(shopId, paymentId) {
        const result = await db.result(
            `SELECT 
        p.*,
        d.id as due_id, d.due_code, d.original_amount as due_original_amount,
        d.current_balance as due_current_balance, d.status as due_status,
        d.description as due_description, d.due_date,
        u.id as customer_id, u.first_name, u.last_name, u.phone, u.email,
        u.profile_photo,
        pr.id as receipt_id, pr.receipt_number as receipt_no, pr.receipt_data,
        pr.file_path as receipt_file
       FROM payments p
       JOIN dues d ON d.id = p.due_id
       JOIN users u ON u.id = p.user_id
       LEFT JOIN payment_receipts pr ON pr.payment_id = p.id
       WHERE p.id = $1 AND p.shop_id = $2`,
            [paymentId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Payment not found");
        }

        const p = result.rows[0];

        return {
            id: p.id,
            payment_code: p.payment_code,
            amount: parseFloat(p.amount),
            payment_method: p.payment_method,
            payment_type: p.payment_type,
            transaction_id: p.transaction_id,
            gateway_response: p.gateway_response,
            status: p.status,
            marked_by: p.marked_by,
            verified_at: p.verified_at,
            notes: p.notes,
            created_at: p.created_at,
            updated_at: p.updated_at,
            due: {
                id: p.due_id,
                due_code: p.due_code,
                original_amount: parseFloat(p.due_original_amount),
                current_balance: parseFloat(p.due_current_balance),
                status: p.due_status,
                description: p.due_description,
                due_date: p.due_date,
            },
            customer: {
                id: p.customer_id,
                name: `${p.first_name} ${p.last_name}`,
                phone: p.phone,
                email: p.email,
                profile_photo: p.profile_photo,
            },
            receipt: p.receipt_id
                ? {
                      id: p.receipt_id,
                      receipt_number: p.receipt_no,
                      receipt_data: p.receipt_data,
                      file_path: p.receipt_file,
                  }
                : null,
        };
    }

    // ========================================
    // S-PAY-003: Bank Settlement
    // ========================================

    /**
     * Get pending settlement amount and payments
     * @param {string} shopId - Shop UUID
     * @returns {Object} Pending settlement info
     */
    async getPendingSettlement(shopId) {
        // Get shop's bank accounts
        const bankAccounts = await db.result(
            `SELECT id, account_holder_name, account_number, bank_name, branch_name,
              routing_number, is_primary, is_verified
       FROM shop_bank_accounts
       WHERE shop_id = $1 AND is_active = true
       ORDER BY is_primary DESC, created_at ASC`,
            [shopId],
        );

        // Get unsettled payments (SSL payments that haven't been settled)
        const pendingPayments = await db.result(
            `SELECT 
        p.id, p.payment_code, p.amount, p.payment_method, p.created_at,
        p.verified_at,
        u.first_name, u.last_name
       FROM payments p
       JOIN users u ON u.id = p.user_id
       WHERE p.shop_id = $1 
         AND p.status = 'COMPLETED'
         AND p.payment_method IN ('SSL_COMMERZ', 'BANK_TRANSFER')
         AND NOT EXISTS (
           SELECT 1 FROM settlement_items si
           JOIN shop_settlements ss ON ss.id = si.settlement_id
           WHERE si.payment_id = p.id AND ss.status IN ('PENDING', 'PROCESSING', 'COMPLETED')
         )
       ORDER BY p.created_at ASC`,
            [shopId],
        );

        // Calculate totals
        const totalAmount = pendingPayments.rows.reduce(
            (sum, p) => sum + parseFloat(p.amount),
            0,
        );

        // Get platform fee rate (could be from settings, defaulting to 2%)
        const platformFeeRate = 0.02;
        const platformFee = totalAmount * platformFeeRate;
        const netAmount = totalAmount - platformFee;

        // Get last settlement info
        const lastSettlement = await db.result(
            `SELECT settlement_code, total_amount, net_amount, status, 
              settlement_period_end, processed_at
       FROM shop_settlements
       WHERE shop_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
            [shopId],
        );

        return {
            bank_accounts: bankAccounts.rows.map((acc) => ({
                ...acc,
                account_number_masked: `****${acc.account_number.slice(-4)}`,
            })),
            pending_payments: {
                count: pendingPayments.rows.length,
                payments: pendingPayments.rows.map((p) => ({
                    id: p.id,
                    payment_code: p.payment_code,
                    amount: parseFloat(p.amount),
                    payment_method: p.payment_method,
                    customer_name: `${p.first_name} ${p.last_name}`,
                    created_at: p.created_at,
                    verified_at: p.verified_at,
                })),
            },
            settlement_summary: {
                total_amount: totalAmount,
                platform_fee_rate: platformFeeRate * 100,
                platform_fee: platformFee,
                net_amount: netAmount,
            },
            last_settlement: lastSettlement.rows[0] || null,
        };
    }

    /**
     * Request bank settlement
     * @param {string} shopId - Shop UUID
     * @param {Object} settlementData - Settlement request data
     * @returns {Object} Created settlement
     */
    async requestSettlement(shopId, settlementData) {
        const {bank_account_id, payment_ids} = settlementData;

        // Verify bank account
        const bankAccount = await db.result(
            `SELECT * FROM shop_bank_accounts
       WHERE id = $1 AND shop_id = $2 AND is_active = true`,
            [bank_account_id, shopId],
        );

        if (!bankAccount.rows[0]) {
            throw new ApiError(404, "Bank account not found");
        }

        if (!bankAccount.rows[0].is_verified) {
            throw new ApiError(
                400,
                "Bank account must be verified before settlement",
            );
        }

        // Get the specified payments
        const paymentsResult = await db.result(
            `SELECT p.id, p.amount, p.created_at
       FROM payments p
       WHERE p.id = ANY($1) 
         AND p.shop_id = $2 
         AND p.status = 'COMPLETED'
         AND p.payment_method IN ('SSL_COMMERZ', 'BANK_TRANSFER')
         AND NOT EXISTS (
           SELECT 1 FROM settlement_items si
           JOIN shop_settlements ss ON ss.id = si.settlement_id
           WHERE si.payment_id = p.id AND ss.status IN ('PENDING', 'PROCESSING', 'COMPLETED')
         )`,
            [payment_ids, shopId],
        );

        if (paymentsResult.rows.length === 0) {
            throw new ApiError(
                400,
                "No eligible payments found for settlement",
            );
        }

        if (paymentsResult.rows.length !== payment_ids.length) {
            throw new ApiError(
                400,
                "Some payments are not eligible for settlement",
            );
        }

        // Calculate amounts
        const totalAmount = paymentsResult.rows.reduce(
            (sum, p) => sum + parseFloat(p.amount),
            0,
        );
        const platformFeeRate = 0.02; // 2% platform fee
        const platformFee = totalAmount * platformFeeRate;
        const netAmount = totalAmount - platformFee;

        // Determine settlement period
        const dates = paymentsResult.rows.map((p) => new Date(p.created_at));
        const periodStart = new Date(Math.min(...dates));
        const periodEnd = new Date(Math.max(...dates));

        const settlementCode = await this.generateSettlementCode();

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Create settlement record
            const settlementResult = await client.query(
                `INSERT INTO shop_settlements (
          settlement_code, shop_id, shop_bank_account_id, total_amount,
          platform_fee, net_amount, payment_count, settlement_period_start,
          settlement_period_end, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'PENDING')
        RETURNING *`,
                [
                    settlementCode,
                    shopId,
                    bank_account_id,
                    totalAmount,
                    platformFee,
                    netAmount,
                    payment_ids.length,
                    periodStart,
                    periodEnd,
                ],
            );

            const settlementId = settlementResult.rows[0].id;

            // Create settlement items
            for (const payment of paymentsResult.rows) {
                await client.query(
                    `INSERT INTO settlement_items (settlement_id, payment_id, amount)
           VALUES ($1, $2, $3)`,
                    [settlementId, payment.id, payment.amount],
                );
            }

            // Create platform revenue record
            await client.query(
                `INSERT INTO platform_revenue (
          revenue_type, source_type, source_id, reference_type, reference_id,
          gross_amount, net_amount, transaction_date, description
        ) VALUES (
          'COMMISSION', 'SHOP', $1, 'SETTLEMENT', $2,
          $3, $3, CURRENT_DATE, 'Settlement commission'
        )`,
                [shopId, settlementId, platformFee],
            );

            // Create notification
            const settleMsg = `Settlement of ৳${netAmount} has been requested. Processing will begin shortly.`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES (
          'SHOP', $1, 'Settlement Requested',
          $2, 'PAYMENT', 'SETTLEMENT', $3, 'HIGH'
        )`,
                [shopId, settleMsg, settlementId],
            );

            await client.query("COMMIT");

            // Push real-time notification
            try {
                socketService.sendToEntity("SHOP", shopId, "notification", {
                    type: "PAYMENT",
                    title: "Settlement Requested",
                    message: settleMsg,
                    data: {settlement_id: settlementId, amount: netAmount},
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            return {
                settlement_id: settlementId,
                settlement_code: settlementCode,
                total_amount: totalAmount,
                platform_fee: platformFee,
                net_amount: netAmount,
                payment_count: payment_ids.length,
                period: {
                    start: periodStart,
                    end: periodEnd,
                },
                bank_account: {
                    id: bank_account_id,
                    bank_name: bankAccount.rows[0].bank_name,
                    account_number: `****${bankAccount.rows[0].account_number.slice(-4)}`,
                },
                status: "PENDING",
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // S-PAY-004: Settle History
    // ========================================

    /**
     * Get settlement history
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Paginated settlement history
     */
    async getSettlementHistory(shopId, filters = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            date_from,
            date_to,
            sort_by = "created_at",
            sort_order = "DESC",
        } = filters;

        const offset = (page - 1) * limit;
        const conditions = ["ss.shop_id = $1"];
        const params = [shopId];
        let paramIndex = 2;

        if (status) {
            conditions.push(`ss.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (date_from) {
            conditions.push(`ss.created_at >= $${paramIndex}`);
            params.push(date_from);
            paramIndex++;
        }

        if (date_to) {
            conditions.push(`ss.created_at <= $${paramIndex}`);
            params.push(date_to);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");
        const validSortColumns = [
            "created_at",
            "total_amount",
            "net_amount",
            "status",
        ];
        const orderBy = validSortColumns.includes(sort_by)
            ? sort_by
            : "created_at";
        const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as total FROM shop_settlements ss WHERE ${whereClause}`,
            params,
        );

        // Get settlements
        const settlementsResult = await db.result(
            `SELECT 
        ss.*,
        sba.bank_name, sba.account_number, sba.account_holder_name
       FROM shop_settlements ss
       JOIN shop_bank_accounts sba ON sba.id = ss.shop_bank_account_id
       WHERE ${whereClause}
       ORDER BY ss.${orderBy} ${order}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].total);

        // Get summary
        const summaryResult = await db.result(
            `SELECT 
        COUNT(*) as total_settlements,
        COALESCE(SUM(net_amount) FILTER (WHERE status = 'COMPLETED'), 0) as total_settled,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_count,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending_count,
        COUNT(*) FILTER (WHERE status = 'PROCESSING') as processing_count,
        COUNT(*) FILTER (WHERE status = 'FAILED') as failed_count
       FROM shop_settlements
       WHERE shop_id = $1`,
            [shopId],
        );

        return {
            settlements: settlementsResult.rows.map((s) => ({
                id: s.id,
                settlement_code: s.settlement_code,
                total_amount: parseFloat(s.total_amount),
                platform_fee: parseFloat(s.platform_fee),
                net_amount: parseFloat(s.net_amount),
                payment_count: s.payment_count,
                period: {
                    start: s.settlement_period_start,
                    end: s.settlement_period_end,
                },
                bank_account: {
                    bank_name: s.bank_name,
                    account_number: `****${s.account_number.slice(-4)}`,
                    account_holder: s.account_holder_name,
                },
                status: s.status,
                transaction_reference: s.transaction_reference,
                processed_at: s.processed_at,
                failure_reason: s.failure_reason,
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
            summary: {
                total_settlements: parseInt(
                    summaryResult.rows[0].total_settlements,
                ),
                total_settled: parseFloat(summaryResult.rows[0].total_settled),
                completed_count: parseInt(
                    summaryResult.rows[0].completed_count,
                ),
                pending_count: parseInt(summaryResult.rows[0].pending_count),
                processing_count: parseInt(
                    summaryResult.rows[0].processing_count,
                ),
                failed_count: parseInt(summaryResult.rows[0].failed_count),
            },
        };
    }

    /**
     * Get settlement details
     * @param {string} shopId - Shop UUID
     * @param {number} settlementId - Settlement ID
     * @returns {Object} Settlement details with payment items
     */
    async getSettlementDetails(shopId, settlementId) {
        const settlementResult = await db.result(
            `SELECT 
        ss.*,
        sba.bank_name, sba.account_number, sba.account_holder_name,
        sba.branch_name, sba.routing_number
       FROM shop_settlements ss
       JOIN shop_bank_accounts sba ON sba.id = ss.shop_bank_account_id
       WHERE ss.id = $1 AND ss.shop_id = $2`,
            [settlementId, shopId],
        );

        if (!settlementResult.rows[0]) {
            throw new ApiError(404, "Settlement not found");
        }

        const settlement = settlementResult.rows[0];

        // Get settlement items with payment details
        const itemsResult = await db.result(
            `SELECT 
        si.id, si.amount,
        p.id as payment_id, p.payment_code, p.payment_method, p.created_at as payment_date,
        u.first_name, u.last_name
       FROM settlement_items si
       JOIN payments p ON p.id = si.payment_id
       JOIN users u ON u.id = p.user_id
       WHERE si.settlement_id = $1
       ORDER BY p.created_at ASC`,
            [settlementId],
        );

        return {
            id: settlement.id,
            settlement_code: settlement.settlement_code,
            total_amount: parseFloat(settlement.total_amount),
            platform_fee: parseFloat(settlement.platform_fee),
            net_amount: parseFloat(settlement.net_amount),
            payment_count: settlement.payment_count,
            period: {
                start: settlement.settlement_period_start,
                end: settlement.settlement_period_end,
            },
            bank_account: {
                bank_name: settlement.bank_name,
                account_number: `****${settlement.account_number.slice(-4)}`,
                account_holder: settlement.account_holder_name,
                branch: settlement.branch_name,
                routing_number: settlement.routing_number,
            },
            status: settlement.status,
            transaction_reference: settlement.transaction_reference,
            processed_at: settlement.processed_at,
            failure_reason: settlement.failure_reason,
            created_at: settlement.created_at,
            payments: itemsResult.rows.map((item) => ({
                id: item.payment_id,
                payment_code: item.payment_code,
                amount: parseFloat(item.amount),
                payment_method: item.payment_method,
                customer_name: `${item.first_name} ${item.last_name}`,
                payment_date: item.payment_date,
            })),
        };
    }

    // ========================================
    // S-PAY-005: Pay Alerts
    // ========================================

    /**
     * Get payment alerts/notifications
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Payment alerts
     */
    async getPaymentAlerts(shopId, filters = {}) {
        const {page = 1, limit = 20, is_read, priority} = filters;

        const offset = (page - 1) * limit;
        const conditions = [
            `recipient_type = 'SHOP'`,
            `recipient_id = $1`,
            `notification_type = 'PAYMENT'`,
        ];
        const params = [shopId];
        let paramIndex = 2;

        if (is_read !== undefined) {
            conditions.push(`is_read = $${paramIndex}`);
            params.push(is_read);
            paramIndex++;
        }

        if (priority) {
            conditions.push(`priority = $${paramIndex}`);
            params.push(priority);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as total FROM notifications WHERE ${whereClause}`,
            params,
        );

        // Get alerts
        const alertsResult = await db.result(
            `SELECT id, title, message, priority, is_read, related_type, related_id, created_at
       FROM notifications
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].total);

        // Get unread count
        const unreadResult = await db.result(
            `SELECT COUNT(*) as unread FROM notifications
       WHERE recipient_type = 'SHOP' AND recipient_id = $1 
         AND notification_type = 'PAYMENT' AND is_read = false`,
            [shopId],
        );

        return {
            alerts: alertsResult.rows,
            pagination: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: limit,
                has_next: page * limit < total,
                has_prev: page > 1,
            },
            unread_count: parseInt(unreadResult.rows[0].unread),
        };
    }

    /**
     * Mark payment alert as read
     * @param {string} shopId - Shop UUID
     * @param {number} alertId - Notification ID
     * @returns {Object} Updated alert
     */
    async markAlertRead(shopId, alertId) {
        const result = await db.result(
            `UPDATE notifications SET
        is_read = true,
        read_at = NOW()
       WHERE id = $1 AND recipient_type = 'SHOP' AND recipient_id = $2
       RETURNING *`,
            [alertId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Alert not found");
        }

        return result.rows[0];
    }

    /**
     * Mark all payment alerts as read
     * @param {string} shopId - Shop UUID
     * @returns {Object} Update result
     */
    async markAllAlertsRead(shopId) {
        const result = await db.result(
            `UPDATE notifications SET
        is_read = true,
        read_at = NOW()
       WHERE recipient_type = 'SHOP' AND recipient_id = $1 
         AND notification_type = 'PAYMENT' AND is_read = false`,
            [shopId],
        );

        return {
            marked_count: result.rowCount,
        };
    }

    // ========================================
    // S-PAY-006: Refund Request
    // ========================================

    /**
     * Request refund for a payment
     * @param {string} shopId - Shop UUID
     * @param {string} paymentId - Payment UUID
     * @param {Object} refundData - Refund request data
     * @returns {Object} Refund request result
     */
    async requestRefund(shopId, paymentId, refundData) {
        const {reason, amount} = refundData;

        // Get payment details
        const paymentResult = await db.result(
            `SELECT p.*, d.status as due_status, d.current_balance
       FROM payments p
       JOIN dues d ON d.id = p.due_id
       WHERE p.id = $1 AND p.shop_id = $2`,
            [paymentId, shopId],
        );

        if (!paymentResult.rows[0]) {
            throw new ApiError(404, "Payment not found");
        }

        const payment = paymentResult.rows[0];

        if (payment.status !== "COMPLETED") {
            throw new ApiError(400, "Can only refund completed payments");
        }

        if (payment.payment_method === "CASH") {
            throw new ApiError(
                400,
                "Cash payments cannot be refunded through the system",
            );
        }

        const refundAmount = amount
            ? parseFloat(amount)
            : parseFloat(payment.amount);
        if (refundAmount > parseFloat(payment.amount)) {
            throw new ApiError(
                400,
                "Refund amount cannot exceed payment amount",
            );
        }

        // Check if refund already requested
        const existingRefund = await db.result(
            `SELECT id FROM payments 
       WHERE notes LIKE '%REFUND_FOR:${paymentId}%' AND status != 'FAILED'`,
        );

        if (existingRefund.rows.length > 0) {
            throw new ApiError(
                400,
                "Refund already requested for this payment",
            );
        }

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Create refund payment record (negative amount)
            const refundCode = await this.generatePaymentCode();
            const refundResult = await client.query(
                `INSERT INTO payments (
          payment_code, due_id, user_id, shop_id, amount,
          payment_method, payment_type, status, marked_by, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, 'REFUND', 'PENDING', 'SHOP', $7)
        RETURNING *`,
                [
                    refundCode,
                    payment.due_id,
                    payment.user_id,
                    shopId,
                    -refundAmount,
                    payment.payment_method,
                    `REFUND_FOR:${paymentId} | Reason: ${reason}`,
                ],
            );

            // Create notification for admin
            const adminRefundMsg = `Shop ${shopId} requested refund of ৳${refundAmount} for payment ${payment.payment_code}. Reason: ${reason}`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES (
          'ADMIN', NULL, 'Refund Request',
          $1, 'PAYMENT', 'PAYMENT', $2, 'HIGH'
        )`,
                [adminRefundMsg, refundResult.rows[0].id],
            );

            // Create notification for user
            const userRefundMsg = `A refund of ৳${refundAmount} has been requested for your payment. We will notify you once processed.`;
            await client.query(
                `INSERT INTO notifications (
          recipient_type, recipient_id, title, message, notification_type,
          related_type, related_id, priority
        ) VALUES (
          'USER', $1, 'Refund Requested',
          $2, 'PAYMENT', 'PAYMENT', $3, 'MEDIUM'
        )`,
                [payment.user_id, userRefundMsg, refundResult.rows[0].id],
            );

            await client.query("COMMIT");

            // Push real-time notifications
            try {
                socketService.broadcastToAdmins("notification", {
                    type: "PAYMENT",
                    title: "Refund Request",
                    message: adminRefundMsg,
                    data: {
                        refund_id: refundResult.rows[0].id,
                        amount: refundAmount,
                    },
                    created_at: new Date().toISOString(),
                });
                socketService.sendToEntity(
                    "USER",
                    payment.user_id,
                    "notification",
                    {
                        type: "PAYMENT",
                        title: "Refund Requested",
                        message: userRefundMsg,
                        data: {
                            refund_id: refundResult.rows[0].id,
                            amount: refundAmount,
                        },
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }

            return {
                refund_id: refundResult.rows[0].id,
                refund_code: refundCode,
                original_payment: {
                    id: paymentId,
                    payment_code: payment.payment_code,
                    amount: parseFloat(payment.amount),
                },
                refund_amount: refundAmount,
                reason: reason,
                status: "PENDING",
                message:
                    "Refund request submitted successfully. Admin will process it shortly.",
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // S-PAY-007: Loan Disbursement
    // ========================================

    /**
     * Get loan disbursements for shop
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Loan disbursements
     */
    async getLoanDisbursements(shopId, filters = {}) {
        const {page = 1, limit = 20, status, date_from, date_to} = filters;

        const offset = (page - 1) * limit;
        const conditions = ["ld.shop_id = $1"];
        const params = [shopId];
        let paramIndex = 2;

        if (status) {
            conditions.push(`ld.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (date_from) {
            conditions.push(`ld.created_at >= $${paramIndex}`);
            params.push(date_from);
            paramIndex++;
        }

        if (date_to) {
            conditions.push(`ld.created_at <= $${paramIndex}`);
            params.push(date_to);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as total FROM loan_disbursements ld WHERE ${whereClause}`,
            params,
        );

        // Get disbursements
        const disbursementsResult = await db.result(
            `SELECT 
        ld.*,
        l.loan_code, l.approved_amount, l.status as loan_status,
        u.first_name, u.last_name, u.phone,
        b.bank_name,
        sba.account_number, sba.bank_name as shop_bank
       FROM loan_disbursements ld
       JOIN loans l ON l.id = ld.loan_id
       JOIN users u ON u.id = l.user_id
       JOIN banks b ON b.id = l.bank_id
       JOIN shop_bank_accounts sba ON sba.id = ld.shop_bank_account_id
       WHERE ${whereClause}
       ORDER BY ld.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].total);

        // Get summary
        const summaryResult = await db.result(
            `SELECT 
        COUNT(*) as total_disbursements,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0) as total_received,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_count,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending_count
       FROM loan_disbursements
       WHERE shop_id = $1`,
            [shopId],
        );

        return {
            disbursements: disbursementsResult.rows.map((d) => ({
                id: d.id,
                disbursement_code: d.disbursement_code,
                amount: parseFloat(d.amount),
                disbursement_method: d.disbursement_method,
                bank_reference: d.bank_reference,
                status: d.status,
                processed_at: d.processed_at,
                failure_reason: d.failure_reason,
                created_at: d.created_at,
                loan: {
                    id: d.loan_id,
                    loan_code: d.loan_code,
                    approved_amount: parseFloat(d.approved_amount),
                    status: d.loan_status,
                },
                customer: {
                    name: `${d.first_name} ${d.last_name}`,
                    phone: d.phone,
                },
                bank: {
                    name: d.bank_name,
                },
                receiving_account: {
                    bank: d.shop_bank,
                    account_number: `****${d.account_number.slice(-4)}`,
                },
            })),
            pagination: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: limit,
                has_next: page * limit < total,
                has_prev: page > 1,
            },
            summary: {
                total_disbursements: parseInt(
                    summaryResult.rows[0].total_disbursements,
                ),
                total_received: parseFloat(
                    summaryResult.rows[0].total_received,
                ),
                completed_count: parseInt(
                    summaryResult.rows[0].completed_count,
                ),
                pending_count: parseInt(summaryResult.rows[0].pending_count),
            },
        };
    }

    /**
     * Get loan disbursement details
     * @param {string} shopId - Shop UUID
     * @param {number} disbursementId - Disbursement ID
     * @returns {Object} Disbursement details
     */
    async getDisbursementDetails(shopId, disbursementId) {
        const result = await db.result(
            `SELECT 
        ld.*,
        l.loan_code, l.approved_amount, l.interest_rate, l.tenure_months,
        l.monthly_emi, l.status as loan_status, l.approved_at,
        u.id as user_id, u.first_name, u.last_name, u.phone, u.email,
        b.id as bank_id, b.bank_name,
        sba.account_number, sba.bank_name as shop_bank, sba.account_holder_name
       FROM loan_disbursements ld
       JOIN loans l ON l.id = ld.loan_id
       JOIN users u ON u.id = l.user_id
       JOIN banks b ON b.id = l.bank_id
       JOIN shop_bank_accounts sba ON sba.id = ld.shop_bank_account_id
       WHERE ld.id = $1 AND ld.shop_id = $2`,
            [disbursementId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Disbursement not found");
        }

        const d = result.rows[0];

        return {
            id: d.id,
            disbursement_code: d.disbursement_code,
            amount: parseFloat(d.amount),
            disbursement_method: d.disbursement_method,
            bank_reference: d.bank_reference,
            status: d.status,
            processed_at: d.processed_at,
            failure_reason: d.failure_reason,
            created_at: d.created_at,
            loan: {
                id: d.loan_id,
                loan_code: d.loan_code,
                approved_amount: parseFloat(d.approved_amount),
                interest_rate: parseFloat(d.interest_rate),
                tenure_months: d.tenure_months,
                monthly_emi: parseFloat(d.monthly_emi),
                status: d.loan_status,
                approved_at: d.approved_at,
            },
            customer: {
                id: d.user_id,
                name: `${d.first_name} ${d.last_name}`,
                phone: d.phone,
                email: d.email,
            },
            bank: {
                id: d.bank_id,
                name: d.bank_name,
            },
            receiving_account: {
                bank: d.shop_bank,
                account_number: `****${d.account_number.slice(-4)}`,
                account_holder: d.account_holder_name,
            },
        };
    }

    // ========================================
    // S-PAY-008: Cash Receipt
    // ========================================

    /**
     * Generate and store cash receipt
     * @param {string} shopId - Shop UUID
     * @param {string} paymentId - Payment UUID
     * @returns {Object} Receipt details
     */
    async generateCashReceipt(shopId, paymentId) {
        // Get payment details
        const paymentResult = await db.result(
            `SELECT 
        p.*,
        d.due_code, d.description as due_description, d.original_amount,
        d.current_balance, d.due_date,
        u.first_name, u.last_name, u.phone, u.email,
        s.shop_name, s.shop_phone, s.shop_email,
        a.address_line, a.city
       FROM payments p
       JOIN dues d ON d.id = p.due_id
       JOIN users u ON u.id = p.user_id
       JOIN shops s ON s.id = p.shop_id
       LEFT JOIN addresses a ON a.id = s.address_id
       WHERE p.id = $1 AND p.shop_id = $2`,
            [paymentId, shopId],
        );

        if (!paymentResult.rows[0]) {
            throw new ApiError(404, "Payment not found");
        }

        const payment = paymentResult.rows[0];

        if (payment.status !== "COMPLETED") {
            throw new ApiError(
                400,
                "Can only generate receipt for completed payments",
            );
        }

        // Check if receipt already exists
        const existingReceipt = await db.result(
            `SELECT * FROM payment_receipts WHERE payment_id = $1`,
            [paymentId],
        );

        if (existingReceipt.rows[0]) {
            return {
                receipt_id: existingReceipt.rows[0].id,
                receipt_number: existingReceipt.rows[0].receipt_number,
                receipt_data: existingReceipt.rows[0].receipt_data,
                file_path: existingReceipt.rows[0].file_path,
                already_exists: true,
            };
        }

        // Generate receipt
        const receiptNumber = await this.generateReceiptNumber();
        const receiptData = {
            receipt_number: receiptNumber,
            generated_at: new Date().toISOString(),
            shop: {
                name: payment.shop_name,
                phone: payment.shop_phone,
                email: payment.shop_email,
                address: payment.address_line
                    ? `${payment.address_line}, ${payment.city}`
                    : null,
            },
            customer: {
                name: `${payment.first_name} ${payment.last_name}`,
                phone: payment.phone,
                email: payment.email,
            },
            payment: {
                payment_code: payment.payment_code,
                amount: parseFloat(payment.amount),
                payment_method: payment.payment_method,
                payment_date: payment.created_at,
            },
            due: {
                due_code: payment.due_code,
                description: payment.due_description,
                original_amount: parseFloat(payment.original_amount),
                balance_after_payment: parseFloat(payment.current_balance),
            },
        };

        // Store receipt
        const receiptResult = await db.result(
            `INSERT INTO payment_receipts (payment_id, receipt_number, receipt_data)
       VALUES ($1, $2, $3)
       RETURNING *`,
            [paymentId, receiptNumber, JSON.stringify(receiptData)],
        );

        // Update payment with receipt number
        await db.result(
            `UPDATE payments SET receipt_number = $1, updated_at = NOW() WHERE id = $2`,
            [receiptNumber, paymentId],
        );

        return {
            receipt_id: receiptResult.rows[0].id,
            receipt_number: receiptNumber,
            receipt_data: receiptData,
            file_path: null,
            already_exists: false,
        };
    }

    /**
     * Send receipt via SMS/Email
     * @param {string} shopId - Shop UUID
     * @param {string} paymentId - Payment UUID
     * @param {Object} sendOptions - Send options
     * @returns {Object} Send result
     */
    async sendReceipt(shopId, paymentId, sendOptions) {
        const {send_sms = false, send_email = false} = sendOptions;

        if (!send_sms && !send_email) {
            throw new ApiError(
                400,
                "At least one delivery method must be selected",
            );
        }

        // Get receipt
        const receiptResult = await db.result(
            `SELECT pr.*, p.user_id, u.phone, u.email, u.first_name
       FROM payment_receipts pr
       JOIN payments p ON p.id = pr.payment_id
       JOIN users u ON u.id = p.user_id
       WHERE pr.payment_id = $1 AND p.shop_id = $2`,
            [paymentId, shopId],
        );

        if (!receiptResult.rows[0]) {
            // Generate receipt first
            await this.generateCashReceipt(shopId, paymentId);
            return this.sendReceipt(shopId, paymentId, sendOptions);
        }

        const receipt = receiptResult.rows[0];

        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            if (send_sms) {
                // Queue SMS notification
                await client.query(
                    `INSERT INTO notification_queue (
            channel, recipient, template_code, template_data, priority, status
          ) VALUES (
            'SMS', $1, 'PAYMENT_RECEIPT', $2, 'HIGH', 'PENDING'
          )`,
                    [
                        receipt.phone,
                        JSON.stringify({
                            customer_name: receipt.first_name,
                            receipt_number: receipt.receipt_number,
                            amount: receipt.receipt_data.payment.amount,
                        }),
                    ],
                );

                await client.query(
                    `UPDATE payment_receipts SET sent_to_sms = true WHERE id = $1`,
                    [receipt.id],
                );
            }

            if (send_email && receipt.email) {
                // Queue email notification
                await client.query(
                    `INSERT INTO notification_queue (
            channel, recipient, template_code, template_data, priority, status
          ) VALUES (
            'EMAIL', $1, 'PAYMENT_RECEIPT', $2, 'HIGH', 'PENDING'
          )`,
                    [
                        receipt.email,
                        JSON.stringify({
                            customer_name: receipt.first_name,
                            receipt_data: receipt.receipt_data,
                        }),
                    ],
                );

                await client.query(
                    `UPDATE payment_receipts SET sent_to_email = true WHERE id = $1`,
                    [receipt.id],
                );
            }

            await client.query("COMMIT");

            return {
                receipt_number: receipt.receipt_number,
                sent_to_sms: send_sms,
                sent_to_email: send_email && !!receipt.email,
                message: "Receipt delivery queued successfully",
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ========================================
    // Utility Methods
    // ========================================

    /**
     * Get payment statistics for dashboard
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Date range options
     * @returns {Object} Payment statistics
     */
    async getPaymentStats(shopId, options = {}) {
        const {date_from, date_to} = options;

        let dateCondition = "";
        const params = [shopId];

        if (date_from && date_to) {
            dateCondition = "AND p.created_at BETWEEN $2 AND $3";
            params.push(date_from, date_to);
        }

        const statsResult = await db.result(
            `SELECT 
        COUNT(*) as total_payments,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0) as total_received,
        COALESCE(SUM(amount) FILTER (WHERE status = 'PENDING'), 0) as pending_amount,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_count,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending_count,
        COUNT(*) FILTER (WHERE status = 'FAILED') as failed_count,
        COUNT(*) FILTER (WHERE payment_method = 'CASH' AND status = 'COMPLETED') as cash_count,
        COUNT(*) FILTER (WHERE payment_method = 'SSL_COMMERZ' AND status = 'COMPLETED') as ssl_count,
        COUNT(*) FILTER (WHERE payment_method = 'BANK_TRANSFER' AND status = 'COMPLETED') as bank_count,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH' AND status = 'COMPLETED'), 0) as cash_total,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'SSL_COMMERZ' AND status = 'COMPLETED'), 0) as ssl_total,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'BANK_TRANSFER' AND status = 'COMPLETED'), 0) as bank_total
       FROM payments p
       WHERE p.shop_id = $1 ${dateCondition}`,
            params,
        );

        const stats = statsResult.rows[0];

        return {
            overview: {
                total_payments: parseInt(stats.total_payments),
                total_received: parseFloat(stats.total_received),
                pending_amount: parseFloat(stats.pending_amount),
            },
            by_status: {
                completed: parseInt(stats.completed_count),
                pending: parseInt(stats.pending_count),
                failed: parseInt(stats.failed_count),
            },
            by_method: {
                cash: {
                    count: parseInt(stats.cash_count),
                    total: parseFloat(stats.cash_total),
                },
                ssl: {
                    count: parseInt(stats.ssl_count),
                    total: parseFloat(stats.ssl_total),
                },
                bank: {
                    count: parseInt(stats.bank_count),
                    total: parseFloat(stats.bank_total),
                },
            },
        };
    }
}

module.exports = new ShopPaymentsService();
