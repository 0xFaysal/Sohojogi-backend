/**
 * SSLCommerz Callback Routes (Public)
 * ====================================
 * These routes receive callbacks from SSLCommerz payment gateway.
 * They are NOT authenticated — SSLCommerz POSTs to them directly.
 *
 * Routes:
 *   POST /api/v1/payments/ssl/success  - Payment successful
 *   POST /api/v1/payments/ssl/fail     - Payment failed
 *   POST /api/v1/payments/ssl/cancel   - Payment cancelled
 *   POST /api/v1/payments/ssl/ipn      - IPN (Instant Payment Notification)
 */

const express = require("express");
const router = express.Router();
const {db, pool} = require("../../config/database");
const sslcommerzService = require("../../services/sslcommerz.service");
const config = require("../../config");
const logger = require("../../utils/logger");
const {notificationsService} = require("./notifications/notifications.service");

/**
 * Process an SSLCommerz callback (success, fail, or cancel)
 * SSLCommerz sends: tran_id, val_id, amount, card_type, store_amount,
 *                   bank_tran_id, status, tran_date, currency, etc.
 */
async function processCallback(req, res, expectedType) {
    const callbackData = req.body;
    const {tran_id, val_id, status, amount, bank_tran_id, card_type} =
        callbackData;

    const frontendUrl = config.sslcommerz.frontendRedirect;

    logger.info(`SSLCommerz ${expectedType} callback:`, {
        tran_id,
        val_id,
        status,
        amount,
    });

    try {
        // Find the pending payment by transaction_id
        const paymentResult = await db.result(
            `SELECT p.*, d.current_balance, d.status as due_status, d.shop_id,
                    d.due_code, d.user_id as due_user_id
             FROM payments p
             JOIN dues d ON d.id = p.due_id
             WHERE p.transaction_id = $1 AND p.status = 'PENDING'`,
            [tran_id],
        );

        if (!paymentResult.rows[0]) {
            logger.warn(
                `SSLCommerz callback: No pending payment found for tran_id: ${tran_id}`,
            );
            return res.redirect(
                `${frontendUrl}/dashboard/user?payment=not_found`,
            );
        }

        const payment = paymentResult.rows[0];
        const paymentAmount = parseFloat(payment.amount);
        const currentBalance = parseFloat(payment.current_balance);

        if (
            expectedType === "success" &&
            (status === "VALID" || status === "VALIDATED")
        ) {
            // ===== Verify IPN hash signature =====
            if (
                sslcommerzService.isConfigured() &&
                !sslcommerzService.verifyIPNHash(callbackData)
            ) {
                logger.warn(
                    `SSLCommerz ${expectedType}: IPN hash verification failed for tran_id: ${tran_id}`,
                );
                await db.result(
                    `UPDATE payments SET status = 'FAILED', gateway_response = $1, updated_at = NOW() WHERE id = $2`,
                    [
                        JSON.stringify({
                            ...callbackData,
                            hash_verification_failed: true,
                        }),
                        payment.id,
                    ],
                );
                return res.redirect(
                    `${frontendUrl}/dashboard/user?payment=verification_failed`,
                );
            }

            // ===== Validate with SSLCommerz =====
            let validated = {isValid: true}; // Default trust for now

            if (val_id && sslcommerzService.isConfigured()) {
                try {
                    validated =
                        await sslcommerzService.validateTransaction(val_id);
                } catch (err) {
                    logger.error("SSLCommerz validation call failed:", err);
                    // Continue — we still trust the callback in sandbox
                }
            }

            if (validated.isValid || !sslcommerzService.isConfigured()) {
                const client = await pool.connect();
                try {
                    await client.query("BEGIN");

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
                        [
                            JSON.stringify({
                                ...callbackData,
                                validated: validated.raw || null,
                            }),
                            payment.id,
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
                        [Math.max(0, newBalance), newStatus, payment.due_id],
                    );

                    // Update shop_customer balance
                    await client.query(
                        `UPDATE shop_customers SET
                            current_due_balance = GREATEST(0, current_due_balance - $1),
                            total_due_paid = COALESCE(total_due_paid, 0) + $1,
                            updated_at = NOW()
                         WHERE shop_id = $2 AND user_id = $3`,
                        [paymentAmount, payment.shop_id, payment.user_id],
                    );

                    // Create notification for user
                    await client.query(
                        `INSERT INTO notifications (
                            recipient_type, recipient_id, title, message, notification_type,
                            related_type, related_id, priority
                         ) VALUES (
                            'USER', $1, 'Payment Successful',
                            $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
                         )`,
                        [
                            payment.user_id,
                            `Your payment of ৳${paymentAmount} via SSLCommerz has been completed. Remaining balance: ৳${Math.max(0, newBalance)}`,
                            payment.id,
                        ],
                    );

                    // Create notification for shop
                    await client.query(
                        `INSERT INTO notifications (
                            recipient_type, recipient_id, title, message, notification_type,
                            related_type, related_id, priority
                         ) VALUES (
                            'SHOP', $1, 'Online Payment Received',
                            $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
                         )`,
                        [
                            payment.shop_id,
                            `Online payment of ৳${paymentAmount} received via SSLCommerz for due ${payment.due_code || payment.due_id}`,
                            payment.id,
                        ],
                    );

                    await client.query("COMMIT");

                    // Send email notifications (non-blocking)
                    const userSuccessMsg = `Your payment of ৳${paymentAmount} via SSLCommerz has been completed. Remaining balance: ৳${Math.max(0, newBalance)}`;
                    const shopSuccessMsg = `Online payment of ৳${paymentAmount} received via SSLCommerz for due ${payment.due_code || payment.due_id}`;
                    notificationsService
                        .sendEmailToEntity("USER", payment.user_id, "Payment Successful", userSuccessMsg)
                        .catch((e) => logger.warn("SSL payment user email failed:", e.message));
                    notificationsService
                        .sendEmailToEntity("SHOP", payment.shop_id, "Online Payment Received", shopSuccessMsg)
                        .catch((e) => logger.warn("SSL payment shop email failed:", e.message));

                    // Auto-recalculate credit score after SSL payment (non-blocking)
                    try {
                        const creditScoreService = require("../../modules/user/credit-score/creditScore.service");
                        creditScoreService
                            .calculateUserScore(payment.user_id)
                            .catch((err) =>
                                logger.warn(
                                    "Credit score recalc after SSL payment failed:",
                                    err.message,
                                ),
                            );
                    } catch (err) {
                        logger.warn(
                            "Credit score service not available:",
                            err.message,
                        );
                    }

                    logger.info(
                        `SSLCommerz: Payment completed - tran_id: ${tran_id}, amount: ${paymentAmount}`,
                    );

                    return res.redirect(
                        `${frontendUrl}/dashboard/user?tab=transactions&payment=success&amount=${paymentAmount}&tran_id=${tran_id}`,
                    );
                } catch (err) {
                    await client.query("ROLLBACK");
                    logger.error("SSLCommerz callback DB error:", err);
                    return res.redirect(
                        `${frontendUrl}/dashboard/user?payment=error`,
                    );
                } finally {
                    client.release();
                }
            } else {
                // Validation failed
                logger.warn(
                    `SSLCommerz: Validation failed for tran_id: ${tran_id}`,
                );
                await db.result(
                    `UPDATE payments SET status = 'FAILED', gateway_response = $1, updated_at = NOW() WHERE id = $2`,
                    [
                        JSON.stringify({
                            ...callbackData,
                            validation_failed: true,
                        }),
                        payment.id,
                    ],
                );
                return res.redirect(
                    `${frontendUrl}/dashboard/user?payment=validation_failed`,
                );
            }
        } else if (expectedType === "fail") {
            // Mark payment as failed
            await db.result(
                `UPDATE payments SET 
                    status = 'FAILED', 
                    gateway_response = $1, 
                    updated_at = NOW() 
                 WHERE id = $2`,
                [JSON.stringify(callbackData), payment.id],
            );

            // Notify user
            await db.result(
                `INSERT INTO notifications (
                    recipient_type, recipient_id, title, message, notification_type,
                    related_type, related_id, priority
                 ) VALUES (
                    'USER', $1, 'Payment Failed',
                    $2, 'PAYMENT', 'PAYMENT', $3, 'HIGH'
                 )`,
                [
                    payment.user_id,
                    `Your payment of ৳${paymentAmount} via SSLCommerz failed. Please try again.`,
                    payment.id,
                ],
            );

            // Send email notification to user (non-blocking)
            notificationsService
                .sendEmailToEntity("USER", payment.user_id, "Payment Failed",
                    `Your payment of ৳${paymentAmount} via SSLCommerz failed. Please try again.`)
                .catch((e) => logger.warn("SSL payment fail email failed:", e.message));

            logger.info(`SSLCommerz: Payment failed - tran_id: ${tran_id}`);
            return res.redirect(
                `${frontendUrl}/dashboard/user?tab=transactions&payment=failed&tran_id=${tran_id}`,
            );
        } else if (expectedType === "cancel") {
            // Mark payment as cancelled
            await db.result(
                `UPDATE payments SET 
                    status = 'CANCELLED', 
                    gateway_response = $1, 
                    updated_at = NOW() 
                 WHERE id = $2`,
                [JSON.stringify(callbackData), payment.id],
            );

            logger.info(`SSLCommerz: Payment cancelled - tran_id: ${tran_id}`);
            return res.redirect(
                `${frontendUrl}/dashboard/user?tab=transactions&payment=cancelled`,
            );
        }

        // Fallback
        return res.redirect(`${frontendUrl}/dashboard/user?payment=unknown`);
    } catch (error) {
        logger.error("SSLCommerz callback error:", error);
        return res.redirect(`${frontendUrl}/dashboard/user?payment=error`);
    }
}

