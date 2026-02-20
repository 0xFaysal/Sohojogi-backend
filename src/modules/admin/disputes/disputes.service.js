/**
 * Admin Dispute Management Service
 * =================================
 * Business logic for admin management of platform disputes
 *
 * Features:
 * - A-DSP-001: View Disputes [H]
 * - A-DSP-002: Dispute Details [H]
 * - A-DSP-003: Assign Dispute [M]
 * - A-DSP-004: Update Priority [M]
 * - A-DSP-005: Add Internal Note [M]
 * - A-DSP-006: Add Message [M]
 * - A-DSP-007: Resolve Dispute [H]
 * - A-DSP-008: Escalate Dispute [M]
 * - A-DSP-009: Dispute Statistics [H]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const {buildPaginationMeta, generateCode} = require("../../../utils/helpers");

class AdminDisputeService {
    /**
     * A-DSP-001: Get paginated list of disputes with filters
     * @param {object} options - Query options
     * @returns {object} Disputes list with pagination
     */
    async getDisputes(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            priority,
            disputeType,
            assignedTo,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        // Build WHERE conditions
        if (search) {
            conditions.push(`(
        d.dispute_code ILIKE $${paramIndex} OR 
        d.description ILIKE $${paramIndex} OR
        u.first_name ILIKE $${paramIndex} OR
        u.last_name ILIKE $${paramIndex} OR
        s.shop_name ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            conditions.push(`d.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (priority) {
            conditions.push(`d.priority = $${paramIndex}`);
            params.push(priority);
            paramIndex++;
        }

        if (disputeType) {
            conditions.push(`d.dispute_type = $${paramIndex}`);
            params.push(disputeType);
            paramIndex++;
        }

        if (assignedTo) {
            conditions.push(`d.assigned_to = $${paramIndex}`);
            params.push(assignedTo);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`d.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`d.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort column
        const validSortColumns = {
            created_at: "d.created_at",
            priority: "d.priority",
            status: "d.status",
            amount_disputed: "d.amount_disputed",
        };

        const sortColumn = validSortColumns[sortBy] || "d.created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get disputes with related data
        const disputes = await db.manyOrNone(
            `
      SELECT 
        d.dispute_id,
        d.dispute_code,
        d.dispute_type,
        d.related_entity_type,
        d.related_entity_id,
        d.amount_disputed,
        d.description,
        d.status,
        d.priority,
        d.assigned_to,
        d.escalated_at,
        d.created_at,
        d.updated_at,
        u.id as filed_by_user_id,
        u.first_name as filed_by_first_name,
        u.last_name as filed_by_last_name,
        u.phone as filed_by_phone,
        s.id as against_shop_id,
        s.shop_name as against_shop_name,
        s.shop_phone as against_shop_phone,
        a.first_name as assigned_admin_first_name,
        a.last_name as assigned_admin_last_name,
        (SELECT COUNT(*) FROM dispute_messages WHERE dispute_id = d.dispute_id) as message_count
      FROM disputes d
      LEFT JOIN users u ON d.filed_by_type = 'USER' AND d.filed_by_id = u.id
      LEFT JOIN shops s ON d.against_type = 'SHOP' AND d.against_id = s.id
      LEFT JOIN admins a ON d.assigned_to = a.id
      ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        // Get total count
        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM disputes d
      LEFT JOIN users u ON d.filed_by_type = 'USER' AND d.filed_by_id = u.id
      LEFT JOIN shops s ON d.against_type = 'SHOP' AND d.against_id = s.id
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            disputes: disputes.map((dispute) => ({
                id: dispute.dispute_id,
                code: dispute.dispute_code,
                type: dispute.dispute_type,
                relatedEntity: {
                    type: dispute.related_entity_type,
                    id: dispute.related_entity_id,
                },
                amount: parseFloat(dispute.amount_disputed || 0),
                description: dispute.description,
                status: dispute.status,
                priority: dispute.priority,
                filedBy: {
                    type: "USER",
                    id: dispute.filed_by_user_id,
                    name: `${dispute.filed_by_first_name} ${dispute.filed_by_last_name}`,
                    phone: dispute.filed_by_phone,
                },
                against: {
                    type: "SHOP",
                    id: dispute.against_shop_id,
                    name: dispute.against_shop_name,
                    phone: dispute.against_shop_phone,
                },
                assignedTo: dispute.assigned_to
                    ? {
                          id: dispute.assigned_to,
                          name: `${dispute.assigned_admin_first_name} ${dispute.assigned_admin_last_name}`,
                      }
                    : null,
                messageCount: parseInt(dispute.message_count),
                isEscalated: !!dispute.escalated_at,
                escalatedAt: dispute.escalated_at,
                createdAt: dispute.created_at,
                updatedAt: dispute.updated_at,
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * A-DSP-002: Get detailed dispute information
     * @param {string} disputeId - Dispute UUID
     * @returns {object} Complete dispute details
     */
    async getDisputeDetails(disputeId) {
        const dispute = await db.oneOrNone(
            `
      SELECT 
        d.*,
        u.id as filed_by_user_id,
        u.first_name as filed_by_first_name,
        u.last_name as filed_by_last_name,
        u.email as filed_by_email,
        u.phone as filed_by_phone,
        u.profile_photo as filed_by_photo,
        s.id as against_shop_id,
        s.shop_name as against_shop_name,
        s.shop_email as against_shop_email,
        s.shop_phone as against_shop_phone,
        s.shop_logo as against_shop_logo,
        a.first_name as assigned_admin_first_name,
        a.last_name as assigned_admin_last_name,
        a.email as assigned_admin_email,
        resolver.first_name as resolver_first_name,
        resolver.last_name as resolver_last_name
      FROM disputes d
      LEFT JOIN users u ON d.filed_by_type = 'USER' AND d.filed_by_id = u.id
      LEFT JOIN shops s ON d.against_type = 'SHOP' AND d.against_id = s.id
      LEFT JOIN admins a ON d.assigned_to = a.id
      LEFT JOIN admins resolver ON d.resolved_by = resolver.id
      WHERE d.dispute_id = $1
    `,
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        // Get all messages (including internal notes for admins)
        const messages = await db.manyOrNone(
            `
      SELECT 
        dm.message_id,
        dm.sender_type,
        dm.sender_id,
        dm.message,
        dm.attachments,
        dm.is_internal,
        dm.created_at,
        CASE 
          WHEN dm.sender_type = 'USER' THEN u.first_name || ' ' || u.last_name
          WHEN dm.sender_type = 'SHOP' THEN s.shop_name
          WHEN dm.sender_type = 'ADMIN' THEN a.first_name || ' ' || a.last_name
        END as sender_name
      FROM dispute_messages dm
      LEFT JOIN users u ON dm.sender_type = 'USER' AND dm.sender_id = u.id
      LEFT JOIN shops s ON dm.sender_type = 'SHOP' AND dm.sender_id = s.id
      LEFT JOIN admins a ON dm.sender_type = 'ADMIN' AND dm.sender_id = a.id
      WHERE dm.dispute_id = $1
      ORDER BY dm.created_at ASC
    `,
            [disputeId],
        );

        // Get related entity details
        let relatedEntity = null;
        if (dispute.related_entity_type === "DUE") {
            relatedEntity = await db.oneOrNone(
                `
        SELECT 
          d.id,
          d.due_code,
          d.total_amount,
          d.current_amount,
          d.status,
          d.due_date,
          d.created_at
        FROM dues d
        WHERE d.id = $1
      `,
                [dispute.related_entity_id],
            );
        }

        // Get timeline/history
        const timeline = await db.manyOrNone(
            `
      SELECT 
        at.action,
        at.metadata,
        at.created_at,
        COALESCE(a.first_name || ' ' || a.last_name, 'System') as performed_by
      FROM audit_trails at
      LEFT JOIN admins a ON at.admin_id = a.id
      WHERE at.entity_type = 'DISPUTE' AND at.entity_id = $1
      ORDER BY at.created_at DESC
      LIMIT 20
    `,
            [disputeId],
        );

        return {
            id: dispute.dispute_id,
            code: dispute.dispute_code,
            type: dispute.dispute_type,
            description: dispute.description,
            amount: parseFloat(dispute.amount_disputed || 0),
            evidenceFiles: dispute.evidence_files,
            status: dispute.status,
            priority: dispute.priority,
            resolution: dispute.resolution,
            resolutionNotes: dispute.resolution_notes,
            filedBy: {
                type: "USER",
                id: dispute.filed_by_user_id,
                name: `${dispute.filed_by_first_name} ${dispute.filed_by_last_name}`,
                email: dispute.filed_by_email,
                phone: dispute.filed_by_phone,
                photo: dispute.filed_by_photo,
            },
            against: {
                type: "SHOP",
                id: dispute.against_shop_id,
                name: dispute.against_shop_name,
                email: dispute.against_shop_email,
                phone: dispute.against_shop_phone,
                logo: dispute.against_shop_logo,
            },
            assignedTo: dispute.assigned_to
                ? {
                      id: dispute.assigned_to,
                      name: `${dispute.assigned_admin_first_name} ${dispute.assigned_admin_last_name}`,
                      email: dispute.assigned_admin_email,
                  }
                : null,
            resolvedBy: dispute.resolved_by
                ? {
                      id: dispute.resolved_by,
                      name: `${dispute.resolver_first_name} ${dispute.resolver_last_name}`,
                  }
                : null,
            relatedEntity: relatedEntity
                ? {
                      type: dispute.related_entity_type,
                      ...relatedEntity,
                  }
                : null,
            messages: messages.map((msg) => ({
                id: msg.message_id,
                senderType: msg.sender_type,
                senderId: msg.sender_id,
                senderName: msg.sender_name,
                message: msg.message,
                attachments: msg.attachments,
                isInternal: msg.is_internal,
                createdAt: msg.created_at,
            })),
            timeline: timeline.map((event) => ({
                action: event.action,
                metadata: event.metadata,
                performedBy: event.performed_by,
                timestamp: event.created_at,
            })),
            isEscalated: !!dispute.escalated_at,
            escalatedAt: dispute.escalated_at,
            resolvedAt: dispute.resolved_at,
            createdAt: dispute.created_at,
            updatedAt: dispute.updated_at,
        };
    }

    /**
     * A-DSP-003: Assign dispute to admin
     * @param {string} disputeId - Dispute UUID
     * @param {string} assignToAdminId - Admin UUID to assign
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async assignDispute(disputeId, assignToAdminId, adminId) {
        const dispute = await db.oneOrNone(
            "SELECT dispute_id, dispute_code, status, assigned_to FROM disputes WHERE dispute_id = $1",
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        if (["RESOLVED", "CLOSED"].includes(dispute.status)) {
            throw ApiError.badRequest(
                "Cannot assign a resolved or closed dispute",
            );
        }

        // Verify target admin exists
        const targetAdmin = await db.oneOrNone(
            "SELECT id, first_name, last_name FROM admins WHERE id = $1 AND is_active = true",
            [assignToAdminId],
        );

        if (!targetAdmin) {
            throw ApiError.notFound("Target admin not found or inactive");
        }

        await db.tx(async (t) => {
            await t.none(
                `
        UPDATE disputes 
        SET assigned_to = $1, updated_at = NOW()
        WHERE dispute_id = $2
      `,
                [assignToAdminId, disputeId],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'DISPUTE_ASSIGNED', 'DISPUTE', $2, $3)
      `,
                [
                    adminId,
                    disputeId,
                    JSON.stringify({
                        assignedTo: assignToAdminId,
                        assignedToName: `${targetAdmin.first_name} ${targetAdmin.last_name}`,
                        previousAssignee: dispute.assigned_to,
                    }),
                ],
            );
        });

        logger.info(
            `Dispute ${disputeId} assigned to ${assignToAdminId} by ${adminId}`,
        );

        return {
            disputeId,
            disputeCode: dispute.dispute_code,
            assignedTo: {
                id: targetAdmin.id,
                name: `${targetAdmin.first_name} ${targetAdmin.last_name}`,
            },
        };
    }

    /**
     * A-DSP-004: Update dispute priority
     * @param {string} disputeId - Dispute UUID
     * @param {string} priority - New priority (LOW, MEDIUM, HIGH, CRITICAL)
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async updatePriority(disputeId, priority, adminId) {
        const dispute = await db.oneOrNone(
            "SELECT dispute_id, dispute_code, status, priority FROM disputes WHERE dispute_id = $1",
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        if (["RESOLVED", "CLOSED"].includes(dispute.status)) {
            throw ApiError.badRequest(
                "Cannot update priority of resolved or closed dispute",
            );
        }

        const previousPriority = dispute.priority;

        await db.tx(async (t) => {
            await t.none(
                `
        UPDATE disputes 
        SET priority = $1, updated_at = NOW()
        WHERE dispute_id = $2
      `,
                [priority, disputeId],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'DISPUTE_PRIORITY_UPDATED', 'DISPUTE', $2, $3)
      `,
                [
                    adminId,
                    disputeId,
                    JSON.stringify({
                        previousPriority,
                        newPriority: priority,
                    }),
                ],
            );
        });

        logger.info(
            `Dispute ${disputeId} priority updated to ${priority} by ${adminId}`,
        );

        return {
            disputeId,
            disputeCode: dispute.dispute_code,
            previousPriority,
            newPriority: priority,
        };
    }

    /**
     * A-DSP-005: Add internal note (visible only to admins)
     * @param {string} disputeId - Dispute UUID
     * @param {string} message - Note content
     * @param {string} adminId - Admin performing the action
     * @returns {object} Created note
     */
    async addInternalNote(disputeId, message, adminId) {
        const dispute = await db.oneOrNone(
            "SELECT dispute_id FROM disputes WHERE dispute_id = $1",
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        const note = await db.one(
            `
      INSERT INTO dispute_messages (
        dispute_id, sender_type, sender_id, message, is_internal
      ) VALUES ($1, 'ADMIN', $2, $3, true)
      RETURNING message_id, message, is_internal, created_at
    `,
            [disputeId, adminId, message],
        );

        logger.info(
            `Internal note added to dispute ${disputeId} by ${adminId}`,
        );

        return {
            id: note.message_id,
            message: note.message,
            isInternal: true,
            createdAt: note.created_at,
        };
    }

    /**
     * A-DSP-006: Add message (visible to all parties)
     * @param {string} disputeId - Dispute UUID
     * @param {string} message - Message content
     * @param {array} attachments - Optional attachments
     * @param {string} adminId - Admin performing the action
     * @returns {object} Created message
     */
    async addMessage(disputeId, message, attachments, adminId) {
        const dispute = await db.oneOrNone(
            "SELECT dispute_id, filed_by_type, filed_by_id, against_type, against_id FROM disputes WHERE dispute_id = $1",
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        const newMessage = await db.one(
            `
      INSERT INTO dispute_messages (
        dispute_id, sender_type, sender_id, message, attachments, is_internal
      ) VALUES ($1, 'ADMIN', $2, $3, $4, false)
      RETURNING message_id, message, attachments, is_internal, created_at
    `,
            [
                disputeId,
                adminId,
                message,
                attachments ? JSON.stringify(attachments) : null,
            ],
        );

        // Update dispute timestamp
        await db.none(
            "UPDATE disputes SET updated_at = NOW() WHERE dispute_id = $1",
            [disputeId],
        );

        logger.info(`Message added to dispute ${disputeId} by ${adminId}`);

        return {
            id: newMessage.message_id,
            message: newMessage.message,
            attachments: newMessage.attachments,
            isInternal: false,
            createdAt: newMessage.created_at,
        };
    }

    /**
     * A-DSP-007: Resolve dispute
     * @param {string} disputeId - Dispute UUID
     * @param {string} resolution - Resolution type (FAVOR_USER, FAVOR_SHOP, COMPROMISE, DISMISSED)
     * @param {string} notes - Resolution notes
     * @param {object} adjustments - Optional financial adjustments
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async resolveDispute(disputeId, resolution, notes, adjustments, adminId) {
        const dispute = await db.oneOrNone(
            `
      SELECT 
        d.dispute_id, d.dispute_code, d.status, d.related_entity_type, 
        d.related_entity_id, d.filed_by_type, d.filed_by_id, d.against_type, d.against_id,
        d.amount_disputed
      FROM disputes d
      WHERE d.dispute_id = $1
    `,
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        if (["RESOLVED", "CLOSED"].includes(dispute.status)) {
            throw ApiError.badRequest("Dispute is already resolved or closed");
        }

        await db.tx(async (t) => {
            // Update dispute status
            await t.none(
                `
        UPDATE disputes 
        SET status = 'RESOLVED',
            resolution = $1,
            resolution_notes = $2,
            resolved_by = $3,
            resolved_at = NOW(),
            updated_at = NOW()
        WHERE dispute_id = $4
      `,
                [resolution, notes, adminId, disputeId],
            );

            // Apply adjustments based on resolution
            if (dispute.related_entity_type === "DUE") {
                let newDueStatus = "PENDING";

                switch (resolution) {
                    case "FAVOR_USER":
                        // Reduce or cancel the due
                        if (adjustments?.cancelDue) {
                            newDueStatus = "CANCELLED";
                        } else if (adjustments?.adjustAmount) {
                            await t.none(
                                "UPDATE dues SET total_amount = $1, current_amount = $1, status = $2, updated_at = NOW() WHERE id = $3",
                                [
                                    adjustments.adjustAmount,
                                    "PENDING",
                                    dispute.related_entity_id,
                                ],
                            );
                        }
                        break;

                    case "FAVOR_SHOP":
                        // Restore due to original status
                        newDueStatus = "PENDING";
                        break;

                    case "COMPROMISE":
                        // Adjust the due amount
                        if (adjustments?.adjustAmount) {
                            await t.none(
                                "UPDATE dues SET total_amount = $1, current_amount = $1, status = $2, updated_at = NOW() WHERE id = $3",
                                [
                                    adjustments.adjustAmount,
                                    "PENDING",
                                    dispute.related_entity_id,
                                ],
                            );
                        }
                        break;

                    case "DISMISSED":
                        newDueStatus = "PENDING";
                        break;
                }

                // Update due status
                await t.none(
                    "UPDATE dues SET status = $1, updated_at = NOW() WHERE id = $2",
                    [newDueStatus, dispute.related_entity_id],
                );
            }

            // Add resolution message
            await t.none(
                `
        INSERT INTO dispute_messages (
          dispute_id, sender_type, sender_id, message, is_internal
        ) VALUES ($1, 'ADMIN', $2, $3, false)
      `,
                [
                    disputeId,
                    adminId,
                    `Dispute resolved: ${resolution}. ${notes}`,
                ],
            );

            // Create notifications
            if (dispute.filed_by_type === "USER") {
                await t.none(
                    `
          INSERT INTO notifications (user_id, type, title, message, priority)
          VALUES ($1, 'DISPUTE_RESOLVED', 'Dispute Resolved', $2, 'HIGH')
        `,
                    [
                        dispute.filed_by_id,
                        `Your dispute (${dispute.dispute_code}) has been resolved. Resolution: ${resolution}`,
                    ],
                );
            }

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'DISPUTE_RESOLVED', 'DISPUTE', $2, $3)
      `,
                [
                    adminId,
                    disputeId,
                    JSON.stringify({
                        resolution,
                        notes,
                        adjustments,
                    }),
                ],
            );
        });

        logger.info(
            `Dispute ${disputeId} resolved as ${resolution} by ${adminId}`,
        );

        return {
            disputeId,
            disputeCode: dispute.dispute_code,
            resolution,
            resolvedAt: new Date(),
        };
    }

    /**
     * A-DSP-008: Escalate dispute
     * @param {string} disputeId - Dispute UUID
     * @param {string} reason - Escalation reason
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async escalateDispute(disputeId, reason, adminId) {
        const dispute = await db.oneOrNone(
            "SELECT dispute_id, dispute_code, status, priority, escalated_at FROM disputes WHERE dispute_id = $1",
            [disputeId],
        );

        if (!dispute) {
            throw ApiError.notFound("Dispute not found");
        }

        if (["RESOLVED", "CLOSED"].includes(dispute.status)) {
            throw ApiError.badRequest(
                "Cannot escalate a resolved or closed dispute",
            );
        }

        if (dispute.escalated_at) {
            throw ApiError.badRequest("Dispute is already escalated");
        }

        await db.tx(async (t) => {
            // Escalate dispute
            await t.none(
                `
        UPDATE disputes 
        SET status = 'ESCALATED',
            priority = 'CRITICAL',
            escalated_at = NOW(),
            escalation_reason = $1,
            updated_at = NOW()
        WHERE dispute_id = $2
      `,
                [reason, disputeId],
            );

            // Add escalation message
            await t.none(
                `
        INSERT INTO dispute_messages (
          dispute_id, sender_type, sender_id, message, is_internal
        ) VALUES ($1, 'ADMIN', $2, $3, true)
      `,
                [disputeId, adminId, `ESCALATED: ${reason}`],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'DISPUTE_ESCALATED', 'DISPUTE', $2, $3)
      `,
                [
                    adminId,
                    disputeId,
                    JSON.stringify({
                        reason,
                        previousStatus: dispute.status,
                        previousPriority: dispute.priority,
                    }),
                ],
            );
        });

        logger.info(`Dispute ${disputeId} escalated by ${adminId}`);

        return {
            disputeId,
            disputeCode: dispute.dispute_code,
            status: "ESCALATED",
            priority: "CRITICAL",
            escalatedAt: new Date(),
        };
    }

    /**
     * A-DSP-009: Get dispute statistics for admin dashboard
     * @returns {object} Statistics
     */
    async getDisputeStats() {
        const stats = await db.one(`
      SELECT
        COUNT(*) as total_disputes,
        COUNT(*) FILTER (WHERE status = 'OPEN') as open_disputes,
        COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') as in_progress,
        COUNT(*) FILTER (WHERE status = 'ESCALATED') as escalated,
        COUNT(*) FILTER (WHERE status = 'RESOLVED') as resolved,
        COUNT(*) FILTER (WHERE status = 'CLOSED') as closed,
        COUNT(*) FILTER (WHERE priority = 'CRITICAL') as critical_priority,
        COUNT(*) FILTER (WHERE priority = 'HIGH') as high_priority,
        COUNT(*) FILTER (WHERE priority = 'MEDIUM') as medium_priority,
        COUNT(*) FILTER (WHERE priority = 'LOW') as low_priority,
        COUNT(*) FILTER (WHERE assigned_to IS NULL AND status NOT IN ('RESOLVED', 'CLOSED')) as unassigned,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as new_this_week,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_this_month,
        COALESCE(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/3600) FILTER (WHERE resolved_at IS NOT NULL), 0) as avg_resolution_hours
      FROM disputes
    `);

        // Get disputes by type
        const byType = await db.manyOrNone(`
      SELECT dispute_type, COUNT(*) as count
      FROM disputes
      GROUP BY dispute_type
      ORDER BY count DESC
    `);

        // Get resolution breakdown
        const resolutionBreakdown = await db.manyOrNone(`
      SELECT resolution, COUNT(*) as count
      FROM disputes
      WHERE resolution IS NOT NULL
      GROUP BY resolution
      ORDER BY count DESC
    `);

        // Get top assignees
        const topAssignees = await db.manyOrNone(`
      SELECT 
        a.id,
        a.first_name || ' ' || a.last_name as name,
        COUNT(d.dispute_id) as total_assigned,
        COUNT(*) FILTER (WHERE d.status = 'RESOLVED') as resolved
      FROM admins a
      JOIN disputes d ON d.assigned_to = a.id
      GROUP BY a.id, a.first_name, a.last_name
      ORDER BY total_assigned DESC
      LIMIT 5
    `);

        return {
            overview: {
                total: parseInt(stats.total_disputes),
                open: parseInt(stats.open_disputes),
                inProgress: parseInt(stats.in_progress),
                escalated: parseInt(stats.escalated),
                resolved: parseInt(stats.resolved),
                closed: parseInt(stats.closed),
                unassigned: parseInt(stats.unassigned),
            },
            priority: {
                critical: parseInt(stats.critical_priority),
                high: parseInt(stats.high_priority),
                medium: parseInt(stats.medium_priority),
                low: parseInt(stats.low_priority),
            },
            growth: {
                newThisWeek: parseInt(stats.new_this_week),
                newThisMonth: parseInt(stats.new_this_month),
            },
            performance: {
                avgResolutionHours: parseFloat(
                    stats.avg_resolution_hours,
                ).toFixed(2),
            },
            byType: byType.map((item) => ({
                type: item.dispute_type,
                count: parseInt(item.count),
            })),
            resolutions: resolutionBreakdown.map((item) => ({
                resolution: item.resolution,
                count: parseInt(item.count),
            })),
            topAssignees: topAssignees.map((assignee) => ({
                id: assignee.id,
                name: assignee.name,
                totalAssigned: parseInt(assignee.total_assigned),
                resolved: parseInt(assignee.resolved),
            })),
        };
    }

    /**
     * Get available admins for assignment
     * @returns {array} List of admins
     */
    async getAvailableAdmins() {
        const admins = await db.manyOrNone(`
      SELECT 
        a.id,
        a.first_name || ' ' || a.last_name as name,
        a.role,
        (SELECT COUNT(*) FROM disputes WHERE assigned_to = a.id AND status NOT IN ('RESOLVED', 'CLOSED')) as active_disputes
      FROM admins a
      WHERE a.is_active = true
      ORDER BY active_disputes ASC, a.first_name ASC
    `);

        return admins.map((admin) => ({
            id: admin.id,
            name: admin.name,
            role: admin.role,
            activeDisputes: parseInt(admin.active_disputes),
        }));
    }
}

module.exports = new AdminDisputeService();
