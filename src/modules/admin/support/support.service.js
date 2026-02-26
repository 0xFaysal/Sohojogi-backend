/**
 * Admin Support Tickets Service
 * ================================
 * Business logic for admin support ticket management
 *
 * Tables used:
 *   support_tickets, support_ticket_replies, support_ticket_categories,
 *   admins, users, shops, banks, audit_trails, notifications
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");

class AdminSupportService {
    // ─── AUDIT HELPER ────────────────────────────────────
    async _audit(adminId, actionType, targetId, description) {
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
        const mapped = validActions.includes(actionType)
            ? actionType
            : "UPDATE";
        await db.none(
            `INSERT INTO audit_trails
                (actor_type, actor_id, action, entity_type, entity_id, reason, ip_address)
             VALUES ('ADMIN', $1, $2, 'DISPUTE', $3, $4, '0.0.0.0'::inet)`,
            [adminId, mapped, targetId, description],
        );
    }

    // ─── LIST TICKETS ────────────────────────────────────
    async getTickets(query) {
        const {
            page,
            limit,
            status,
            priority,
            submittedByType,
            assignedTo,
            categoryId,
            search,
            sort,
            order,
        } = query;
        const offset = (page - 1) * limit;
        const conditions = [];
        const params = [];
        let idx = 1;

        if (status) {
            conditions.push(`st.status = $${idx++}`);
            params.push(status);
        }
        if (priority) {
            conditions.push(`st.priority = $${idx++}`);
            params.push(priority);
        }
        if (submittedByType) {
            conditions.push(`st.submitted_by_type = $${idx++}`);
            params.push(submittedByType);
        }
        if (assignedTo) {
            conditions.push(`st.assigned_to = $${idx++}`);
            params.push(assignedTo);
        }
        if (categoryId) {
            conditions.push(`st.category_id = $${idx++}`);
            params.push(categoryId);
        }
        if (search) {
            conditions.push(
                `(st.ticket_code ILIKE $${idx} OR st.subject ILIKE $${idx} OR st.description ILIKE $${idx})`,
            );
            params.push(`%${search}%`);
            idx++;
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";
        const validSorts = {
            created_at: "st.created_at",
            updated_at: "st.updated_at",
            priority: "st.priority",
            status: "st.status",
        };
        const sortCol = validSorts[sort] || "st.created_at";
        const sortDir = order === "asc" ? "ASC" : "DESC";

        const [tickets, countResult] = await Promise.all([
            db.any(
                `SELECT st.*,
                        stc.category_name,
                        a.full_name AS assigned_name,
                        (SELECT COUNT(*) FROM support_ticket_replies r WHERE r.ticket_id = st.id) AS reply_count
                 FROM support_tickets st
                 LEFT JOIN support_ticket_categories stc ON stc.id = st.category_id
                 LEFT JOIN admins a ON a.id = st.assigned_to
                 ${where}
                 ORDER BY ${sortCol} ${sortDir}
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(`SELECT COUNT(*) FROM support_tickets st ${where}`, params),
        ]);

        // Resolve submitter names
        for (const t of tickets) {
            t.submitter_name = await this._resolveEntityName(
                t.submitted_by_type,
                t.submitted_by_id,
            );
        }

        return {
            tickets,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── RESOLVE ENTITY NAME ─────────────────────────────
    async _resolveEntityName(type, id) {
        if (!type || !id) return "Unknown";
        try {
            if (type === "USER") {
                const u = await db.oneOrNone(
                    `SELECT first_name || ' ' || last_name AS name FROM users WHERE id = $1`,
                    [id],
                );
                return u?.name || "Unknown User";
            }
            if (type === "SHOP") {
                const s = await db.oneOrNone(
                    `SELECT shop_name AS name FROM shops WHERE id = $1`,
                    [id],
                );
                return s?.name || "Unknown Shop";
            }
            if (type === "BANK") {
                const b = await db.oneOrNone(
                    `SELECT bank_name AS name FROM banks WHERE id = $1`,
                    [id],
                );
                return b?.name || "Unknown Bank";
            }
        } catch {
            return "Unknown";
        }
        return "Unknown";
    }

    // ─── TICKET STATS ────────────────────────────────────
    async getStats() {
        const stats = await db.one(`
            SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE status = 'OPEN') AS open_tickets,
                COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS in_progress,
                COUNT(*) FILTER (WHERE status = 'WAITING_RESPONSE') AS waiting_response,
                COUNT(*) FILTER (WHERE status = 'RESOLVED') AS resolved,
                COUNT(*) FILTER (WHERE status = 'CLOSED') AS closed,
                COUNT(*) FILTER (WHERE priority = 'URGENT') AS urgent,
                COUNT(*) FILTER (WHERE priority = 'HIGH') AS high_priority,
                COUNT(*) FILTER (WHERE assigned_to IS NULL AND status NOT IN ('RESOLVED', 'CLOSED')) AS unassigned,
                COALESCE(
                    AVG(EXTRACT(EPOCH FROM (first_response_at - created_at)) / 3600)
                    FILTER (WHERE first_response_at IS NOT NULL),
                    0
                ) AS avg_first_response_hours,
                COALESCE(
                    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600)
                    FILTER (WHERE resolved_at IS NOT NULL),
                    0
                ) AS avg_resolution_hours,
                COALESCE(AVG(satisfaction_rating) FILTER (WHERE satisfaction_rating IS NOT NULL), 0) AS avg_satisfaction
            FROM support_tickets
        `);

        const byType = await db.any(`
            SELECT submitted_by_type, COUNT(*) AS count
            FROM support_tickets
            GROUP BY submitted_by_type
            ORDER BY count DESC
        `);

        return {stats, byType};
    }

    // ─── TICKET DETAILS ──────────────────────────────────
    async getTicketDetails(ticketId) {
        const ticket = await db.oneOrNone(
            `SELECT st.*,
                    stc.category_name, stc.sla_hours,
                    a.full_name AS assigned_name
             FROM support_tickets st
             LEFT JOIN support_ticket_categories stc ON stc.id = st.category_id
             LEFT JOIN admins a ON a.id = st.assigned_to
             WHERE st.id = $1`,
            [ticketId],
        );
        if (!ticket) throw new ApiError(404, "Ticket not found");

        ticket.submitter_name = await this._resolveEntityName(
            ticket.submitted_by_type,
            ticket.submitted_by_id,
        );

        // Get replies
        const replies = await db.any(
            `SELECT * FROM support_ticket_replies WHERE ticket_id = $1 ORDER BY created_at ASC`,
            [ticketId],
        );

        // Resolve reply author names
        for (const r of replies) {
            r.author_name = await this._resolveEntityName(
                r.replied_by_type,
                r.replied_by_id,
            );
        }

        return {ticket, replies};
    }

    // ─── UPDATE TICKET ───────────────────────────────────
    async updateTicket(ticketId, body, adminId) {
        const ticket = await db.oneOrNone(
            `SELECT id, status, priority, assigned_to, ticket_code, submitted_by_type, submitted_by_id FROM support_tickets WHERE id = $1`,
            [ticketId],
        );
        if (!ticket) throw new ApiError(404, "Ticket not found");

        const updates = {};
        const changes = [];

        if (body.status && body.status !== ticket.status) {
            updates.status = body.status;
            changes.push(`status: ${ticket.status} → ${body.status}`);
            if (body.status === "RESOLVED" && !ticket.resolved_at) {
                updates.resolved_at = new Date();
            }
        }
        if (body.priority && body.priority !== ticket.priority) {
            updates.priority = body.priority;
            changes.push(`priority: ${ticket.priority} → ${body.priority}`);
        }
        if (
            body.assignedTo !== undefined &&
            body.assignedTo !== ticket.assigned_to
        ) {
            updates.assigned_to = body.assignedTo;
            changes.push(
                `assigned to admin ${body.assignedTo || "unassigned"}`,
            );
        }

        if (Object.keys(updates).length === 0)
            throw new ApiError(400, "No changes provided");

        updates.updated_at = new Date();
        const setClauses = Object.keys(updates).map(
            (k, i) => `${k} = $${i + 2}`,
        );
        const values = Object.values(updates);

        const updated = await db.one(
            `UPDATE support_tickets SET ${setClauses.join(", ")} WHERE id = $1 RETURNING *`,
            [ticketId, ...values],
        );

        await this._audit(
            adminId,
            body.status === "RESOLVED" ? "RESOLVE" : "UPDATE",
            ticketId,
            `Ticket ${ticket.ticket_code}: ${changes.join(", ")}`,
        );

        // Notify submitter
        await db.none(
            `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
             VALUES ($1, $2, 'TICKET_UPDATE', $3, $4, 'IN_APP')`,
            [
                ticket.submitted_by_type,
                ticket.submitted_by_id,
                `Ticket ${updated.status === "RESOLVED" ? "Resolved" : "Updated"}`,
                `Your ticket ${ticket.ticket_code} has been updated: ${changes.join(", ")}`,
            ],
        );

        return updated;
    }

    // ─── REPLY TO TICKET ─────────────────────────────────
    async replyToTicket(ticketId, body, adminId) {
        const ticket = await db.oneOrNone(
            `SELECT id, ticket_code, status, submitted_by_type, submitted_by_id, first_response_at
             FROM support_tickets WHERE id = $1`,
            [ticketId],
        );
        if (!ticket) throw new ApiError(404, "Ticket not found");

        const reply = await db.one(
            `INSERT INTO support_ticket_replies
                (ticket_id, replied_by_type, replied_by_id, message, is_internal)
             VALUES ($1, 'ADMIN', $2, $3, $4)
             RETURNING *`,
            [ticketId, adminId, body.message, body.isInternal || false],
        );

        // Update first_response_at if this is the first admin reply
        const ticketUpdates = {updated_at: new Date()};
        if (!ticket.first_response_at) {
            ticketUpdates.first_response_at = new Date();
        }
        // Auto-set to IN_PROGRESS if currently OPEN
        if (ticket.status === "OPEN") {
            ticketUpdates.status = "IN_PROGRESS";
        }

        const setClauses = Object.keys(ticketUpdates).map(
            (k, i) => `${k} = $${i + 2}`,
        );
        await db.none(
            `UPDATE support_tickets SET ${setClauses.join(", ")} WHERE id = $1`,
            [ticketId, ...Object.values(ticketUpdates)],
        );

        // Notify submitter (unless internal note)
        if (!body.isInternal) {
            await db.none(
                `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
                 VALUES ($1, $2, 'TICKET_REPLY', 'New Reply on Ticket', $3, 'IN_APP')`,
                [
                    ticket.submitted_by_type,
                    ticket.submitted_by_id,
                    `You have a new reply on ticket ${ticket.ticket_code}.`,
                ],
            );
        }

        return reply;
    }

    // ─── LIST CATEGORIES ─────────────────────────────────
    async getCategories(query) {
        const {page, limit, isActive} = query;
        const offset = (page - 1) * limit;
        const conditions = [];
        const params = [];
        let idx = 1;

        if (isActive !== undefined) {
            conditions.push(`c.is_active = $${idx++}`);
            params.push(isActive);
        }

        const where = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const [categories, countResult] = await Promise.all([
            db.any(
                `SELECT c.*,
                        pc.category_name AS parent_name,
                        (SELECT COUNT(*) FROM support_tickets t WHERE t.category_id = c.id) AS ticket_count
                 FROM support_ticket_categories c
                 LEFT JOIN support_ticket_categories pc ON pc.id = c.parent_category_id
                 ${where}
                 ORDER BY c.category_name ASC
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...params, limit, offset],
            ),
            db.one(
                `SELECT COUNT(*) FROM support_ticket_categories c ${where}`,
                params,
            ),
        ]);

        return {
            categories,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.count),
                totalPages: Math.ceil(parseInt(countResult.count) / limit),
            },
        };
    }

    // ─── CREATE CATEGORY ─────────────────────────────────
    async createCategory(body, adminId) {
        const existing = await db.oneOrNone(
            `SELECT id FROM support_ticket_categories WHERE LOWER(category_name) = LOWER($1)`,
            [body.categoryName],
        );
        if (existing) throw new ApiError(409, "Category name already exists");

        const category = await db.one(
            `INSERT INTO support_ticket_categories
                (category_name, description, parent_category_id, applicable_to, priority_default, sla_hours)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                body.categoryName,
                body.description || null,
                body.parentCategoryId || null,
                body.applicableTo,
                body.priorityDefault,
                body.slaHours,
            ],
        );

        await this._audit(
            adminId,
            "CREATE",
            category.id?.toString(),
            `Created support category: ${body.categoryName}`,
        );
        return category;
    }

    // ─── UPDATE CATEGORY ─────────────────────────────────
    async updateCategory(id, body, adminId) {
        const cat = await db.oneOrNone(
            `SELECT * FROM support_ticket_categories WHERE id = $1`,
            [id],
        );
        if (!cat) throw new ApiError(404, "Category not found");

        const updates = {};
        if (body.categoryName !== undefined)
            updates.category_name = body.categoryName;
        if (body.description !== undefined)
            updates.description = body.description;
        if (body.applicableTo !== undefined)
            updates.applicable_to = body.applicableTo;
        if (body.priorityDefault !== undefined)
            updates.priority_default = body.priorityDefault;
        if (body.slaHours !== undefined) updates.sla_hours = body.slaHours;
        if (body.isActive !== undefined) updates.is_active = body.isActive;

        if (Object.keys(updates).length === 0)
            throw new ApiError(400, "No changes");

        const setClauses = Object.keys(updates).map(
            (k, i) => `${k} = $${i + 2}`,
        );
        const values = Object.values(updates);

        const updated = await db.one(
            `UPDATE support_ticket_categories SET ${setClauses.join(", ")} WHERE id = $1 RETURNING *`,
            [id, ...values],
        );

        await this._audit(
            adminId,
            "UPDATE",
            id.toString(),
            `Updated support category: ${updated.category_name}`,
        );
        return updated;
    }

    // ─── DELETE CATEGORY ─────────────────────────────────
    async deleteCategory(id, adminId) {
        const cat = await db.oneOrNone(
            `SELECT * FROM support_ticket_categories WHERE id = $1`,
            [id],
        );
        if (!cat) throw new ApiError(404, "Category not found");

        // Check if category has tickets
        const ticketCount = await db.one(
            `SELECT COUNT(*) FROM support_tickets WHERE category_id = $1`,
            [id],
        );
        if (parseInt(ticketCount.count) > 0) {
            throw new ApiError(
                400,
                `Cannot delete category with ${ticketCount.count} tickets. Deactivate instead.`,
            );
        }

        await db.none(`DELETE FROM support_ticket_categories WHERE id = $1`, [
            id,
        ]);
        await this._audit(
            adminId,
            "DELETE",
            id.toString(),
            `Deleted support category: ${cat.category_name}`,
        );
        return {deleted: true};
    }
}

module.exports = new AdminSupportService();
