/**
 * Bank Applications Service
 * =========================
 * Business logic for managing loan applications.
 * Provides detailed application view with user, shop, and credit data.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class BankApplicationsService {
    /**
     * Get all applications with filters and pagination
     */
    async getApplications(bankId, filters = {}) {
        const {
            status,
            search,
            from_date,
            to_date,
            page = 1,
            limit = 20,
        } = filters;

        const offset = (page - 1) * limit;
        const conditions = ["la.bank_id = $1"];
        const params = [bankId];
        let paramIndex = 2;

        if (status) {
            conditions.push(`la.status = $${paramIndex++}`);
            params.push(status);
        }

        if (search) {
            conditions.push(`(
                CONCAT(u.first_name, ' ', u.last_name) ILIKE $${paramIndex}
                OR la.application_code ILIKE $${paramIndex}
                OR u.phone ILIKE $${paramIndex}
            )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (from_date) {
            conditions.push(`la.created_at >= $${paramIndex++}`);
            params.push(from_date);
        }

        if (to_date) {
            conditions.push(`la.created_at <= $${paramIndex++}`);
            params.push(to_date);
        }

        const whereClause = conditions.join(" AND ");

        const [applications, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    la.id, la.application_code, la.requested_amount, la.approved_amount,
                    la.status, la.purpose, la.tenure_months, la.interest_rate,
                    la.credit_score_at_application, la.created_at, la.updated_at,
                    la.reviewed_at, la.approved_at, la.rejection_reason,
                    CONCAT(u.first_name, ' ', u.last_name) as user_name,
                    u.phone as user_phone,
                    u.profile_photo as user_avatar,
                    cs.current_score as credit_score,
                    ct.tier_name as credit_tier,
                    s.shop_name,
                    s.id as shop_id,
                    lp.product_name,
                    lp.product_code
                FROM loan_applications la
                JOIN users u ON u.id = la.user_id
                LEFT JOIN credit_scores cs ON cs.user_id = u.id
                LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                    AND cs.current_score <= ct.max_score
                LEFT JOIN shops s ON s.id = la.shop_id
                LEFT JOIN loan_products lp ON lp.id = la.product_id
                WHERE ${whereClause}
                ORDER BY la.created_at DESC
                LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                [...params, limit, offset]
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM loan_applications la
                JOIN users u ON u.id = la.user_id
                WHERE ${whereClause}`,
                params
            ),
        ]);

        return {
            applications: applications || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get single application with full details
     */
    async getApplicationById(applicationId, bankId) {
        const application = await db.oneOrNone(
            `SELECT 
                la.*,
                CONCAT(u.first_name, ' ', u.last_name) as user_name,
                u.first_name, u.last_name,
                u.phone as user_phone,
                u.email as user_email,
                u.profile_photo as user_avatar,
                u.date_of_birth,
                u.gender,
                u.status as user_status,
                u.nid_verified,
                u.created_at as user_created_at,
                lp.product_name,
                lp.product_code,
                lp.description as product_description,
                lp.interest_type
            FROM loan_applications la
            JOIN users u ON u.id = la.user_id
            LEFT JOIN loan_products lp ON lp.id = la.product_id
            WHERE la.id = $1 AND la.bank_id = $2`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        return application;
    }

    /**
     * Get user details for an application including NID images
     */
    async getUserDetails(applicationId, bankId) {
        const application = await db.oneOrNone(
            `SELECT la.user_id, la.bank_id
            FROM loan_applications la
            WHERE la.id = $1 AND la.bank_id = $2`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        // Get user profile
        const user = await db.oneOrNone(
            `SELECT 
                u.id, u.first_name, u.last_name, u.phone, u.email,
                u.profile_photo, u.date_of_birth, u.gender,
                u.status as user_status, u.nid_verified,
                u.created_at,
                cs.current_score, cs.credit_limit, cs.used_credit,
                cs.available_credit, cs.total_transactions, 
                cs.on_time_payments, cs.late_payments, cs.defaults,
                ct.tier_name, ct.benefits as tier_benefits
            FROM users u
            LEFT JOIN credit_scores cs ON cs.user_id = u.id
            LEFT JOIN credit_tiers ct ON cs.current_score >= ct.min_score 
                AND cs.current_score <= ct.max_score
            WHERE u.id = $1`,
            [application.user_id]
        );

        // Get NID documents
        const documents = await db.manyOrNone(
            `SELECT 
                id, document_type, file_path, verification_status,
                verified_at, rejection_reason, created_at
            FROM documents
            WHERE entity_type = 'USER' 
            AND entity_id = $1
            AND document_type IN ('NID_FRONT', 'NID_BACK', 'PROFILE_PHOTO')
            ORDER BY document_type`,
            [application.user_id]
        );

        return {
            user,
            documents: {
                nid_front: documents.find((d) => d.document_type === "NID_FRONT"),
                nid_back: documents.find((d) => d.document_type === "NID_BACK"),
                profile_photo: documents.find((d) => d.document_type === "PROFILE_PHOTO"),
                all: documents,
            },
        };
    }

    /**
     * Get shop details for an application
     */
    async getShopDetails(applicationId, bankId) {
        const application = await db.oneOrNone(
            `SELECT la.shop_id, la.bank_id
            FROM loan_applications la
            WHERE la.id = $1 AND la.bank_id = $2`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        if (!application.shop_id) {
            return null;
        }

        const shop = await db.oneOrNone(
            `SELECT 
                s.id, s.shop_name, s.owner_name, s.phone, s.email,
                s.shop_logo, s.status, s.is_verified,
                s.address_division, s.address_district, s.address_upazila,
                s.address_details, s.latitude, s.longitude,
                s.created_at,
                st.type_name as shop_type,
                (SELECT COUNT(*) FROM shop_customers WHERE shop_id = s.id) as total_customers,
                (SELECT COUNT(*) FROM dues WHERE shop_id = s.id) as total_dues,
                (SELECT COALESCE(SUM(original_amount), 0) FROM dues WHERE shop_id = s.id) as total_due_amount
            FROM shops s
            LEFT JOIN shop_types st ON st.id = s.shop_type
            WHERE s.id = $1`,
            [application.shop_id]
        );

        // Get shop documents for verification
        const documents = await db.manyOrNone(
            `SELECT 
                id, document_type, file_path, verification_status, created_at
            FROM documents
            WHERE entity_type = 'SHOP' 
            AND entity_id = $1
            ORDER BY document_type`,
            [application.shop_id]
        );

        return {
            shop,
            documents,
        };
    }

    /**
     * Get transaction history for the user
     */
    async getTransactionHistory(applicationId, bankId, limit = 20) {
        const application = await db.oneOrNone(
            `SELECT la.user_id, la.bank_id
            FROM loan_applications la
            WHERE la.id = $1 AND la.bank_id = $2`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        // Get dues
        const dues = await db.manyOrNone(
            `SELECT 
                d.id, d.due_code, d.original_amount, d.current_balance,
                d.total_amount, d.status, d.due_date, d.is_overdue,
                d.created_at, d.paid_at,
                s.shop_name
            FROM dues d
            JOIN shops s ON s.id = d.shop_id
            WHERE d.user_id = $1
            ORDER BY d.created_at DESC
            LIMIT $2`,
            [application.user_id, limit]
        );

        // Get payments
        const payments = await db.manyOrNone(
            `SELECT 
                p.id, p.payment_code, p.amount, p.payment_method,
                p.payment_type, p.status, p.created_at,
                s.shop_name
            FROM payments p
            LEFT JOIN shops s ON s.id = p.shop_id
            WHERE p.user_id = $1
            ORDER BY p.created_at DESC
            LIMIT $2`,
            [application.user_id, limit]
        );

        // Get previous loans
        const loans = await db.manyOrNone(
            `SELECT 
                l.id, l.loan_code, l.principal_amount, l.outstanding_amount,
                l.status, l.start_date, l.end_date, l.paid_emis, l.total_emis,
                b.bank_name
            FROM loans l
            JOIN banks b ON b.id = l.bank_id
            WHERE l.user_id = $1
            ORDER BY l.created_at DESC
            LIMIT $2`,
            [application.user_id, limit]
        );

        return {
            dues,
            payments,
            loans,
            summary: {
                total_dues: dues.length,
                total_paid_dues: dues.filter((d) => d.status === "PAID").length,
                total_overdue: dues.filter((d) => d.is_overdue).length,
                total_payments: payments.length,
                total_previous_loans: loans.length,
            },
        };
    }

    /**
     * Get credit score history for the user
     */
    async getCreditHistory(applicationId, bankId, limit = 20) {
        const application = await db.oneOrNone(
            `SELECT la.user_id, la.bank_id
            FROM loan_applications la
            WHERE la.id = $1 AND la.bank_id = $2`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        const history = await db.manyOrNone(
            `SELECT 
                id, old_score, new_score, score_change,
                change_reason, trigger_type, created_at
            FROM credit_score_history
            WHERE user_id = $1
            ORDER BY created_at DESC
            LIMIT $2`,
            [application.user_id, limit]
        );

        return history || [];
    }

    /**
     * Approve a loan application
     */
    async approveApplication(applicationId, bankId, approvalData) {
        const {approved_amount, notes} = approvalData;

        const application = await db.oneOrNone(
            `SELECT * FROM loan_applications 
            WHERE id = $1 AND bank_id = $2 AND status IN ('SUBMITTED', 'UNDER_REVIEW')`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found or already processed");
        }

        const updated = await db.one(
            `UPDATE loan_applications 
            SET status = 'APPROVED',
                approved_amount = $3,
                approved_at = NOW(),
                reviewed_by = 'Bank Agent',
                reviewed_at = NOW(),
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2
            RETURNING *`,
            [applicationId, bankId, approved_amount || application.requested_amount]
        );

        // TODO: Create notification for user

        return updated;
    }

    /**
     * Reject a loan application
     */
    async rejectApplication(applicationId, bankId, rejectionData) {
        const {reason} = rejectionData;

        const application = await db.oneOrNone(
            `SELECT * FROM loan_applications 
            WHERE id = $1 AND bank_id = $2 AND status IN ('SUBMITTED', 'UNDER_REVIEW')`,
            [applicationId, bankId]
        );

        if (!application) {
            throw ApiError.notFound("Application not found or already processed");
        }

        const updated = await db.one(
            `UPDATE loan_applications 
            SET status = 'REJECTED',
                rejection_reason = $3,
                reviewed_by = 'Bank Agent',
                reviewed_at = NOW(),
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2
            RETURNING *`,
            [applicationId, bankId, reason]
        );

        // TODO: Create notification for user

        return updated;
    }

    /**
     * Update application status to under review
     */
    async markUnderReview(applicationId, bankId) {
        const updated = await db.oneOrNone(
            `UPDATE loan_applications 
            SET status = 'UNDER_REVIEW',
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2 AND status = 'SUBMITTED'
            RETURNING *`,
            [applicationId, bankId]
        );

        if (!updated) {
            throw ApiError.notFound("Application not found or not in submitted status");
        }

        return updated;
    }

    /**
     * Request additional documents
     */
    async requestDocuments(applicationId, bankId, requestData) {
        const {documents_required, message} = requestData;

        const updated = await db.oneOrNone(
            `UPDATE loan_applications 
            SET status = 'DOCUMENTS_REQUIRED',
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2 AND status IN ('SUBMITTED', 'UNDER_REVIEW')
            RETURNING *`,
            [applicationId, bankId]
        );

        if (!updated) {
            throw ApiError.notFound("Application not found or not in valid status");
        }

        // TODO: Create notification for user with required documents list

        return updated;
    }
}

module.exports = new BankApplicationsService();
