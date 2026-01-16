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

const db = require('../../../config/database');
const ApiError = require('../../../utils/ApiError');
const path = require('path');
const fs = require('fs').promises;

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
    const summaryStats = await db.query(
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
      [shopId]
    );

    // Get payment stats
    const paymentStats = await db.query(
      `SELECT 
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) as today_payments,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= CURRENT_DATE AND status = 'COMPLETED'), 0) as today_collected,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as month_payments,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE) AND status = 'COMPLETED'), 0) as month_collected
      FROM payments WHERE shop_id = $1`,
      [shopId]
    );

    // Get customer stats
    const customerStats = await db.query(
      `SELECT 
        COUNT(*) as total_customers,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_customers,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE)) as new_customers_this_month
      FROM shop_customers WHERE shop_id = $1`,
      [shopId]
    );

    // Get product stats
    const productStats = await db.query(
      `SELECT 
        COUNT(*) as total_products,
        COUNT(*) FILTER (WHERE is_active = true) as active_products
      FROM products WHERE shop_id = $1`,
      [shopId]
    );

    // Get low stock count
    const lowStockResult = await db.query(
      `SELECT COUNT(DISTINCT p.id) as low_stock_count
       FROM products p
       JOIN inventory i ON i.product_id = p.id
       WHERE p.shop_id = $1 AND p.track_inventory = true AND p.is_active = true
       AND i.stock_quantity <= p.low_stock_threshold`,
      [shopId]
    );

    // Get recent activities
    const recentDues = await db.query(
      `SELECT d.id, d.due_code, d.original_amount, d.status, d.created_at,
              u.first_name, u.last_name
       FROM dues d
       JOIN users u ON u.id = d.user_id
       WHERE d.shop_id = $1
       ORDER BY d.created_at DESC
       LIMIT 5`,
      [shopId]
    );

    const recentPayments = await db.query(
      `SELECT p.id, p.payment_code, p.amount, p.payment_method, p.created_at,
              u.first_name, u.last_name
       FROM payments p
       JOIN users u ON u.id = p.user_id
       WHERE p.shop_id = $1 AND p.status = 'COMPLETED'
       ORDER BY p.created_at DESC
       LIMIT 5`,
      [shopId]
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
        this_month_due_amount: parseFloat(summary.this_month_due_amount) || 0
      },
      payments: {
        today_payments: parseInt(payments.today_payments) || 0,
        today_collected: parseFloat(payments.today_collected) || 0,
        month_payments: parseInt(payments.month_payments) || 0,
        month_collected: parseFloat(payments.month_collected) || 0
      },
      customers: {
        total: parseInt(customers.total_customers) || 0,
        active: parseInt(customers.active_customers) || 0,
        new_this_month: parseInt(customers.new_customers_this_month) || 0
      },
      products: {
        total: parseInt(products.total_products) || 0,
        active: parseInt(products.active_products) || 0,
        low_stock: parseInt(lowStockResult.rows[0].low_stock_count) || 0
      },
      recent: {
        dues: recentDues.rows.map(d => ({
          ...d,
          original_amount: parseFloat(d.original_amount),
          customer_name: `${d.first_name} ${d.last_name}`
        })),
        payments: recentPayments.rows.map(p => ({
          ...p,
          amount: parseFloat(p.amount),
          customer_name: `${p.first_name} ${p.last_name}`
        }))
      }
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
    const dueStats = await db.query(
      `SELECT 
        COUNT(*) as dues_created,
        COALESCE(SUM(original_amount), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID') as dues_paid,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') as dues_cancelled
      FROM dues 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3`,
      [shopId, startOfDay.toISOString(), endOfDay.toISOString()]
    );

    // Payment stats for the day
    const paymentStats = await db.query(
      `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected,
        COUNT(*) FILTER (WHERE payment_method = 'CASH') as cash_payments,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH'), 0) as cash_amount,
        COUNT(*) FILTER (WHERE payment_method != 'CASH') as online_payments,
        COALESCE(SUM(amount) FILTER (WHERE payment_method != 'CASH'), 0) as online_amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' AND created_at >= $2 AND created_at <= $3`,
      [shopId, startOfDay.toISOString(), endOfDay.toISOString()]
    );

    // POS sales for the day
    const posStats = await db.query(
      `SELECT 
        COUNT(*) as pos_sales,
        COALESCE(SUM(net_amount), 0) as pos_revenue
      FROM pos_sales 
      WHERE shop_id = $1 AND status = 'COMPLETED' AND created_at >= $2 AND created_at <= $3`,
      [shopId, startOfDay.toISOString(), endOfDay.toISOString()]
    );

    // Top products sold
    const topProducts = await db.query(
      `SELECT 
        p.id, p.product_name,
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue
      FROM pos_sale_items psi
      JOIN pos_sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      WHERE ps.shop_id = $1 AND ps.status = 'COMPLETED' 
        AND ps.created_at >= $2 AND ps.created_at <= $3
      GROUP BY p.id
      ORDER BY quantity_sold DESC
      LIMIT 5`,
      [shopId, startOfDay.toISOString(), endOfDay.toISOString()]
    );

    const dues = dueStats.rows[0];
    const payments = paymentStats.rows[0];
    const pos = posStats.rows[0];

    return {
      date: startOfDay.toISOString().split('T')[0],
      dues: {
        created: parseInt(dues.dues_created) || 0,
        total_amount: parseFloat(dues.total_due_amount) || 0,
        paid: parseInt(dues.dues_paid) || 0,
        cancelled: parseInt(dues.dues_cancelled) || 0
      },
      payments: {
        count: parseInt(payments.payment_count) || 0,
        total: parseFloat(payments.total_collected) || 0,
        cash: {
          count: parseInt(payments.cash_payments) || 0,
          amount: parseFloat(payments.cash_amount) || 0
        },
        online: {
          count: parseInt(payments.online_payments) || 0,
          amount: parseFloat(payments.online_amount) || 0
        }
      },
      pos: {
        sales_count: parseInt(pos.pos_sales) || 0,
        revenue: parseFloat(pos.pos_revenue) || 0
      },
      top_products: topProducts.rows.map(p => ({
        ...p,
        quantity_sold: parseInt(p.quantity_sold),
        revenue: parseFloat(p.revenue)
      }))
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
    const hourlyBreakdown = await db.query(
      `SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as transaction_count,
        COALESCE(SUM(amount), 0) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND DATE(created_at) = $2
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour`,
      [shopId, date]
    );

    // Get all transactions for the day
    const transactions = await db.query(
      `SELECT 
        p.id, p.payment_code, p.amount, p.payment_method, p.created_at,
        u.first_name, u.last_name,
        d.due_code
      FROM payments p
      JOIN users u ON u.id = p.user_id
      JOIN dues d ON d.id = p.due_id
      WHERE p.shop_id = $1 AND p.status = 'COMPLETED' AND DATE(p.created_at) = $2
      ORDER BY p.created_at DESC`,
      [shopId, date]
    );

    return {
      ...stats,
      hourly_breakdown: hourlyBreakdown.rows.map(h => ({
        hour: parseInt(h.hour),
        transaction_count: parseInt(h.transaction_count),
        amount: parseFloat(h.amount)
      })),
      transactions: transactions.rows.map(t => ({
        ...t,
        amount: parseFloat(t.amount),
        customer_name: `${t.first_name} ${t.last_name}`
      }))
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
    const dailyBreakdown = await db.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY DATE(created_at)
      ORDER BY date`,
      [shopId, start.toISOString(), end.toISOString()]
    );

    // Week summary
    const weekSummary = await db.query(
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
      [shopId, start.toISOString(), end.toISOString()]
    );

    // Compare with previous week
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevEnd = new Date(prevStart);
    prevEnd.setDate(prevEnd.getDate() + 6);

    const prevWeek = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total_collected
       FROM payments 
       WHERE shop_id = $1 AND status = 'COMPLETED' 
       AND created_at >= $2 AND created_at <= $3`,
      [shopId, prevStart.toISOString(), prevEnd.toISOString()]
    );

    const summary = weekSummary.rows[0];
    const currentTotal = parseFloat(summary.total_collected) || 0;
    const previousTotal = parseFloat(prevWeek.rows[0].total_collected) || 0;
    const growth = previousTotal > 0 
      ? ((currentTotal - previousTotal) / previousTotal * 100).toFixed(2) 
      : 0;

    return {
      period: {
        start: start.toISOString().split('T')[0],
        end: end.toISOString().split('T')[0]
      },
      summary: {
        dues_created: parseInt(summary.dues_created) || 0,
        total_due_amount: parseFloat(summary.total_due_amount) || 0,
        payment_count: parseInt(summary.payment_count) || 0,
        total_collected: currentTotal,
        new_customers: parseInt(summary.new_customers) || 0,
        growth_percentage: parseFloat(growth)
      },
      daily_breakdown: dailyBreakdown.rows.map(d => ({
        date: d.date,
        payment_count: parseInt(d.payment_count),
        total_collected: parseFloat(d.total_collected)
      })),
      comparison: {
        previous_week_collected: previousTotal,
        growth_percentage: parseFloat(growth)
      }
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
    const monthlySummary = await db.query(
      `SELECT 
        -- Dues
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3) as dues_created,
        COALESCE(SUM(original_amount) FILTER (WHERE created_at >= $2 AND created_at <= $3), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID' AND paid_at >= $2 AND paid_at <= $3) as dues_paid,
        
        -- Overdue
        COUNT(*) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')) as current_overdue,
        COALESCE(SUM(current_balance) FILTER (WHERE is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')), 0) as overdue_amount
      FROM dues WHERE shop_id = $1`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Payment summary
    const paymentSummary = await db.query(
      `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected,
        COALESCE(SUM(amount) FILTER (WHERE payment_method = 'CASH'), 0) as cash_collected,
        COALESCE(SUM(amount) FILTER (WHERE payment_method != 'CASH'), 0) as online_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Weekly breakdown
    const weeklyBreakdown = await db.query(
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
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Customer growth
    const customerGrowth = await db.query(
      `SELECT 
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3) as new_customers,
        COUNT(*) as total_customers
      FROM shop_customers WHERE shop_id = $1`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Top customers by payment
    const topCustomers = await db.query(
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
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Compare with previous month
    const prevStartDate = new Date(year, month - 2, 1);
    const prevEndDate = new Date(year, month - 1, 0, 23, 59, 59);

    const prevMonth = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total_collected
       FROM payments 
       WHERE shop_id = $1 AND status = 'COMPLETED' 
       AND created_at >= $2 AND created_at <= $3`,
      [shopId, prevStartDate.toISOString(), prevEndDate.toISOString()]
    );

    const dues = monthlySummary.rows[0];
    const payments = paymentSummary.rows[0];
    const customers = customerGrowth.rows[0];
    const currentTotal = parseFloat(payments.total_collected) || 0;
    const previousTotal = parseFloat(prevMonth.rows[0].total_collected) || 0;
    const growth = previousTotal > 0 
      ? ((currentTotal - previousTotal) / previousTotal * 100).toFixed(2) 
      : 0;

    return {
      period: {
        year,
        month,
        month_name: startDate.toLocaleString('default', { month: 'long' }),
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      },
      dues: {
        created: parseInt(dues.dues_created) || 0,
        total_amount: parseFloat(dues.total_due_amount) || 0,
        paid: parseInt(dues.dues_paid) || 0,
        current_overdue: parseInt(dues.current_overdue) || 0,
        overdue_amount: parseFloat(dues.overdue_amount) || 0
      },
      payments: {
        count: parseInt(payments.payment_count) || 0,
        total: currentTotal,
        cash: parseFloat(payments.cash_collected) || 0,
        online: parseFloat(payments.online_collected) || 0
      },
      customers: {
        new: parseInt(customers.new_customers) || 0,
        total: parseInt(customers.total_customers) || 0
      },
      weekly_breakdown: weeklyBreakdown.rows.map(w => ({
        week_number: parseInt(w.week_number),
        week_start: w.week_start,
        payment_count: parseInt(w.payment_count),
        total_collected: parseFloat(w.total_collected)
      })),
      top_customers: topCustomers.rows.map(c => ({
        id: c.id,
        name: `${c.first_name} ${c.last_name}`,
        payment_count: parseInt(c.payment_count),
        total_paid: parseFloat(c.total_paid)
      })),
      comparison: {
        previous_month_collected: previousTotal,
        growth_percentage: parseFloat(growth)
      }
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
    const yearlySummary = await db.query(
      `SELECT 
        COUNT(*) as dues_created,
        COALESCE(SUM(original_amount), 0) as total_due_amount,
        COUNT(*) FILTER (WHERE status = 'PAID') as dues_paid
      FROM dues 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Payment summary
    const paymentSummary = await db.query(
      `SELECT 
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Monthly breakdown
    const monthlyBreakdown = await db.query(
      `SELECT 
        EXTRACT(MONTH FROM created_at) as month,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(MONTH FROM created_at)
      ORDER BY month`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Quarterly breakdown
    const quarterlyBreakdown = await db.query(
      `SELECT 
        EXTRACT(QUARTER FROM created_at) as quarter,
        COUNT(*) as payment_count,
        COALESCE(SUM(amount), 0) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' 
        AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(QUARTER FROM created_at)
      ORDER BY quarter`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    // Customer growth by month
    const customerGrowth = await db.query(
      `SELECT 
        EXTRACT(MONTH FROM created_at) as month,
        COUNT(*) as new_customers
      FROM shop_customers 
      WHERE shop_id = $1 AND created_at >= $2 AND created_at <= $3
      GROUP BY EXTRACT(MONTH FROM created_at)
      ORDER BY month`,
      [shopId, startDate.toISOString(), endDate.toISOString()]
    );

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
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
        total_collected: parseFloat(payments.total_collected) || 0
      },
      monthly_breakdown: monthlyBreakdown.rows.map(m => ({
        month: parseInt(m.month),
        month_name: monthNames[parseInt(m.month) - 1],
        payment_count: parseInt(m.payment_count),
        total_collected: parseFloat(m.total_collected)
      })),
      quarterly_breakdown: quarterlyBreakdown.rows.map(q => ({
        quarter: parseInt(q.quarter),
        quarter_name: `Q${q.quarter}`,
        payment_count: parseInt(q.payment_count),
        total_collected: parseFloat(q.total_collected)
      })),
      customer_growth: customerGrowth.rows.map(c => ({
        month: parseInt(c.month),
        month_name: monthNames[parseInt(c.month) - 1],
        new_customers: parseInt(c.new_customers)
      }))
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
    const { startDate, endDate } = options;
    
    const dateFilter = startDate && endDate 
      ? `AND p.created_at >= '${startDate}' AND p.created_at <= '${endDate}'`
      : '';

    // Customer segments by payment behavior
    const segments = await db.query(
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
      [shopId]
    );

    // Payment behavior distribution
    const paymentBehavior = await db.query(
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
      [shopId]
    );

    // Top customers
    const topCustomers = await db.query(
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
      [shopId]
    );

    // Credit utilization
    const creditUtilization = await db.query(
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
      [shopId]
    );

    return {
      segments: segments.rows.map(s => ({
        segment: s.segment,
        customer_count: parseInt(s.customer_count),
        total_revenue: parseFloat(s.total_revenue) || 0
      })),
      payment_behavior: paymentBehavior.rows.map(b => ({
        behavior: b.behavior,
        customer_count: parseInt(b.customer_count)
      })),
      top_customers: topCustomers.rows.map(c => ({
        id: c.id,
        name: `${c.first_name} ${c.last_name}`,
        phone: c.phone,
        total_transactions: parseInt(c.total_transactions),
        total_paid: parseFloat(c.total_paid),
        last_transaction: c.last_transaction
      })),
      credit_utilization: {
        average_percentage: parseFloat(creditUtilization.rows[0].avg_utilization) || 0,
        customers_with_dues: parseInt(creditUtilization.rows[0].customers_with_dues) || 0
      }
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
    const overdueSummary = await db.query(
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
      [shopId]
    );

    // Total overdue
    const totalOverdue = await db.query(
      `SELECT 
        COUNT(*) as total_count,
        COALESCE(SUM(current_balance), 0) as total_amount,
        COALESCE(SUM(late_fee), 0) as total_late_fees,
        MAX(overdue_days) as max_overdue_days,
        AVG(overdue_days) as avg_overdue_days
      FROM dues 
      WHERE shop_id = $1 AND is_overdue = true AND status NOT IN ('PAID', 'CANCELLED')`,
      [shopId]
    );

    // Top overdue customers
    const overdueCustomers = await db.query(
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
      [shopId]
    );

    // Overdue dues list
    const overdueDues = await db.query(
      `SELECT 
        d.id, d.due_code, d.original_amount, d.current_balance, d.late_fee,
        d.due_date, d.overdue_days, d.status,
        u.id as user_id, u.first_name, u.last_name, u.phone
      FROM dues d
      JOIN users u ON u.id = d.user_id
      WHERE d.shop_id = $1 AND d.is_overdue = true AND d.status NOT IN ('PAID', 'CANCELLED')
      ORDER BY d.overdue_days DESC
      LIMIT 50`,
      [shopId]
    );

    // Aging analysis
    const agingAnalysis = await db.query(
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
      [shopId]
    );

    const total = totalOverdue.rows[0];

    return {
      summary: {
        total_count: parseInt(total.total_count) || 0,
        total_amount: parseFloat(total.total_amount) || 0,
        total_late_fees: parseFloat(total.total_late_fees) || 0,
        max_overdue_days: parseInt(total.max_overdue_days) || 0,
        avg_overdue_days: parseFloat(total.avg_overdue_days) || 0
      },
      by_severity: overdueSummary.rows.map(s => ({
        severity: s.severity,
        count: parseInt(s.count),
        total_amount: parseFloat(s.total_amount),
        avg_overdue_days: parseFloat(s.avg_overdue_days)
      })),
      aging_analysis: agingAnalysis.rows.map(a => ({
        age_bucket: a.age_bucket,
        count: parseInt(a.count),
        amount: parseFloat(a.amount)
      })),
      top_customers: overdueCustomers.rows.map(c => ({
        id: c.id,
        name: `${c.first_name} ${c.last_name}`,
        phone: c.phone,
        overdue_count: parseInt(c.overdue_count),
        total_overdue: parseFloat(c.total_overdue),
        max_overdue_days: parseInt(c.max_overdue_days)
      })),
      overdue_dues: overdueDues.rows.map(d => ({
        ...d,
        original_amount: parseFloat(d.original_amount),
        current_balance: parseFloat(d.current_balance),
        late_fee: parseFloat(d.late_fee),
        customer_name: `${d.first_name} ${d.last_name}`
      }))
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
    const { startDate, endDate } = options;
    
    let dateFilter = '';
    const params = [shopId];
    
    if (startDate && endDate) {
      dateFilter = `AND p.created_at >= $2 AND p.created_at <= $3`;
      params.push(startDate, endDate);
    }

    // Collection summary
    const collectionSummary = await db.query(
      `SELECT 
        COUNT(*) as total_payments,
        COALESCE(SUM(amount), 0) as total_collected,
        COUNT(DISTINCT user_id) as unique_customers,
        COALESCE(AVG(amount), 0) as avg_payment,
        MAX(amount) as max_payment,
        MIN(amount) as min_payment
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}`,
      params
    );

    // By payment method
    const byMethod = await db.query(
      `SELECT 
        payment_method,
        COUNT(*) as count,
        SUM(amount) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY payment_method
      ORDER BY amount DESC`,
      params
    );

    // Collection rate
    const collectionRate = await db.query(
      `SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}) as collected,
        (SELECT COALESCE(SUM(original_amount), 0) FROM dues WHERE shop_id = $1 ${startDate ? `AND created_at >= $2 AND created_at <= $3` : ''}) as due_created
      `,
      params
    );

    // Daily collection trend
    const dailyTrend = await db.query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        SUM(amount) as amount
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30`,
      params
    );

    // Top collectors (if staff exist)
    const topCollectors = await db.query(
      `SELECT 
        marked_by,
        COUNT(*) as collections,
        SUM(amount) as total_collected
      FROM payments 
      WHERE shop_id = $1 AND status = 'COMPLETED' ${dateFilter}
      GROUP BY marked_by
      ORDER BY total_collected DESC
      LIMIT 10`,
      params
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
        min_payment: parseFloat(summary.min_payment) || 0
      },
      collection_rate: {
        collected: collectedAmount,
        due_created: dueAmount,
        rate_percentage: dueAmount > 0 ? ((collectedAmount / dueAmount) * 100).toFixed(2) : 0
      },
      by_payment_method: byMethod.rows.map(m => ({
        method: m.payment_method,
        count: parseInt(m.count),
        amount: parseFloat(m.amount)
      })),
      daily_trend: dailyTrend.rows.map(d => ({
        date: d.date,
        count: parseInt(d.count),
        amount: parseFloat(d.amount)
      })),
      top_collectors: topCollectors.rows.map(c => ({
        type: c.marked_by,
        collections: parseInt(c.collections),
        total_collected: parseFloat(c.total_collected)
      }))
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
    const { days = 30, limit = 20 } = options;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Top selling products (from POS)
    const topSellingPos = await db.query(
      `SELECT 
        p.id, p.product_name, p.product_code, p.barcode, p.selling_price,
        SUM(psi.quantity) as quantity_sold,
        SUM(psi.total_price) as revenue,
        COUNT(DISTINCT ps.id) as transaction_count
      FROM pos_sale_items psi
      JOIN pos_sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      WHERE ps.shop_id = $1 AND ps.status = 'COMPLETED' AND ps.created_at >= $2
      GROUP BY p.id
      ORDER BY quantity_sold DESC
      LIMIT $3`,
      [shopId, startDate.toISOString(), limit]
    );

    // Top products in dues
    const topInDues = await db.query(
      `SELECT 
        p.id, p.product_name, p.product_code,
        SUM(di.quantity) as quantity_on_credit,
        SUM(di.total_price) as credit_amount,
        COUNT(DISTINCT d.id) as due_count
      FROM due_items di
      JOIN dues d ON d.id = di.due_id
      JOIN products p ON p.id = di.product_id
      WHERE d.shop_id = $1 AND d.created_at >= $2
      GROUP BY p.id
      ORDER BY quantity_on_credit DESC
      LIMIT $3`,
      [shopId, startDate.toISOString(), limit]
    );

    // Revenue by category
    const byCategory = await db.query(
      `SELECT 
        pc.id, pc.category_name,
        SUM(psi.total_price) as revenue,
        SUM(psi.quantity) as quantity_sold
      FROM pos_sale_items psi
      JOIN pos_sales ps ON ps.id = psi.sale_id
      JOIN products p ON p.id = psi.product_id
      LEFT JOIN product_categories pc ON pc.id = p.category_id
      WHERE ps.shop_id = $1 AND ps.status = 'COMPLETED' AND ps.created_at >= $2
      GROUP BY pc.id, pc.category_name
      ORDER BY revenue DESC
      LIMIT 10`,
      [shopId, startDate.toISOString()]
    );

    // Slow moving products
    const slowMoving = await db.query(
      `SELECT 
        p.id, p.product_name, p.product_code, p.selling_price,
        COALESCE(i.stock_quantity, 0) as stock,
        COALESCE(sales.quantity_sold, 0) as quantity_sold
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      LEFT JOIN (
        SELECT psi.product_id, SUM(psi.quantity) as quantity_sold
        FROM pos_sale_items psi
        JOIN pos_sales ps ON ps.id = psi.sale_id
        WHERE ps.shop_id = $1 AND ps.created_at >= $2
        GROUP BY psi.product_id
      ) sales ON sales.product_id = p.id
      WHERE p.shop_id = $1 AND p.is_active = true
      ORDER BY COALESCE(sales.quantity_sold, 0) ASC
      LIMIT $3`,
      [shopId, startDate.toISOString(), limit]
    );

    return {
      period_days: days,
      top_selling: topSellingPos.rows.map(p => ({
        ...p,
        selling_price: parseFloat(p.selling_price),
        quantity_sold: parseInt(p.quantity_sold),
        revenue: parseFloat(p.revenue),
        transaction_count: parseInt(p.transaction_count)
      })),
      top_in_credit: topInDues.rows.map(p => ({
        ...p,
        quantity_on_credit: parseInt(p.quantity_on_credit),
        credit_amount: parseFloat(p.credit_amount),
        due_count: parseInt(p.due_count)
      })),
      by_category: byCategory.rows.map(c => ({
        id: c.id,
        category_name: c.category_name || 'Uncategorized',
        revenue: parseFloat(c.revenue),
        quantity_sold: parseInt(c.quantity_sold)
      })),
      slow_moving: slowMoving.rows.map(p => ({
        ...p,
        selling_price: parseFloat(p.selling_price),
        stock: parseInt(p.stock),
        quantity_sold: parseInt(p.quantity_sold)
      }))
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
    const { format = 'json', startDate, endDate } = options;
    
    let data;
    let filename;

    switch (reportType) {
      case 'dues':
        data = await this.exportDues(shopId, startDate, endDate);
        filename = `dues_export_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'payments':
        data = await this.exportPayments(shopId, startDate, endDate);
        filename = `payments_export_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'customers':
        data = await this.exportCustomers(shopId);
        filename = `customers_export_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'products':
        data = await this.exportProducts(shopId);
        filename = `products_export_${new Date().toISOString().split('T')[0]}`;
        break;
      default:
        throw new ApiError(400, 'Invalid report type');
    }

    if (format === 'csv') {
      return {
        filename: `${filename}.csv`,
        content: this.convertToCSV(data),
        contentType: 'text/csv'
      };
    }

    return {
      filename: `${filename}.json`,
      content: JSON.stringify(data, null, 2),
      contentType: 'application/json'
    };
  }

  /**
   * Export dues data
   */
  async exportDues(shopId, startDate, endDate) {
    let dateFilter = '';
    const params = [shopId];
    
    if (startDate && endDate) {
      dateFilter = `AND d.created_at >= $2 AND d.created_at <= $3`;
      params.push(startDate, endDate);
    }

    const result = await db.query(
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
      params
    );

    return result.rows;
  }

  /**
   * Export payments data
   */
  async exportPayments(shopId, startDate, endDate) {
    let dateFilter = '';
    const params = [shopId];
    
    if (startDate && endDate) {
      dateFilter = `AND p.created_at >= $2 AND p.created_at <= $3`;
      params.push(startDate, endDate);
    }

    const result = await db.query(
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
      params
    );

    return result.rows;
  }

  /**
   * Export customers data
   */
  async exportCustomers(shopId) {
    const result = await db.query(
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
      [shopId]
    );

    return result.rows;
  }

  /**
   * Export products data
   */
  async exportProducts(shopId) {
    const result = await db.query(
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
      [shopId]
    );

    return result.rows;
  }

  /**
   * Convert data to CSV format
   */
  convertToCSV(data) {
    if (!data || data.length === 0) {
      return '';
    }

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        if (val === null || val === undefined) return '';
        if (typeof val === 'string' && val.includes(',')) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }
}

module.exports = new ShopReportsService();
