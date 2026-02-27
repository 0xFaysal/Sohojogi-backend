/**
 * Shop Reports Service
 * ====================
 * Business logic for shop analytics and reporting
 *
 * Features:
 * - S-RPT-001: Dashboard [H]
 * - S-RPT-002: Daily Report [H]
 * - S-RPT-003: Weekly Report [M]
 * - S-RPT-004: Monthly Report [M]
 * - S-RPT-005: Yearly Report [M]
 * - S-RPT-006: Customer Analytics [M]
 * - S-RPT-007: Overdue Report [H]
 * - S-RPT-008: Collection Report [H]
 * - S-RPT-009: Export Data [M]
 * - S-RPT-010: Trending Items [L]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const path = require("path");
const fs = require("fs").promises;

class ShopReportsService {
    // ========================================
    // DASHBOARD (S-RPT-001)
    // ========================================

    /**
     * Get comprehensive shop dashboard
     * @param {string} shopId - Shop UUID
     * @returns {Object} Dashboard data
     */
    async getDashboard(shopId) {
        // Get today's stats
        const todayStats = await this.getDailyStats(shopId, new Date());

        // Get summary stats
        const summaryStats = await db.result(
            `SELECT 
        -- Active dues
        COUNT(*) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'PENDING_APPROVAL')) as total_active_dues,
        COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID')), 0) as total_outstanding,
        
        -- Overdue
        COUNT(*) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')) as overdue_count,
        COALESCE(SUM(current_balance) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')), 0) as overdue_amount,
        
        -- This month
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as this_month_dues,
        COALESCE(SUM(original_amount) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)), 0) as this_month_due_amount
      FROM dues WHERE shop_id = $1`,
            [shopId],
        );

        // Get payment stats
        const paymentStats = await db.result(
            `SELECT 
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) as today_payments,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= CURRENT_DATE AND status = 'COMPLETED'), 0) as today_collected,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as month_payments,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE) AND status = 'COMPLETED'), 0) as month_collected
      FROM payments WHERE shop_id = $1`,
            [shopId],
        );

        // Get customer stats
        const customerStats = await db.result(
            `SELECT 
        COUNT(*) as total_customers,
        COUNT(*) FILTER (WHERE is_blocked = false) as active_customers,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as new_customers_this_month
      FROM shop_customers WHERE shop_id = $1`,
            [shopId],
        );

        // Get product stats
        const productStats = await db.result(
            `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE is_active = true) as active_products
      FROM products WHERE shop_id = $1`,
            [shopId],
        );

        // Get low stock count
        const lowStockResult = await db.result(
            `SELECT COUNT(DISTINCT p.id) as low_stock_count
       FROM products p
       JOIN inventory i ON i.product_id = p.id
       WHERE p.shop_id = $1 AND p.track_inventory = true AND p.is_active = true
       AND i.stock_quantity <= p.low_stock_threshold`,
            [shopId],
        );

        // Get recent activities
        const recentDues = await db.result(
            `SELECT d.id, d.due_code, d.original_amount, d.status, d.created_at,
              u.first_name, u.last_name
       FROM dues d
       JOIN users u ON u.id = d.user_id
       WHERE d.shop_id = $1
       ORDER BY d.created_at DESC
       LIMIT 5`,
            [shopId],
        );

        const recentPayments = await db.result(
            `SELECT p.id, p.payment_code, p.amount, p.payment_method, p.created_at,
              u.first_name, u.last_name
       FROM payments p
       JOIN users u ON u.id = p.user_id
       WHERE p.shop_id = $1 AND p.status = 'COMPLETED'
       ORDER BY p.created_at DESC
       LIMIT 5`,
            [shopId],
        );

        const summary = summaryStats.rows[0];
        const payments = paymentStats.rows[0];
        const customers = customerStats.rows[0];
        const products = productStats.rows[0];

        return {
            today: todayStats,
            summary: {
                total_active_dues: parseInt(summary.total_active_dues) || 0,
                total_outstanding: parseFloat(summary.total_outstanding) || 0,
                overdue_count: parseInt(summary.overdue_count) || 0,
                overdue_amount: parseFloat(summary.overdue_amount) || 0,
                this_month_dues: parseInt(summary.this_month_dues) || 0,
                this_month_due_amount:
                    parseFloat(summary.this_month_due_amount) || 0,
            },
            payments: {
                today_payments: parseInt(payments.today_payments) || 0,
                today_collected: parseFloat(payments.today_collected) || 0,
                month_payments: parseInt(payments.month_payments) || 0,
                month_collected: parseFloat(payments.month_collected) || 0,
            },
            customers: {
                total: parseInt(customers.total_customers) || 0,
                active: parseInt(customers.active_customers) || 0,
                new_this_month:
                    parseInt(customers.new_customers_this_month) || 0,
            },
            products: {
                total: parseInt(products.total_products) || 0,
                active: parseInt(products.active_products) || 0,
                low_stock:
                    parseInt(lowStockResult.rows[0].low_stock_count) || 0,
            },
            recent: {
                dues: recentDues.rows.map((d) => ({
                    ...d,
                    original_amount: parseFloat(d.original_amount),
                    customer_name: `${d.first_name} ${d.last_name}`,
                })),
                payments: recentPayments.rows.map((p) => ({
                    ...p,
                    amount: parseFloat(p.amount),
                    customer_name: `${p.first_name} ${p.last_name}`,
                })),
            },
        };
    }

    // ========================================
    // DAILY REPORT (S-RPT-002)
    // ========================================

    /**
     * Get daily statistics
     * @param {string} shopId - Shop UUID
     * @param {Date} date - Date to report
     * @returns {Object} Daily stats
     */
    async getDailyStats(shopId, date) {
        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        // Due stats for the day
        const dueStats = await db.result(
            `SELECT 
        COUNT(*) as dues_created,
        COALESCE(SUM(original_amount), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID') as dues_paid,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') as dues_cancelled
      FROM dues 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3`,
            [shopId, startOfDay.toISOString(), endOfDay.toISOString()],
        );

        // Payment stats for the day
        const paymentStats = await db.result(
            `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected,
        COUNT(*) FILTER (WHERE payment_method = 'CASH') as cash_payments,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH'), 0) as cash_amount,
        COUNT(*) FILTER (WHERE payment_method != 'CASH') as online_payments,
        COALESCE(SUM(amount) FILTER (WHERE payment_method != 'CASH'), 0) as online_amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' AND created_at >= $2 AND created_at <= $3`,
            [shopId, startOfDay.toISOString(), endOfDay.toISOString()],
        );

        // POS sales for the day
        const posStats = await db.result(
            `SELECT 
        COUNT(*) as pos_sales,
        COALESCE(SUM(total_amount), 0) as pos_revenue
      FROM sales 
      WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND sale_type = 'POS' AND created_at >= $2 AND created_at <= $3`,
            [shopId, startOfDay.toISOString(), endOfDay.toISOString()],
        );

        // Top products sold
        const topProducts = await db.result(
            `SELECT 
        p.id, p.product_name,
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      WHERE ps.shop_id = $1 AND ps.sale_status = 'COMPLETED' 
        AND ps.created_at >= $2 AND ps.created_at <= $3
      GROUP BY p.id
      ORDER BY quantity_sold DESC
      LIMIT 5`,
            [shopId, startOfDay.toISOString(), endOfDay.toISOString()],
        );

        const dues = dueStats.rows[0];
        const payments = paymentStats.rows[0];
        const pos = posStats.rows[0];

        return {
            date: startOfDay.toISOString().split("T")[0],
            dues: {
                created: parseInt(dues.dues_created) || 0,
                total_amount: parseFloat(dues.total_due_amount) || 0,
                paid: parseInt(dues.dues_paid) || 0,
                cancelled: parseInt(dues.dues_cancelled) || 0,
            },
            payments: {
                count: parseInt(payments.payment_count) || 0,
                total: parseFloat(payments.total_collected) || 0,
                cash: {
                    count: parseInt(payments.cash_payments) || 0,
                    amount: parseFloat(payments.cash_amount) || 0,
                },
                online: {
                    count: parseInt(payments.online_payments) || 0,
                    amount: parseFloat(payments.online_amount) || 0,
                },
            },
            pos: {
                sales_count: parseInt(pos.pos_sales) || 0,
                revenue: parseFloat(pos.pos_revenue) || 0,
            },
            top_products: topProducts.rows.map((p) => ({
                ...p,
                quantity_sold: parseInt(p.quantity_sold),
                revenue: parseFloat(p.revenue),
            })),
        };
    }

    /**
     * Get daily report with detailed breakdown
     * @param {string} shopId - Shop UUID
     * @param {string} date - Date string (YYYY-MM-DD)
     * @returns {Object} Daily report
     */
    async getDailyReport(shopId, date) {
        const stats = await this.getDailyStats(shopId, date);

        // Get hourly breakdown
        const hourlyBreakdown = await db.result(
            `SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as transaction_count,
        COALESCE(SUM(amount), 0) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND DATE(created_at) = $2
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour`,
            [shopId, date],
        );

        // Get all transactions for the day
        const transactions = await db.result(
            `SELECT 
        p.id, p.payment_code, p.amount, p.payment_method, p.created_at,
        u.first_name, u.last_name,
        d.due_code
      FROM payments p
      JOIN users u ON u.id = p.user_id
      JOIN dues d ON d.id = p.due_id
      WHERE p.shop_id = $1 AND p.status = 'COMPLETED' AND DATE(p.created_at) = $2
      ORDER BY p.created_at DESC`,
            [shopId, date],
        );

        return {
            ...stats,
            hourly_breakdown: hourlyBreakdown.rows.map((h) => ({
                hour: parseInt(h.hour),
                transaction_count: parseInt(h.transaction_count),
                amount: parseFloat(h.amount),
            })),
            transactions: transactions.rows.map((t) => ({
                ...t,
                amount: parseFloat(t.amount),
                customer_name: `${t.first_name} ${t.last_name}`,
            })),
        };
    }

    // ========================================
    // WEEKLY REPORT (S-RPT-003)
    // ========================================

    /**
     * Get weekly report
     * @param {string} shopId - Shop UUID
     * @param {string} startDate - Week start date (YYYY-MM-DD)
     * @returns {Object} Weekly report
     */
    async getWeeklyReport(shopId, startDate) {
        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);

        // Get daily breakdown for the week
        const dailyBreakdown = await db.result(
            `SELECT 
        DATE(created_at) as date,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY DATE(created_at)
      ORDER BY date`,
            [shopId, start.toISOString(), end.toISOString()],
        );

        // Week summary
        const weekSummary = await db.result(
            `SELECT 
        -- Dues
        COUNT(DISTINCT d.id) as dues_created,
        COALESCE(SUM(d.original_amount), 0) as total_due_amount,
        
        -- Payments
        (SELECT COUNT(*) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED' 
         AND created_at >= $2 AND created_at <= $3) as payment_count,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED' 
         AND created_at >= $2 AND created_at <= $3) as total_collected,
        
        -- New customers
        (SELECT COUNT(*) FROM shop_customers WHERE shop_id = $1 
         AND created_at >= $2 AND created_at <= $3) as new_customers
      FROM dues d
      WHERE d.shop_id = $1 AND d.created_at >= $2 AND d.created_at <= $3`,
            [shopId, start.toISOString(), end.toISOString()],
        );

        // Compare with previous week
        const prevStart = new Date(start);
        prevStart.setDate(prevStart.getDate() - 7);
        const prevEnd = new Date(prevStart);
        prevEnd.setDate(prevEnd.getDate() + 6);

        const prevWeek = await db.result(
            `SELECT COALESCE(SUM(amount), 0) as total_collected
       FROM payments 
       WHERE shop_id = $1 AND status = 'COMPLETED' 
       AND created_at >= $2 AND created_at <= $3`,
            [shopId, prevStart.toISOString(), prevEnd.toISOString()],
        );

        const summary = weekSummary.rows[0];
        const currentTotal = parseFloat(summary.total_collected) || 0;
        const previousTotal = parseFloat(prevWeek.rows[0].total_collected) || 0;
        const growth =
            previousTotal > 0
                ? (
                      ((currentTotal - previousTotal) / previousTotal) *
                      100
                  ).toFixed(2)
                : 0;

        return {
            period: {
                start: start.toISOString().split("T")[0],
                end: end.toISOString().split("T")[0],
            },
            summary: {
                dues_created: parseInt(summary.dues_created) || 0,
                total_due_amount: parseFloat(summary.total_due_amount) || 0,
                payment_count: parseInt(summary.payment_count) || 0,
                total_collected: currentTotal,
                new_customers: parseInt(summary.new_customers) || 0,
                growth_percentage: parseFloat(growth),
            },
            daily_breakdown: dailyBreakdown.rows.map((d) => ({
                date: d.date,
                payment_count: parseInt(d.payment_count),
                total_collected: parseFloat(d.total_collected),
            })),
            comparison: {
                previous_week_collected: previousTotal,
                growth_percentage: parseFloat(growth),
            },
        };
    }

    // ========================================
    // MONTHLY REPORT (S-RPT-004)
    // ========================================

    /**
     * Get monthly report
     * @param {string} shopId - Shop UUID
     * @param {number} year - Year (e.g., 2026)
     * @param {number} month - Month (1-12)
     * @returns {Object} Monthly report
     */
    async getMonthlyReport(shopId, year, month) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        // Monthly summary
        const monthlySummary = await db.result(
            `SELECT 
        -- Dues
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3) as dues_created,
        COALESCE(SUM(original_amount) FILTER (WHERE created_at >= $2 AND created_at <= $3), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID' AND paid_at >= $2 AND paid_at <= $3) as dues_paid,
        
        -- Overdue
        COUNT(*) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')) as current_overdue,
        COALESCE(SUM(current_balance) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')), 0) as overdue_amount
      FROM dues WHERE shop_id = $1`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Payment summary
        const paymentSummary = await db.result(
            `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH'), 0) as cash_collected,
        COALESCE(SUM(amount) FILTER (WHERE payment_method != 'CASH'), 0) as online_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Weekly breakdown
        const weeklyBreakdown = await db.result(
            `SELECT 
        EXTRACT(WEEK FROM created_at) as week_number,
        MIN(DATE(created_at)) as week_start,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(WEEK FROM created_at)
      ORDER BY week_number`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Customer growth
        const customerGrowth = await db.result(
            `SELECT 
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3) as new_customers,
        COUNT(*) as total_customers
      FROM shop_customers WHERE shop_id = $1`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Top customers by payment
        const topCustomers = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name,
        COUNT(p.id) as payment_count,
        SUM(p.amount) as total_paid
      FROM payments p
      JOIN users u ON u.id = p.user_id
      WHERE p.shop_id = $1 AND p.status = 'COMPLETED' 
        AND p.created_at >= $2 AND p.created_at <= $3
      GROUP BY u.id, u.first_name, u.last_name
      ORDER BY total_paid DESC
      LIMIT 10`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Compare with previous month
        const prevStartDate = new Date(year, month - 2, 1);
        const prevEndDate = new Date(year, month - 1, 0, 23, 59, 59);

        const prevMonth = await db.result(
            `SELECT COALESCE(SUM(amount), 0) as total_collected
       FROM payments 
       WHERE shop_id = $1 AND status = 'COMPLETED' 
       AND created_at >= $2 AND created_at <= $3`,
            [shopId, prevStartDate.toISOString(), prevEndDate.toISOString()],
        );

        const dues = monthlySummary.rows[0];
        const payments = paymentSummary.rows[0];
        const customers = customerGrowth.rows[0];
        const currentTotal = parseFloat(payments.total_collected) || 0;
        const previousTotal =
            parseFloat(prevMonth.rows[0].total_collected) || 0;
        const growth =
            previousTotal > 0
                ? (
                      ((currentTotal - previousTotal) / previousTotal) *
                      100
                  ).toFixed(2)
                : 0;

        return {
            period: {
                year,
                month,
                month_name: startDate.toLocaleString("default", {
                    month: "long",
                }),
                start: startDate.toISOString().split("T")[0],
                end: endDate.toISOString().split("T")[0],
            },
            dues: {
                created: parseInt(dues.dues_created) || 0,
                total_amount: parseFloat(dues.total_due_amount) || 0,
                paid: parseInt(dues.dues_paid) || 0,
                current_overdue: parseInt(dues.current_overdue) || 0,
                overdue_amount: parseFloat(dues.overdue_amount) || 0,
            },
            payments: {
                count: parseInt(payments.payment_count) || 0,
                total: currentTotal,
                cash: parseFloat(payments.cash_collected) || 0,
                online: parseFloat(payments.online_collected) || 0,
            },
            customers: {
                new: parseInt(customers.new_customers) || 0,
                total: parseInt(customers.total_customers) || 0,
            },
            weekly_breakdown: weeklyBreakdown.rows.map((w) => ({
                week_number: parseInt(w.week_number),
                week_start: w.week_start,
                payment_count: parseInt(w.payment_count),
                total_collected: parseFloat(w.total_collected),
            })),
            top_customers: topCustomers.rows.map((c) => ({
                id: c.id,
                name: `${c.first_name} ${c.last_name}`,
                payment_count: parseInt(c.payment_count),
                total_paid: parseFloat(c.total_paid),
            })),
            comparison: {
                previous_month_collected: previousTotal,
                growth_percentage: parseFloat(growth),
            },
        };
    }

    // ========================================
    // YEARLY REPORT (S-RPT-005)
    // ========================================

    /**
     * Get yearly report
     * @param {string} shopId - Shop UUID
     * @param {number} year - Year (e.g., 2026)
     * @returns {Object} Yearly report
     */
    async getYearlyReport(shopId, year) {
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31, 23, 59, 59);

        // Yearly summary
        const yearlySummary = await db.result(
            `SELECT 
        COUNT(*) as dues_created,
        COALESCE(SUM(original_amount), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID') as dues_paid
      FROM dues 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Payment summary
        const paymentSummary = await db.result(
            `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Monthly breakdown
        const monthlyBreakdown = await db.result(
            `SELECT 
        EXTRACT(MONTH FROM created_at) as month,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(MONTH FROM created_at)
      ORDER BY month`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Quarterly breakdown
        const quarterlyBreakdown = await db.result(
            `SELECT 
        EXTRACT(QUARTER FROM created_at) as quarter,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(QUARTER FROM created_at)
      ORDER BY quarter`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        // Customer growth by month
        const customerGrowth = await db.result(
            `SELECT 
        EXTRACT(MONTH FROM created_at) as month,
        COUNT(*) as new_customers
      FROM shop_customers 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(MONTH FROM created_at)
      ORDER BY month`,
            [shopId, startDate.toISOString(), endDate.toISOString()],
        );

        const monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
        ];

        const dues = yearlySummary.rows[0];
        const payments = paymentSummary.rows[0];

        return {
            year,
            summary: {
                dues_created: parseInt(dues.dues_created) || 0,
                total_due_amount: parseFloat(dues.total_due_amount) || 0,
                dues_paid: parseInt(dues.dues_paid) || 0,
                payment_count: parseInt(payments.payment_count) || 0,
                total_collected: parseFloat(payments.total_collected) || 0,
            },
            monthly_breakdown: monthlyBreakdown.rows.map((m) => ({
                month: parseInt(m.month),
                month_name: monthNames[parseInt(m.month) - 1],
                payment_count: parseInt(m.payment_count),
                total_collected: parseFloat(m.total_collected),
            })),
            quarterly_breakdown: quarterlyBreakdown.rows.map((q) => ({
                quarter: parseInt(q.quarter),
                quarter_name: `Q${q.quarter}`,
                payment_count: parseInt(q.payment_count),
                total_collected: parseFloat(q.total_collected),
            })),
            customer_growth: customerGrowth.rows.map((c) => ({
                month: parseInt(c.month),
                month_name: monthNames[parseInt(c.month) - 1],
                new_customers: parseInt(c.new_customers),
            })),
        };
    }

    // ========================================
    // CUSTOMER ANALYTICS (S-RPT-006)
    // ========================================

    /**
     * Get customer analytics
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Customer analytics
     */
    async getCustomerAnalytics(shopId, options = {}) {
        const {startDate, endDate} = options;

        const dateFilter =
            startDate && endDate
                ? `AND p.created_at >= '${startDate}' AND p.created_at <= '${endDate}'`
                : "";

        // Customer segments by payment behavior
        const segments = await db.result(
            `SELECT 
        CASE 
          WHEN total_paid >= 50000 THEN 'VIP'
          WHEN total_paid >= 20000 THEN 'Premium'
          WHEN total_paid >= 5000 THEN 'Regular'
          ELSE 'New'
        END as segment,
        COUNT(*) as customer_count,
        SUM(total_paid) as total_revenue
      FROM (
        SELECT 
          sc.user_id,
          COALESCE(SUM(p.amount), 0) as total_paid
        FROM shop_customers sc
        LEFT JOIN payments p ON p.user_id = sc.user_id AND p.shop_id = sc.shop_id AND p.status = 'COMPLETED'
        WHERE sc.shop_id = $1
        GROUP BY sc.user_id
      ) customer_totals
      GROUP BY 
        CASE 
          WHEN total_paid >= 50000 THEN 'VIP'
          WHEN total_paid >= 20000 THEN 'Premium'
          WHEN total_paid >= 5000 THEN 'Regular'
          ELSE 'New'
        END
      ORDER BY total_revenue DESC`,
            [shopId],
        );

        // Payment behavior distribution
        const paymentBehavior = await db.result(
            `SELECT 
        CASE 
          WHEN overdue_rate = 0 THEN 'Excellent'
          WHEN overdue_rate < 0.1 THEN 'Good'
          WHEN overdue_rate < 0.3 THEN 'Average'
          ELSE 'Poor'
        END as behavior,
        COUNT(*) as customer_count
      FROM (
        SELECT 
          sc.user_id,
          COALESCE(
            COUNT(d.id) FILTER (WHERE d.is_overdue = true)::float / NULLIF(COUNT(d.id), 0),
            0
          ) as overdue_rate
        FROM shop_customers sc
        LEFT JOIN dues d ON d.user_id = sc.user_id AND d.shop_id = sc.shop_id
        WHERE sc.shop_id = $1
        GROUP BY sc.user_id
      ) behavior_stats
      GROUP BY 
        CASE 
          WHEN overdue_rate = 0 THEN 'Excellent'
          WHEN overdue_rate < 0.1 THEN 'Good'
          WHEN overdue_rate < 0.3 THEN 'Average'
          ELSE 'Poor'
        END`,
            [shopId],
        );

        // Top customers
        const topCustomers = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.phone,
        COUNT(d.id) as total_transactions,
        COALESCE(SUM(p.amount), 0) as total_paid,
        MAX(p.created_at) as last_transaction
      FROM shop_customers sc
      JOIN users u ON u.id = sc.user_id
      LEFT JOIN dues d ON d.user_id = sc.user_id AND d.shop_id = sc.shop_id
      LEFT JOIN payments p ON p.user_id = sc.user_id AND p.shop_id = sc.shop_id AND p.status = 'COMPLETED'
      WHERE sc.shop_id = $1
      GROUP BY u.id, u.first_name, u.last_name, u.phone
      ORDER BY total_paid DESC
      LIMIT 20`,
            [shopId],
        );

        // Credit utilization
        const creditUtilization = await db.result(
            `SELECT 
        AVG(CASE WHEN sc.custom_credit_limit > 0 
            THEN COALESCE(outstanding, 0) / sc.custom_credit_limit * 100 
            ELSE 0 END) as avg_utilization,
        COUNT(*) FILTER (WHERE COALESCE(outstanding, 0) > 0) as customers_with_dues
      FROM shop_customers sc
      LEFT JOIN (
        SELECT user_id, shop_id, SUM(current_balance) as outstanding
        FROM dues WHERE status IN ('ACTIVE', 'PARTIALLY_PAID')
        GROUP BY user_id, shop_id
      ) d ON d.user_id = sc.user_id AND d.shop_id = sc.shop_id
      WHERE sc.shop_id = $1`,
            [shopId],
        );

        return {
            segments: segments.rows.map((s) => ({
                segment: s.segment,
                customer_count: parseInt(s.customer_count),
                total_revenue: parseFloat(s.total_revenue) || 0,
            })),
            payment_behavior: paymentBehavior.rows.map((b) => ({
                behavior: b.behavior,
                customer_count: parseInt(b.customer_count),
            })),
            top_customers: topCustomers.rows.map((c) => ({
                id: c.id,
                name: `${c.first_name} ${c.last_name}`,
                phone: c.phone,
                total_transactions: parseInt(c.total_transactions),
                total_paid: parseFloat(c.total_paid),
                last_transaction: c.last_transaction,
            })),
            credit_utilization: {
                average_percentage:
                    parseFloat(creditUtilization.rows[0].avg_utilization) || 0,
                customers_with_dues:
                    parseInt(creditUtilization.rows[0].customers_with_dues) ||
                    0,
            },
        };
    }

    // ========================================
    // OVERDUE REPORT (S-RPT-007)
    // ========================================

    /**
     * Get overdue report
     * @param {string} shopId - Shop UUID
     * @returns {Object} Overdue report
     */
    async getOverdueReport(shopId) {
        // Overdue summary by severity
        const overdueSummary = await db.result(
            `SELECT 
        CASE 
          WHEN overdue_days <= 7 THEN 'mild'
          WHEN overdue_days <= 30 THEN 'moderate'
          WHEN overdue_days <= 90 THEN 'severe'
          ELSE 'critical'
        END as severity,
        COUNT(*) as count,
        SUM(current_balance) as total_amount,
        AVG(overdue_days) as avg_overdue_days
      FROM dues 
      WHERE shop_id = $1 AND is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')
      GROUP BY 
        CASE 
          WHEN overdue_days <= 7 THEN 'mild'
          WHEN overdue_days <= 30 THEN 'moderate'
          WHEN overdue_days <= 90 THEN 'severe'
          ELSE 'critical'
        END
      ORDER BY avg_overdue_days DESC`,
            [shopId],
        );

        // Total overdue
        const totalOverdue = await db.result(
            `SELECT 
        COUNT(*) as total_count,
        COALESCE(SUM(current_balance), 0) as total_amount,
        COALESCE(SUM(late_fee), 0) as total_late_fees,
        MAX(overdue_days) as max_overdue_days,
        AVG(overdue_days) as avg_overdue_days
      FROM dues 
      WHERE shop_id = $1 AND is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')`,
            [shopId],
        );

        // Top overdue customers
        const overdueCustomers = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.phone,
        COUNT(d.id) as overdue_count,
        SUM(d.current_balance) as total_overdue,
        MAX(d.overdue_days) as max_overdue_days
      FROM dues d
      JOIN users u ON u.id = d.user_id
      WHERE d.shop_id = $1 AND d.is_overdue = true AND d.status NOT IN ('PAID', 'CANCELLED')
      GROUP BY u.id, u.first_name, u.last_name, u.phone
      ORDER BY total_overdue DESC
      LIMIT 20`,
            [shopId],
        );

        // Overdue dues list
        const overdueDues = await db.result(
            `SELECT 
        d.id, d.due_code, d.original_amount, d.current_balance, d.late_fee,
        d.due_date, d.overdue_days, d.status,
        u.id as user_id, u.first_name, u.last_name, u.phone
      FROM dues d
      JOIN users u ON u.id = d.user_id
      WHERE d.shop_id = $1 AND d.is_overdue = true AND d.status NOT IN ('PAID', 'CANCELLED')
      ORDER BY d.overdue_days DESC
      LIMIT 50`,
            [shopId],
        );

        // Aging analysis
        const agingAnalysis = await db.result(
            `SELECT 
        CASE 
          WHEN overdue_days BETWEEN 1 AND 7 THEN '1-7 days'
          WHEN overdue_days BETWEEN 8 AND 15 THEN '8-15 days'
          WHEN overdue_days BETWEEN 16 AND 30 THEN '16-30 days'
          WHEN overdue_days BETWEEN 31 AND 60 THEN '31-60 days'
          WHEN overdue_days BETWEEN 61 AND 90 THEN '61-90 days'
          ELSE '90+ days'
        END as age_bucket,
        COUNT(*) as count,
        SUM(current_balance) as amount
      FROM dues 
      WHERE shop_id = $1 AND is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')
      GROUP BY 
        CASE 
          WHEN overdue_days BETWEEN 1 AND 7 THEN '1-7 days'
          WHEN overdue_days BETWEEN 8 AND 15 THEN '8-15 days'
          WHEN overdue_days BETWEEN 16 AND 30 THEN '16-30 days'
          WHEN overdue_days BETWEEN 31 AND 60 THEN '31-60 days'
          WHEN overdue_days BETWEEN 61 AND 90 THEN '61-90 days'
          ELSE '90+ days'
        END
      ORDER BY 
        CASE 
          WHEN age_bucket = '1-7 days' THEN 1
          WHEN age_bucket = '8-15 days' THEN 2
          WHEN age_bucket = '16-30 days' THEN 3
          WHEN age_bucket = '31-60 days' THEN 4
          WHEN age_bucket = '61-90 days' THEN 5
          ELSE 6
        END`,
            [shopId],
        );

        const total = totalOverdue.rows[0];

        return {
            summary: {
                total_count: parseInt(total.total_count) || 0,
                total_amount: parseFloat(total.total_amount) || 0,
                total_late_fees: parseFloat(total.total_late_fees) || 0,
                max_overdue_days: parseInt(total.max_overdue_days) || 0,
                avg_overdue_days: parseFloat(total.avg_overdue_days) || 0,
            },
            by_severity: overdueSummary.rows.map((s) => ({
                severity: s.severity,
                count: parseInt(s.count),
                total_amount: parseFloat(s.total_amount),
                avg_overdue_days: parseFloat(s.avg_overdue_days),
            })),
            aging_analysis: agingAnalysis.rows.map((a) => ({
                age_bucket: a.age_bucket,
                count: parseInt(a.count),
                amount: parseFloat(a.amount),
            })),
            top_customers: overdueCustomers.rows.map((c) => ({
                id: c.id,
                name: `${c.first_name} ${c.last_name}`,
                phone: c.phone,
                overdue_count: parseInt(c.overdue_count),
                total_overdue: parseFloat(c.total_overdue),
                max_overdue_days: parseInt(c.max_overdue_days),
            })),
            overdue_dues: overdueDues.rows.map((d) => ({
                ...d,
                original_amount: parseFloat(d.original_amount),
                current_balance: parseFloat(d.current_balance),
                late_fee: parseFloat(d.late_fee),
                customer_name: `${d.first_name} ${d.last_name}`,
            })),
        };
    }

    // ========================================
    // COLLECTION REPORT (S-RPT-008)
    // ========================================

    /**
     * Get collection report
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Collection report
     */
    async getCollectionReport(shopId, options = {}) {
        const {startDate, endDate} = options;

        let dateFilter = "";
        const params = [shopId];

        if (startDate && endDate) {
            dateFilter = `AND p.created_at >= $2 AND p.created_at <= $3`;
            params.push(startDate, endDate);
        }

        // Collection summary
        const collectionSummary = await db.result(
            `SELECT 
        COUNT(*) as total_payments,
        COALESCE(SUM(amount), 0) as total_collected,
        COUNT(DISTINCT user_id) as unique_customers,
        COALESCE(AVG(amount), 0) as avg_payment,
        MAX(amount) as max_payment,
        MIN(amount) as min_payment
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}`,
            params,
        );

        // By payment method
        const byMethod = await db.result(
            `SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(amount) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY payment_method
      ORDER BY amount DESC`,
            params,
        );

        // Collection rate
        const collectionRate = await db.result(
            `SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}) as collected,
        (SELECT COALESCE(SUM(original_amount), 0) FROM dues WHERE shop_id = $1 ${
            startDate ? `AND created_at >= $2 AND created_at <= $3` : ""
        }) as due_created
      `,
            params,
        );

        // Daily collection trend
        const dailyTrend = await db.result(
            `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(amount) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30`,
            params,
        );

        // Top collectors (if staff exist)
        const topCollectors = await db.result(
            `SELECT 
        marked_by,
        COUNT(*) as collections,
        SUM(amount) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY marked_by
      ORDER BY total_collected DESC
      LIMIT 10`,
            params,
        );

        const summary = collectionSummary.rows[0];
        const rate = collectionRate.rows[0];
        const collectedAmount = parseFloat(rate.collected) || 0;
        const dueAmount = parseFloat(rate.due_created) || 0;

        return {
            summary: {
                total_payments: parseInt(summary.total_payments) || 0,
                total_collected: parseFloat(summary.total_collected) || 0,
                unique_customers: parseInt(summary.unique_customers) || 0,
                avg_payment: parseFloat(summary.avg_payment) || 0,
                max_payment: parseFloat(summary.max_payment) || 0,
                min_payment: parseFloat(summary.min_payment) || 0,
            },
            collection_rate: {
                collected: collectedAmount,
                due_created: dueAmount,
                rate_percentage:
                    dueAmount > 0
                        ? ((collectedAmount / dueAmount) * 100).toFixed(2)
                        : 0,
            },
            by_payment_method: byMethod.rows.map((m) => ({
                method: m.payment_method,
                count: parseInt(m.count),
                amount: parseFloat(m.amount),
            })),
            daily_trend: dailyTrend.rows.map((d) => ({
                date: d.date,
                count: parseInt(d.count),
                amount: parseFloat(d.amount),
            })),
            top_collectors: topCollectors.rows.map((c) => ({
                type: c.marked_by,
                collections: parseInt(c.collections),
                total_collected: parseFloat(c.total_collected),
            })),
        };
    }

    // ========================================
    // TRENDING ITEMS (S-RPT-010)
    // ========================================

    /**
     * Get trending items report
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Trending items
     */
    async getTrendingItems(shopId, options = {}) {
        const {days = 30, limit = 20} = options;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Top selling products (from POS)
        const topSellingPos = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code, p.barcode, p.selling_price,
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue,
        COUNT(DISTINCT ps.id) as transaction_count
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      WHERE ps.shop_id = $1 AND ps.sale_status = 'COMPLETED' AND ps.created_at >= $2
      GROUP BY p.id
      ORDER BY quantity_sold DESC
      LIMIT $3`,
            [shopId, startDate.toISOString(), limit],
        );

        // Top products in dues
        const topInDues = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code,
        SUM(si.quantity) as quantity_on_credit,
        SUM(si.total_price) as credit_amount,
        COUNT(DISTINCT d.id) as due_count
      FROM sale_items si
      JOIN dues d ON d.sale_id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE d.shop_id = $1 AND d.created_at >= $2
      GROUP BY p.id
      ORDER BY quantity_on_credit DESC
      LIMIT $3`,
            [shopId, startDate.toISOString(), limit],
        );

        // Revenue by category
        const byCategory = await db.result(
            `SELECT 
        pc.id, pc.category_name,
        SUM(psi.total_price) as revenue,
        SUM(psi.quantity) as quantity_sold
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      WHERE ps.shop_id = $1 AND ps.sale_status = 'COMPLETED' AND ps.created_at >= $2
      GROUP BY pc.id, pc.category_name
      ORDER BY revenue DESC
      LIMIT 10`,
            [shopId, startDate.toISOString()],
        );

        // Slow moving products
        const slowMoving = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code, p.selling_price,
        COALESCE(i.stock_quantity, 0) as stock,
        COALESCE(sales.quantity_sold, 0) as quantity_sold
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      LEFT JOIN (
        SELECT psi.product_id, SUM(psi.quantity) as quantity_sold
        FROM sale_items psi
        JOIN sales ps ON ps.id = psi.sale_id
        WHERE ps.shop_id = $1 AND ps.created_at >= $2
        GROUP BY psi.product_id
      ) sales ON sales.product_id = p.id
      WHERE p.shop_id = $1 AND p.is_active = true
      ORDER BY COALESCE(sales.quantity_sold, 0) ASC
      LIMIT $3`,
            [shopId, startDate.toISOString(), limit],
        );

        return {
            period_days: days,
            top_selling: topSellingPos.rows.map((p) => ({
                ...p,
                selling_price: parseFloat(p.selling_price),
                quantity_sold: parseInt(p.quantity_sold),
                revenue: parseFloat(p.revenue),
                transaction_count: parseInt(p.transaction_count),
            })),
            top_in_credit: topInDues.rows.map((p) => ({
                ...p,
                quantity_on_credit: parseInt(p.quantity_on_credit),
                credit_amount: parseFloat(p.credit_amount),
                due_count: parseInt(p.due_count),
            })),
            by_category: byCategory.rows.map((c) => ({
                id: c.id,
                category_name: c.category_name || "Uncategorized",
                revenue: parseFloat(c.revenue),
                quantity_sold: parseInt(c.quantity_sold),
            })),
            slow_moving: slowMoving.rows.map((p) => ({
                ...p,
                selling_price: parseFloat(p.selling_price),
                stock: parseInt(p.stock),
                quantity_sold: parseInt(p.quantity_sold),
            })),
        };
    }

    // ========================================
    // EXPORT DATA (S-RPT-009)
    // ========================================

    /**
     * Export report data
     * @param {string} shopId - Shop UUID
     * @param {string} reportType - Type of report
     * @param {Object} options - Export options
     * @returns {Object} Export data
     */
    async exportData(shopId, reportType, options = {}) {
        const {format = "json", startDate, endDate} = options;

        let data;
        let filename;

        switch (reportType) {
            case "dues":
                data = await this.exportDues(shopId, startDate, endDate);
                filename = `dues_export_${
                    new Date().toISOString().split("T")[0]
                }`;
                break;
            case "payments":
                data = await this.exportPayments(shopId, startDate, endDate);
                filename = `payments_export_${
                    new Date().toISOString().split("T")[0]
                }`;
                break;
            case "customers":
                data = await this.exportCustomers(shopId);
                filename = `customers_export_${
                    new Date().toISOString().split("T")[0]
                }`;
                break;
            case "products":
                data = await this.exportProducts(shopId);
                filename = `products_export_${
                    new Date().toISOString().split("T")[0]
                }`;
                break;
            default:
                throw new ApiError(400, "Invalid report type");
        }

        if (format === "csv") {
            return {
                filename: `${filename}.csv`,
                content: this.convertToCSV(data),
                contentType: "text/csv",
            };
        }

        return {
            filename: `${filename}.json`,
            content: JSON.stringify(data, null, 2),
            contentType: "application/json",
        };
    }

    /**
     * Export dues data
     */
    async exportDues(shopId, startDate, endDate) {
        let dateFilter = "";
        const params = [shopId];

        if (startDate && endDate) {
            dateFilter = `AND d.created_at >= $2 AND d.created_at <= $3`;
            params.push(startDate, endDate);
        }

        const result = await db.result(
            `SELECT 
        d.due_code, d.original_amount, d.current_balance, d.late_fee,
        d.due_date, d.status, d.is_overdue, d.overdue_days,
        d.created_at, d.paid_at,
        u.first_name || ' ' || u.last_name as customer_name,
        u.phone as customer_phone
      FROM dues d
      JOIN users u ON u.id = d.user_id
      WHERE d.shop_id = $1 ${dateFilter}
      ORDER BY d.created_at DESC`,
            params,
        );

        return result.rows;
    }

    /**
     * Export payments data
     */
    async exportPayments(shopId, startDate, endDate) {
        let dateFilter = "";
        const params = [shopId];

        if (startDate && endDate) {
            dateFilter = `AND p.created_at >= $2 AND p.created_at <= $3`;
            params.push(startDate, endDate);
        }

        const result = await db.result(
            `SELECT 
        p.payment_code, p.amount, p.payment_method, p.payment_type,
        p.status, p.created_at, p.receipt_number,
        d.due_code,
        u.first_name || ' ' || u.last_name as customer_name,
        u.phone as customer_phone
      FROM payments p
      JOIN dues d ON d.id = p.due_id
      JOIN users u ON u.id = p.user_id
      WHERE p.shop_id = $1 ${dateFilter}
      ORDER BY p.created_at DESC`,
            params,
        );

        return result.rows;
    }

    /**
     * Export customers data
     */
    async exportCustomers(shopId) {
        const result = await db.result(
            `SELECT 
        u.first_name, u.last_name, u.phone, u.email,
        sc.status, sc.custom_credit_limit, sc.created_at,
        COALESCE(stats.total_dues, 0) as total_dues,
        COALESCE(stats.total_paid, 0) as total_paid,
        COALESCE(stats.outstanding, 0) as outstanding
      FROM shop_customers sc
      JOIN users u ON u.id = sc.user_id
      LEFT JOIN (
        SELECT 
          user_id,
          COUNT(DISTINCT d.id) as total_dues,
          COALESCE(SUM(p.amount), 0) as total_paid,
          COALESCE(SUM(d.current_balance) FILTER (WHERE d.status IN ('ACTIVE', 'PARTIALLY_PAID')), 0) as outstanding
        FROM dues d
        LEFT JOIN payments p ON p.due_id = d.id AND p.status = 'COMPLETED'
        WHERE d.shop_id = $1
        GROUP BY user_id
      ) stats ON stats.user_id = sc.user_id
      WHERE sc.shop_id = $1
      ORDER BY sc.created_at DESC`,
            [shopId],
        );

        return result.rows;
    }

    /**
     * Export products data
     */
    async exportProducts(shopId) {
        const result = await db.result(
            `SELECT 
        p.product_code, p.product_name, p.sku, p.barcode,
        p.cost_price, p.selling_price, p.unit, p.is_active,
        pc.category_name,
        COALESCE(i.stock_quantity, 0) as stock_quantity,
        p.created_at
      FROM products p
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      LEFT JOIN inventory i ON i.product_id = p.id AND i.variant_id IS NULL
      WHERE p.shop_id = $1
      ORDER BY p.product_name`,
            [shopId],
        );

        return result.rows;
    }

    /**
     * Convert data to CSV format
     */
    convertToCSV(data) {
        if (!data || data.length === 0) {
            return "";
        }

        const headers = Object.keys(data[0]);
        const csvRows = [headers.join(",")];

        for (const row of data) {
            const values = headers.map((header) => {
                const val = row[header];
                if (val === null || val === undefined) return "";
                if (typeof val === "string" && val.includes(",")) {
                    return `"${val.replace(/"/g, '""')}"`;
                }
                return val;
            });
            csvRows.push(values.join(","));
        }

        return csvRows.join("\n");
    }

    // ========================================
    // PRO+ FEATURES - ADVANCED ANALYTICS
    // ========================================

    /**
     * Get advanced analytics with deeper insights
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Advanced analytics data
     */
    async getAdvancedAnalytics(shopId, options = {}) {
        const {startDate, endDate, granularity = "daily"} = options;

        const dateFilter =
            startDate && endDate
                ? `AND created_at BETWEEN '${startDate}' AND '${endDate}'`
                : `AND created_at >= CURRENT_DATE - INTERVAL '30 days'`;

        // Revenue trends
        const revenueTrends = await db.result(
            `SELECT 
        DATE_TRUNC('${granularity}', ps.created_at) as period,
        COUNT(DISTINCT ps.id) as transaction_count,
        COALESCE(SUM(ps.total_amount), 0) as revenue,
        COALESCE(AVG(ps.total_amount), 0) as avg_transaction_value,
        COUNT(DISTINCT ps.user_id) as unique_customers
      FROM sales ps
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.sale_type = 'POS'
        ${dateFilter}
      GROUP BY DATE_TRUNC('${granularity}', ps.created_at)
      ORDER BY period DESC`,
            [shopId],
        );

        // Payment method analysis
        const paymentMethodAnalysis = await db.result(
            `SELECT 
        payment_method,
        COUNT(*) as transaction_count,
        COALESCE(SUM(total_amount), 0) as total_amount,
        ROUND(COUNT(*) * 100.0 / NULLIF(SUM(COUNT(*)) OVER(), 0), 2) as percentage
      FROM sales
      WHERE shop_id = $1 
        AND sale_status = 'COMPLETED'
        AND sale_type = 'POS'
        ${dateFilter}
      GROUP BY payment_method
      ORDER BY total_amount DESC`,
            [shopId],
        );

        // Hour-wise sales pattern
        const hourlyPattern = await db.result(
            `SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as transaction_count,
        COALESCE(SUM(total_amount), 0) as revenue
      FROM sales
      WHERE shop_id = $1 
        AND sale_status = 'COMPLETED'
        AND sale_type = 'POS'
        ${dateFilter}
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour`,
            [shopId],
        );

        // Day-of-week pattern
        const dailyPattern = await db.result(
            `SELECT 
        EXTRACT(DOW FROM created_at) as day_of_week,
        TO_CHAR(created_at, 'Day') as day_name,
        COUNT(*) as transaction_count,
        COALESCE(SUM(total_amount), 0) as revenue
      FROM sales
      WHERE shop_id = $1 
        AND sale_status = 'COMPLETED'
        AND sale_type = 'POS'
        ${dateFilter}
      GROUP BY EXTRACT(DOW FROM created_at), TO_CHAR(created_at, 'Day')
      ORDER BY day_of_week`,
            [shopId],
        );

        // Credit vs cash ratio
        const creditCashRatio = await db.result(
            `SELECT 
        COALESCE(SUM(CASE WHEN payment_method = 'CREDIT' THEN total_amount ELSE 0 END), 0) as credit_sales,
        COALESCE(SUM(CASE WHEN payment_method != 'CREDIT' THEN total_amount ELSE 0 END), 0) as cash_sales,
        COALESCE(SUM(total_amount), 0) as total_sales
      FROM sales
      WHERE shop_id = $1 
        AND sale_status = 'COMPLETED'
        AND sale_type = 'POS'
        ${dateFilter}`,
            [shopId],
        );

        return {
            revenue_trends: revenueTrends.rows,
            payment_methods: paymentMethodAnalysis.rows,
            hourly_pattern: hourlyPattern.rows,
            daily_pattern: dailyPattern.rows,
            credit_cash_ratio: creditCashRatio.rows[0],
            period: {
                start_date: startDate || "Last 30 days",
                end_date: endDate || new Date().toISOString(),
                granularity,
            },
        };
    }

    /**
     * Get sales insights with recommendations
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Sales insights
     */
    async getSalesInsights(shopId, options = {}) {
        const {days = 30} = options;

        // Top selling products
        const topProducts = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code, p.selling_price,
        SUM(psi.quantity) as total_sold,
        SUM(psi.total_price) as total_revenue,
        ROUND(SUM(psi.quantity) * 100.0 / NULLIF(SUM(SUM(psi.quantity)) OVER(), 0), 2) as market_share
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.created_at >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY p.id, p.product_name, p.product_code, p.selling_price
      ORDER BY total_revenue DESC
      LIMIT 10`,
            [shopId],
        );

        // Slow moving products
        const slowMoving = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code,
        COALESCE(i.stock_quantity, 0) as current_stock,
        COALESCE(sold.qty, 0) as sold_last_period,
        CASE 
          WHEN COALESCE(sold.qty, 0) = 0 THEN 'NO_SALES'
          ELSE 'LOW_SALES'
        END as status
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id AND i.variant_id IS NULL
      LEFT JOIN (
        SELECT psi.product_id, SUM(psi.quantity) as qty
        FROM sale_items psi
        JOIN sales ps ON ps.id = psi.sale_id
        WHERE ps.shop_id = $1 
          AND ps.sale_status = 'COMPLETED'
          AND ps.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY psi.product_id
      ) sold ON sold.product_id = p.id
      WHERE p.shop_id = $1 
        AND p.is_active = true
        AND COALESCE(i.stock_quantity, 0) > 0
      ORDER BY COALESCE(sold.qty, 0) ASC
      LIMIT 10`,
            [shopId],
        );

        // Best customers
        const bestCustomers = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.phone,
        COUNT(DISTINCT ps.id) as purchase_count,
        COALESCE(SUM(ps.total_amount), 0) as total_spent,
        MAX(ps.created_at) as last_purchase
      FROM sales ps
      JOIN users u ON u.id = ps.user_id
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.sale_type = 'POS'
        AND ps.created_at >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY u.id, u.first_name, u.last_name, u.phone
      ORDER BY total_spent DESC
      LIMIT 10`,
            [shopId],
        );

        // Generate insights/recommendations
        const insights = [];

        if (topProducts.rows.length > 0) {
            const topProduct = topProducts.rows[0];
            insights.push({
                type: "TOP_PERFORMER",
                title: "Top Performer",
                message: `${topProduct.product_name} is your best seller with ৳${topProduct.total_revenue} revenue`,
                action: "Consider stocking more of this item",
            });
        }

        if (slowMoving.rows.length > 0) {
            insights.push({
                type: "SLOW_MOVING",
                title: "Slow Moving Stock",
                message: `${slowMoving.rows.length} products have low/no sales in the last ${days} days`,
                action: "Consider running promotions or discounts",
            });
        }

        return {
            top_products: topProducts.rows,
            slow_moving: slowMoving.rows,
            best_customers: bestCustomers.rows,
            insights,
            period_days: days,
        };
    }

    /**
     * Get demand forecasting predictions
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Query options
     * @returns {Object} Demand forecast
     */
    async getDemandForecast(shopId, options = {}) {
        const {productId, days = 30, forecastDays = 7} = options;

        // Historical sales data
        const historicalQuery = productId
            ? `AND psi.product_id = '${productId}'`
            : "";

        const historicalSales = await db.result(
            `SELECT 
        DATE(ps.created_at) as sale_date,
        ${productId ? "psi.product_id," : ""}
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        ${historicalQuery}
      GROUP BY DATE(ps.created_at) ${productId ? ", psi.product_id" : ""}
      ORDER BY sale_date`,
            [shopId],
        );

        // Calculate simple moving average for forecast
        const salesData = historicalSales.rows;
        const avgDailySales =
            salesData.length > 0
                ? salesData.reduce(
                      (sum, row) => sum + parseFloat(row.quantity_sold || 0),
                      0,
                  ) / salesData.length
                : 0;

        const avgDailyRevenue =
            salesData.length > 0
                ? salesData.reduce(
                      (sum, row) => sum + parseFloat(row.revenue || 0),
                      0,
                  ) / salesData.length
                : 0;

        // Calculate trend (simple linear regression slope)
        let trend = 0;
        if (salesData.length >= 7) {
            const n = salesData.length;
            const xSum = (n * (n + 1)) / 2;
            const ySum = salesData.reduce(
                (sum, row) => sum + parseFloat(row.quantity_sold || 0),
                0,
            );
            const xySum = salesData.reduce(
                (sum, row, i) =>
                    sum + (i + 1) * parseFloat(row.quantity_sold || 0),
                0,
            );
            const x2Sum = (n * (n + 1) * (2 * n + 1)) / 6;
            trend = (n * xySum - xSum * ySum) / (n * x2Sum - xSum * xSum);
        }

        // Generate forecast
        const forecast = [];
        for (let i = 1; i <= forecastDays; i++) {
            const forecastDate = new Date();
            forecastDate.setDate(forecastDate.getDate() + i);

            const predictedQty = Math.max(
                0,
                Math.round(avgDailySales + trend * i),
            );
            const predictedRevenue = Math.max(
                0,
                Math.round(
                    avgDailyRevenue +
                        trend * i * (avgDailyRevenue / avgDailySales || 0),
                ),
            );

            forecast.push({
                date: forecastDate.toISOString().split("T")[0],
                predicted_quantity: predictedQty,
                predicted_revenue: predictedRevenue,
                confidence:
                    trend > 0 ? "GROWING" : trend < 0 ? "DECLINING" : "STABLE",
            });
        }

        // Reorder recommendations
        const reorderRecommendations = await db.result(
            `SELECT 
        p.id, p.product_name, p.product_code,
        COALESCE(i.stock_quantity, 0) as current_stock,
        COALESCE(sold.daily_avg, 0) as avg_daily_sales,
        CASE 
          WHEN COALESCE(sold.daily_avg, 0) > 0 
          THEN ROUND(COALESCE(i.stock_quantity, 0) / sold.daily_avg)
          ELSE 999
        END as days_of_stock,
        p.low_stock_threshold
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id AND i.variant_id IS NULL
      LEFT JOIN (
        SELECT psi.product_id, 
               SUM(psi.quantity) / ${days}::numeric as daily_avg
        FROM sale_items psi
        JOIN sales ps ON ps.id = psi.sale_id
        WHERE ps.shop_id = $1 
          AND ps.sale_status = 'COMPLETED'
          AND ps.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY psi.product_id
      ) sold ON sold.product_id = p.id
      WHERE p.shop_id = $1 
        AND p.is_active = true
        AND p.track_inventory = true
        AND COALESCE(i.stock_quantity, 0) <= COALESCE(p.low_stock_threshold, 10) * 2
      ORDER BY CASE 
        WHEN COALESCE(sold.daily_avg, 0) > 0 
        THEN COALESCE(i.stock_quantity, 0) / sold.daily_avg
        ELSE 999
      END ASC
      LIMIT 10`,
            [shopId],
        );

        return {
            historical_sales: salesData,
            statistics: {
                avg_daily_sales: Math.round(avgDailySales * 100) / 100,
                avg_daily_revenue: Math.round(avgDailyRevenue * 100) / 100,
                trend:
                    trend > 0.1
                        ? "GROWING"
                        : trend < -0.1
                          ? "DECLINING"
                          : "STABLE",
                trend_value: Math.round(trend * 100) / 100,
            },
            forecast,
            reorder_recommendations: reorderRecommendations.rows,
            period: {
                historical_days: days,
                forecast_days: forecastDays,
            },
        };
    }

    /**
     * Get area demand insights based on customer locations
     * @param {string} shopId - Shop UUID
     * @returns {Object} Area demand data
     */
    async getAreaDemandInsights(shopId) {
        // Sales by customer area/district
        const areaSales = await db.result(
            `SELECT 
        COALESCE(u.district, 'Unknown') as area,
        COUNT(DISTINCT ps.id) as transaction_count,
        COUNT(DISTINCT ps.user_id) as customer_count,
        COALESCE(SUM(ps.total_amount), 0) as total_revenue,
        ROUND(AVG(ps.total_amount), 2) as avg_order_value
      FROM sales ps
      JOIN users u ON u.id = ps.user_id
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.sale_type = 'POS'
        AND ps.created_at >= CURRENT_DATE - INTERVAL '90 days'
      GROUP BY COALESCE(u.district, 'Unknown')
      ORDER BY total_revenue DESC`,
            [shopId],
        );

        // Popular products by area
        const productsByArea = await db.result(
            `SELECT 
        COALESCE(u.district, 'Unknown') as area,
        p.product_name,
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue
      FROM sale_items psi
      JOIN sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      JOIN users u ON u.id = ps.user_id
      WHERE ps.shop_id = $1 
        AND ps.sale_status = 'COMPLETED'
        AND ps.sale_type = 'POS'
        AND ps.created_at >= CURRENT_DATE - INTERVAL '90 days'
      GROUP BY COALESCE(u.district, 'Unknown'), p.product_name
      ORDER BY area, revenue DESC`,
            [shopId],
        );

        // Group products by area
        const productsByAreaGrouped = {};
        productsByArea.rows.forEach((row) => {
            if (!productsByAreaGrouped[row.area]) {
                productsByAreaGrouped[row.area] = [];
            }
            if (productsByAreaGrouped[row.area].length < 5) {
                productsByAreaGrouped[row.area].push({
                    product_name: row.product_name,
                    quantity_sold: row.quantity_sold,
                    revenue: row.revenue,
                });
            }
        });

        return {
            area_sales: areaSales.rows,
            top_products_by_area: productsByAreaGrouped,
            summary: {
                total_areas: areaSales.rows.length,
                top_area: areaSales.rows[0]?.area || "N/A",
                top_area_revenue: areaSales.rows[0]?.total_revenue || 0,
            },
        };
    }

    /**
     * Get customer behavior patterns
     * @param {string} shopId - Shop UUID
     * @returns {Object} Customer behavior data
     */
    async getCustomerBehaviorPatterns(shopId) {
        // Purchase frequency distribution
        const frequencyDistribution = await db.result(
            `WITH customer_purchases AS (
        SELECT 
          user_id,
          COUNT(*) as purchase_count,
          SUM(total_amount) as total_spent,
          AVG(total_amount) as avg_order_value,
          MAX(created_at) as last_purchase,
          MIN(created_at) as first_purchase
        FROM sales
        WHERE shop_id = $1 
          AND sale_status = 'COMPLETED'
          AND sale_type = 'POS'
          AND created_at >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY user_id
      )
      SELECT 
        CASE 
          WHEN purchase_count = 1 THEN 'One-time'
          WHEN purchase_count BETWEEN 2 AND 3 THEN 'Occasional (2-3)'
          WHEN purchase_count BETWEEN 4 AND 6 THEN 'Regular (4-6)'
          WHEN purchase_count BETWEEN 7 AND 10 THEN 'Frequent (7-10)'
          ELSE 'Loyal (10+)'
        END as customer_segment,
        COUNT(*) as customer_count,
        ROUND(AVG(total_spent), 2) as avg_lifetime_value,
        ROUND(AVG(avg_order_value), 2) as avg_order_value
      FROM customer_purchases
      GROUP BY CASE 
        WHEN purchase_count = 1 THEN 'One-time'
        WHEN purchase_count BETWEEN 2 AND 3 THEN 'Occasional (2-3)'
        WHEN purchase_count BETWEEN 4 AND 6 THEN 'Regular (4-6)'
        WHEN purchase_count BETWEEN 7 AND 10 THEN 'Frequent (7-10)'
        ELSE 'Loyal (10+)'
      END
      ORDER BY avg_lifetime_value DESC`,
            [shopId],
        );

        // Repeat purchase rate
        const repeatRate = await db.result(
            `WITH customer_counts AS (
        SELECT user_id, COUNT(*) as purchases
        FROM sales
        WHERE shop_id = $1 
          AND sale_status = 'COMPLETED'
          AND sale_type = 'POS'
          AND created_at >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY user_id
      )
      SELECT 
        COUNT(*) as total_customers,
        COUNT(*) FILTER (WHERE purchases > 1) as repeat_customers,
        ROUND(COUNT(*) FILTER (WHERE purchases > 1) * 100.0 / NULLIF(COUNT(*), 0), 2) as repeat_rate
      FROM customer_counts`,
            [shopId],
        );

        // Churn risk (customers who haven't purchased recently)
        const churnRisk = await db.result(
            `SELECT 
        u.id, u.first_name, u.last_name, u.phone,
        MAX(ps.created_at) as last_purchase,
        COUNT(*) as total_purchases,
        COALESCE(SUM(ps.total_amount), 0) as lifetime_value,
        EXTRACT(DAY FROM NOW() - MAX(ps.created_at)) as days_since_purchase
      FROM users u
      JOIN sales ps ON ps.user_id = u.id AND ps.shop_id = $1
      WHERE ps.sale_status = 'COMPLETED'
        AND ps.sale_type = 'POS'
      GROUP BY u.id, u.first_name, u.last_name, u.phone
      HAVING MAX(ps.created_at) < CURRENT_DATE - INTERVAL '30 days'
        AND COUNT(*) >= 2
      ORDER BY lifetime_value DESC
      LIMIT 20`,
            [shopId],
        );

        // Average time between purchases
        const avgTimeBetweenPurchases = await db.result(
            `WITH purchase_gaps AS (
        SELECT 
          user_id,
          created_at,
          LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) as prev_purchase
        FROM sales
        WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND sale_type = 'POS'
      )
      SELECT 
        ROUND(AVG(EXTRACT(DAY FROM created_at - prev_purchase)), 1) as avg_days_between_purchases
      FROM purchase_gaps
      WHERE prev_purchase IS NOT NULL`,
            [shopId],
        );

        return {
            frequency_distribution: frequencyDistribution.rows,
            repeat_rate: repeatRate.rows[0],
            churn_risk_customers: churnRisk.rows,
            avg_days_between_purchases:
                avgTimeBetweenPurchases.rows[0]?.avg_days_between_purchases ||
                0,
            insights: {
                total_segments: frequencyDistribution.rows.length,
                high_value_segment:
                    frequencyDistribution.rows[0]?.customer_segment || "N/A",
            },
        };
    }

    // ========================================
    // ENTERPRISE FEATURES
    // ========================================

    /**
     * Get competitor trends analysis (mock data for now)
     * @param {string} shopId - Shop UUID
     * @returns {Object} Competitor trends
     */
    async getCompetitorTrends(shopId) {
        // Get shop's own performance for comparison
        const shopPerformance = await db.result(
            `SELECT 
        COUNT(*) as total_transactions,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        ROUND(AVG(total_amount), 2) as avg_order_value
      FROM sales
      WHERE shop_id = $1 
        AND sale_status = 'COMPLETED'
        AND sale_type = 'POS'
        AND created_at >= CURRENT_DATE - INTERVAL '30 days'`,
            [shopId],
        );

        // Get shop category
        const shopInfo = await db.result(
            `SELECT shop_name, business_type, district 
       FROM shops WHERE id = $1`,
            [shopId],
        );

        // Industry benchmarks (simulated based on business type)
        const benchmarks = {
            avg_order_value: 500,
            daily_transactions: 25,
            monthly_growth_rate: 5,
            customer_retention_rate: 40,
        };

        // Calculate shop's position vs benchmark
        const shop = shopPerformance.rows[0];
        const comparison = {
            avg_order_value: {
                shop: parseFloat(shop.avg_order_value) || 0,
                benchmark: benchmarks.avg_order_value,
                status:
                    (parseFloat(shop.avg_order_value) || 0) >=
                    benchmarks.avg_order_value
                        ? "ABOVE"
                        : "BELOW",
            },
            daily_transactions: {
                shop: Math.round(shop.total_transactions / 30) || 0,
                benchmark: benchmarks.daily_transactions,
                status:
                    shop.total_transactions / 30 >=
                    benchmarks.daily_transactions
                        ? "ABOVE"
                        : "BELOW",
            },
        };

        return {
            shop_info: shopInfo.rows[0],
            your_performance: shop,
            industry_benchmarks: benchmarks,
            comparison,
            recommendations: [
                {
                    area: "Average Order Value",
                    current: comparison.avg_order_value.shop,
                    target: benchmarks.avg_order_value,
                    suggestion:
                        comparison.avg_order_value.status === "BELOW"
                            ? "Consider upselling or product bundling"
                            : "Great job! Maintain current pricing strategy",
                },
                {
                    area: "Daily Transactions",
                    current: comparison.daily_transactions.shop,
                    target: benchmarks.daily_transactions,
                    suggestion:
                        comparison.daily_transactions.status === "BELOW"
                            ? "Focus on customer acquisition and marketing"
                            : "Excellent traffic! Consider capacity expansion",
                },
            ],
        };
    }

    /**
     * Create custom report template
     * @param {string} shopId - Shop UUID
     * @param {Object} reportConfig - Report configuration
     * @returns {Object} Created report template
     */
    async createCustomReport(shopId, reportConfig) {
        const {name, description, metrics, filters, schedule} = reportConfig;

        // custom_report_templates table has been dropped — return a mock response
        return {
            id: null,
            shop_id: shopId,
            name,
            description,
            metrics: JSON.stringify(metrics),
            filters: JSON.stringify(filters),
            schedule: schedule || null,
            is_active: true,
            created_at: new Date().toISOString(),
        };
    }

    /**
     * Get custom report templates
     * @param {string} shopId - Shop UUID
     * @returns {Array} Custom report templates
     */
    async getCustomReports(shopId) {
        // custom_report_templates table has been dropped — return empty results
        return [];
    }

    /**
     * Generate custom report from template
     * @param {string} shopId - Shop UUID
     * @param {string} templateId - Template UUID
     * @param {Object} options - Runtime options
     * @returns {Object} Generated report data
     */
    async generateCustomReport(shopId, templateId, options = {}) {
        // custom_report_templates table has been dropped — template lookup is no longer possible
        throw new ApiError(404, "Report template not found");

        const config = template.rows[0];
        const metrics =
            typeof config.metrics === "string"
                ? JSON.parse(config.metrics)
                : config.metrics;
        const filters =
            typeof config.filters === "string"
                ? JSON.parse(config.filters)
                : config.filters;

        const reportData = {};

        // Generate each metric
        for (const metric of metrics) {
            switch (metric) {
                case "revenue":
                    reportData.revenue = await this.getRevenueMetric(
                        shopId,
                        options,
                    );
                    break;
                case "transactions":
                    reportData.transactions = await this.getTransactionMetric(
                        shopId,
                        options,
                    );
                    break;
                case "customers":
                    reportData.customers = await this.getCustomerMetric(
                        shopId,
                        options,
                    );
                    break;
                case "products":
                    reportData.products = await this.getProductMetric(
                        shopId,
                        options,
                    );
                    break;
                case "dues":
                    reportData.dues = await this.getDuesMetric(shopId, options);
                    break;
            }
        }

        return {
            template_name: config.name,
            generated_at: new Date().toISOString(),
            filters_applied: filters,
            data: reportData,
        };
    }

    // Helper methods for custom reports
    async getRevenueMetric(shopId, options = {}) {
        const {startDate, endDate} = options;
        const dateFilter =
            startDate && endDate
                ? `AND created_at BETWEEN '${startDate}' AND '${endDate}'`
                : `AND created_at >= CURRENT_DATE - INTERVAL '30 days'`;

        const result = await db.result(
            `SELECT 
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COUNT(*) as transaction_count,
        ROUND(AVG(total_amount), 2) as avg_order_value
      FROM sales
      WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND sale_type = 'POS' ${dateFilter}`,
            [shopId],
        );
        return result.rows[0];
    }

    async getTransactionMetric(shopId, options = {}) {
        const {startDate, endDate} = options;
        const dateFilter =
            startDate && endDate
                ? `AND created_at BETWEEN '${startDate}' AND '${endDate}'`
                : `AND created_at >= CURRENT_DATE - INTERVAL '30 days'`;

        const result = await db.result(
            `SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE sale_status = 'COMPLETED') as completed,
        COUNT(*) FILTER (WHERE sale_status = 'CANCELLED') as cancelled
      FROM sales
      WHERE shop_id = $1 ${dateFilter}`,
            [shopId],
        );
        return result.rows[0];
    }

    async getCustomerMetric(shopId, options = {}) {
        const result = await db.result(
            `SELECT 
        COUNT(*) as total_customers,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as new_this_month
      FROM shop_customers
      WHERE shop_id = $1`,
            [shopId],
        );
        return result.rows[0];
    }

    async getProductMetric(shopId, options = {}) {
        const result = await db.result(
            `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE is_active = true) as active,
        COUNT(*) FILTER (WHERE track_inventory = true) as tracked
      FROM products
      WHERE shop_id = $1`,
            [shopId],
        );
        return result.rows[0];
    }

    async getDuesMetric(shopId, options = {}) {
        const result = await db.result(
            `SELECT 
        COUNT(*) as total_dues,
        COALESCE(SUM(current_balance), 0) as total_outstanding,
        COUNT(*) FILTER (WHERE is_overdue = true) as overdue_count
      FROM dues
      WHERE shop_id = $1 AND status NOT IN ('PAID', 'CANCELLED')`,
            [shopId],
        );
        return result.rows[0];
    }

    /**
     * Generate white label report
     * @param {string} shopId - Shop UUID
     * @param {string} reportType - Type of report
     * @param {Object} options - Report options
     * @returns {Object} White label report
     */
    async getWhiteLabelReport(shopId, reportType, options = {}) {
        // Get shop branding info
        const shopInfo = await db.result(
            `SELECT 
        shop_name, shop_logo, business_type, phone as shop_phone,
        address as shop_address, district, division
      FROM shops WHERE id = $1`,
            [shopId],
        );

        if (shopInfo.rows.length === 0) {
            throw new ApiError(404, "Shop not found");
        }

        const branding = shopInfo.rows[0];

        // Get the actual report data
        let reportData;
        switch (reportType) {
            case "sales":
                reportData = await this.getDailyStats(shopId, new Date());
                break;
            case "customers":
                reportData = await this.getCustomerAnalytics(shopId, options);
                break;
            case "inventory":
                reportData = await this.exportProducts(shopId);
                break;
            case "dues":
                reportData = await this.getOverdueReport(shopId);
                break;
            default:
                reportData = await this.getDashboard(shopId);
        }

        return {
            branding: {
                shop_name: branding.shop_name,
                shop_logo: branding.shop_logo,
                shop_phone: branding.shop_phone,
                shop_address: `${branding.shop_address || ""}, ${
                    branding.district || ""
                }, ${branding.division || ""}`,
                business_type: branding.business_type,
            },
            report_header: {
                title: `${
                    reportType.charAt(0).toUpperCase() + reportType.slice(1)
                } Report`,
                generated_at: new Date().toISOString(),
                generated_by: branding.shop_name,
            },
            data: reportData,
            report_footer: {
                powered_by: "Sohojogi",
                copyright: `© ${new Date().getFullYear()} ${
                    branding.shop_name
                }`,
            },
        };
    }

    /**
     * Get early access features list
     * @param {string} shopId - Shop UUID
     * @returns {Object} Early access features
     */
    async getEarlyAccessFeatures(shopId) {
        // Check if shop has early access enabled
        const subscription = await db.result(
            `SELECT sp.features
       FROM shop_subscriptions ss
       JOIN subscription_plans sp ON sp.id = ss.plan_id
       WHERE ss.shop_id = $1 AND ss.status IN ('ACTIVE', 'TRIAL')
       ORDER BY ss.created_at DESC LIMIT 1`,
            [shopId],
        );

        const features = subscription.rows[0]?.features || {};
        const hasEarlyAccess = features.early_feature_access === true;

        // List of beta features
        const betaFeatures = [
            {
                id: "ai_insights",
                name: "AI-Powered Insights",
                description: "Get AI-generated business recommendations",
                status: hasEarlyAccess ? "AVAILABLE" : "LOCKED",
                release_date: "2026-03-01",
            },
            {
                id: "voice_commands",
                name: "Voice Commands",
                description: "Control your POS with voice",
                status: hasEarlyAccess ? "AVAILABLE" : "LOCKED",
                release_date: "2026-04-01",
            },
            {
                id: "smart_pricing",
                name: "Smart Pricing",
                description: "AI-driven dynamic pricing suggestions",
                status: hasEarlyAccess ? "BETA" : "LOCKED",
                release_date: "2026-05-01",
            },
            {
                id: "predictive_inventory",
                name: "Predictive Inventory",
                description: "ML-based inventory management",
                status: hasEarlyAccess ? "BETA" : "LOCKED",
                release_date: "2026-06-01",
            },
        ];

        return {
            has_early_access: hasEarlyAccess,
            features: betaFeatures,
            enrolled_at: hasEarlyAccess ? new Date().toISOString() : null,
        };
    }

    /**
     * Get account manager info
     * @param {string} shopId - Shop UUID
     * @returns {Object} Account manager details
     */
    async getAccountManager(shopId) {
        // Check if shop has dedicated support
        const subscription = await db.result(
            `SELECT sp.features, sp.plan_code
       FROM shop_subscriptions ss
       JOIN subscription_plans sp ON sp.id = ss.plan_id
       WHERE ss.shop_id = $1 AND ss.status IN ('ACTIVE', 'TRIAL')
       ORDER BY ss.created_at DESC LIMIT 1`,
            [shopId],
        );

        const features = subscription.rows[0]?.features || {};
        const hasDedicatedSupport = features.dedicated_support === true;

        if (!hasDedicatedSupport) {
            return {
                has_account_manager: false,
                support_level: "STANDARD",
                contact: {
                    email: "support@sohojogi.com",
                    phone: "+880-1234-567890",
                    hours: "9 AM - 6 PM (Sat-Thu)",
                },
            };
        }

        // For enterprise, return dedicated account manager
        return {
            has_account_manager: true,
            support_level: "DEDICATED",
            account_manager: {
                name: "Rahim Ahmed",
                title: "Enterprise Account Manager",
                email: "rahim.ahmed@sohojogi.com",
                phone: "+880-1711-123456",
                whatsapp: "+880-1711-123456",
                availability: "Mon-Sat, 9 AM - 9 PM",
            },
            priority_support: {
                response_time: "< 1 hour",
                dedicated_line: "+880-1800-SOHOJOGI",
                escalation_email: "enterprise@sohojogi.com",
            },
            scheduled_reviews: {
                frequency: "Monthly",
                next_review: this.getNextMonthlyReviewDate(),
            },
        };
    }

    getNextMonthlyReviewDate() {
        const today = new Date();
        const nextMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            15,
        );
        return nextMonth.toISOString().split("T")[0];
    }

    // ========================================
    // PRO: Profit Margin Report
    // ========================================

    /**
     * Get profit margin analysis per product
     * Compares selling_price vs cost_price for all sold products
     * @param {string} shopId - Shop UUID
     * @param {Object} options - { days, page, limit }
     * @returns {Object} Profit margins per product + summary
     */
    async getProfitMarginReport(shopId, options = {}) {
        const {days = 30, page = 1, limit = 20} = options;
        const offset = (page - 1) * limit;

        // Per-product profit margins
        const [products, summary, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    p.id, p.product_name, p.product_code,
                    p.cost_price, p.selling_price,
                    COALESCE(p.selling_price, 0) - COALESCE(p.cost_price, 0) as unit_margin,
                    CASE WHEN COALESCE(p.selling_price, 0) > 0 
                        THEN ROUND(((COALESCE(p.selling_price, 0) - COALESCE(p.cost_price, 0)) / p.selling_price * 100), 2)
                        ELSE 0 END as margin_percentage,
                    COALESCE(SUM(si.quantity), 0) as total_sold,
                    COALESCE(SUM(si.total_price), 0) as total_revenue,
                    COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_cost,
                    COALESCE(SUM(si.total_price), 0) - COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_profit
                FROM products p
                LEFT JOIN sale_items si ON si.product_id = p.id
                LEFT JOIN sales s ON s.id = si.sale_id 
                    AND s.sale_status = 'COMPLETED'
                    AND s.created_at >= CURRENT_DATE - INTERVAL '${days} days'
                WHERE p.shop_id = $1 AND p.is_active = true
                GROUP BY p.id, p.product_name, p.product_code, p.cost_price, p.selling_price
                ORDER BY total_profit DESC
                LIMIT $2 OFFSET $3`,
                [shopId, limit, offset],
            ),

            // Overall summary
            db.one(
                `SELECT 
                    COALESCE(SUM(si.total_price), 0) as total_revenue,
                    COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_cost,
                    COALESCE(SUM(si.total_price), 0) - COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_profit,
                    CASE WHEN COALESCE(SUM(si.total_price), 0) > 0
                        THEN ROUND(((SUM(si.total_price) - SUM(si.quantity * COALESCE(p.cost_price, 0))) / SUM(si.total_price) * 100), 2)
                        ELSE 0 END as overall_margin_pct
                FROM sale_items si
                INNER JOIN sales s ON s.id = si.sale_id
                INNER JOIN products p ON p.id = si.product_id
                WHERE s.shop_id = $1 
                    AND s.sale_status = 'COMPLETED'
                    AND s.created_at >= CURRENT_DATE - INTERVAL '${days} days'`,
                [shopId],
            ),

            db.one(
                `SELECT COUNT(DISTINCT p.id) as total
                FROM products p
                WHERE p.shop_id = $1 AND p.is_active = true`,
                [shopId],
            ),
        ]);

        return {
            summary: {
                total_revenue: parseFloat(summary.total_revenue),
                total_cost: parseFloat(summary.total_cost),
                total_profit: parseFloat(summary.total_profit),
                overall_margin_percentage: parseFloat(
                    summary.overall_margin_pct,
                ),
                period_days: days,
            },
            products: products.map((p) => ({
                id: p.id,
                product_name: p.product_name,
                product_code: p.product_code,
                cost_price: parseFloat(p.cost_price || 0),
                selling_price: parseFloat(p.selling_price || 0),
                unit_margin: parseFloat(p.unit_margin),
                margin_percentage: parseFloat(p.margin_percentage),
                total_sold: parseInt(p.total_sold),
                total_revenue: parseFloat(p.total_revenue),
                total_cost: parseFloat(p.total_cost),
                total_profit: parseFloat(p.total_profit),
            })),
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    // ========================================
    // PRO: Customer Retention Analytics
    // ========================================

    /**
     * Get customer retention metrics
     * Compares new vs returning customers, calculates retention rates
     * @param {string} shopId - Shop UUID
     * @param {Object} options - { days }
     * @returns {Object} Retention metrics
     */
    async getCustomerRetentionReport(shopId, options = {}) {
        const {days = 30} = options;

        const [retentionData, cohortData, topRetained] = await Promise.all([
            // New vs returning customers in the period
            db.one(
                `WITH period_customers AS (
                    SELECT DISTINCT user_id
                    FROM sales
                    WHERE shop_id = $1 
                        AND sale_status = 'COMPLETED'
                        AND created_at >= CURRENT_DATE - INTERVAL '${days} days'
                        AND user_id IS NOT NULL
                ),
                first_purchase AS (
                    SELECT user_id, MIN(created_at) as first_visit
                    FROM sales
                    WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND user_id IS NOT NULL
                    GROUP BY user_id
                )
                SELECT 
                    COUNT(DISTINCT pc.user_id) as total_customers,
                    COUNT(DISTINCT pc.user_id) FILTER (
                        WHERE fp.first_visit >= CURRENT_DATE - INTERVAL '${days} days'
                    ) as new_customers,
                    COUNT(DISTINCT pc.user_id) FILTER (
                        WHERE fp.first_visit < CURRENT_DATE - INTERVAL '${days} days'
                    ) as returning_customers
                FROM period_customers pc
                INNER JOIN first_purchase fp ON fp.user_id = pc.user_id`,
                [shopId],
            ),

            // Monthly retention cohorts (last 6 months)
            db.manyOrNone(
                `WITH monthly_cohort AS (
                    SELECT 
                        user_id,
                        DATE_TRUNC('month', MIN(created_at)) as cohort_month
                    FROM sales
                    WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND user_id IS NOT NULL
                    GROUP BY user_id
                ),
                activity AS (
                    SELECT DISTINCT
                        user_id,
                        DATE_TRUNC('month', created_at) as activity_month
                    FROM sales
                    WHERE shop_id = $1 AND sale_status = 'COMPLETED' AND user_id IS NOT NULL
                )
                SELECT 
                    TO_CHAR(mc.cohort_month, 'Mon YYYY') as cohort,
                    COUNT(DISTINCT mc.user_id) as cohort_size,
                    COUNT(DISTINCT a.user_id) FILTER (
                        WHERE a.activity_month >= CURRENT_DATE - INTERVAL '${days} days'
                    ) as still_active
                FROM monthly_cohort mc
                LEFT JOIN activity a ON a.user_id = mc.user_id
                WHERE mc.cohort_month >= CURRENT_DATE - INTERVAL '6 months'
                GROUP BY mc.cohort_month
                ORDER BY mc.cohort_month ASC`,
                [shopId],
            ),

            // Top retained customers (most transactions)
            db.manyOrNone(
                `SELECT 
                    sc.user_id,
                    u.first_name, u.last_name, u.phone,
                    sc.transaction_count,
                    sc.current_due_balance,
                    sc.total_due_paid,
                    sc.last_transaction_date
                FROM shop_customers sc
                INNER JOIN users u ON u.id = sc.user_id
                WHERE sc.shop_id = $1
                ORDER BY sc.transaction_count DESC
                LIMIT 10`,
                [shopId],
            ),
        ]);

        const totalCustomers = parseInt(retentionData.total_customers) || 0;
        const newCustomers = parseInt(retentionData.new_customers) || 0;
        const returningCustomers =
            parseInt(retentionData.returning_customers) || 0;

        return {
            summary: {
                total_active_customers: totalCustomers,
                new_customers: newCustomers,
                returning_customers: returningCustomers,
                retention_rate:
                    totalCustomers > 0
                        ? Math.round(
                              (returningCustomers / totalCustomers) * 100,
                          )
                        : 0,
                new_customer_rate:
                    totalCustomers > 0
                        ? Math.round((newCustomers / totalCustomers) * 100)
                        : 0,
                period_days: days,
            },
            cohorts: cohortData.map((c) => ({
                cohort: c.cohort,
                cohort_size: parseInt(c.cohort_size),
                still_active: parseInt(c.still_active),
                retention_rate:
                    parseInt(c.cohort_size) > 0
                        ? Math.round(
                              (parseInt(c.still_active) /
                                  parseInt(c.cohort_size)) *
                                  100,
                          )
                        : 0,
            })),
            top_customers: topRetained.map((c) => ({
                user_id: c.user_id,
                name: `${c.first_name} ${c.last_name}`.trim(),
                phone: c.phone,
                transaction_count: parseInt(c.transaction_count),
                current_due: parseFloat(c.current_due_balance || 0),
                total_paid: parseFloat(c.total_due_paid || 0),
                last_active: c.last_transaction_date,
            })),
        };
    }
}

module.exports = new ShopReportsService();
