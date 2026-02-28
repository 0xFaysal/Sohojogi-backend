/**
 * Bank Dashboard Service
 * ======================
 * Business logic for bank dashboard statistics and analytics.
 * Provides real-time data for overview, charts, and summaries.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");

class BankDashboardService {
    /**
     * Get overview statistics for the bank dashboard
     */
    async getOverviewStats(bankId) {
        try {
            const stats = await db.one(
                `SELECT 
                    -- Application counts
                    COUNT(DISTINCT la.id) FILTER (WHERE la.status IN ('SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED')) as pending_applications,
                    COUNT(DISTINCT la.id) FILTER (WHERE la.status = 'APPROVED') as approved_applications,
                    COUNT(DISTINCT la.id) FILTER (WHERE la.status = 'REJECTED') as rejected_applications,
                    COUNT(DISTINCT la.id) FILTER (WHERE la.status = 'DISBURSED') as disbursed_applications,
                    COUNT(DISTINCT la.id) as total_applications,
                    
                    -- Loan counts
                    COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'ACTIVE') as active_loans,
                    COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'DEFAULTED') as defaulted_loans,
                    COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'CLOSED') as closed_loans,
                    
                    -- Amount summaries
                    COALESCE(SUM(l.disbursed_amount), 0) as total_disbursed,
                    COALESCE(SUM(l.total_paid), 0) as total_repaid,
                    COALESCE(SUM(l.outstanding_amount), 0) as total_outstanding,
                    
                    -- Monthly stats (current month)
                    COUNT(DISTINCT la.id) FILTER (
                        WHERE la.status = 'APPROVED' 
                        AND la.approved_at >= DATE_TRUNC('month', CURRENT_DATE)
                    ) as approved_this_month,
                    COUNT(DISTINCT la.id) FILTER (
                        WHERE la.status = 'REJECTED' 
                        AND la.reviewed_at >= DATE_TRUNC('month', CURRENT_DATE)
                    ) as rejected_this_month,
                    COUNT(DISTINCT la.id) FILTER (
                        WHERE la.created_at >= DATE_TRUNC('month', CURRENT_DATE)
                    ) as applications_this_month
                FROM loan_applications la
                LEFT JOIN loans l ON l.application_id = la.id
                WHERE la.bank_id = $1`,
                [bankId]
            );

            // Get overdue EMIs count
            const overdueCount = await db.oneOrNone(
                `SELECT COUNT(DISTINCT es.id) as overdue_emis
                FROM emi_schedules es
                JOIN loans l ON l.id = es.loan_id
                WHERE l.bank_id = $1 
                AND es.status = 'OVERDUE'`,
                [bankId]
            );

            return {
                applications: {
                    pending: parseInt(stats.pending_applications) || 0,
                    approved: parseInt(stats.approved_applications) || 0,
                    rejected: parseInt(stats.rejected_applications) || 0,
                    disbursed: parseInt(stats.disbursed_applications) || 0,
                    total: parseInt(stats.total_applications) || 0,
                },
                loans: {
                    active: parseInt(stats.active_loans) || 0,
                    defaulted: parseInt(stats.defaulted_loans) || 0,
                    closed: parseInt(stats.closed_loans) || 0,
                    overdue_emis: parseInt(overdueCount?.overdue_emis) || 0,
                },
                amounts: {
                    total_disbursed: parseFloat(stats.total_disbursed) || 0,
                    total_repaid: parseFloat(stats.total_repaid) || 0,
                    total_outstanding: parseFloat(stats.total_outstanding) || 0,
                },
                this_month: {
                    approved: parseInt(stats.approved_this_month) || 0,
                    rejected: parseInt(stats.rejected_this_month) || 0,
                    applications: parseInt(stats.applications_this_month) || 0,
                },
            };
        } catch (error) {
            logger.error("Error fetching dashboard stats:", error);
            throw error;
        }
    }

    /**
     * Get monthly loan history for chart (last 12 months)
     */
    async getMonthlyLoanHistory(bankId, months = 12) {
        try {
            const history = await db.manyOrNone(
                `WITH months AS (
                    SELECT generate_series(
                        DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '${months - 1} months',
                        DATE_TRUNC('month', CURRENT_DATE),
                        '1 month'
                    )::date as month_date
                )
                SELECT 
                    TO_CHAR(m.month_date, 'YYYY-MM') as month,
                    TO_CHAR(m.month_date, 'Mon YYYY') as month_label,
                    COALESCE(SUM(ld.amount) FILTER (WHERE ld.status = 'COMPLETED'), 0) as disbursed,
                    COALESCE(SUM(lr.amount) FILTER (WHERE lr.status = 'COMPLETED'), 0) as repaid,
                    COUNT(DISTINCT la.id) FILTER (WHERE la.status = 'APPROVED' 
                        AND DATE_TRUNC('month', la.approved_at) = m.month_date) as approved_count
                FROM months m
                LEFT JOIN loans l ON l.bank_id = $1 
                    AND DATE_TRUNC('month', l.start_date) <= m.month_date
                LEFT JOIN loan_disbursements ld ON ld.loan_id = l.id 
                    AND DATE_TRUNC('month', ld.processed_at) = m.month_date
                LEFT JOIN loan_repayments lr ON lr.loan_id = l.id 
                    AND DATE_TRUNC('month', lr.created_at) = m.month_date
                LEFT JOIN loan_applications la ON la.bank_id = $1
                GROUP BY m.month_date
                ORDER BY m.month_date ASC`,
                [bankId]
            );

            return history || [];
        } catch (error) {
            logger.error("Error fetching monthly loan history:", error);
            throw error;
        }
    }

    /**
     * Get top 5 borrowers by total loan amount
     */
    async getTopBorrowers(bankId, limit = 5) {
        try {
            const borrowers = await db.manyOrNone(
                `SELECT 
                    u.id as user_id,
                    CONCAT(u.first_name, ' ', u.last_name) as name,
                    u.phone,
                    u.profile_photo,
                    cs.current_score as credit_score,
                    ct.tier_name as credit_tier,
                    COUNT(DISTINCT l.id) as loans_count,
                    COALESCE(SUM(l.principal_amount), 0) as total_borrowed,
                    COALESCE(SUM(l.total_paid), 0) as total_repaid,
                    COALESCE(SUM(l.outstanding_amount), 0) as outstanding
                FROM loans l
                JOIN users u ON u.id = l.user_id
                LEFT JOIN credit_scores cs ON cs.user_id = u.id
                LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                    AND cs.current_score <= ct.max_score
                WHERE l.bank_id = $1
                GROUP BY u.id, u.first_name, u.last_name, u.phone, u.profile_photo,
                    cs.current_score, ct.tier_name
                ORDER BY total_borrowed DESC
                LIMIT $2`,
                [bankId, limit]
            );

            return borrowers || [];
        } catch (error) {
            logger.error("Error fetching top borrowers:", error);
            throw error;
        }
    }

    /**
     * Get disbursement summary
     */
    async getDisbursementSummary(bankId) {
        try {
            const summary = await db.one(
                `SELECT 
                    COUNT(DISTINCT ld.id) as total_disbursements,
                    COALESCE(SUM(ld.amount) FILTER (WHERE ld.status = 'COMPLETED'), 0) as total_amount,
                    COALESCE(SUM(ld.amount) FILTER (
                        WHERE ld.status = 'COMPLETED' 
                        AND ld.processed_at >= DATE_TRUNC('month', CURRENT_DATE)
                    ), 0) as this_month_amount,
                    COUNT(DISTINCT ld.id) FILTER (WHERE ld.status = 'PENDING') as pending_count,
                    COUNT(DISTINCT s.id) as unique_shops_count
                FROM loan_disbursements ld
                JOIN loans l ON l.id = ld.loan_id
                LEFT JOIN shops s ON s.id = ld.shop_id
                WHERE l.bank_id = $1`,
                [bankId]
            );

            return {
                total_disbursements: parseInt(summary.total_disbursements) || 0,
                total_amount: parseFloat(summary.total_amount) || 0,
                this_month_amount: parseFloat(summary.this_month_amount) || 0,
                pending_count: parseInt(summary.pending_count) || 0,
                unique_shops: parseInt(summary.unique_shops_count) || 0,
            };
        } catch (error) {
            logger.error("Error fetching disbursement summary:", error);
            throw error;
        }
    }

    /**
     * Get repayment summary
     */
    async getRepaymentSummary(bankId) {
        try {
            const summary = await db.one(
                `SELECT 
                    COUNT(DISTINCT lr.id) as total_repayments,
                    COALESCE(SUM(lr.amount) FILTER (WHERE lr.status = 'COMPLETED'), 0) as total_amount,
                    COALESCE(SUM(lr.amount) FILTER (
                        WHERE lr.status = 'COMPLETED' 
                        AND lr.created_at >= DATE_TRUNC('month', CURRENT_DATE)
                    ), 0) as this_month_amount,
                    COALESCE(SUM(lr.principal_paid), 0) as total_principal_paid,
                    COALESCE(SUM(lr.interest_paid), 0) as total_interest_paid,
                    COALESCE(SUM(lr.late_fee_paid), 0) as total_late_fees_collected
                FROM loan_repayments lr
                JOIN loans l ON l.id = lr.loan_id
                WHERE l.bank_id = $1`,
                [bankId]
            );

            return {
                total_repayments: parseInt(summary.total_repayments) || 0,
                total_amount: parseFloat(summary.total_amount) || 0,
                this_month_amount: parseFloat(summary.this_month_amount) || 0,
                principal_paid: parseFloat(summary.total_principal_paid) || 0,
                interest_paid: parseFloat(summary.total_interest_paid) || 0,
                late_fees_collected: parseFloat(summary.total_late_fees_collected) || 0,
            };
        } catch (error) {
            logger.error("Error fetching repayment summary:", error);
            throw error;
        }
    }

    /**
     * Get recent applications (for quick view)
     */
    async getRecentApplications(bankId, limit = 5) {
        try {
            const applications = await db.manyOrNone(
                `SELECT 
                    la.id,
                    la.application_code,
                    la.requested_amount,
                    la.status,
                    la.created_at,
                    CONCAT(u.first_name, ' ', u.last_name) as user_name,
                    u.phone as user_phone,
                    u.profile_photo as user_avatar,
                    cs.current_score as credit_score,
                    ct.tier_name as credit_tier,
                    s.shop_name,
                    lp.product_name
                FROM loan_applications la
                JOIN users u ON u.id = la.user_id
                LEFT JOIN credit_scores cs ON cs.user_id = u.id
                LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                    AND cs.current_score <= ct.max_score
                LEFT JOIN shops s ON s.id = la.shop_id
                LEFT JOIN loan_products lp ON lp.id = la.product_id
                WHERE la.bank_id = $1
                ORDER BY la.created_at DESC
                LIMIT $2`,
                [bankId, limit]
            );

            return applications || [];
        } catch (error) {
            logger.error("Error fetching recent applications:", error);
            throw error;
        }
    }
}

module.exports = new BankDashboardService();
