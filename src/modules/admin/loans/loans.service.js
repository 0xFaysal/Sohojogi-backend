/**
 * Admin Loans Management Service
 * ================================
 * Business logic for admin loan management
 *
 * Tables used:
 *   loans, loan_applications, loan_products, loan_disbursements,
 *   loan_repayments, emi_schedules, loan_application_documents,
 *   users, banks, shops, audit_trails
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");

class AdminLoansService {
    // ─── AUDIT HELPER ────────────────────────────────────
    async _audit(
        adminId,
        actionType,
        targetType,
        targetId,
        description,
        extra = {},
    ) {
        const validActions = [
            "LOGIN",
            "LOGOUT",
            "CREATE",
            "UPDATE",
            "DELETE",
            "APPROVE",
            "REJECT",
            "SUSPEND",
            "RESOLVE",
            "EXPORT",
        ];
        const mappedAction = validActions.includes(actionType)
            ? actionType
            : "UPDATE";
        await db.none(
            `INSERT INTO audit_trails
                (actor_type, actor_id, action, entity_type, entity_id, reason, ip_address, old_values, new_values)
             VALUES ('ADMIN', $1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                adminId,
                mappedAction,
                targetType,
                targetId,
                description,
                extra.ip || "0.0.0.0",
                extra.oldValue ? JSON.stringify(extra.oldValue) : null,
                extra.newValue ? JSON.stringify(extra.newValue) : null,
            ],
        );
    }

    // ─── LIST LOANS ──────────────────────────────────────
    async getLoans(query) {
        const {
            page,
            limit,
            status,
            search,
            userId,
            bankId,
            shopId,
            sort,
            order,
        } = query;
        const offset = (page - 1) * limit;
        const conditions = [];
        const params = [];
        let idx = 1;

        if (status) {
            conditions.push(`l.status = $${idx++}`);
            params.push(status);
        }
        if (userId) {
            conditions.push(`l.user_id = $${idx++}`);
            params.push(userId);
        }
        if (bankId) {
            conditions.push(`l.bank_id = $${idx++}`);
            params.push(bankId);
        }
        if (shopId) {
            conditions.push(`l.shop_id = $${idx++}`);
            params.push(shopId);
        }
        if (search) {
            conditions.push(
                `(l.loan_code ILIKE $${idx} OR u.first_name ILIKE $${idx} OR u.last_name ILIKE $${idx} OR u.phone ILIKE $${idx})`,
            );
            params.push(`%${search}%`);
            idx++;
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";
        const validSorts = {
            created_at: "l.created_at",
            outstanding_amount: "l.outstanding_amount",
            next_emi_date: "l.next_emi_date",
            total_amount: "l.total_amount",
        };
        const sortCol = validSorts[sort] || "l.created_at";
        const sortDir = order === "asc" ? "ASC" : "DESC";

        const [loans, countResult] = await Promise.all([
            db.any(
                `SELECT l.*,
                        u.first_name || ' ' || u.last_name AS user_name,
                        u.phone AS user_phone,
                        b.bank_name,
                        s.shop_name
                 FROM loans l
                 JOIN users u ON u.id = l.user_id
                 JOIN banks b ON b.id = l.bank_id
                 JOIN shops s ON s.id = l.shop_id
                 ${where}
                 ORDER BY ${sortCol} ${sortDir}
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) FROM loans l
                 JOIN users u ON u.id = l.user_id
                 ${where}`,
                params,
            ),
        ]);

        return {
            loans,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── LOAN STATS ──────────────────────────────────────
    async getStats() {
        const stats = await db.one(`
            SELECT
                COUNT(*) AS total_loans,
                COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active_loans,
                COUNT(*) FILTER (WHERE status = 'DEFAULTED') AS defaulted_loans,
                COUNT(*) FILTER (WHERE status = 'CLOSED') AS closed_loans,
                COUNT(*) FILTER (WHERE status = 'WRITTEN_OFF') AS written_off,
                COALESCE(SUM(total_amount), 0) AS total_disbursed,
                COALESCE(SUM(outstanding_amount) FILTER (WHERE status = 'ACTIVE'), 0) AS total_outstanding,
                COALESCE(SUM(total_paid), 0) AS total_collected,
                COALESCE(SUM(late_fees_accumulated), 0) AS total_late_fees,
                COALESCE(AVG(interest_rate) FILTER (WHERE status = 'ACTIVE'), 0) AS avg_interest_rate
            FROM loans
        `);

        const appStats = await db.one(`
            SELECT
                COUNT(*) AS total_applications,
                COUNT(*) FILTER (WHERE status = 'SUBMITTED') AS pending_review,
                COUNT(*) FILTER (WHERE status = 'UNDER_REVIEW') AS under_review,
                COUNT(*) FILTER (WHERE status = 'APPROVED') AS approved,
                COUNT(*) FILTER (WHERE status = 'REJECTED') AS rejected,
                COUNT(*) FILTER (WHERE status = 'DISBURSED') AS disbursed
            FROM loan_applications
        `);

        const emiStats = await db.one(`
            SELECT
                COUNT(*) FILTER (WHERE status = 'OVERDUE') AS overdue_emis,
                COUNT(*) FILTER (WHERE status = 'DUE') AS due_emis,
                COALESCE(SUM(emi_amount - paid_amount) FILTER (WHERE status = 'OVERDUE'), 0) AS overdue_amount
            FROM emi_schedules
        `);

        return {loans: stats, applications: appStats, emis: emiStats};
    }

    // ─── LOAN DETAILS ────────────────────────────────────
    async getLoanDetails(loanId) {
        const loan = await db.oneOrNone(
            `SELECT l.*,
                    u.first_name || ' ' || u.last_name AS user_name,
                    u.phone AS user_phone, u.email AS user_email,
                    b.bank_name,
                    s.shop_name,
                    la.application_code, la.employment_type, la.purpose,
                    la.credit_score_at_application
             FROM loans l
             JOIN users u ON u.id = l.user_id
             JOIN banks b ON b.id = l.bank_id
             JOIN shops s ON s.id = l.shop_id
             JOIN loan_applications la ON la.id = l.application_id
             WHERE l.id = $1`,
            [loanId],
        );
        if (!loan) throw new ApiError(404, "Loan not found");

        // Get EMI schedule
        const emis = await db.any(
            `SELECT * FROM emi_schedules WHERE loan_id = $1 ORDER BY emi_number ASC`,
            [loanId],
        );

        // Get recent repayments
        const repayments = await db.any(
            `SELECT * FROM loan_repayments WHERE loan_id = $1 ORDER BY created_at DESC LIMIT 10`,
            [loanId],
        );

        // Get disbursements
        const disbursements = await db.any(
            `SELECT * FROM loan_disbursements WHERE loan_id = $1 ORDER BY created_at DESC`,
            [loanId],
        );

        return {loan, emis, repayments, disbursements};
    }

    // ─── LIST APPLICATIONS ───────────────────────────────
    async getApplications(query) {
        const {page, limit, status, search, userId, bankId, sort, order} =
            query;
        const offset = (page - 1) * limit;
        const conditions = [];
        const params = [];
        let idx = 1;

        if (status) {
            conditions.push(`la.status = $${idx++}`);
            params.push(status);
        }
        if (userId) {
            conditions.push(`la.user_id = $${idx++}`);
            params.push(userId);
        }
        if (bankId) {
            conditions.push(`la.bank_id = $${idx++}`);
            params.push(bankId);
        }
        if (search) {
            conditions.push(
                `(la.application_code ILIKE $${idx} OR u.first_name ILIKE $${idx} OR u.last_name ILIKE $${idx} OR u.phone ILIKE $${idx})`,
            );
            params.push(`%${search}%`);
            idx++;
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";
        const validSorts = {
            created_at: "la.created_at",
            requested_amount: "la.requested_amount",
            status: "la.status",
        };
        const sortCol = validSorts[sort] || "la.created_at";
        const sortDir = order === "asc" ? "ASC" : "DESC";

        const [applications, countResult] = await Promise.all([
            db.any(
                `SELECT la.*,
                        u.first_name || ' ' || u.last_name AS user_name,
                        u.phone AS user_phone,
                        b.bank_name,
                        s.shop_name,
                        lp.product_name
                 FROM loan_applications la
                 JOIN users u ON u.id = la.user_id
                 JOIN banks b ON b.id = la.bank_id
                 JOIN shops s ON s.id = la.shop_id
                 JOIN loan_products lp ON lp.id = la.product_id
                 ${where}
                 ORDER BY ${sortCol} ${sortDir}
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) FROM loan_applications la
                 JOIN users u ON u.id = la.user_id
                 ${where}`,
                params,
            ),
        ]);

        return {
            applications,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── APPLICATION DETAILS ─────────────────────────────
    async getApplicationDetails(applicationId) {
        const app = await db.oneOrNone(
            `SELECT la.*,
                    u.first_name || ' ' || u.last_name AS user_name,
                    u.phone AS user_phone, u.email AS user_email,
                    b.bank_name,
                    s.shop_name,
                    lp.product_name, lp.product_code, lp.interest_rate AS product_interest_rate,
                    lp.min_amount, lp.max_amount, lp.min_credit_score
             FROM loan_applications la
             JOIN users u ON u.id = la.user_id
             JOIN banks b ON b.id = la.bank_id
             JOIN shops s ON s.id = la.shop_id
             JOIN loan_products lp ON lp.id = la.product_id
             WHERE la.id = $1`,
            [applicationId],
        );
        if (!app) throw new ApiError(404, "Loan application not found");

        // Get documents
        const documents = await db.any(
            `SELECT * FROM loan_application_documents WHERE application_id = $1 ORDER BY uploaded_at DESC`,
            [applicationId],
        );

        // Get credit score
        const creditScore = await db.oneOrNone(
            `SELECT current_score, score_tier, credit_limit, available_credit
             FROM credit_scores WHERE user_id = $1`,
            [app.user_id],
        );

        return {application: app, documents, creditScore};
    }

    // ─── UPDATE APPLICATION STATUS ───────────────────────
    async updateApplicationStatus(applicationId, body, adminId) {
        const app = await db.oneOrNone(
            `SELECT id, status, user_id, application_code FROM loan_applications WHERE id = $1`,
            [applicationId],
        );
        if (!app) throw new ApiError(404, "Loan application not found");

        // Validate status transitions
        const validTransitions = {
            SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
            UNDER_REVIEW: ["DOCUMENTS_REQUIRED", "APPROVED", "REJECTED"],
            DOCUMENTS_REQUIRED: ["UNDER_REVIEW", "REJECTED"],
        };
        const allowed = validTransitions[app.status];
        if (!allowed || !allowed.includes(body.status)) {
            throw new ApiError(
                400,
                `Cannot transition from ${app.status} to ${body.status}`,
            );
        }

        const updates = {status: body.status, updated_at: new Date()};
        if (body.status === "REJECTED") {
            updates.rejection_reason = body.rejectionReason;
            updates.reviewed_by = adminId;
            updates.reviewed_at = new Date();
        }
        if (body.status === "APPROVED") {
            updates.approved_amount = body.approvedAmount;
            updates.reviewed_by = adminId;
            updates.reviewed_at = new Date();
            updates.approved_at = new Date();
        }
        if (body.status === "UNDER_REVIEW") {
            updates.reviewed_by = adminId;
        }

        const setClauses = Object.keys(updates).map(
            (k, i) => `${k} = $${i + 2}`,
        );
        const values = Object.values(updates);

        const updated = await db.one(
            `UPDATE loan_applications SET ${setClauses.join(", ")} WHERE id = $1 RETURNING *`,
            [applicationId, ...values],
        );

        // Audit
        const actionType =
            body.status === "APPROVED"
                ? "APPROVE"
                : body.status === "REJECTED"
                  ? "REJECT"
                  : "UPDATE";
        await this._audit(
            adminId,
            actionType,
            "LOAN",
            app.id?.toString() || applicationId.toString(),
            `Application ${app.application_code} status changed to ${body.status}`,
            {
                oldValue: {status: app.status},
                newValue: {status: body.status},
            },
        );

        // Notify user
        await db.none(
            `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
             VALUES ('USER', $1, 'LOAN_STATUS', $2, $3, 'IN_APP')`,
            [
                app.user_id,
                `Loan Application ${body.status === "APPROVED" ? "Approved" : body.status === "REJECTED" ? "Rejected" : "Updated"}`,
                `Your loan application ${app.application_code} has been ${body.status.toLowerCase().replace(/_/g, " ")}.`,
            ],
        );

        return updated;
    }

    // ─── LIST LOAN PRODUCTS ──────────────────────────────
    async getProducts(query) {
        const {page, limit, bankId, isActive} = query;
        const offset = (page - 1) * limit;
        const conditions = [];
        const params = [];
        let idx = 1;

        if (bankId) {
            conditions.push(`lp.bank_id = $${idx++}`);
            params.push(bankId);
        }
        if (isActive !== undefined) {
            conditions.push(`lp.is_active = $${idx++}`);
            params.push(isActive);
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const [products, countResult] = await Promise.all([
            db.any(
                `SELECT lp.*, b.bank_name,
                        (SELECT COUNT(*) FROM loan_applications la WHERE la.product_id = lp.id) AS application_count,
                        (SELECT COUNT(*) FROM loan_applications la WHERE la.product_id = lp.id AND la.status = 'DISBURSED') AS disbursed_count
                 FROM loan_products lp
                 JOIN banks b ON b.id = lp.bank_id
                 ${where}
                 ORDER BY lp.created_at DESC
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(`SELECT COUNT(*) FROM loan_products lp ${where}`, params),
        ]);

        return {
            products,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── LOAN REPAYMENTS ─────────────────────────────────
    async getRepayments(loanId, query) {
        const {page, limit, status} = query;
        const offset = (page - 1) * limit;
        const conditions = [`lr.loan_id = $1`];
        const params = [loanId];
        let idx = 2;

        if (status) {
            conditions.push(`lr.status = $${idx++}`);
            params.push(status);
        }

        const where = `WHERE ${conditions.join(" AND ")}`;

        const [repayments, countResult] = await Promise.all([
            db.any(
                `SELECT lr.*,
                        u.first_name || ' ' || u.last_name AS user_name
                 FROM loan_repayments lr
                 JOIN users u ON u.id = lr.user_id
                 ${where}
                 ORDER BY lr.created_at DESC
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(`SELECT COUNT(*) FROM loan_repayments lr ${where}`, params),
        ]);

        return {
            repayments,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── EMI SCHEDULE ────────────────────────────────────
    async getEmiSchedule(loanId, query) {
        const conditions = [`loan_id = $1`];
        const params = [loanId];
        let idx = 2;

        if (query.status) {
            conditions.push(`status = $${idx++}`);
            params.push(query.status);
        }

        const where = `WHERE ${conditions.join(" AND ")}`;

        const emis = await db.any(
            `SELECT * FROM emi_schedules ${where} ORDER BY emi_number ASC`,
            params,
        );

        return {emis};
    }

    // ─── DISBURSEMENTS ───────────────────────────────────
    async getDisbursements(loanId) {
        const disbursements = await db.any(
            `SELECT ld.*,
                    s.shop_name
             FROM loan_disbursements ld
             JOIN shops s ON s.id = ld.shop_id
             WHERE ld.loan_id = $1
             ORDER BY ld.created_at DESC`,
            [loanId],
        );
        return {disbursements};
    }
}

module.exports = new AdminLoansService();