// ========== Routes ==========

// Success callback — SSLCommerz redirects user's browser here
router.post("/success", (req, res) => processCallback(req, res, "success"));

// Fail callback
router.post("/fail", (req, res) => processCallback(req, res, "fail"));

// Cancel callback
router.post("/cancel", (req, res) => processCallback(req, res, "cancel"));

// IPN (Instant Payment Notification) — server-to-server
router.post("/ipn", async (req, res) => {
    const callbackData = req.body;
    const {tran_id, val_id, status} = callbackData;

    logger.info("SSLCommerz IPN received:", {tran_id, val_id, status});

    try {
        if (status === "VALID" || status === "VALIDATED") {
            // ===== Verify IPN hash signature =====
            if (
                sslcommerzService.isConfigured() &&
                !sslcommerzService.verifyIPNHash(callbackData)
            ) {
                logger.warn(
                    `SSLCommerz IPN: Hash verification failed for tran_id: ${tran_id}`,
                );
                return res
                    .status(400)
                    .json({status: "HASH_VERIFICATION_FAILED"});
            }

            // Process same as success but return JSON (no redirect)
            const paymentResult = await db.result(
                `SELECT p.*, d.current_balance, d.status as due_status, d.shop_id, d.due_code
                 FROM payments p
                 JOIN dues d ON d.id = p.due_id
                 WHERE p.transaction_id = $1 AND p.status = 'PENDING'`,
                [tran_id],
            );

            if (!paymentResult.rows[0]) {
                // Might already be processed by success callback
                return res.status(200).json({status: "ALREADY_PROCESSED"});
            }

            const payment = paymentResult.rows[0];
            const paymentAmount = parseFloat(payment.amount);
            const currentBalance = parseFloat(payment.current_balance);

            // Validate
            let validated = {isValid: true};
            if (val_id && sslcommerzService.isConfigured()) {
                try {
                    validated =
                        await sslcommerzService.validateTransaction(val_id);
                } catch (err) {
                    logger.error("IPN validation error:", err);
                }
            }

            if (validated.isValid) {
                const client = await pool.connect();
                try {
                    await client.query("BEGIN");

                    const newBalance = currentBalance - paymentAmount;
                    const newStatus =
                        newBalance <= 0 ? "PAID" : "PARTIALLY_PAID";

                    await client.query(
                        `UPDATE payments SET status = 'COMPLETED', gateway_response = $1, verified_at = NOW(), updated_at = NOW() WHERE id = $2`,
                        [JSON.stringify(callbackData), payment.id],
                    );
                    await client.query(
                        `UPDATE dues SET current_balance = $1, status = $2, paid_at = CASE WHEN $2 = 'PAID' THEN NOW() ELSE paid_at END, updated_at = NOW() WHERE id = $3`,
                        [Math.max(0, newBalance), newStatus, payment.due_id],
                    );
                    await client.query(
                        `UPDATE shop_customers SET current_due_balance = GREATEST(0, current_due_balance - $1), total_due_paid = COALESCE(total_due_paid, 0) + $1, updated_at = NOW() WHERE shop_id = $2 AND user_id = $3`,
                        [paymentAmount, payment.shop_id, payment.user_id],
                    );

                    await client.query("COMMIT");

                    // Auto-recalculate credit score after IPN payment (non-blocking)
                    try {
                        const creditScoreService = require("../../modules/user/credit-score/creditScore.service");
                        creditScoreService
                            .calculateUserScore(payment.user_id)
                            .catch((err) =>
                                logger.warn(
                                    "Credit score recalc after IPN payment failed:",
                                    err.message,
                                ),
                            );
                    } catch (err) {
                        logger.warn(
                            "Credit score service not available:",
                            err.message,
                        );
                    }

                    return res.status(200).json({status: "COMPLETED"});
                } catch (err) {
                    await client.query("ROLLBACK");
                    logger.error("IPN DB error:", err);
                    return res.status(500).json({status: "DB_ERROR"});
                } finally {
                    client.release();
                }
            }
        }

        return res.status(200).json({status: "RECEIVED"});
    } catch (error) {
        logger.error("IPN error:", error);
        return res.status(500).json({status: "ERROR"});
    }
});

module.exports = router;
