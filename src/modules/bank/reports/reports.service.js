/**
 * Bank Reports Service
 * ====================
 * Business logic for generating bank reports.
 * Supports dynamic report generation with filters and PDF export.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const path = require("path");
const fs = require("fs");

class BankReportsService {
    /**
     * Get loan summary report
     */
    async getLoanSummaryReport(bankId, filters = {}) {
        const { from_date, to_date, status } = filters;

        let dateCondition = "";
        const params = [bankId];
        let paramIndex = 2;

        if (from_date) {
            dateCondition += ` AND l.created_at >= $${paramIndex++}`;
            params.push(from_date);
        }
        if (to_date) {
            dateCondition += ` AND l.created_at <= $${paramIndex++}`;
            params.push(to_date);
        }
        if (status) {
            dateCondition += ` AND l.status = $${paramIndex++}`;
            params.push(status);
        }

        const summary = await db.one(
            `SELECT 
                COUNT(DISTINCT l.id) as total_loans,
                COALESCE(SUM(l.principal_amount), 0) as total_principal,
                COALESCE(SUM(l.interest_amount), 0) as total_interest,
                COALESCE(SUM(l.total_amount), 0) as total_amount,
                COALESCE(SUM(l.disbursed_amount), 0) as total_disbursed,
                COALESCE(SUM(l.total_paid), 0) as total_repaid,
                COALESCE(SUM(l.outstanding_amount), 0) as total_outstanding,
                COALESCE(SUM(l.late_fees_accumulated), 0) as total_late_fees,
                COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'ACTIVE') as active_loans,
                COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'CLOSED') as closed_loans,
                COUNT(DISTINCT l.id) FILTER (WHERE l.status = 'DEFAULTED') as defaulted_loans,
                COUNT(DISTINCT l.user_id) as unique_borrowers,
                COUNT(DISTINCT l.shop_id) as unique_shops,
                COALESCE(AVG(l.interest_rate), 0) as avg_interest_rate,
                COALESCE(AVG(l.tenure_months), 0) as avg_tenure
            FROM loans l
            WHERE l.bank_id = $1 ${dateCondition}`,
            params
        );

        // Get monthly breakdown
        const monthlyBreakdown = await db.manyOrNone(
            `SELECT 
                TO_CHAR(l.created_at, 'YYYY-MM') as month,
                COUNT(DISTINCT l.id) as loans_count,
                COALESCE(SUM(l.principal_amount), 0) as total_principal,
                COALESCE(SUM(l.total_paid), 0) as total_repaid
            FROM loans l
            WHERE l.bank_id = $1 ${dateCondition}
            GROUP BY TO_CHAR(l.created_at, 'YYYY-MM')
            ORDER BY month DESC`,
            params
        );

        return {
            summary: {
                total_loans: parseInt(summary.total_loans) || 0,
                total_principal: parseFloat(summary.total_principal) || 0,
                total_interest: parseFloat(summary.total_interest) || 0,
                total_amount: parseFloat(summary.total_amount) || 0,
                total_disbursed: parseFloat(summary.total_disbursed) || 0,
                total_repaid: parseFloat(summary.total_repaid) || 0,
                total_outstanding: parseFloat(summary.total_outstanding) || 0,
                total_late_fees: parseFloat(summary.total_late_fees) || 0,
                active_loans: parseInt(summary.active_loans) || 0,
                closed_loans: parseInt(summary.closed_loans) || 0,
                defaulted_loans: parseInt(summary.defaulted_loans) || 0,
                unique_borrowers: parseInt(summary.unique_borrowers) || 0,
                unique_shops: parseInt(summary.unique_shops) || 0,
                avg_interest_rate: parseFloat(summary.avg_interest_rate) || 0,
                avg_tenure: parseFloat(summary.avg_tenure) || 0,
            },
            monthly_breakdown: monthlyBreakdown || [],
            filters: { from_date, to_date, status },
            generated_at: new Date().toISOString(),
        };
    }

    /**
     * Get disbursement report
     */
    async getDisbursementReport(bankId, filters = {}) {
        const { from_date, to_date, shop_id } = filters;

        let dateCondition = "";
        const params = [bankId];
        let paramIndex = 2;

        if (from_date) {
            dateCondition += ` AND ld.created_at >= $${paramIndex++}`;
            params.push(from_date);
        }
        if (to_date) {
            dateCondition += ` AND ld.created_at <= $${paramIndex++}`;
            params.push(to_date);
        }
        if (shop_id) {
            dateCondition += ` AND ld.shop_id = $${paramIndex++}`;
            params.push(shop_id);
        }

        const disbursements = await db.manyOrNone(
            `SELECT 
                ld.id, ld.disbursement_code, ld.amount, ld.status,
                ld.disbursement_method, ld.processed_at, ld.created_at,
                l.loan_code,
                CONCAT(u.first_name, ' ', u.last_name) as borrower_name,
                u.phone as borrower_phone,
                s.shop_name, s.phone as shop_phone
            FROM loan_disbursements ld
            JOIN loans l ON l.id = ld.loan_id
            JOIN users u ON u.id = l.user_id
            LEFT JOIN shops s ON s.id = ld.shop_id
            WHERE l.bank_id = $1 ${dateCondition}
            ORDER BY ld.created_at DESC`,
            params
        );

        const summary = await db.one(
            `SELECT 
                COUNT(*) as total_disbursements,
                COALESCE(SUM(ld.amount) FILTER (WHERE ld.status = 'COMPLETED'), 0) as total_completed,
                COALESCE(SUM(ld.amount) FILTER (WHERE ld.status = 'PENDING'), 0) as total_pending,
                COUNT(*) FILTER (WHERE ld.status = 'FAILED') as failed_count
            FROM loan_disbursements ld
            JOIN loans l ON l.id = ld.loan_id
            WHERE l.bank_id = $1 ${dateCondition}`,
            params
        );

        return {
            disbursements: disbursements || [],
            summary: {
                total_disbursements: parseInt(summary.total_disbursements) || 0,
                total_completed: parseFloat(summary.total_completed) || 0,
                total_pending: parseFloat(summary.total_pending) || 0,
                failed_count: parseInt(summary.failed_count) || 0,
            },
            filters: { from_date, to_date, shop_id },
            generated_at: new Date().toISOString(),
        };
    }

    /**
     * Get repayment report
     */
    async getRepaymentReport(bankId, filters = {}) {
        const { from_date, to_date, user_id } = filters;

        let dateCondition = "";
        const params = [bankId];
        let paramIndex = 2;

        if (from_date) {
            dateCondition += ` AND lr.created_at >= $${paramIndex++}`;
            params.push(from_date);
        }
        if (to_date) {
            dateCondition += ` AND lr.created_at <= $${paramIndex++}`;
            params.push(to_date);
        }
        if (user_id) {
            dateCondition += ` AND lr.user_id = $${paramIndex++}`;
            params.push(user_id);
        }

        const repayments = await db.manyOrNone(
            `SELECT 
                lr.id, lr.repayment_code, lr.amount, lr.principal_paid,
                lr.interest_paid, lr.late_fee_paid, lr.payment_method,
                lr.status, lr.created_at,
                l.loan_code,
                CONCAT(u.first_name, ' ', u.last_name) as borrower_name,
                u.phone as borrower_phone
            FROM loan_repayments lr
            JOIN loans l ON l.id = lr.loan_id
            JOIN users u ON u.id = lr.user_id
            WHERE l.bank_id = $1 ${dateCondition}
            ORDER BY lr.created_at DESC`,
            params
        );

        const summary = await db.one(
            `SELECT 
                COUNT(*) as total_repayments,
                COALESCE(SUM(lr.amount) FILTER (WHERE lr.status = 'COMPLETED'), 0) as total_amount,
                COALESCE(SUM(lr.principal_paid), 0) as total_principal,
                COALESCE(SUM(lr.interest_paid), 0) as total_interest,
                COALESCE(SUM(lr.late_fee_paid), 0) as total_late_fees
            FROM loan_repayments lr
            JOIN loans l ON l.id = lr.loan_id
            WHERE l.bank_id = $1 ${dateCondition}`,
            params
        );

        return {
            repayments: repayments || [],
            summary: {
                total_repayments: parseInt(summary.total_repayments) || 0,
                total_amount: parseFloat(summary.total_amount) || 0,
                total_principal: parseFloat(summary.total_principal) || 0,
                total_interest: parseFloat(summary.total_interest) || 0,
                total_late_fees: parseFloat(summary.total_late_fees) || 0,
            },
            filters: { from_date, to_date, user_id },
            generated_at: new Date().toISOString(),
        };
    }

    /**
     * Get overdue EMI report
     */
    async getOverdueReport(bankId, filters = {}) {
        const { days_overdue_min, days_overdue_max } = filters;

        let overdueCondition = "";
        const params = [bankId];
        let paramIndex = 2;

        if (days_overdue_min) {
            overdueCondition += ` AND (CURRENT_DATE - es.due_date) >= $${paramIndex++}`;
            params.push(days_overdue_min);
        }
        if (days_overdue_max) {
            overdueCondition += ` AND (CURRENT_DATE - es.due_date) <= $${paramIndex++}`;
            params.push(days_overdue_max);
        }

        const overdueEmis = await db.manyOrNone(
            `SELECT 
                es.id, es.emi_number, es.emi_amount, es.due_date,
                es.late_fee, es.status,
                (CURRENT_DATE - es.due_date) as days_overdue,
                l.loan_code, l.outstanding_amount,
                CONCAT(u.first_name, ' ', u.last_name) as borrower_name,
                u.phone as borrower_phone
            FROM emi_schedules es
            JOIN loans l ON l.id = es.loan_id
            JOIN users u ON u.id = l.user_id
            WHERE l.bank_id = $1 
            AND es.status = 'OVERDUE'
            ${overdueCondition}
            ORDER BY days_overdue DESC`,
            params
        );

        const summary = await db.one(
            `SELECT 
                COUNT(*) as total_overdue,
                COALESCE(SUM(es.emi_amount), 0) as total_overdue_amount,
                COALESCE(SUM(es.late_fee), 0) as total_late_fees,
                COUNT(DISTINCT l.user_id) as affected_borrowers
            FROM emi_schedules es
            JOIN loans l ON l.id = es.loan_id
            WHERE l.bank_id = $1 AND es.status = 'OVERDUE'`,
            [bankId]
        );

        return {
            overdue_emis: overdueEmis || [],
            summary: {
                total_overdue: parseInt(summary.total_overdue) || 0,
                total_overdue_amount: parseFloat(summary.total_overdue_amount) || 0,
                total_late_fees: parseFloat(summary.total_late_fees) || 0,
                affected_borrowers: parseInt(summary.affected_borrowers) || 0,
            },
            filters,
            generated_at: new Date().toISOString(),
        };
    }

    /**
     * Get application status report
     */
    async getApplicationReport(bankId, filters = {}) {
        const { from_date, to_date } = filters;

        let dateCondition = "";
        const params = [bankId];
        let paramIndex = 2;

        if (from_date) {
            dateCondition += ` AND la.created_at >= $${paramIndex++}`;
            params.push(from_date);
        }
        if (to_date) {
            dateCondition += ` AND la.created_at <= $${paramIndex++}`;
            params.push(to_date);
        }

        const statusBreakdown = await db.manyOrNone(
            `SELECT 
                la.status,
                COUNT(*) as count,
                COALESCE(SUM(la.requested_amount), 0) as total_requested,
                COALESCE(SUM(la.approved_amount), 0) as total_approved
            FROM loan_applications la
            WHERE la.bank_id = $1 ${dateCondition}
            GROUP BY la.status
            ORDER BY count DESC`,
            params
        );

        const productBreakdown = await db.manyOrNone(
            `SELECT 
                lp.product_name,
                lp.product_code,
                COUNT(la.id) as applications_count,
                COALESCE(SUM(la.requested_amount), 0) as total_requested
            FROM loan_applications la
            LEFT JOIN loan_products lp ON lp.id = la.product_id
            WHERE la.bank_id = $1 ${dateCondition}
            GROUP BY lp.id, lp.product_name, lp.product_code
            ORDER BY applications_count DESC`,
            params
        );

        return {
            status_breakdown: statusBreakdown || [],
            product_breakdown: productBreakdown || [],
            filters: { from_date, to_date },
            generated_at: new Date().toISOString(),
        };
    }

    /**
     * Save generated report to database
     */
    async saveGeneratedReport(bankId, reportType, reportData, filePath = null) {
        const report = await db.one(
            `INSERT INTO generated_reports 
            (generated_by_type, generated_by_id, parameters_used, file_path, file_size, status, expires_at)
            VALUES ('BANK', $1, $2, $3, $4, 'COMPLETED', NOW() + INTERVAL '7 days')
            RETURNING *`,
            [
                bankId,
                JSON.stringify({ report_type: reportType, ...reportData.filters }),
                filePath,
                filePath ? 0 : 0,
            ]
        );

        return report;
    }

    /**
     * Get list of generated reports
     */
    async getGeneratedReports(bankId, page = 1, limit = 20) {
        const offset = (page - 1) * limit;

        const [reports, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    id, parameters_used, file_path, file_size, 
                    status, error_message, expires_at, created_at
                FROM generated_reports
                WHERE generated_by_type = 'BANK' 
                AND generated_by_id = $1
                AND expires_at > NOW()
                ORDER BY created_at DESC
                LIMIT $2 OFFSET $3`,
                [bankId, limit, offset]
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM generated_reports
                WHERE generated_by_type = 'BANK' 
                AND generated_by_id = $1
                AND expires_at > NOW()`,
                [bankId]
            ),
        ]);

        return {
            reports: reports || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }
}

module.exports = new BankReportsService();
