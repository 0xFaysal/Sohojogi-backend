/**
 * Admin Revenue & Billing Management Service
 * ============================================
 * Business logic for admin management of platform revenue and billing
 *
 * Features:
 * - A-REV-001: View Total Revenue [H]
 * - A-REV-002: Shop Subscription Revenue [H]
 * - A-REV-003: Bank Commission Revenue [H]
 * - A-REV-004: View Pending Payments [H]
 * - A-REV-005: Issue Invoice [M]
 * - A-REV-006: Record Manual Payment [M]
 * - A-REV-007: Issue Refund [H]
 * - A-REV-008: Revenue by Period [M]
 * - A-REV-009: Revenue Forecast [L] (Super Admin Only)
 * - A-REV-010: Export Financial Reports [H]
 *
 * Database Tables Used:
 * - platform_revenue
 * - shop_subscriptions
 * - subscription_plans
 * - bank_commissions
 * - payments
 * - shops
 * - banks
 * - admin_audit_logs
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const {buildPaginationMeta, generateCode} = require("../../../utils/helpers");

class AdminRevenueService {
    // ===========================================
    // A-REV-001: View Total Revenue
    // ===========================================

    /**
     * Get overall platform revenue with breakdown
     * @param {object} options - Query options
     * @returns {object} Revenue summary
     */
    async getTotalRevenue(options = {}) {
        const {dateFrom, dateTo, currency = "BDT"} = options;

        let dateCondition = "";
        const params = [currency];
        let paramIndex = 2;

        if (dateFrom) {
            dateCondition += ` AND transaction_date >= $${paramIndex}`;
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            dateCondition += ` AND transaction_date <= $${paramIndex}`;
            params.push(dateTo);
            paramIndex++;
        }

        // Get overall revenue summary
        const summaryQuery = `
      SELECT
        COALESCE(SUM(gross_amount), 0) as total_gross,
        COALESCE(SUM(tax_amount), 0) as total_tax,
        COALESCE(SUM(net_amount), 0) as total_net,
        COUNT(*) as total_transactions
      FROM platform_revenue
      WHERE currency = $1 ${dateCondition}
    `;

        // Get revenue by type
        const byTypeQuery = `
      SELECT
        revenue_type,
        COALESCE(SUM(gross_amount), 0) as gross_amount,
        COALESCE(SUM(tax_amount), 0) as tax_amount,
        COALESCE(SUM(net_amount), 0) as net_amount,
        COUNT(*) as transaction_count
      FROM platform_revenue
      WHERE currency = $1 ${dateCondition}
      GROUP BY revenue_type
      ORDER BY net_amount DESC
    `;

        // Get revenue by source type
        const bySourceQuery = `
      SELECT
        source_type,
        COALESCE(SUM(gross_amount), 0) as gross_amount,
        COALESCE(SUM(net_amount), 0) as net_amount,
        COUNT(*) as transaction_count
      FROM platform_revenue
      WHERE currency = $1 ${dateCondition}
      GROUP BY source_type
      ORDER BY net_amount DESC
    `;

        // Get today's revenue
        const todayQuery = `
      SELECT
        COALESCE(SUM(net_amount), 0) as today_revenue
      FROM platform_revenue
      WHERE currency = $1
        AND transaction_date = CURRENT_DATE
    `;

        // Get this month's revenue
        const monthQuery = `
      SELECT
        COALESCE(SUM(net_amount), 0) as month_revenue
      FROM platform_revenue
      WHERE currency = $1
        AND DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE)
    `;

        // Get last month's revenue for comparison
        const lastMonthQuery = `
      SELECT
        COALESCE(SUM(net_amount), 0) as last_month_revenue
      FROM platform_revenue
      WHERE currency = $1
        AND DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    `;

        const [
            summaryResult,
            byTypeResult,
            bySourceResult,
            todayResult,
            monthResult,
            lastMonthResult,
        ] = await Promise.all([
            db.result(summaryQuery, params),
            db.result(byTypeQuery, params),
            db.result(bySourceQuery, params),
            db.result(todayQuery, [currency]),
            db.result(monthQuery, [currency]),
            db.result(lastMonthQuery, [currency]),
        ]);

        const summary = summaryResult.rows[0];
        const monthRevenue = parseFloat(monthResult.rows[0].month_revenue);
        const lastMonthRevenue = parseFloat(
            lastMonthResult.rows[0].last_month_revenue,
        );

        // Calculate month-over-month growth
        const momGrowth =
            lastMonthRevenue > 0
                ? (
                      ((monthRevenue - lastMonthRevenue) / lastMonthRevenue) *
                      100
                  ).toFixed(2)
                : null;

        return {
            summary: {
                totalGross: parseFloat(summary.total_gross),
                totalTax: parseFloat(summary.total_tax),
                totalNet: parseFloat(summary.total_net),
                totalTransactions: parseInt(summary.total_transactions),
                currency,
            },
            todayRevenue: parseFloat(todayResult.rows[0].today_revenue),
            thisMonthRevenue: monthRevenue,
            lastMonthRevenue: lastMonthRevenue,
            monthOverMonthGrowth: momGrowth ? parseFloat(momGrowth) : null,
            byRevenueType: byTypeResult.rows.map((row) => ({
                type: row.revenue_type,
                grossAmount: parseFloat(row.gross_amount),
                taxAmount: parseFloat(row.tax_amount),
                netAmount: parseFloat(row.net_amount),
                transactionCount: parseInt(row.transaction_count),
            })),
            bySourceType: bySourceResult.rows.map((row) => ({
                source: row.source_type,
                grossAmount: parseFloat(row.gross_amount),
                netAmount: parseFloat(row.net_amount),
                transactionCount: parseInt(row.transaction_count),
            })),
            dateRange: {
                from: dateFrom || null,
                to: dateTo || null,
            },
        };
    }

    // ===========================================
    // A-REV-002: Shop Subscription Revenue
    // ===========================================

    /**
     * Get detailed shop subscription revenue
     * @param {object} options - Query options
     * @returns {object} Subscription revenue with breakdown
     */
    async getSubscriptionRevenue(options = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            planId,
            billingCycle,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (status) {
            conditions.push(`ss.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (planId) {
            conditions.push(`ss.plan_id = $${paramIndex}`);
            params.push(planId);
            paramIndex++;
        }

        if (billingCycle) {
            conditions.push(`ss.billing_cycle = $${paramIndex}`);
            params.push(billingCycle);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`ss.start_date >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`ss.start_date <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort columns
        const validSortColumns = [
            "created_at",
            "start_date",
            "end_date",
            "plan_id",
        ];
        const safeSort = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get subscriptions with plan and shop info
        const subscriptionsQuery = `
      SELECT
        ss.id,
        ss.shop_id,
        ss.plan_id,
        ss.billing_cycle,
        ss.start_date,
        ss.end_date,
        ss.status,
        ss.auto_renew,
        ss.payment_method,
        ss.created_at,
        sp.plan_name,
        sp.plan_code,
        sp.price_monthly,
        sp.price_yearly,
        s.shop_name,
        s.shop_code,
        s.shop_email,
        CASE 
          WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly
          ELSE sp.price_monthly
        END as subscription_amount
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      JOIN shops s ON ss.shop_id = s.id
      ${whereClause}
      ORDER BY ss.${safeSort} ${safeOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        // Get count
        const countQuery = `
      SELECT COUNT(*) as total
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      JOIN shops s ON ss.shop_id = s.id
      ${whereClause}
    `;

        // Get summary statistics
        const summaryQuery = `
      SELECT
        COUNT(*) as total_subscriptions,
        COUNT(*) FILTER (WHERE ss.status = 'ACTIVE') as active_subscriptions,
        COUNT(*) FILTER (WHERE ss.status = 'EXPIRED') as expired_subscriptions,
        COUNT(*) FILTER (WHERE ss.status = 'CANCELLED') as cancelled_subscriptions,
        COALESCE(SUM(
          CASE 
            WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly
            ELSE sp.price_monthly
          END
        ) FILTER (WHERE ss.status = 'ACTIVE'), 0) as active_mrr,
        COUNT(*) FILTER (WHERE ss.billing_cycle = 'MONTHLY') as monthly_count,
        COUNT(*) FILTER (WHERE ss.billing_cycle = 'YEARLY') as yearly_count
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
    `;

        // Revenue by plan
        const byPlanQuery = `
      SELECT
        sp.id as plan_id,
        sp.plan_name,
        sp.plan_code,
        COUNT(*) as subscription_count,
        COUNT(*) FILTER (WHERE ss.status = 'ACTIVE') as active_count,
        COALESCE(SUM(
          CASE 
            WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly
            ELSE sp.price_monthly
          END
        ) FILTER (WHERE ss.status = 'ACTIVE'), 0) as revenue
      FROM subscription_plans sp
      LEFT JOIN shop_subscriptions ss ON sp.id = ss.plan_id
      GROUP BY sp.id, sp.plan_name, sp.plan_code
      ORDER BY revenue DESC
    `;

        params.push(limit, offset);

        const [subscriptionsResult, countResult, summaryResult, byPlanResult] =
            await Promise.all([
                db.result(subscriptionsQuery, params),
                db.result(countQuery, params.slice(0, -2)),
                db.result(summaryQuery),
                db.result(byPlanQuery),
            ]);

        const total = parseInt(countResult.rows[0].total);
        const summary = summaryResult.rows[0];

        return {
            subscriptions: subscriptionsResult.rows.map((row) => ({
                id: row.id,
                shopId: row.shop_id,
                shopName: row.shop_name,
                shopCode: row.shop_code,
                shopEmail: row.shop_email,
                planId: row.plan_id,
                planName: row.plan_name,
                planCode: row.plan_code,
                billingCycle: row.billing_cycle,
                subscriptionAmount: parseFloat(row.subscription_amount || 0),
                startDate: row.start_date,
                endDate: row.end_date,
                status: row.status,
                autoRenew: row.auto_renew,
                paymentMethod: row.payment_method,
                createdAt: row.created_at,
            })),
            summary: {
                totalSubscriptions: parseInt(summary.total_subscriptions),
                activeSubscriptions: parseInt(summary.active_subscriptions),
                expiredSubscriptions: parseInt(summary.expired_subscriptions),
                cancelledSubscriptions: parseInt(
                    summary.cancelled_subscriptions,
                ),
                activeMRR: parseFloat(summary.active_mrr),
                monthlyCount: parseInt(summary.monthly_count),
                yearlyCount: parseInt(summary.yearly_count),
            },
            byPlan: byPlanResult.rows.map((row) => ({
                planId: row.plan_id,
                planName: row.plan_name,
                planCode: row.plan_code,
                subscriptionCount: parseInt(row.subscription_count),
                activeCount: parseInt(row.active_count),
                revenue: parseFloat(row.revenue),
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    // ===========================================
    // A-REV-003: Bank Commission Revenue
    // ===========================================

    /**
     * Get bank commission revenue with breakdown
     * @param {object} options - Query options
     * @returns {object} Commission revenue details
     */
    async getBankCommissionRevenue(options = {}) {
        const {
            page = 1,
            limit = 20,
            bankId,
            status,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (bankId) {
            conditions.push(`bc.bank_id = $${paramIndex}`);
            params.push(bankId);
            paramIndex++;
        }

        if (status) {
            conditions.push(`bc.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`bc.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`bc.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort columns
        const validSortColumns = [
            "created_at",
            "loan_amount",
            "commission_amount",
            "paid_at",
        ];
        const safeSort = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeOrder = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get commissions with bank and loan info
        const commissionsQuery = `
      SELECT
        bc.id,
        bc.loan_id,
        bc.bank_id,
        bc.loan_amount,
        bc.commission_rate,
        bc.commission_amount,
        bc.status,
        bc.paid_at,
        bc.created_at,
        b.bank_name,
        l.loan_code,
        l.user_id,
        u.first_name || ' ' || u.last_name as borrower_name,
        u.phone as borrower_phone
      FROM bank_commissions bc
      JOIN banks b ON bc.bank_id = b.id
      JOIN loans l ON bc.loan_id = l.id
      JOIN users u ON l.user_id = u.id
      ${whereClause}
      ORDER BY bc.${safeSort} ${safeOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        // Get count
        const countQuery = `
      SELECT COUNT(*) as total
      FROM bank_commissions bc
      ${whereClause}
    `;

        // Get summary statistics
        const summaryQuery = `
      SELECT
        COUNT(*) as total_commissions,
        COALESCE(SUM(loan_amount), 0) as total_loan_amount,
        COALESCE(SUM(commission_amount), 0) as total_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PENDING'), 0) as pending_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PAID'), 0) as paid_commission,
        COALESCE(AVG(commission_rate), 0) as avg_commission_rate
      FROM bank_commissions
    `;

        // Commission by bank
        const byBankQuery = `
      SELECT
        b.id as bank_id,
        b.bank_name,
        COUNT(bc.id) as commission_count,
        COALESCE(SUM(bc.loan_amount), 0) as total_loan_amount,
        COALESCE(SUM(bc.commission_amount), 0) as total_commission,
        COALESCE(SUM(bc.commission_amount) FILTER (WHERE bc.status = 'PENDING'), 0) as pending_amount,
        COALESCE(AVG(bc.commission_rate), 0) as avg_rate
      FROM banks b
      LEFT JOIN bank_commissions bc ON b.id = bc.bank_id
      WHERE b.status = 'ACTIVE'
      GROUP BY b.id, b.bank_name
      ORDER BY total_commission DESC
    `;

        params.push(limit, offset);

        const [commissionsResult, countResult, summaryResult, byBankResult] =
            await Promise.all([
                db.result(commissionsQuery, params),
                db.result(countQuery, params.slice(0, -2)),
                db.result(summaryQuery),
                db.result(byBankQuery),
            ]);

        const total = parseInt(countResult.rows[0].total);
        const summary = summaryResult.rows[0];

        return {
            commissions: commissionsResult.rows.map((row) => ({
                id: row.id,
                loanId: row.loan_id,
                loanCode: row.loan_code,
                bankId: row.bank_id,
                bankName: row.bank_name,
                loanAmount: parseFloat(row.loan_amount),
                commissionRate: parseFloat(row.commission_rate),
                commissionAmount: parseFloat(row.commission_amount),
                status: row.status,
                paidAt: row.paid_at,
                borrowerName: row.borrower_name,
                borrowerPhone: row.borrower_phone,
                createdAt: row.created_at,
            })),
            summary: {
                totalCommissions: parseInt(summary.total_commissions),
                totalLoanAmount: parseFloat(summary.total_loan_amount),
                totalCommissionAmount: parseFloat(summary.total_commission),
                pendingCommission: parseFloat(summary.pending_commission),
                paidCommission: parseFloat(summary.paid_commission),
                avgCommissionRate: parseFloat(summary.avg_commission_rate),
            },
            byBank: byBankResult.rows.map((row) => ({
                bankId: row.bank_id,
                bankName: row.bank_name,
                commissionCount: parseInt(row.commission_count),
                totalLoanAmount: parseFloat(row.total_loan_amount),
                totalCommission: parseFloat(row.total_commission),
                pendingAmount: parseFloat(row.pending_amount),
                avgRate: parseFloat(row.avg_rate),
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    // ===========================================
    // A-REV-004: View Pending Payments
    // ===========================================

    /**
     * Get shops with overdue subscriptions and pending payments
     * @param {object} options - Query options
     * @returns {object} Pending payments list
     */
    async getPendingPayments(options = {}) {
        const {
            page = 1,
            limit = 20,
            type = "ALL", // SUBSCRIPTION, COMMISSION, ALL
            daysOverdue,
            minAmount,
            sortBy = "end_date",
            sortOrder = "ASC",
        } = options;

        const offset = (page - 1) * limit;

        // Get overdue subscriptions
        let subscriptionResults = {rows: []};
        let subscriptionCount = 0;

        if (type === "ALL" || type === "SUBSCRIPTION") {
            const subParams = [];
            const subConditions = [
                "ss.status = 'ACTIVE'",
                "ss.end_date < CURRENT_DATE",
            ];
            let subParamIndex = 1;

            if (daysOverdue) {
                subConditions.push(
                    `ss.end_date <= CURRENT_DATE - INTERVAL '${parseInt(daysOverdue)} days'`,
                );
            }

            const subWhereClause =
                subConditions.length > 0
                    ? `WHERE ${subConditions.join(" AND ")}`
                    : "";

            const overdueSubsQuery = `
        SELECT
          'SUBSCRIPTION' as payment_type,
          ss.id as reference_id,
          ss.shop_id as entity_id,
          s.shop_name as entity_name,
          s.shop_code,
          s.shop_email,
          sp.plan_name,
          CASE 
            WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly
            ELSE sp.price_monthly
          END as amount_due,
          ss.end_date as due_date,
          CURRENT_DATE - ss.end_date as days_overdue,
          ss.billing_cycle,
          ss.auto_renew
        FROM shop_subscriptions ss
        JOIN shops s ON ss.shop_id = s.id
        JOIN subscription_plans sp ON ss.plan_id = sp.id
        ${subWhereClause}
        ORDER BY days_overdue DESC
        LIMIT $1 OFFSET $2
      `;

            const subCountQuery = `
        SELECT COUNT(*) as total
        FROM shop_subscriptions ss
        JOIN shops s ON ss.shop_id = s.id
        ${subWhereClause}
      `;

            subParams.push(limit, offset);

            [
                subscriptionResults,
                {
                    rows: [{total: subscriptionCount}],
                },
            ] = await Promise.all([
                db.result(overdueSubsQuery, subParams),
                db.result(subCountQuery),
            ]);

            subscriptionCount = parseInt(subscriptionCount);
        }

        // Get pending bank commissions
        let commissionResults = {rows: []};
        let commissionCount = 0;

        if (type === "ALL" || type === "COMMISSION") {
            const pendingCommissionsQuery = `
        SELECT
          'COMMISSION' as payment_type,
          bc.id as reference_id,
          bc.bank_id as entity_id,
          b.bank_name as entity_name,
          b.bank_email as entity_email,
          l.loan_code as reference_code,
          bc.commission_amount as amount_due,
          bc.created_at as due_date,
          CURRENT_DATE - DATE(bc.created_at) as days_pending,
          bc.loan_amount,
          bc.commission_rate
        FROM bank_commissions bc
        JOIN banks b ON bc.bank_id = b.id
        JOIN loans l ON bc.loan_id = l.id
        WHERE bc.status = 'PENDING'
        ORDER BY bc.created_at ASC
        LIMIT $1 OFFSET $2
      `;

            const commCountQuery = `
        SELECT COUNT(*) as total
        FROM bank_commissions
        WHERE status = 'PENDING'
      `;

            [
                commissionResults,
                {
                    rows: [{total: commissionCount}],
                },
            ] = await Promise.all([
                db.result(pendingCommissionsQuery, [limit, offset]),
                db.result(commCountQuery),
            ]);

            commissionCount = parseInt(commissionCount);
        }

        // Get summary
        const summaryQuery = `
      SELECT
        (SELECT COUNT(*) FROM shop_subscriptions WHERE status = 'ACTIVE' AND end_date < CURRENT_DATE) as overdue_subscriptions,
        (SELECT COALESCE(SUM(
          CASE 
            WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly
            ELSE sp.price_monthly
          END
        ), 0) FROM shop_subscriptions ss 
         JOIN subscription_plans sp ON ss.plan_id = sp.id
         WHERE ss.status = 'ACTIVE' AND ss.end_date < CURRENT_DATE) as overdue_subscription_amount,
        (SELECT COUNT(*) FROM bank_commissions WHERE status = 'PENDING') as pending_commissions,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE status = 'PENDING') as pending_commission_amount
    `;

        const summaryResult = await db.result(summaryQuery);
        const summary = summaryResult.rows[0];

        // Combine results
        const allPending = [
            ...subscriptionResults.rows.map((row) => ({
                paymentType: row.payment_type,
                referenceId: row.reference_id,
                entityId: row.entity_id,
                entityName: row.entity_name,
                entityCode: row.shop_code,
                entityEmail: row.shop_email,
                planName: row.plan_name,
                amountDue: parseFloat(row.amount_due),
                dueDate: row.due_date,
                daysOverdue: parseInt(row.days_overdue),
                billingCycle: row.billing_cycle,
                autoRenew: row.auto_renew,
            })),
            ...commissionResults.rows.map((row) => ({
                paymentType: row.payment_type,
                referenceId: row.reference_id,
                entityId: row.entity_id,
                entityName: row.entity_name,
                entityEmail: row.entity_email,
                referenceCode: row.reference_code,
                amountDue: parseFloat(row.amount_due),
                dueDate: row.due_date,
                daysPending: parseInt(row.days_pending),
                loanAmount: parseFloat(row.loan_amount),
                commissionRate: parseFloat(row.commission_rate),
            })),
        ];

        const total =
            type === "ALL"
                ? subscriptionCount + commissionCount
                : type === "SUBSCRIPTION"
                  ? subscriptionCount
                  : commissionCount;

        return {
            pendingPayments: allPending,
            summary: {
                overdueSubscriptions: parseInt(summary.overdue_subscriptions),
                overdueSubscriptionAmount: parseFloat(
                    summary.overdue_subscription_amount,
                ),
                pendingCommissions: parseInt(summary.pending_commissions),
                pendingCommissionAmount: parseFloat(
                    summary.pending_commission_amount,
                ),
                totalPendingAmount:
                    parseFloat(summary.overdue_subscription_amount) +
                    parseFloat(summary.pending_commission_amount),
            },
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    // ===========================================
    // A-REV-005: Issue Invoice
    // ===========================================

    /**
     * Generate invoice for a shop subscription
     * @param {object} invoiceData - Invoice details
     * @param {string} adminId - Admin creating the invoice
     * @returns {object} Generated invoice
     */
    async issueInvoice(invoiceData, adminId) {
        const {
            shopId,
            subscriptionId,
            amount,
            taxRate = 0,
            dueDate,
            notes,
            lineItems = [],
        } = invoiceData;

        // Verify shop exists
        const shopResult = await db.result(
            `SELECT id, shop_name, shop_code, shop_email, address_id 
       FROM shops WHERE id = $1`,
            [shopId],
        );

        if (shopResult.rows.length === 0) {
            throw new ApiError(404, "Shop not found");
        }

        const shop = shopResult.rows[0];

        // Generate invoice number
        const invoiceNumber = generateCode("INV");

        // Calculate tax and total
        const taxAmount = (amount * taxRate) / 100;
        const totalAmount = amount + taxAmount;

        // Create invoice (store in subscription_payments table)
        // Get subscription details for required fields
        const subscription = subscriptionId
            ? await db.oneOrNone(
                  "SELECT id, plan_id, billing_cycle, start_date, end_date FROM shop_subscriptions WHERE id = $1 AND shop_id = $2",
                  [subscriptionId, shopId],
              )
            : await db.oneOrNone(
                  "SELECT id, plan_id, billing_cycle, start_date, end_date FROM shop_subscriptions WHERE shop_id = $1 AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1",
                  [shopId],
              );

        if (!subscription) {
            throw new ApiError(
                400,
                "No active subscription found for this shop",
            );
        }

        const invoiceResult = await db.result(
            `
      INSERT INTO subscription_payments (
        subscription_id, shop_id, plan_id, amount, payment_method,
        transaction_id, status, billing_cycle, period_start, period_end,
        invoice_number
      ) VALUES ($1, $2, $3, $4, 'BANK_TRANSFER', $5, 'PENDING', $6, $7, $8, $9)
      RETURNING *
    `,
            [
                subscription.id,
                shopId,
                subscription.plan_id,
                totalAmount,
                invoiceNumber,
                subscription.billing_cycle,
                subscription.start_date,
                subscription.end_date,
                invoiceNumber,
            ],
        );

        const invoice = invoiceResult.rows[0];

        // Create audit log
        await this.createAuditLog(
            adminId,
            "INVOICE_ISSUED",
            "TRANSACTION",
            null,
            null,
            {
                invoiceNumber,
                shopId,
                shopName: shop.shop_name,
                amount: totalAmount,
            },
        );

        logger.info(
            `Invoice ${invoiceNumber} issued for shop ${shop.shop_name} by admin ${adminId}`,
        );

        return {
            invoiceId: invoice.id,
            invoiceNumber,
            shop: {
                id: shop.id,
                name: shop.shop_name,
                code: shop.shop_code,
                email: shop.shop_email,
            },
            subtotal: amount,
            taxRate,
            taxAmount,
            totalAmount,
            dueDate,
            status: "PENDING",
            notes,
            lineItems,
            issuedAt: invoice.created_at,
        };
    }

    // ===========================================
    // A-REV-006: Record Manual Payment
    // ===========================================

    /**
     * Record an offline/manual payment
     * @param {object} paymentData - Payment details
     * @param {string} adminId - Admin recording the payment
     * @returns {object} Recorded payment
     */
    async recordManualPayment(paymentData, adminId) {
        const {
            entityType, // SHOP, BANK
            entityId,
            paymentType, // SUBSCRIPTION, COMMISSION
            referenceId, // subscriptionId or commissionId
            amount,
            paymentMethod, // CASH, BANK_TRANSFER, CHECK
            transactionReference,
            paymentDate,
            notes,
        } = paymentData;

        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            let entityName = "";
            let oldValue = null;

            if (entityType === "SHOP") {
                // Verify shop exists
                const shopResult = await client.query(
                    "SELECT id, shop_name, shop_code FROM shops WHERE id = $1",
                    [entityId],
                );

                if (shopResult.rows.length === 0) {
                    throw new ApiError(404, "Shop not found");
                }

                entityName = shopResult.rows[0].shop_name;

                // If payment is for subscription, update subscription status
                if (paymentType === "SUBSCRIPTION" && referenceId) {
                    const subResult = await client.query(
                        "SELECT * FROM shop_subscriptions WHERE id = $1 AND shop_id = $2",
                        [referenceId, entityId],
                    );

                    if (subResult.rows.length > 0) {
                        oldValue = subResult.rows[0];

                        // Extend subscription based on billing cycle
                        const subscription = subResult.rows[0];
                        const newEndDate =
                            subscription.billing_cycle === "YEARLY"
                                ? `end_date + INTERVAL '1 year'`
                                : `end_date + INTERVAL '1 month'`;

                        await client.query(
                            `
              UPDATE shop_subscriptions 
              SET end_date = ${newEndDate}, status = 'ACTIVE', updated_at = NOW()
              WHERE id = $1
            `,
                            [referenceId],
                        );
                    }
                }
            } else if (entityType === "BANK") {
                // Verify bank exists
                const bankResult = await client.query(
                    "SELECT id, bank_name FROM banks WHERE id = $1",
                    [entityId],
                );

                if (bankResult.rows.length === 0) {
                    throw new ApiError(404, "Bank not found");
                }

                entityName = bankResult.rows[0].bank_name;

                // If payment is for commission, update commission status
                if (paymentType === "COMMISSION" && referenceId) {
                    const commResult = await client.query(
                        "SELECT * FROM bank_commissions WHERE id = $1 AND bank_id = $2",
                        [referenceId, entityId],
                    );

                    if (commResult.rows.length > 0) {
                        oldValue = commResult.rows[0];

                        await client.query(
                            `
              UPDATE bank_commissions 
              SET status = 'PAID', paid_at = NOW()
              WHERE id = $1
            `,
                            [referenceId],
                        );
                    }
                }
            } else {
                throw new ApiError(400, "Invalid entity type");
            }

            // Generate payment reference
            const paymentRef = generateCode("PAY");

            // Record the payment in platform_revenue
            const revenueResult = await client.query(
                `
        INSERT INTO platform_revenue (
          revenue_type, source_type, source_id, reference_type, reference_id,
          gross_amount, tax_amount, net_amount, transaction_date, description
        ) VALUES ($1, $2, $3, $4, $5, $6, 0, $6, $7, $8)
        RETURNING *
      `,
                [
                    paymentType === "COMMISSION"
                        ? "LOAN_COMMISSION"
                        : paymentType,
                    entityType,
                    entityId,
                    paymentType === "SUBSCRIPTION"
                        ? "shop_subscriptions"
                        : "bank_commissions",
                    referenceId,
                    amount,
                    paymentDate || new Date(),
                    `Manual payment recorded: ${paymentMethod} - ${transactionReference || "N/A"}`,
                ],
            );

            await client.query("COMMIT");

            // Create audit log
            await this.createAuditLog(
                adminId,
                "MANUAL_PAYMENT_RECORDED",
                entityType,
                entityId,
                oldValue,
                {
                    paymentRef,
                    amount,
                    paymentMethod,
                    transactionReference,
                    entityName,
                    paymentType,
                },
            );

            logger.info(
                `Manual payment ${paymentRef} recorded for ${entityType} ${entityName} by admin ${adminId}`,
            );

            return {
                paymentRef,
                entityType,
                entityId,
                entityName,
                paymentType,
                referenceId,
                amount,
                paymentMethod,
                transactionReference,
                paymentDate: paymentDate || new Date(),
                notes,
                recordedBy: adminId,
                recordedAt: new Date(),
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ===========================================
    // A-REV-007: Issue Refund
    // ===========================================

    /**
     * Process a subscription refund
     * @param {object} refundData - Refund details
     * @param {string} adminId - Admin processing the refund
     * @returns {object} Refund details
     */
    async issueRefund(refundData, adminId) {
        const {
            entityType, // SHOP, USER
            entityId,
            paymentId,
            amount,
            reason,
            refundMethod, // ORIGINAL_PAYMENT, CREDIT, MANUAL
            notes,
        } = refundData;

        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Verify payment exists
            const paymentResult = await client.query(
                "SELECT * FROM payments WHERE id = $1",
                [paymentId],
            );

            if (paymentResult.rows.length === 0) {
                throw new ApiError(404, "Payment not found");
            }

            const payment = paymentResult.rows[0];

            // Check if refund amount is valid
            if (amount > parseFloat(payment.amount)) {
                throw new ApiError(
                    400,
                    "Refund amount cannot exceed original payment amount",
                );
            }

            // Check if payment is already refunded
            if (payment.status === "REFUNDED") {
                throw new ApiError(400, "Payment has already been refunded");
            }

            // Get entity details
            let entityName = "";
            if (entityType === "SHOP") {
                const shopResult = await client.query(
                    "SELECT shop_name FROM shops WHERE id = $1",
                    [entityId],
                );
                entityName =
                    shopResult.rows.length > 0
                        ? shopResult.rows[0].shop_name
                        : "Unknown";
            } else {
                const userResult = await client.query(
                    "SELECT first_name, last_name FROM users WHERE id = $1",
                    [entityId],
                );
                entityName =
                    userResult.rows.length > 0
                        ? `${userResult.rows[0].first_name} ${userResult.rows[0].last_name}`
                        : "Unknown";
            }

            // Generate refund reference
            const refundRef = generateCode("REF");

            // Update payment status
            const isFullRefund = amount === parseFloat(payment.amount);
            await client.query(
                `
        UPDATE payments 
        SET status = $1, 
            metadata = COALESCE(metadata, '{}'::jsonb) || $2,
            updated_at = NOW()
        WHERE id = $3
      `,
                [
                    isFullRefund ? "REFUNDED" : "REFUNDED",
                    JSON.stringify({
                        refundRef,
                        refundAmount: amount,
                        refundReason: reason,
                        refundMethod,
                        refundedBy: adminId,
                        refundedAt: new Date().toISOString(),
                    }),
                    paymentId,
                ],
            );

            // Record negative revenue entry for refund
            await client.query(
                `
        INSERT INTO platform_revenue (
          revenue_type, source_type, source_id, reference_type, reference_id,
          gross_amount, tax_amount, net_amount, transaction_date, description
        ) VALUES ('OTHER', $1, $2, 'payments', $3, $4, 0, $4, CURRENT_DATE, $5)
      `,
                [
                    entityType,
                    entityId,
                    paymentId,
                    -amount, // Negative for refund
                    `Refund: ${reason}`,
                ],
            );

            // If subscription refund, may need to adjust subscription
            if (payment.payment_type === "SUBSCRIPTION" && isFullRefund) {
                await client.query(
                    `
          UPDATE shop_subscriptions 
          SET status = 'CANCELLED', updated_at = NOW()
          WHERE shop_id = $1 AND status = 'ACTIVE'
        `,
                    [entityId],
                );
            }

            await client.query("COMMIT");

            // Create audit log
            await this.createAuditLog(
                adminId,
                "REFUND_ISSUED",
                "TRANSACTION",
                paymentId,
                payment,
                {
                    refundRef,
                    amount,
                    reason,
                    refundMethod,
                    entityType,
                    entityId,
                    entityName,
                },
            );

            logger.info(
                `Refund ${refundRef} issued for payment ${paymentId} by admin ${adminId}`,
            );

            return {
                refundRef,
                paymentId,
                entityType,
                entityId,
                entityName,
                originalAmount: parseFloat(payment.amount),
                refundAmount: amount,
                isFullRefund,
                reason,
                refundMethod,
                notes,
                processedBy: adminId,
                processedAt: new Date(),
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    // ===========================================
    // A-REV-008: Revenue by Period
    // ===========================================

    /**
     * Get revenue breakdown by time periods
     * @param {object} options - Query options
     * @returns {object} Revenue by period
     */
    async getRevenueByPeriod(options = {}) {
        const {
            period = "MONTHLY", // DAILY, WEEKLY, MONTHLY, YEARLY
            dateFrom,
            dateTo,
            revenueType,
            sourceType,
        } = options;

        let dateFormat, groupBy, interval;
        switch (period) {
            case "DAILY":
                dateFormat = "YYYY-MM-DD";
                groupBy = "DATE_TRUNC('day', transaction_date)";
                interval = "30 days";
                break;
            case "WEEKLY":
                dateFormat = "IYYY-IW";
                groupBy = "DATE_TRUNC('week', transaction_date)";
                interval = "12 weeks";
                break;
            case "YEARLY":
                dateFormat = "YYYY";
                groupBy = "DATE_TRUNC('year', transaction_date)";
                interval = "5 years";
                break;
            default: // MONTHLY
                dateFormat = "YYYY-MM";
                groupBy = "DATE_TRUNC('month', transaction_date)";
                interval = "12 months";
        }

        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (dateFrom) {
            conditions.push(`transaction_date >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        } else {
            conditions.push(
                `transaction_date >= CURRENT_DATE - INTERVAL '${interval}'`,
            );
        }

        if (dateTo) {
            conditions.push(`transaction_date <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        if (revenueType) {
            conditions.push(`revenue_type = $${paramIndex}`);
            params.push(revenueType);
            paramIndex++;
        }

        if (sourceType) {
            conditions.push(`source_type = $${paramIndex}`);
            params.push(sourceType);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Get revenue by period
        const periodQuery = `
      SELECT
        TO_CHAR(${groupBy}, '${dateFormat}') as period,
        ${groupBy} as period_start,
        COALESCE(SUM(gross_amount), 0) as gross_amount,
        COALESCE(SUM(tax_amount), 0) as tax_amount,
        COALESCE(SUM(net_amount), 0) as net_amount,
        COUNT(*) as transaction_count
      FROM platform_revenue
      ${whereClause}
      GROUP BY ${groupBy}
      ORDER BY ${groupBy} DESC
    `;

        // Get revenue by type for each period
        const byTypeQuery = `
      SELECT
        TO_CHAR(${groupBy}, '${dateFormat}') as period,
        revenue_type,
        COALESCE(SUM(net_amount), 0) as net_amount
      FROM platform_revenue
      ${whereClause}
      GROUP BY ${groupBy}, revenue_type
      ORDER BY ${groupBy} DESC
    `;

        // Get totals
        const totalsQuery = `
      SELECT
        COALESCE(SUM(gross_amount), 0) as total_gross,
        COALESCE(SUM(tax_amount), 0) as total_tax,
        COALESCE(SUM(net_amount), 0) as total_net,
        COUNT(*) as total_transactions,
        COALESCE(AVG(net_amount), 0) as avg_transaction
      FROM platform_revenue
      ${whereClause}
    `;

        const [periodResult, byTypeResult, totalsResult] = await Promise.all([
            db.result(periodQuery, params),
            db.result(byTypeQuery, params),
            db.result(totalsQuery, params),
        ]);

        // Group by type data by period
        const byTypeLookup = {};
        byTypeResult.rows.forEach((row) => {
            if (!byTypeLookup[row.period]) {
                byTypeLookup[row.period] = {};
            }
            byTypeLookup[row.period][row.revenue_type] = parseFloat(
                row.net_amount,
            );
        });

        const totals = totalsResult.rows[0];

        return {
            period,
            periods: periodResult.rows.map((row) => ({
                period: row.period,
                periodStart: row.period_start,
                grossAmount: parseFloat(row.gross_amount),
                taxAmount: parseFloat(row.tax_amount),
                netAmount: parseFloat(row.net_amount),
                transactionCount: parseInt(row.transaction_count),
                byType: byTypeLookup[row.period] || {},
            })),
            totals: {
                totalGross: parseFloat(totals.total_gross),
                totalTax: parseFloat(totals.total_tax),
                totalNet: parseFloat(totals.total_net),
                totalTransactions: parseInt(totals.total_transactions),
                avgTransaction: parseFloat(totals.avg_transaction),
            },
            dateRange: {
                from: dateFrom || `Last ${interval}`,
                to: dateTo || "Now",
            },
        };
    }

    // ===========================================
    // A-REV-009: Revenue Forecast (Super Admin Only)
    // ===========================================

    /**
     * Generate revenue forecast based on historical data
     * @param {object} options - Forecast options
     * @returns {object} Revenue forecast
     */
    async getRevenueForecast(options = {}) {
        const {months = 6} = options;

        // Get historical monthly revenue for last 12 months
        const historicalQuery = `
      SELECT
        TO_CHAR(DATE_TRUNC('month', transaction_date), 'YYYY-MM') as month,
        COALESCE(SUM(net_amount), 0) as revenue,
        COUNT(*) as transactions
      FROM platform_revenue
      WHERE transaction_date >= CURRENT_DATE - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', transaction_date)
      ORDER BY DATE_TRUNC('month', transaction_date)
    `;

        // Get recurring revenue (active subscriptions)
        const mrrQuery = `
      SELECT
        COALESCE(SUM(
          CASE 
            WHEN ss.billing_cycle = 'YEARLY' THEN sp.price_yearly / 12
            ELSE sp.price_monthly
          END
        ), 0) as mrr
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE ss.status = 'ACTIVE'
    `;

        // Get average commission per month
        const avgCommissionQuery = `
      SELECT
        COALESCE(AVG(monthly_commission), 0) as avg_monthly_commission
      FROM (
        SELECT
          DATE_TRUNC('month', created_at) as month,
          SUM(commission_amount) as monthly_commission
        FROM bank_commissions
        WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', created_at)
      ) subq
    `;

        // Get growth rate
        const growthQuery = `
      SELECT
        (
          (SELECT COALESCE(SUM(net_amount), 0) FROM platform_revenue 
           WHERE DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')
          -
          (SELECT COALESCE(SUM(net_amount), 0) FROM platform_revenue 
           WHERE DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '2 months')
        ) / NULLIF(
          (SELECT COALESCE(SUM(net_amount), 0) FROM platform_revenue 
           WHERE DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '2 months')
        , 0) * 100 as growth_rate
    `;

        const [historicalResult, mrrResult, avgCommissionResult, growthResult] =
            await Promise.all([
                db.result(historicalQuery),
                db.result(mrrQuery),
                db.result(avgCommissionQuery),
                db.result(growthQuery),
            ]);

        const mrr = parseFloat(mrrResult.rows[0].mrr);
        const avgCommission = parseFloat(
            avgCommissionResult.rows[0].avg_monthly_commission,
        );
        const growthRate = growthResult.rows[0].growth_rate
            ? parseFloat(growthResult.rows[0].growth_rate) / 100
            : 0.05; // Default 5% growth if no data

        // Generate forecast
        const forecast = [];
        let currentMRR = mrr;
        const baseCommission = avgCommission;

        for (let i = 1; i <= months; i++) {
            const forecastDate = new Date();
            forecastDate.setMonth(forecastDate.getMonth() + i);

            // Apply growth rate
            const projectedMRR = currentMRR * (1 + growthRate);
            const projectedCommission =
                baseCommission * (1 + growthRate * i * 0.5); // Slower growth for commissions
            const totalProjected = projectedMRR + projectedCommission;

            forecast.push({
                month: forecastDate.toISOString().slice(0, 7),
                projectedSubscriptionRevenue:
                    Math.round(projectedMRR * 100) / 100,
                projectedCommissionRevenue:
                    Math.round(projectedCommission * 100) / 100,
                totalProjectedRevenue: Math.round(totalProjected * 100) / 100,
                confidence: Math.max(50, 95 - i * 5), // Confidence decreases over time
            });

            currentMRR = projectedMRR;
        }

        // Calculate totals
        const totalForecast = forecast.reduce(
            (acc, f) => acc + f.totalProjectedRevenue,
            0,
        );

        return {
            historical: historicalResult.rows.map((row) => ({
                month: row.month,
                revenue: parseFloat(row.revenue),
                transactions: parseInt(row.transactions),
            })),
            currentMetrics: {
                mrr,
                avgMonthlyCommission: avgCommission,
                monthlyGrowthRate: (growthRate * 100).toFixed(2) + "%",
            },
            forecast,
            summary: {
                forecastPeriod: `${months} months`,
                totalForecastedRevenue: Math.round(totalForecast * 100) / 100,
                averageMonthlyForecast:
                    Math.round((totalForecast / months) * 100) / 100,
            },
        };
    }

    // ===========================================
    // A-REV-010: Export Financial Reports
    // ===========================================

    /**
     * Export financial reports in various formats
     * @param {object} options - Export options
     * @returns {object} Export data
     */
    async exportFinancialReports(options = {}) {
        const {
            reportType = "REVENUE", // REVENUE, SUBSCRIPTIONS, COMMISSIONS, ALL
            format = "JSON", // JSON, CSV
            dateFrom,
            dateTo,
            limit = 10000,
        } = options;

        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (dateFrom) {
            conditions.push(`created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const dateCondition =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const revenueCondition =
            conditions.length > 0
                ? dateCondition.replace(/created_at/g, "transaction_date")
                : "";

        let exportData = {};

        // Revenue data
        if (reportType === "REVENUE" || reportType === "ALL") {
            const revenueQuery = `
        SELECT
          id, revenue_type, source_type, source_id,
          reference_type, reference_id,
          gross_amount, tax_amount, net_amount,
          currency, transaction_date, description, created_at
        FROM platform_revenue
        ${revenueCondition}
        ORDER BY transaction_date DESC
        LIMIT $${paramIndex}
      `;

            const revenueResult = await db.result(revenueQuery, [
                ...params
                    .map((p) =>
                        conditions.join(" AND ").includes("created_at") ? p : p,
                    )
                    .filter((_, i) => i < params.length),
                limit,
            ]);

            exportData.revenue = revenueResult.rows;
        }

        // Subscriptions data
        if (reportType === "SUBSCRIPTIONS" || reportType === "ALL") {
            const subsQuery = `
        SELECT
          ss.id, ss.shop_id, ss.plan_id, ss.billing_cycle,
          ss.start_date, ss.end_date, ss.status, ss.auto_renew,
          ss.payment_method, ss.created_at,
          sp.plan_name, sp.plan_code, sp.price_monthly, sp.price_yearly,
          s.shop_name, s.shop_code, s.shop_email
        FROM shop_subscriptions ss
        JOIN subscription_plans sp ON ss.plan_id = sp.id
        JOIN shops s ON ss.shop_id = s.id
        ${dateCondition}
        ORDER BY ss.created_at DESC
        LIMIT $${paramIndex}
      `;

            const subsResult = await db.result(subsQuery, [...params, limit]);
            exportData.subscriptions = subsResult.rows;
        }

        // Commissions data
        if (reportType === "COMMISSIONS" || reportType === "ALL") {
            const commQuery = `
        SELECT
          bc.id, bc.loan_id, bc.bank_id,
          bc.loan_amount, bc.commission_rate, bc.commission_amount,
          bc.status, bc.paid_at, bc.created_at,
          b.bank_name, 
          l.loan_code
        FROM bank_commissions bc
        JOIN banks b ON bc.bank_id = b.id
        JOIN loans l ON bc.loan_id = l.id
        ${dateCondition}
        ORDER BY bc.created_at DESC
        LIMIT $${paramIndex}
      `;

            const commResult = await db.result(commQuery, [...params, limit]);
            exportData.commissions = commResult.rows;
        }

        // Format output
        if (format === "CSV") {
            const csvData = {};

            for (const [key, data] of Object.entries(exportData)) {
                if (data.length === 0) {
                    csvData[key] = "";
                    continue;
                }

                // Get headers
                const headers = Object.keys(data[0]);
                const csvRows = [headers.join(",")];

                // Add data rows
                for (const row of data) {
                    const values = headers.map((header) => {
                        const value = row[header];
                        if (value === null || value === undefined) return "";
                        if (typeof value === "object")
                            return JSON.stringify(value).replace(/,/g, ";");
                        return String(value)
                            .replace(/,/g, ";")
                            .replace(/\n/g, " ");
                    });
                    csvRows.push(values.join(","));
                }

                csvData[key] = csvRows.join("\n");
            }

            return {
                format: "CSV",
                reportType,
                dateRange: {from: dateFrom, to: dateTo},
                generatedAt: new Date(),
                data: csvData,
                recordCounts: Object.fromEntries(
                    Object.entries(exportData).map(([k, v]) => [k, v.length]),
                ),
            };
        }

        return {
            format: "JSON",
            reportType,
            dateRange: {from: dateFrom, to: dateTo},
            generatedAt: new Date(),
            data: exportData,
            recordCounts: Object.fromEntries(
                Object.entries(exportData).map(([k, v]) => [k, v.length]),
            ),
        };
    }

    // ===========================================
    // Helper Methods
    // ===========================================

    /**
     * Create audit log entry
     */
    async createAuditLog(
        adminId,
        actionType,
        targetType,
        targetId,
        oldValue,
        newValue,
    ) {
        try {
            // Map composite action names to valid action_type CHECK values
            const actionMap = {
                INVOICE_ISSUED: "CREATE",
                MANUAL_PAYMENT_RECORDED: "CREATE",
                REFUND_ISSUED: "UPDATE",
            };
            const safeAction =
                actionMap[actionType] ||
                (actionType.length <= 15 ? actionType : "UPDATE");

            // Map target types to valid CHECK values
            const targetMap = {
                PAYMENT: "TRANSACTION",
            };
            const safeTarget = targetMap[targetType] || targetType;

            await db.result(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, '0.0.0.0'::inet)
      `,
                [
                    adminId,
                    safeAction,
                    safeTarget,
                    targetId,
                    oldValue ? JSON.stringify(oldValue) : null,
                    newValue ? JSON.stringify(newValue) : null,
                    actionType, // Store original action as description
                ],
            );
        } catch (error) {
            logger.error("Failed to create audit log:", error);
        }
    }

    /**
     * Get subscription plans list
     */
    async getSubscriptionPlans() {
        const result = await db.result(`
      SELECT 
        id, plan_name, plan_code, price_monthly, price_yearly,
        max_customers, max_products, features, is_active, created_at
      FROM subscription_plans
      WHERE is_active = true
      ORDER BY price_monthly ASC
    `);

        return result.rows.map((row) => ({
            id: row.id,
            planName: row.plan_name,
            planCode: row.plan_code,
            priceMonthly: parseFloat(row.price_monthly),
            priceYearly: row.price_yearly ? parseFloat(row.price_yearly) : null,
            maxCustomers: row.max_customers,
            maxProducts: row.max_products,
            features: row.features,
            isActive: row.is_active,
            createdAt: row.created_at,
        }));
    }

    /**
     * Get revenue statistics for dashboard
     */
    async getRevenueStats() {
        const query = `
      SELECT
        -- Today
        COALESCE(SUM(net_amount) FILTER (WHERE transaction_date = CURRENT_DATE), 0) as today_revenue,
        -- Yesterday
        COALESCE(SUM(net_amount) FILTER (WHERE transaction_date = CURRENT_DATE - 1), 0) as yesterday_revenue,
        -- This week
        COALESCE(SUM(net_amount) FILTER (
          WHERE transaction_date >= DATE_TRUNC('week', CURRENT_DATE)
        ), 0) as this_week_revenue,
        -- Last week
        COALESCE(SUM(net_amount) FILTER (
          WHERE transaction_date >= DATE_TRUNC('week', CURRENT_DATE) - INTERVAL '1 week'
            AND transaction_date < DATE_TRUNC('week', CURRENT_DATE)
        ), 0) as last_week_revenue,
        -- This month
        COALESCE(SUM(net_amount) FILTER (
          WHERE transaction_date >= DATE_TRUNC('month', CURRENT_DATE)
        ), 0) as this_month_revenue,
        -- Last month
        COALESCE(SUM(net_amount) FILTER (
          WHERE transaction_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month'
            AND transaction_date < DATE_TRUNC('month', CURRENT_DATE)
        ), 0) as last_month_revenue,
        -- This year
        COALESCE(SUM(net_amount) FILTER (
          WHERE transaction_date >= DATE_TRUNC('year', CURRENT_DATE)
        ), 0) as this_year_revenue,
        -- All time
        COALESCE(SUM(net_amount), 0) as all_time_revenue,
        COUNT(*) as total_transactions
      FROM platform_revenue
    `;

        const result = await db.result(query);
        const stats = result.rows[0];

        // Calculate growth rates
        const dayGrowth =
            stats.yesterday_revenue > 0
                ? ((stats.today_revenue - stats.yesterday_revenue) /
                      stats.yesterday_revenue) *
                  100
                : null;

        const weekGrowth =
            stats.last_week_revenue > 0
                ? ((stats.this_week_revenue - stats.last_week_revenue) /
                      stats.last_week_revenue) *
                  100
                : null;

        const monthGrowth =
            stats.last_month_revenue > 0
                ? ((stats.this_month_revenue - stats.last_month_revenue) /
                      stats.last_month_revenue) *
                  100
                : null;

        return {
            today: {
                revenue: parseFloat(stats.today_revenue),
                growth: dayGrowth ? parseFloat(dayGrowth.toFixed(2)) : null,
            },
            thisWeek: {
                revenue: parseFloat(stats.this_week_revenue),
                growth: weekGrowth ? parseFloat(weekGrowth.toFixed(2)) : null,
            },
            thisMonth: {
                revenue: parseFloat(stats.this_month_revenue),
                growth: monthGrowth ? parseFloat(monthGrowth.toFixed(2)) : null,
            },
            thisYear: parseFloat(stats.this_year_revenue),
            allTime: parseFloat(stats.all_time_revenue),
            totalTransactions: parseInt(stats.total_transactions),
        };
    }
}

module.exports = new AdminRevenueService();
