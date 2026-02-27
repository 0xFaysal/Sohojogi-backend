/**
 * Bank User Access Service
 * =========================
 * Business logic for banks to access user financial data.
 * All queries are read-only — banks cannot modify user data.
 *
 * Endpoints:
 * - Search users by name/phone/email/NID
 * - Get user profile + credit score
 * - Get user financial summary
 * - Get user transaction history
 * - Get user credit score history
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class BankUserAccessService {
    /**
     * Search users by name, phone, email, or NID
     */
    async searchUsers(query, page = 1, limit = 20) {
        const offset = (page - 1) * limit;
        const searchTerm = `%${query}%`;

        const [users, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    u.id, u.first_name, u.last_name, u.phone, u.email,
                    u.profile_picture, u.is_verified, u.created_at,
                    cs.current_score as credit_score,
                    ct.tier_name as credit_tier
                FROM users u
                LEFT JOIN credit_scores cs ON cs.user_id = u.id
                LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                    AND cs.current_score <= ct.max_score
                WHERE u.status = 'ACTIVE'
                  AND (
                    u.first_name ILIKE $1 OR u.last_name ILIKE $1
                    OR u.phone ILIKE $1 OR u.email ILIKE $1
                    OR u.nid_number ILIKE $1
                    OR CONCAT(u.first_name, ' ', u.last_name) ILIKE $1
                  )
                ORDER BY u.first_name ASC
                LIMIT $2 OFFSET $3`,
                [searchTerm, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM users u
                WHERE u.status = 'ACTIVE'
                  AND (
                    u.first_name ILIKE $1 OR u.last_name ILIKE $1
                    OR u.phone ILIKE $1 OR u.email ILIKE $1
                    OR u.nid_number ILIKE $1
                    OR CONCAT(u.first_name, ' ', u.last_name) ILIKE $1
                  )`,
                [searchTerm],
            ),
        ]);

        return {
            users,
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get user profile with credit score details
     */
    async getUserProfile(userId) {
        const user = await db.oneOrNone(
            `SELECT 
                u.id, u.first_name, u.last_name, u.phone, u.email,
                u.profile_picture, u.date_of_birth, u.gender,
                u.address_division, u.address_district, u.address_upazila,
                u.address_details, u.is_verified, u.nid_verified,
                u.created_at,
                cs.current_score, cs.max_credit_limit, cs.used_credit,
                cs.total_dues_taken, cs.total_dues_paid, cs.total_defaults,
                cs.last_calculated_at,
                ct.tier_name, ct.min_score, ct.max_score, ct.credit_limit_multiplier,
                ct.benefits as tier_benefits
            FROM users u
            LEFT JOIN credit_scores cs ON cs.user_id = u.id
            LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                AND cs.current_score <= ct.max_score
            WHERE u.id = $1 AND u.status = 'ACTIVE'`,
            [userId],
        );

        if (!user) {
            throw ApiError.notFound("User not found");
        }

        return {
            id: user.id,
            name: `${user.first_name} ${user.last_name}`.trim(),
            first_name: user.first_name,
            last_name: user.last_name,
            phone: user.phone,
            email: user.email,
            profile_picture: user.profile_picture,
            date_of_birth: user.date_of_birth,
            gender: user.gender,
            address: {
                division: user.address_division,
                district: user.address_district,
                upazila: user.address_upazila,
                details: user.address_details,
            },
            verification: {
                is_verified: user.is_verified,
                nid_verified: user.nid_verified,
            },
            credit_score: {
                score: user.current_score ? parseInt(user.current_score) : null,
                max_credit_limit: user.max_credit_limit
                    ? parseFloat(user.max_credit_limit)
                    : 0,
                used_credit: user.used_credit
                    ? parseFloat(user.used_credit)
                    : 0,
                available_credit: user.max_credit_limit
                    ? parseFloat(user.max_credit_limit) -
                      parseFloat(user.used_credit || 0)
                    : 0,
                total_dues_taken: user.total_dues_taken
                    ? parseInt(user.total_dues_taken)
                    : 0,
                total_dues_paid: user.total_dues_paid
                    ? parseInt(user.total_dues_paid)
                    : 0,
                total_defaults: user.total_defaults
                    ? parseInt(user.total_defaults)
                    : 0,
                last_calculated: user.last_calculated_at,
                tier: user.tier_name
                    ? {
                          name: user.tier_name,
                          min_score: user.min_score,
                          max_score: user.max_score,
                          credit_multiplier: parseFloat(
                              user.credit_limit_multiplier || 1,
                          ),
                          benefits: user.tier_benefits,
                      }
                    : null,
            },
            member_since: user.created_at,
        };
    }

    /**
     * Get user financial summary — dues overview, payment stats, shop relationships
     */
    async getFinancialSummary(userId) {
        const [duesSummary, paymentStats, topShops] = await Promise.all([
            // Dues Summary
            db.one(
                `SELECT 
                    COUNT(*) as total_dues,
                    COUNT(*) FILTER (WHERE status = 'ACTIVE' OR status = 'PARTIALLY_PAID') as active_dues,
                    COUNT(*) FILTER (WHERE status = 'PAID') as paid_dues,
                    COUNT(*) FILTER (WHERE status = 'OVERDUE' OR is_overdue = true) as overdue_dues,
                    COUNT(*) FILTER (WHERE status = 'DEFAULTED') as defaulted_dues,
                    COALESCE(SUM(original_amount), 0) as total_borrowed,
                    COALESCE(SUM(current_balance) FILTER (WHERE status IN ('ACTIVE', 'PARTIALLY_PAID', 'OVERDUE')), 0) as current_outstanding,
                    COALESCE(SUM(original_amount) FILTER (WHERE status = 'PAID'), 0) as total_repaid,
                    COALESCE(AVG(EXTRACT(EPOCH FROM (COALESCE(paid_at, NOW()) - created_at)) / 86400) 
                        FILTER (WHERE status = 'PAID'), 0) as avg_repayment_days
                FROM dues
                WHERE user_id = $1`,
                [userId],
            ),

            // Payment stats
            db.one(
                `SELECT 
                    COUNT(*) as total_payments,
                    COALESCE(SUM(amount), 0) as total_paid,
                    COALESCE(AVG(amount), 0) as avg_payment,
                    COUNT(DISTINCT payment_method) as payment_methods_used,
                    COUNT(*) FILTER (WHERE payment_method = 'CASH') as cash_payments,
                    COUNT(*) FILTER (WHERE payment_method = 'SSLCOMMERZ') as ssl_payments,
                    MAX(created_at) as last_payment_date
                FROM payments
                WHERE user_id = $1 AND status = 'COMPLETED'`,
                [userId],
            ),

            // Top shops by relationship
            db.manyOrNone(
                `SELECT 
                    s.id as shop_id, s.shop_name, s.shop_logo,
                    sc.transaction_count,
                    sc.current_due_balance,
                    sc.total_due_paid,
                    sc.created_at as relationship_since
                FROM shop_customers sc
                INNER JOIN shops s ON s.id = sc.shop_id
                WHERE sc.user_id = $1
                ORDER BY sc.transaction_count DESC
                LIMIT 10`,
                [userId],
            ),
        ]);

        return {
            dues: {
                total: parseInt(duesSummary.total_dues),
                active: parseInt(duesSummary.active_dues),
                paid: parseInt(duesSummary.paid_dues),
                overdue: parseInt(duesSummary.overdue_dues),
                defaulted: parseInt(duesSummary.defaulted_dues),
                total_borrowed: parseFloat(duesSummary.total_borrowed),
                current_outstanding: parseFloat(
                    duesSummary.current_outstanding,
                ),
                total_repaid: parseFloat(duesSummary.total_repaid),
                avg_repayment_days: Math.round(
                    parseFloat(duesSummary.avg_repayment_days),
                ),
            },
            payments: {
                total_count: parseInt(paymentStats.total_payments),
                total_amount: parseFloat(paymentStats.total_paid),
                avg_payment: parseFloat(paymentStats.avg_payment),
                methods_used: parseInt(paymentStats.payment_methods_used),
                cash_count: parseInt(paymentStats.cash_payments),
                online_count: parseInt(paymentStats.ssl_payments),
                last_payment: paymentStats.last_payment_date,
            },
            shop_relationships: topShops.map((s) => ({
                shop_id: s.shop_id,
                shop_name: s.shop_name,
                shop_logo: s.shop_logo,
                transaction_count: parseInt(s.transaction_count),
                current_due: parseFloat(s.current_due_balance || 0),
                total_paid: parseFloat(s.total_due_paid || 0),
                since: s.relationship_since,
            })),
        };
    }

    /**
     * Get user transaction history (paginated)
     */
    async getTransactions(
        userId,
        {page = 1, limit = 20, status, period = "6months"} = {},
    ) {
        const offset = (page - 1) * limit;
        const intervalMap = {
            "1month": "1 month",
            "3months": "3 months",
            "6months": "6 months",
            "1year": "1 year",
            all: null,
        };
        const interval = intervalMap[period];

        const conditions = ["d.user_id = $1"];
        const params = [userId];
        let paramIdx = 2;

        if (status) {
            conditions.push(`d.status = $${paramIdx}`);
            params.push(status);
            paramIdx++;
        }

        if (interval) {
            conditions.push(`d.created_at > NOW() - INTERVAL '${interval}'`);
        }

        const whereClause = conditions.join(" AND ");

        const [transactions, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    d.id, d.due_code, d.original_amount, d.current_balance,
                    d.status, d.is_overdue, d.due_date, d.paid_at,
                    d.created_at,
                    s.id as shop_id, s.shop_name, s.shop_logo,
                    (SELECT COALESCE(SUM(p.amount), 0) FROM payments p 
                     WHERE p.due_id = d.id AND p.status = 'COMPLETED') as amount_paid,
                    (SELECT COUNT(*) FROM payments p 
                     WHERE p.due_id = d.id AND p.status = 'COMPLETED') as payment_count
                FROM dues d
                INNER JOIN shops s ON d.shop_id = s.id
                WHERE ${whereClause}
                ORDER BY d.created_at DESC
                LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
                [...params, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM dues d
                WHERE ${whereClause}`,
                params,
            ),
        ]);

        return {
            transactions: transactions.map((t) => ({
                id: t.id,
                due_code: t.due_code,
                original_amount: parseFloat(t.original_amount),
                current_balance: parseFloat(t.current_balance),
                amount_paid: parseFloat(t.amount_paid),
                status: t.status,
                is_overdue: t.is_overdue,
                due_date: t.due_date,
                paid_at: t.paid_at,
                created_at: t.created_at,
                payment_count: parseInt(t.payment_count),
                shop: {
                    id: t.shop_id,
                    name: t.shop_name,
                    logo: t.shop_logo,
                },
            })),
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get user credit score history
     */
    async getCreditHistory(userId, page = 1, limit = 20) {
        const offset = (page - 1) * limit;

        const [history, countResult, currentScore] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    csh.id, csh.old_score, csh.new_score, csh.score_change,
                    csh.change_reason, csh.factor_details,
                    csh.created_at
                FROM credit_score_history csh
                WHERE csh.user_id = $1
                ORDER BY csh.created_at DESC
                LIMIT $2 OFFSET $3`,
                [userId, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) as total 
                FROM credit_score_history 
                WHERE user_id = $1`,
                [userId],
            ),
            db.oneOrNone(
                `SELECT current_score, last_calculated_at
                FROM credit_scores
                WHERE user_id = $1`,
                [userId],
            ),
        ]);

        return {
            current_score: currentScore
                ? {
                      score: parseInt(currentScore.current_score),
                      last_calculated: currentScore.last_calculated_at,
                  }
                : null,
            history: history.map((h) => ({
                id: h.id,
                old_score: parseInt(h.old_score),
                new_score: parseInt(h.new_score),
                change: parseInt(h.score_change),
                reason: h.change_reason,
                factor_details: h.factor_details,
                date: h.created_at,
            })),
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }
}

module.exports = new BankUserAccessService();
