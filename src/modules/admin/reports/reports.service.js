/**
 * Admin Reports Service
 * =======================
 * Business logic for admin reporting and analytics
 *
 * Features:
 * - A-RPT-001: Platform Overview Dashboard [H]
 * - A-RPT-002: Revenue Reports [H]
 * - A-RPT-003: User Growth Reports [M]
 * - A-RPT-004: Shop Growth Reports [M]
 * - A-RPT-005: Transaction Reports [H]
 * - A-RPT-006: Dispute Reports [M]
 * - A-RPT-007: Credit Score Reports [M]
 * - A-RPT-008: Export Reports [H]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");

class AdminReportsService {
    /**
     * A-RPT-001: Get platform overview dashboard
     * @returns {object} Dashboard statistics
     */
    async getPlatformOverview() {
        // Current totals
        const totals = await db.one(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE status != 'DELETED') as total_users,
        (SELECT COUNT(*) FROM users WHERE status = 'ACTIVE') as active_users,
        (SELECT COUNT(*) FROM shops WHERE status != 'DELETED') as total_shops,
        (SELECT COUNT(*) FROM shops WHERE status = 'ACTIVE') as active_shops,
        (SELECT COUNT(*) FROM dues) as total_dues,
        (SELECT COUNT(*) FROM dues WHERE status = 'PAID') as paid_dues,
        (SELECT COALESCE(SUM(total_amount), 0) FROM dues) as total_due_amount,
        (SELECT COALESCE(SUM(original_amount - current_balance), 0) FROM dues) as total_paid_amount,
        (SELECT COUNT(*) FROM disputes) as total_disputes,
        (SELECT COUNT(*) FROM disputes WHERE status = 'OPEN' OR status = 'UNDER_REVIEW') as open_disputes
    `);

        // Period comparisons (last 30 days vs previous 30 days)
        const periodStats = await db.one(`
      SELECT
        -- Current period (last 30 days)
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days') as new_users_30d,
        (SELECT COUNT(*) FROM shops WHERE created_at >= NOW() - INTERVAL '30 days') as new_shops_30d,
        (SELECT COUNT(*) FROM dues WHERE created_at >= NOW() - INTERVAL '30 days') as new_dues_30d,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE created_at >= NOW() - INTERVAL '30 days') as revenue_30d,
        
        -- Previous period (30-60 days ago)
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as new_users_prev_30d,
        (SELECT COUNT(*) FROM shops WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as new_shops_prev_30d,
        (SELECT COUNT(*) FROM dues WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as new_dues_prev_30d,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as revenue_prev_30d
    `);

        // Tier distribution
        const tierDistribution = await db.manyOrNone(`
      SELECT sp.plan_code as tier_type, COUNT(*) as count
      FROM shops s
      JOIN shop_subscriptions ss ON s.id = ss.shop_id AND ss.status = 'ACTIVE'
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE s.status = 'ACTIVE'
      GROUP BY sp.plan_code
      ORDER BY count DESC
    `);

        // Recent activity (last 7 days)
        const dailyActivity = await db.manyOrNone(`
      SELECT 
        date_trunc('day', created_at)::date as date,
        COUNT(*) as count
      FROM dues
      WHERE created_at >= NOW() - INTERVAL '7 days'
      GROUP BY date_trunc('day', created_at)
      ORDER BY date
    `);

        return {
            totals: {
                users: parseInt(totals.total_users),
                activeUsers: parseInt(totals.active_users),
                shops: parseInt(totals.total_shops),
                activeShops: parseInt(totals.active_shops),
                dues: parseInt(totals.total_dues),
                paidDues: parseInt(totals.paid_dues),
                totalDueAmount: parseFloat(totals.total_due_amount),
                totalPaidAmount: parseFloat(totals.total_paid_amount),
                outstandingAmount:
                    parseFloat(totals.total_due_amount) -
                    parseFloat(totals.total_paid_amount),
                disputes: parseInt(totals.total_disputes),
                openDisputes: parseInt(totals.open_disputes),
            },
            growth: {
                users: {
                    current: parseInt(periodStats.new_users_30d),
                    previous: parseInt(periodStats.new_users_prev_30d),
                    change: this._calculateGrowth(
                        periodStats.new_users_30d,
                        periodStats.new_users_prev_30d,
                    ),
                },
                shops: {
                    current: parseInt(periodStats.new_shops_30d),
                    previous: parseInt(periodStats.new_shops_prev_30d),
                    change: this._calculateGrowth(
                        periodStats.new_shops_30d,
                        periodStats.new_shops_prev_30d,
                    ),
                },
                dues: {
                    current: parseInt(periodStats.new_dues_30d),
                    previous: parseInt(periodStats.new_dues_prev_30d),
                    change: this._calculateGrowth(
                        periodStats.new_dues_30d,
                        periodStats.new_dues_prev_30d,
                    ),
                },
                revenue: {
                    current: parseFloat(periodStats.revenue_30d),
                    previous: parseFloat(periodStats.revenue_prev_30d),
                    change: this._calculateGrowth(
                        periodStats.revenue_30d,
                        periodStats.revenue_prev_30d,
                    ),
                },
            },
            tierDistribution: tierDistribution.map((t) => ({
                tier: t.tier_type,
                count: parseInt(t.count),
            })),
            dailyActivity: dailyActivity.map((d) => ({
                date: d.date,
                count: parseInt(d.count),
            })),
        };
    }

    /**
     * A-RPT-002: Get revenue reports
     * @param {object} options - Query options
     * @returns {object} Revenue report data
     */
    async getRevenueReport(options = {}) {
        const {
            dateFrom = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            ).toISOString(),
            dateTo = new Date().toISOString(),
            groupBy = "day",
        } = options;

        // Determine date grouping
        let dateGroup;
        switch (groupBy) {
            case "week":
                dateGroup = "week";
                break;
            case "month":
                dateGroup = "month";
                break;
            default:
                dateGroup = "day";
        }

        // Revenue by period
        const revenueByPeriod = await db.manyOrNone(
            `
      SELECT 
        date_trunc('${dateGroup}', created_at)::date as period,
        COUNT(*) as transaction_count,
        SUM(amount) as total_revenue
      FROM payments
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY date_trunc('${dateGroup}', created_at)
      ORDER BY period
    `,
            [dateFrom, dateTo],
        );

        // Revenue by payment method
        const revenueByMethod = await db.manyOrNone(
            `
      SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(amount) as total
      FROM payments
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY payment_method
      ORDER BY total DESC
    `,
            [dateFrom, dateTo],
        );

        // Top earning shops
        const topShops = await db.manyOrNone(
            `
      SELECT 
        s.id,
        s.shop_name,
        COALESCE(sp.plan_code, 'FREE') as tier_type,
        COUNT(p.id) as transaction_count,
        SUM(p.amount) as total_revenue
      FROM payments p
      JOIN dues d ON p.due_id = d.id
      JOIN shops s ON d.shop_id = s.id
      LEFT JOIN shop_subscriptions ss ON s.id = ss.shop_id AND ss.status = 'ACTIVE'
      LEFT JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE p.created_at >= $1 AND p.created_at <= $2
      GROUP BY s.id, s.shop_name, sp.plan_code
      ORDER BY total_revenue DESC
      LIMIT 10
    `,
            [dateFrom, dateTo],
        );

        // Summary stats
        const summary = await db.one(
            `
      SELECT 
        COUNT(*) as total_transactions,
        COALESCE(SUM(amount), 0) as total_revenue,
        COALESCE(AVG(amount), 0) as average_transaction
      FROM payments
      WHERE created_at >= $1 AND created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        return {
            period: {from: dateFrom, to: dateTo, groupBy},
            summary: {
                totalTransactions: parseInt(summary.total_transactions),
                totalRevenue: parseFloat(summary.total_revenue),
                averageTransaction: parseFloat(summary.average_transaction),
            },
            revenueByPeriod: revenueByPeriod.map((r) => ({
                period: r.period,
                transactions: parseInt(r.transaction_count),
                revenue: parseFloat(r.total_revenue),
            })),
            revenueByMethod: revenueByMethod.map((r) => ({
                method: r.payment_method,
                count: parseInt(r.count),
                total: parseFloat(r.total),
            })),
            topShops: topShops.map((s) => ({
                id: s.id,
                name: s.shop_name,
                tier: s.tier_type,
                transactions: parseInt(s.transaction_count),
                revenue: parseFloat(s.total_revenue),
            })),
        };
    }

    /**
     * A-RPT-003: Get user growth report
     * @param {object} options - Query options
     * @returns {object} User growth report
     */
    async getUserGrowthReport(options = {}) {
        const {
            dateFrom = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            ).toISOString(),
            dateTo = new Date().toISOString(),
            groupBy = "day",
        } = options;

        let dateGroup;
        switch (groupBy) {
            case "week":
                dateGroup = "week";
                break;
            case "month":
                dateGroup = "month";
                break;
            default:
                dateGroup = "day";
        }

        // Registrations by period
        const registrationsByPeriod = await db.manyOrNone(
            `
      SELECT 
        date_trunc('${dateGroup}', created_at)::date as period,
        COUNT(*) as count
      FROM users
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY date_trunc('${dateGroup}', created_at)
      ORDER BY period
    `,
            [dateFrom, dateTo],
        );

        // Users by status
        const usersByStatus = await db.manyOrNone(`
      SELECT status, COUNT(*) as count
      FROM users
      GROUP BY status
      ORDER BY count DESC
    `);

        // Users by credit score range
        const usersByCreditScore = await db.manyOrNone(`
      SELECT 
        CASE 
          WHEN cs.current_score >= 750 THEN 'Excellent (750+)'
          WHEN cs.current_score >= 650 THEN 'Good (650-749)'
          WHEN cs.current_score >= 550 THEN 'Fair (550-649)'
          WHEN cs.current_score >= 450 THEN 'Poor (450-549)'
          ELSE 'Very Poor (<450)'
        END as range,
        COUNT(*) as count
      FROM users u
      JOIN credit_scores cs ON u.id = cs.user_id
      GROUP BY range
      ORDER BY MIN(cs.current_score) DESC
    `);

        // Retention metrics
        const retentionStats = await db.one(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '7 days') as new_7d,
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days') as new_30d,
        (SELECT COUNT(DISTINCT actor_id) FROM sessions WHERE actor_type = 'USER' AND last_activity >= NOW() - INTERVAL '7 days') as active_7d,
        (SELECT COUNT(DISTINCT actor_id) FROM sessions WHERE actor_type = 'USER' AND last_activity >= NOW() - INTERVAL '30 days') as active_30d
    `);

        // Summary
        const summary = await db.one(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE u.status = 'ACTIVE') as active_users,
        AVG(cs.current_score) as avg_credit_score
      FROM users u
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      WHERE u.deleted_at IS NULL
    `);

        return {
            period: {from: dateFrom, to: dateTo, groupBy},
            summary: {
                totalUsers: parseInt(summary.total_users),
                activeUsers: parseInt(summary.active_users),
                averageCreditScore: Math.round(
                    parseFloat(summary.avg_credit_score) || 0,
                ),
            },
            registrationsByPeriod: registrationsByPeriod.map((r) => ({
                period: r.period,
                count: parseInt(r.count),
            })),
            usersByStatus: usersByStatus.map((s) => ({
                status: s.status,
                count: parseInt(s.count),
            })),
            usersByCreditScore: usersByCreditScore.map((c) => ({
                range: c.range,
                count: parseInt(c.count),
            })),
            retention: {
                new7Days: parseInt(retentionStats.new_7d),
                new30Days: parseInt(retentionStats.new_30d),
                active7Days: parseInt(retentionStats.active_7d),
                active30Days: parseInt(retentionStats.active_30d),
            },
        };
    }

    /**
     * A-RPT-004: Get shop growth report
     * @param {object} options - Query options
     * @returns {object} Shop growth report
     */
    async getShopGrowthReport(options = {}) {
        const {
            dateFrom = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            ).toISOString(),
            dateTo = new Date().toISOString(),
            groupBy = "day",
        } = options;

        let dateGroup;
        switch (groupBy) {
            case "week":
                dateGroup = "week";
                break;
            case "month":
                dateGroup = "month";
                break;
            default:
                dateGroup = "day";
        }

        // Registrations by period
        const registrationsByPeriod = await db.manyOrNone(
            `
      SELECT 
        date_trunc('${dateGroup}', created_at)::date as period,
        COUNT(*) as count
      FROM shops
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY date_trunc('${dateGroup}', created_at)
      ORDER BY period
    `,
            [dateFrom, dateTo],
        );

        // Shops by tier
        const shopsByTier = await db.manyOrNone(`
      SELECT COALESCE(sp.plan_code, 'FREE') as tier_type, COUNT(*) as count
      FROM shops s
      LEFT JOIN shop_subscriptions ss ON s.id = ss.shop_id AND ss.status = 'ACTIVE'
      LEFT JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE s.status = 'ACTIVE'
      GROUP BY sp.plan_code
      ORDER BY count DESC
    `);

        // Shops by status
        const shopsByStatus = await db.manyOrNone(`
      SELECT status, COUNT(*) as count
      FROM shops
      GROUP BY status
      ORDER BY count DESC
    `);

        // Top performing shops by dues
        const topShops = await db.manyOrNone(`
      SELECT 
        s.id,
        s.shop_name,
        COALESCE(sp.plan_code, 'FREE') as tier_type,
        COUNT(d.id) as total_dues,
        COALESCE(SUM(d.total_amount), 0) as total_amount
      FROM shops s
      LEFT JOIN dues d ON s.id = d.shop_id
      LEFT JOIN shop_subscriptions ss ON s.id = ss.shop_id AND ss.status = 'ACTIVE'
      LEFT JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE s.status = 'ACTIVE'
      GROUP BY s.id, s.shop_name, sp.plan_code
      ORDER BY total_amount DESC
      LIMIT 10
    `);

        // Summary
        const summary = await db.one(`
      SELECT 
        COUNT(*) as total_shops,
        COUNT(*) FILTER (WHERE s.status = 'ACTIVE') as active_shops,
        COUNT(DISTINCT CASE WHEN sp.plan_code = 'PRO' THEN s.id END) as paid_shops
      FROM shops s
      LEFT JOIN shop_subscriptions ss ON s.id = ss.shop_id AND ss.status = 'ACTIVE'
      LEFT JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE s.status NOT IN ('CLOSED')
    `);

        return {
            period: {from: dateFrom, to: dateTo, groupBy},
            summary: {
                totalShops: parseInt(summary.total_shops),
                activeShops: parseInt(summary.active_shops),
                paidShops: parseInt(summary.paid_shops),
            },
            registrationsByPeriod: registrationsByPeriod.map((r) => ({
                period: r.period,
                count: parseInt(r.count),
            })),
            shopsByTier: shopsByTier.map((t) => ({
                tier: t.tier_type,
                count: parseInt(t.count),
            })),
            shopsByStatus: shopsByStatus.map((s) => ({
                status: s.status,
                count: parseInt(s.count),
            })),
            topShops: topShops.map((s) => ({
                id: s.id,
                name: s.shop_name,
                tier: s.tier_type,
                totalDues: parseInt(s.total_dues),
                totalAmount: parseFloat(s.total_amount),
            })),
        };
    }

    /**
     * A-RPT-005: Get transaction report
     * @param {object} options - Query options
     * @returns {object} Transaction report
     */
    async getTransactionReport(options = {}) {
        const {
            dateFrom = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            ).toISOString(),
            dateTo = new Date().toISOString(),
            groupBy = "day",
        } = options;

        let dateGroup;
        switch (groupBy) {
            case "week":
                dateGroup = "week";
                break;
            case "month":
                dateGroup = "month";
                break;
            default:
                dateGroup = "day";
        }

        // Dues by period
        const duesByPeriod = await db.manyOrNone(
            `
      SELECT 
        date_trunc('${dateGroup}', created_at)::date as period,
        COUNT(*) as count,
        SUM(total_amount) as total_amount
      FROM dues
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY date_trunc('${dateGroup}', created_at)
      ORDER BY period
    `,
            [dateFrom, dateTo],
        );

        // Dues by status
        const duesByStatus = await db.manyOrNone(
            `
      SELECT status, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
      FROM dues
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY status
      ORDER BY count DESC
    `,
            [dateFrom, dateTo],
        );

        // Payment success rate
        const paymentStats = await db.one(
            `
      SELECT 
        COUNT(*) as total_payments,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') as successful,
        COUNT(*) FILTER (WHERE status = 'FAILED') as failed,
        COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0) as total_paid
      FROM payments
      WHERE created_at >= $1 AND created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        // Average payment time
        const avgPaymentTime = await db.oneOrNone(
            `
      SELECT 
        AVG(EXTRACT(EPOCH FROM (p.created_at - d.created_at)) / 86400) as avg_days
      FROM payments p
      JOIN dues d ON p.due_id = d.id
      WHERE p.status = 'COMPLETED'
        AND p.created_at >= $1 AND p.created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        // Summary
        const summary = await db.one(
            `
      SELECT 
        COUNT(*) as total_dues,
        COALESCE(SUM(total_amount), 0) as total_amount,
        COALESCE(SUM(original_amount - current_balance), 0) as paid_amount
      FROM dues
      WHERE created_at >= $1 AND created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        return {
            period: {from: dateFrom, to: dateTo, groupBy},
            summary: {
                totalDues: parseInt(summary.total_dues),
                totalAmount: parseFloat(summary.total_amount),
                paidAmount: parseFloat(summary.paid_amount),
                outstandingAmount:
                    parseFloat(summary.total_amount) -
                    parseFloat(summary.paid_amount),
            },
            duesByPeriod: duesByPeriod.map((d) => ({
                period: d.period,
                count: parseInt(d.count),
                amount: parseFloat(d.total_amount),
            })),
            duesByStatus: duesByStatus.map((s) => ({
                status: s.status,
                count: parseInt(s.count),
                total: parseFloat(s.total),
            })),
            payments: {
                total: parseInt(paymentStats.total_payments),
                successful: parseInt(paymentStats.successful),
                failed: parseInt(paymentStats.failed),
                successRate:
                    paymentStats.total_payments > 0
                        ? Math.round(
                              (paymentStats.successful /
                                  paymentStats.total_payments) *
                                  100,
                          )
                        : 0,
                totalPaid: parseFloat(paymentStats.total_paid),
            },
            averagePaymentDays: avgPaymentTime
                ? Math.round(parseFloat(avgPaymentTime.avg_days) * 10) / 10
                : null,
        };
    }

    /**
     * A-RPT-006: Get dispute report
     * @param {object} options - Query options
     * @returns {object} Dispute report
     */
    async getDisputeReport(options = {}) {
        const {
            dateFrom = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            ).toISOString(),
            dateTo = new Date().toISOString(),
            groupBy = "day",
        } = options;

        let dateGroup;
        switch (groupBy) {
            case "week":
                dateGroup = "week";
                break;
            case "month":
                dateGroup = "month";
                break;
            default:
                dateGroup = "day";
        }

        // Disputes by period
        const disputesByPeriod = await db.manyOrNone(
            `
      SELECT 
        date_trunc('${dateGroup}', created_at)::date as period,
        COUNT(*) as count
      FROM disputes
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY date_trunc('${dateGroup}', created_at)
      ORDER BY period
    `,
            [dateFrom, dateTo],
        );

        // Disputes by status
        const disputesByStatus = await db.manyOrNone(
            `
      SELECT status, COUNT(*) as count
      FROM disputes
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY status
      ORDER BY count DESC
    `,
            [dateFrom, dateTo],
        );

        // Disputes by type
        const disputesByType = await db.manyOrNone(
            `
      SELECT dispute_type, COUNT(*) as count
      FROM disputes
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY dispute_type
      ORDER BY count DESC
    `,
            [dateFrom, dateTo],
        );

        // Resolution breakdown
        const resolutionStats = await db.manyOrNone(
            `
      SELECT resolution, COUNT(*) as count
      FROM disputes
      WHERE status = 'RESOLVED'
        AND created_at >= $1 AND created_at <= $2
      GROUP BY resolution
    `,
            [dateFrom, dateTo],
        );

        // Average resolution time
        const avgResolutionTime = await db.oneOrNone(
            `
      SELECT 
        AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600) as avg_hours
      FROM disputes
      WHERE status = 'RESOLVED'
        AND resolved_at IS NOT NULL
        AND created_at >= $1 AND created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        // Summary
        const summary = await db.one(
            `
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'RESOLVED') as resolved,
        COUNT(*) FILTER (WHERE status = 'OPEN' OR status = 'UNDER_REVIEW') as open
      FROM disputes
      WHERE created_at >= $1 AND created_at <= $2
    `,
            [dateFrom, dateTo],
        );

        return {
            period: {from: dateFrom, to: dateTo, groupBy},
            summary: {
                total: parseInt(summary.total),
                resolved: parseInt(summary.resolved),
                open: parseInt(summary.open),
                resolutionRate:
                    summary.total > 0
                        ? Math.round((summary.resolved / summary.total) * 100)
                        : 0,
            },
            disputesByPeriod: disputesByPeriod.map((d) => ({
                period: d.period,
                count: parseInt(d.count),
            })),
            disputesByStatus: disputesByStatus.map((s) => ({
                status: s.status,
                count: parseInt(s.count),
            })),
            disputesByType: disputesByType.map((t) => ({
                type: t.dispute_type,
                count: parseInt(t.count),
            })),
            resolutionBreakdown: resolutionStats.map((r) => ({
                resolution: r.resolution,
                count: parseInt(r.count),
            })),
            averageResolutionHours: avgResolutionTime
                ? Math.round(parseFloat(avgResolutionTime.avg_hours) * 10) / 10
                : null,
        };
    }

    /**
     * A-RPT-007: Get credit score report
     * @returns {object} Credit score report
     */
    async getCreditScoreReport() {
        // Distribution
        const distribution = await db.manyOrNone(`
      SELECT 
        CASE 
          WHEN cs.current_score >= 750 THEN 'Excellent'
          WHEN cs.current_score >= 650 THEN 'Good'
          WHEN cs.current_score >= 550 THEN 'Fair'
          WHEN cs.current_score >= 450 THEN 'Poor'
          ELSE 'Very Poor'
        END as range,
        CASE 
          WHEN cs.current_score >= 750 THEN 5
          WHEN cs.current_score >= 650 THEN 4
          WHEN cs.current_score >= 550 THEN 3
          WHEN cs.current_score >= 450 THEN 2
          ELSE 1
        END as sort_order,
        COUNT(*) as count,
        AVG(cs.current_score) as avg_score
      FROM credit_scores cs
      GROUP BY range, sort_order
      ORDER BY sort_order DESC
    `);

        // Score trends (last 6 months)
        const trends = await db.manyOrNone(`
      SELECT 
        date_trunc('month', cs.created_at)::date as month,
        AVG(cs.current_score) as avg_score
      FROM credit_scores cs
      WHERE cs.created_at >= NOW() - INTERVAL '6 months'
      GROUP BY date_trunc('month', cs.created_at)
      ORDER BY month
    `);

        // Score changes by activity
        const activityImpact = await db.one(`
      SELECT 
        (SELECT AVG(cs.current_score) FROM credit_scores cs WHERE (SELECT COUNT(*) FROM dues WHERE user_id = cs.user_id AND status = 'PAID') > 10) as high_activity_avg,
        (SELECT AVG(cs.current_score) FROM credit_scores cs WHERE (SELECT COUNT(*) FROM dues WHERE user_id = cs.user_id AND status = 'PAID') BETWEEN 1 AND 10) as medium_activity_avg,
        (SELECT AVG(cs.current_score) FROM credit_scores cs WHERE (SELECT COUNT(*) FROM dues WHERE user_id = cs.user_id AND status = 'PAID') = 0) as low_activity_avg
    `);

        // Summary
        const summary = await db.one(`
      SELECT 
        COUNT(*) as total_users,
        AVG(cs.current_score) as avg_score,
        MIN(cs.current_score) as min_score,
        MAX(cs.current_score) as max_score
      FROM credit_scores cs
    `);

        return {
            summary: {
                totalUsers: parseInt(summary.total_users),
                averageScore: Math.round(parseFloat(summary.avg_score) || 0),
                minScore: parseInt(summary.min_score) || 0,
                maxScore: parseInt(summary.max_score) || 0,
            },
            distribution: distribution.map((d) => ({
                range: d.range,
                count: parseInt(d.count),
                averageScore: Math.round(parseFloat(d.avg_score)),
            })),
            monthlyTrends: trends.map((t) => ({
                month: t.month,
                averageScore: Math.round(parseFloat(t.avg_score)),
            })),
            activityImpact: {
                highActivity: Math.round(
                    parseFloat(activityImpact.high_activity_avg) || 0,
                ),
                mediumActivity: Math.round(
                    parseFloat(activityImpact.medium_activity_avg) || 0,
                ),
                lowActivity: Math.round(
                    parseFloat(activityImpact.low_activity_avg) || 0,
                ),
            },
        };
    }

    /**
     * A-RPT-008: Export report data
     * @param {string} reportType - Type of report to export
     * @param {object} options - Query options
     * @param {string} format - Export format (csv/json)
     * @returns {object} Export data
     */
    async exportReport(reportType, options = {}, format = "json") {
        let data;

        switch (reportType) {
            case "overview":
                data = await this.getPlatformOverview();
                break;
            case "revenue":
                data = await this.getRevenueReport(options);
                break;
            case "users":
                data = await this.getUserGrowthReport(options);
                break;
            case "shops":
                data = await this.getShopGrowthReport(options);
                break;
            case "transactions":
                data = await this.getTransactionReport(options);
                break;
            case "disputes":
                data = await this.getDisputeReport(options);
                break;
            case "credit-scores":
                data = await this.getCreditScoreReport();
                break;
            default:
                throw ApiError.badRequest(`Invalid report type: ${reportType}`);
        }

        if (format === "csv") {
            return {
                format: "csv",
                filename: `${reportType}_report_${new Date().toISOString().split("T")[0]}.csv`,
                data: this._convertToCsv(data),
            };
        }

        return {
            format: "json",
            filename: `${reportType}_report_${new Date().toISOString().split("T")[0]}.json`,
            data,
        };
    }

    /**
     * Helper: Calculate growth percentage
     */
    _calculateGrowth(current, previous) {
        const curr = parseFloat(current) || 0;
        const prev = parseFloat(previous) || 0;

        if (prev === 0) {
            return curr > 0 ? 100 : 0;
        }

        return Math.round(((curr - prev) / prev) * 100);
    }

    /**
     * Helper: Convert data to CSV format
     */
    _convertToCsv(data) {
        // Flatten nested data for CSV
        const flatData = this._flattenObject(data);

        const rows = [];
        rows.push("Key,Value");

        for (const [key, value] of Object.entries(flatData)) {
            const escapedValue =
                typeof value === "string"
                    ? `"${value.replace(/"/g, '""')}"`
                    : value;
            rows.push(`${key},${escapedValue}`);
        }

        return rows.join("\n");
    }

    /**
     * Helper: Flatten nested object for CSV
     */
    _flattenObject(obj, prefix = "") {
        const result = {};

        for (const [key, value] of Object.entries(obj)) {
            const newKey = prefix ? `${prefix}.${key}` : key;

            if (Array.isArray(value)) {
                value.forEach((item, index) => {
                    if (typeof item === "object") {
                        Object.assign(
                            result,
                            this._flattenObject(item, `${newKey}[${index}]`),
                        );
                    } else {
                        result[`${newKey}[${index}]`] = item;
                    }
                });
            } else if (typeof value === "object" && value !== null) {
                Object.assign(result, this._flattenObject(value, newKey));
            } else {
                result[newKey] = value;
            }
        }

        return result;
    }
}

module.exports = new AdminReportsService();
