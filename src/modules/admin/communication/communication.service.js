/**
 * Admin Communication Service
 * ===========================
 * Business logic for admin communication management
 *
 * Features (A-COM-005 to A-COM-012, excluding A-COM-001 to A-COM-004):
 * - A-COM-005: Broadcast Notification [M] - Super Admin only
 * - A-COM-006: Targeted Notification [M] - Super Admin & Admin
 * - A-COM-007: Email All Users [M] - Super Admin only
 * - A-COM-008: SMS Blast [M] - Super Admin only
 * - A-COM-009: Chat with User [H] - All roles (via common chat)
 * - A-COM-010: Chat with Shop [H] - All roles (via common chat)
 * - A-COM-011: View Message History [M] - All roles
 * - A-COM-012: Create Announcement [M] - Super Admin & Admin
 *
 * Note: Chat functionality uses common/chat module directly.
 * This module provides admin-specific wrappers and management features.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const notificationsService = require("../../common/notifications/notifications.service");
const chatService = require("../../common/chat/chat.service");
const emailService = require("../../../services/email.service");

// Target audience types for notifications/announcements
const TARGET_AUDIENCES = {
    ALL: "ALL",
    USERS: "USERS",
    SHOPS: "SHOPS",
    BANKS: "BANKS",
    PREMIUM_USERS: "PREMIUM_USERS",
    VERIFIED_SHOPS: "VERIFIED_SHOPS",
    ACTIVE_USERS: "ACTIVE_USERS",
    INACTIVE_USERS: "INACTIVE_USERS",
};

// Announcement types
const ANNOUNCEMENT_TYPES = {
    INFO: "INFO",
    WARNING: "WARNING",
    PROMOTION: "PROMOTION",
    MAINTENANCE: "MAINTENANCE",
    UPDATE: "UPDATE",
};

// Priority levels
const PRIORITIES = {
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
    URGENT: "URGENT",
};

class AdminCommunicationService {
    /**
     * ==========================================
     * A-COM-005: BROADCAST NOTIFICATION
     * Send notification to ALL users/shops/banks
     * Super Admin only
     * ==========================================
     */
    async sendBroadcastNotification(broadcastData, adminId) {
        const {
            title,
            message,
            target_audience = TARGET_AUDIENCES.ALL,
            channels = ["IN_APP"],
            priority = PRIORITIES.MEDIUM,
            scheduled_at,
            data = {},
        } = broadcastData;

        try {
            // Get admin info
            const admin = await db.oneOrNone(
                `SELECT id, full_name, email FROM admins WHERE id = $1`,
                [adminId],
            );

            if (!admin) {
                throw new ApiError(404, "Admin not found");
            }

            // Get recipient IDs based on target audience
            const recipients =
                await this._getRecipientsByAudience(target_audience);

            if (recipients.length === 0) {
                throw new ApiError(
                    400,
                    "No recipients found for the selected audience",
                );
            }

            // Create broadcast record
            const broadcast = await db.one(
                `INSERT INTO notification_broadcasts (
          title, message, target_audience, channels, priority,
          scheduled_at, recipient_count, created_by, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
        RETURNING *`,
                [
                    title,
                    message,
                    target_audience,
                    JSON.stringify(channels),
                    priority,
                    scheduled_at || null,
                    recipients.length,
                    adminId,
                    scheduled_at ? "SCHEDULED" : "SENDING",
                ],
            );

            // If not scheduled, send immediately
            if (!scheduled_at) {
                await this._processBroadcast(broadcast.id, recipients, {
                    title,
                    message,
                    channels,
                    priority,
                    data,
                });
            }

            // Create audit log
            await this._createAuditLog(adminId, "BROADCAST_NOTIFICATION", {
                broadcast_id: broadcast.id,
                target_audience,
                recipient_count: recipients.length,
                channels,
            });

            logger.info(
                `Broadcast notification created: ${broadcast.id} by admin ${adminId}`,
            );

            return {
                broadcast: {
                    id: broadcast.id,
                    title: broadcast.title,
                    target_audience: broadcast.target_audience,
                    recipient_count: broadcast.recipient_count,
                    status: broadcast.status,
                    scheduled_at: broadcast.scheduled_at,
                    created_at: broadcast.created_at,
                },
                message: scheduled_at
                    ? "Broadcast scheduled successfully"
                    : "Broadcast sent successfully",
            };
        } catch (error) {
            logger.error("Error sending broadcast notification:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-COM-006: TARGETED NOTIFICATION
     * Send notification to specific user segment
     * Super Admin & Admin
     * ==========================================
     */
    async sendTargetedNotification(targetedData, adminId) {
        const {
            title,
            message,
            target_type, // USER, SHOP, BANK
            target_ids, // Array of specific IDs
            filters = {}, // Filter criteria (tier, region, etc.)
            channels = ["IN_APP"],
            priority = PRIORITIES.MEDIUM,
            data = {},
        } = targetedData;

        try {
            // Validate admin
            const admin = await db.oneOrNone(
                `SELECT id, full_name FROM admins WHERE id = $1`,
                [adminId],
            );

            if (!admin) {
                throw new ApiError(404, "Admin not found");
            }

            // Get recipients
            let recipients = [];

            if (target_ids && target_ids.length > 0) {
                // Specific IDs provided
                recipients = target_ids.map((id) => ({
                    type: target_type,
                    id,
                }));
            } else {
                // Use filters to find recipients
                recipients = await this._getRecipientsByFilters(
                    target_type,
                    filters,
                );
            }

            if (recipients.length === 0) {
                throw new ApiError(400, "No recipients match the criteria");
            }

            // Create targeted notification record
            const notification = await db.one(
                `INSERT INTO targeted_notifications (
          title, message, target_type, target_criteria, channels, 
          priority, recipient_count, created_by, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'SENDING', NOW())
        RETURNING *`,
                [
                    title,
                    message,
                    target_type,
                    JSON.stringify(target_ids ? {ids: target_ids} : filters),
                    JSON.stringify(channels),
                    priority,
                    recipients.length,
                    adminId,
                ],
            );

            // Send notifications
            const results = await this._sendToRecipients(recipients, {
                title,
                message,
                channels,
                priority,
                data,
                notification_id: notification.id,
            });

            // Update status
            await db.none(
                `UPDATE targeted_notifications 
         SET status = $1, sent_count = $2, failed_count = $3, completed_at = NOW()
         WHERE id = $4`,
                [
                    results.failed === 0 ? "COMPLETED" : "PARTIAL",
                    results.sent,
                    results.failed,
                    notification.id,
                ],
            );

            // Audit log
            await this._createAuditLog(adminId, "TARGETED_NOTIFICATION", {
                notification_id: notification.id,
                target_type,
                recipient_count: recipients.length,
                sent: results.sent,
                failed: results.failed,
            });

            logger.info(
                `Targeted notification sent: ${notification.id} by admin ${adminId}`,
            );

            return {
                notification: {
                    id: notification.id,
                    title: notification.title,
                    target_type: notification.target_type,
                    recipient_count: notification.recipient_count,
                    sent_count: results.sent,
                    failed_count: results.failed,
                    status: results.failed === 0 ? "COMPLETED" : "PARTIAL",
                },
                message: `Notification sent to ${results.sent} recipients`,
            };
        } catch (error) {
            logger.error("Error sending targeted notification:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-COM-007: EMAIL ALL USERS
     * Send mass email to all/segment
     * Super Admin only
     * ==========================================
     */
    async sendMassEmail(emailData, adminId) {
        const {
            subject,
            html_content,
            text_content,
            target_audience = TARGET_AUDIENCES.ALL,
            filters = {},
            scheduled_at,
            template_id,
            template_vars = {},
        } = emailData;

        try {
            // Validate admin
            const admin = await db.oneOrNone(
                `SELECT id, full_name, email FROM admins WHERE id = $1`,
                [adminId],
            );

            if (!admin) {
                throw new ApiError(404, "Admin not found");
            }

            // Get recipients with email addresses
            const recipients = await this._getEmailRecipients(
                target_audience,
                filters,
            );

            if (recipients.length === 0) {
                throw new ApiError(
                    400,
                    "No recipients with valid email addresses found",
                );
            }

            // Create mass email record
            const emailCampaign = await db.one(
                `INSERT INTO email_campaigns (
          subject, html_content, text_content, target_audience,
          filters, template_id, template_vars, recipient_count,
          scheduled_at, created_by, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
        RETURNING *`,
                [
                    subject,
                    html_content,
                    text_content,
                    target_audience,
                    JSON.stringify(filters),
                    template_id || null,
                    JSON.stringify(template_vars),
                    recipients.length,
                    scheduled_at || null,
                    adminId,
                    scheduled_at ? "SCHEDULED" : "SENDING",
                ],
            );

            // If not scheduled, queue emails immediately
            if (!scheduled_at) {
                await this._queueMassEmails(emailCampaign.id, recipients, {
                    subject,
                    html_content,
                    text_content,
                    template_id,
                    template_vars,
                });
            }

            // Audit log
            await this._createAuditLog(adminId, "MASS_EMAIL", {
                campaign_id: emailCampaign.id,
                target_audience,
                recipient_count: recipients.length,
                scheduled: !!scheduled_at,
            });

            logger.info(
                `Mass email campaign created: ${emailCampaign.id} by admin ${adminId}`,
            );

            return {
                campaign: {
                    id: emailCampaign.id,
                    subject: emailCampaign.subject,
                    target_audience: emailCampaign.target_audience,
                    recipient_count: emailCampaign.recipient_count,
                    status: emailCampaign.status,
                    scheduled_at: emailCampaign.scheduled_at,
                    created_at: emailCampaign.created_at,
                },
                message: scheduled_at
                    ? "Email campaign scheduled successfully"
                    : "Email campaign started",
            };
        } catch (error) {
            logger.error("Error sending mass email:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-COM-008: SMS BLAST
     * Send SMS to all/segment
     * Super Admin only
     * ==========================================
     */
    async sendSMSBlast(smsData, adminId) {
        const {
            message,
            target_audience = TARGET_AUDIENCES.ALL,
            filters = {},
            scheduled_at,
            priority = PRIORITIES.MEDIUM,
        } = smsData;

        try {
            // Validate admin
            const admin = await db.oneOrNone(
                `SELECT id, full_name FROM admins WHERE id = $1`,
                [adminId],
            );

            if (!admin) {
                throw new ApiError(404, "Admin not found");
            }

            // Validate message length (SMS limit)
            if (message.length > 160) {
                throw new ApiError(
                    400,
                    "SMS message cannot exceed 160 characters",
                );
            }

            // Get recipients with phone numbers
            const recipients = await this._getSMSRecipients(
                target_audience,
                filters,
            );

            if (recipients.length === 0) {
                throw new ApiError(
                    400,
                    "No recipients with valid phone numbers found",
                );
            }

            // Create SMS campaign record
            const smsCampaign = await db.one(
                `INSERT INTO sms_campaigns (
          message, target_audience, filters, recipient_count,
          scheduled_at, priority, created_by, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        RETURNING *`,
                [
                    message,
                    target_audience,
                    JSON.stringify(filters),
                    recipients.length,
                    scheduled_at || null,
                    priority,
                    adminId,
                    scheduled_at ? "SCHEDULED" : "SENDING",
                ],
            );

            // If not scheduled, queue SMS immediately
            if (!scheduled_at) {
                await this._queueSMSMessages(
                    smsCampaign.id,
                    recipients,
                    message,
                    priority,
                );
            }

            // Audit log
            await this._createAuditLog(adminId, "SMS_BLAST", {
                campaign_id: smsCampaign.id,
                target_audience,
                recipient_count: recipients.length,
                scheduled: !!scheduled_at,
            });

            logger.info(
                `SMS blast campaign created: ${smsCampaign.id} by admin ${adminId}`,
            );

            return {
                campaign: {
                    id: smsCampaign.id,
                    message: smsCampaign.message,
                    target_audience: smsCampaign.target_audience,
                    recipient_count: smsCampaign.recipient_count,
                    status: smsCampaign.status,
                    scheduled_at: smsCampaign.scheduled_at,
                    created_at: smsCampaign.created_at,
                },
                message: scheduled_at
                    ? "SMS campaign scheduled successfully"
                    : "SMS campaign started",
            };
        } catch (error) {
            logger.error("Error sending SMS blast:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-COM-011: VIEW MESSAGE HISTORY
     * See all communications (admin perspective)
     * All admin roles
     * ==========================================
     */
    async getMessageHistory(options = {}) {
        const {
            participant_type,
            participant_id,
            search,
            start_date,
            end_date,
            message_type,
            page = 1,
            limit = 20,
            sort_by = "created_at",
            sort_order = "DESC",
        } = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            // Filter by participant
            if (participant_type && participant_id) {
                conditions.push(
                    `(c.participant1_type = $${paramIndex} AND c.participant1_id = $${paramIndex + 1}) OR 
           (c.participant2_type = $${paramIndex} AND c.participant2_id = $${paramIndex + 1})`,
                );
                params.push(participant_type, participant_id);
                paramIndex += 2;
            }

            // Search in messages
            if (search) {
                conditions.push(`m.message_content ILIKE $${paramIndex}`);
                params.push(`%${search}%`);
                paramIndex++;
            }

            // Date filters
            if (start_date) {
                conditions.push(`m.created_at >= $${paramIndex}`);
                params.push(start_date);
                paramIndex++;
            }

            if (end_date) {
                conditions.push(`m.created_at <= $${paramIndex}`);
                params.push(end_date);
                paramIndex++;
            }

            // Message type filter
            if (message_type) {
                conditions.push(`m.message_type = $${paramIndex}`);
                params.push(message_type);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            // Valid sort columns
            const validSortColumns = {
                created_at: "m.created_at",
                conversation_id: "m.conversation_id",
            };
            const sortColumn = validSortColumns[sort_by] || "m.created_at";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          m.id,
          m.conversation_id,
          m.sender_type,
          m.sender_id,
          m.message_type,
          m.message_content,
          m.attachments,
          m.is_read,
          m.read_at,
          m.created_at,
          c.participant1_type,
          c.participant1_id,
          c.participant2_type,
          c.participant2_id,
          CASE 
            WHEN m.sender_type = 'USER' THEN u.first_name || ' ' || u.last_name
            WHEN m.sender_type = 'SHOP' THEN s.shop_name
            WHEN m.sender_type = 'BANK' THEN b.bank_name
            WHEN m.sender_type = 'ADMIN' THEN a.full_name
          END as sender_name
        FROM messages m
        JOIN conversations c ON c.id = m.conversation_id
        LEFT JOIN users u ON m.sender_type = 'USER' AND m.sender_id = u.id
        LEFT JOIN shops s ON m.sender_type = 'SHOP' AND m.sender_id = s.id
        LEFT JOIN banks b ON m.sender_type = 'BANK' AND m.sender_id = b.id
        LEFT JOIN admins a ON m.sender_type = 'ADMIN' AND m.sender_id = a.id
        ${whereClause}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM messages m
        JOIN conversations c ON c.id = m.conversation_id
        ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [messages, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                messages: messages.map((msg) => ({
                    id: msg.id,
                    conversation_id: msg.conversation_id,
                    sender: {
                        type: msg.sender_type,
                        id: msg.sender_id,
                        name: msg.sender_name,
                    },
                    participants: {
                        participant1: {
                            type: msg.participant1_type,
                            id: msg.participant1_id,
                        },
                        participant2: {
                            type: msg.participant2_type,
                            id: msg.participant2_id,
                        },
                    },
                    message_type: msg.message_type,
                    content: msg.message_content,
                    attachments: msg.attachments,
                    is_read: msg.is_read,
                    read_at: msg.read_at,
                    created_at: msg.created_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching message history:", error);
            throw error;
        }
    }

    /**
     * Get all conversations (admin view)
     */
    async getAllConversations(options = {}) {
        const {
            participant_type,
            has_unread,
            page = 1,
            limit = 20,
            sort_by = "last_message_at",
            sort_order = "DESC",
        } = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (participant_type) {
                conditions.push(
                    `(c.participant1_type = $${paramIndex} OR c.participant2_type = $${paramIndex})`,
                );
                params.push(participant_type);
                paramIndex++;
            }

            if (has_unread) {
                conditions.push(
                    `(c.participant1_unread > 0 OR c.participant2_unread > 0)`,
                );
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            const validSortColumns = {
                last_message_at: "c.last_message_at",
                created_at: "c.created_at",
                total_unread: "(c.participant1_unread + c.participant2_unread)",
            };
            const sortColumn = validSortColumns[sort_by] || "c.last_message_at";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          c.id,
          c.participant1_type,
          c.participant1_id,
          c.participant2_type,
          c.participant2_id,
          c.participant1_unread,
          c.participant2_unread,
          c.last_message_at,
          c.is_active,
          c.created_at,
          m.message_content as last_message,
          m.message_type as last_message_type,
          CASE 
            WHEN c.participant1_type = 'USER' THEN u1.first_name || ' ' || u1.last_name
            WHEN c.participant1_type = 'SHOP' THEN s1.shop_name
            WHEN c.participant1_type = 'BANK' THEN b1.bank_name
            WHEN c.participant1_type = 'ADMIN' THEN a1.full_name
          END as participant1_name,
          CASE 
            WHEN c.participant2_type = 'USER' THEN u2.first_name || ' ' || u2.last_name
            WHEN c.participant2_type = 'SHOP' THEN s2.shop_name
            WHEN c.participant2_type = 'BANK' THEN b2.bank_name
            WHEN c.participant2_type = 'ADMIN' THEN a2.full_name
          END as participant2_name
        FROM conversations c
        LEFT JOIN messages m ON m.id = c.last_message_id
        LEFT JOIN users u1 ON c.participant1_type = 'USER' AND c.participant1_id = u1.id
        LEFT JOIN shops s1 ON c.participant1_type = 'SHOP' AND c.participant1_id = s1.id
        LEFT JOIN banks b1 ON c.participant1_type = 'BANK' AND c.participant1_id = b1.id
        LEFT JOIN admins a1 ON c.participant1_type = 'ADMIN' AND c.participant1_id = a1.id
        LEFT JOIN users u2 ON c.participant2_type = 'USER' AND c.participant2_id = u2.id
        LEFT JOIN shops s2 ON c.participant2_type = 'SHOP' AND c.participant2_id = s2.id
        LEFT JOIN banks b2 ON c.participant2_type = 'BANK' AND c.participant2_id = b2.id
        LEFT JOIN admins a2 ON c.participant2_type = 'ADMIN' AND c.participant2_id = a2.id
        ${whereClause}
        ORDER BY ${sortColumn} ${order} NULLS LAST
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM conversations c ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [conversations, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                conversations: conversations.map((conv) => ({
                    id: conv.id,
                    participant1: {
                        type: conv.participant1_type,
                        id: conv.participant1_id,
                        name: conv.participant1_name,
                        unread_count: conv.participant1_unread,
                    },
                    participant2: {
                        type: conv.participant2_type,
                        id: conv.participant2_id,
                        name: conv.participant2_name,
                        unread_count: conv.participant2_unread,
                    },
                    last_message: conv.last_message,
                    last_message_type: conv.last_message_type,
                    last_message_at: conv.last_message_at,
                    is_active: conv.is_active,
                    created_at: conv.created_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching all conversations:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-COM-012: CREATE ANNOUNCEMENT
     * Post platform announcement
     * Super Admin & Admin
     * ==========================================
     */
    async createAnnouncement(announcementData, adminId) {
        const {
            title,
            content,
            announcement_type = ANNOUNCEMENT_TYPES.INFO,
            target_audience = TARGET_AUDIENCES.ALL,
            priority = PRIORITIES.MEDIUM,
            display_type = "BANNER", // BANNER, POPUP, INLINE
            link_url,
            start_date,
            end_date,
            is_active = true,
        } = announcementData;

        try {
            // Validate admin
            const admin = await db.oneOrNone(
                `SELECT id, full_name FROM admins WHERE id = $1`,
                [adminId],
            );

            if (!admin) {
                throw new ApiError(404, "Admin not found");
            }

            // Validate dates
            if (
                start_date &&
                end_date &&
                new Date(start_date) >= new Date(end_date)
            ) {
                throw new ApiError(400, "End date must be after start date");
            }

            // Create announcement
            const announcement = await db.one(
                `INSERT INTO announcements (
          title, content, announcement_type, target_audience,
          priority, display_type, link_url, start_date, end_date,
          is_active, created_by, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
        RETURNING *`,
                [
                    title,
                    content,
                    announcement_type,
                    target_audience,
                    priority,
                    display_type,
                    link_url || null,
                    start_date || null,
                    end_date || null,
                    is_active,
                    adminId,
                ],
            );

            // Audit log
            await this._createAuditLog(adminId, "CREATE_ANNOUNCEMENT", {
                announcement_id: announcement.id,
                title,
                target_audience,
                announcement_type,
            });

            logger.info(
                `Announcement created: ${announcement.id} by admin ${adminId}`,
            );

            return {
                announcement: {
                    id: announcement.id,
                    title: announcement.title,
                    content: announcement.content,
                    announcement_type: announcement.announcement_type,
                    target_audience: announcement.target_audience,
                    priority: announcement.priority,
                    display_type: announcement.display_type,
                    link_url: announcement.link_url,
                    start_date: announcement.start_date,
                    end_date: announcement.end_date,
                    is_active: announcement.is_active,
                    created_at: announcement.created_at,
                },
                message: "Announcement created successfully",
            };
        } catch (error) {
            logger.error("Error creating announcement:", error);
            throw error;
        }
    }

    /**
     * Get all announcements (with pagination)
     */
    async getAnnouncements(options = {}) {
        const {
            announcement_type,
            target_audience,
            is_active,
            current_only = false,
            page = 1,
            limit = 20,
            sort_by = "created_at",
            sort_order = "DESC",
        } = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (announcement_type) {
                conditions.push(`a.announcement_type = $${paramIndex}`);
                params.push(announcement_type);
                paramIndex++;
            }

            if (target_audience) {
                conditions.push(`a.target_audience = $${paramIndex}`);
                params.push(target_audience);
                paramIndex++;
            }

            if (typeof is_active === "boolean") {
                conditions.push(`a.is_active = $${paramIndex}`);
                params.push(is_active);
                paramIndex++;
            }

            if (current_only) {
                conditions.push(
                    `(a.start_date IS NULL OR a.start_date <= NOW()) AND 
           (a.end_date IS NULL OR a.end_date >= NOW())`,
                );
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            const validSortColumns = {
                created_at: "a.created_at",
                start_date: "a.start_date",
                priority: "a.priority",
                title: "a.title",
            };
            const sortColumn = validSortColumns[sort_by] || "a.created_at";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          a.*,
          ad.full_name as created_by_name
        FROM announcements a
        LEFT JOIN admins ad ON a.created_by = ad.id
        ${whereClause}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM announcements a ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [announcements, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                announcements: announcements.map((ann) => ({
                    id: ann.id,
                    title: ann.title,
                    content: ann.content,
                    announcement_type: ann.announcement_type,
                    target_audience: ann.target_audience,
                    priority: ann.priority,
                    display_type: ann.display_type,
                    link_url: ann.link_url,
                    start_date: ann.start_date,
                    end_date: ann.end_date,
                    is_active: ann.is_active,
                    created_by: {
                        id: ann.created_by,
                        name: ann.created_by_name,
                    },
                    created_at: ann.created_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching announcements:", error);
            throw error;
        }
    }

    /**
     * Update announcement
     */
    async updateAnnouncement(announcementId, updateData, adminId) {
        try {
            // Check if announcement exists
            const existing = await db.oneOrNone(
                `SELECT * FROM announcements WHERE id = $1`,
                [announcementId],
            );

            if (!existing) {
                throw new ApiError(404, "Announcement not found");
            }

            // Build update query
            const allowedFields = [
                "title",
                "content",
                "announcement_type",
                "target_audience",
                "priority",
                "display_type",
                "link_url",
                "start_date",
                "end_date",
                "is_active",
            ];

            const updates = [];
            const params = [];
            let paramIndex = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    updates.push(`${field} = $${paramIndex}`);
                    params.push(updateData[field]);
                    paramIndex++;
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            updates.push(`updated_at = NOW()`);
            params.push(announcementId);

            const announcement = await db.one(
                `UPDATE announcements 
         SET ${updates.join(", ")}
         WHERE id = $${paramIndex}
         RETURNING *`,
                params,
            );

            // Audit log
            await this._createAuditLog(adminId, "UPDATE_ANNOUNCEMENT", {
                announcement_id: announcementId,
                updated_fields: Object.keys(updateData),
            });

            logger.info(
                `Announcement updated: ${announcementId} by admin ${adminId}`,
            );

            return {
                announcement: {
                    id: announcement.id,
                    title: announcement.title,
                    content: announcement.content,
                    announcement_type: announcement.announcement_type,
                    target_audience: announcement.target_audience,
                    priority: announcement.priority,
                    display_type: announcement.display_type,
                    link_url: announcement.link_url,
                    start_date: announcement.start_date,
                    end_date: announcement.end_date,
                    is_active: announcement.is_active,
                    updated_at: announcement.updated_at,
                },
                message: "Announcement updated successfully",
            };
        } catch (error) {
            logger.error("Error updating announcement:", error);
            throw error;
        }
    }

    /**
     * Delete announcement
     */
    async deleteAnnouncement(announcementId, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM announcements WHERE id = $1`,
                [announcementId],
            );

            if (!existing) {
                throw new ApiError(404, "Announcement not found");
            }

            await db.none(`DELETE FROM announcements WHERE id = $1`, [
                announcementId,
            ]);

            // Audit log
            await this._createAuditLog(adminId, "DELETE_ANNOUNCEMENT", {
                announcement_id: announcementId,
                title: existing.title,
            });

            logger.info(
                `Announcement deleted: ${announcementId} by admin ${adminId}`,
            );

            return {
                message: "Announcement deleted successfully",
            };
        } catch (error) {
            logger.error("Error deleting announcement:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * CAMPAIGN MANAGEMENT
     * ==========================================
     */

    /**
     * Get notification broadcast history
     */
    async getBroadcastHistory(options = {}) {
        const {status, page = 1, limit = 20, sort_order = "DESC"} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (status) {
                conditions.push(`b.status = $${paramIndex}`);
                params.push(status);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          b.*,
          a.full_name as created_by_name
        FROM notification_broadcasts b
        LEFT JOIN admins a ON b.created_by = a.id
        ${whereClause}
        ORDER BY b.created_at ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM notification_broadcasts b ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [broadcasts, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                broadcasts,
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching broadcast history:", error);
            throw error;
        }
    }

    /**
     * Get email campaign history
     */
    async getEmailCampaigns(options = {}) {
        const {status, page = 1, limit = 20, sort_order = "DESC"} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (status) {
                conditions.push(`e.status = $${paramIndex}`);
                params.push(status);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          e.*,
          a.full_name as created_by_name
        FROM email_campaigns e
        LEFT JOIN admins a ON e.created_by = a.id
        ${whereClause}
        ORDER BY e.created_at ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM email_campaigns e ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [campaigns, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                campaigns,
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching email campaigns:", error);
            throw error;
        }
    }

    /**
     * Get SMS campaign history
     */
    async getSMSCampaigns(options = {}) {
        const {status, page = 1, limit = 20, sort_order = "DESC"} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (status) {
                conditions.push(`s.status = $${paramIndex}`);
                params.push(status);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";
            const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          s.*,
          a.full_name as created_by_name
        FROM sms_campaigns s
        LEFT JOIN admins a ON s.created_by = a.id
        ${whereClause}
        ORDER BY s.created_at ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM sms_campaigns s ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [campaigns, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                campaigns,
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching SMS campaigns:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PRIVATE HELPER METHODS
     * ==========================================
     */

    /**
     * Get recipients by target audience
     */
    async _getRecipientsByAudience(targetAudience) {
        const recipients = [];

        switch (targetAudience) {
            case TARGET_AUDIENCES.ALL:
                // Get all users
                const users = await db.manyOrNone(
                    `SELECT id FROM users WHERE status = 'ACTIVE'`,
                );
                users.forEach((u) => recipients.push({type: "USER", id: u.id}));

                // Get all shops
                const shops = await db.manyOrNone(
                    `SELECT id FROM shops WHERE status = 'APPROVED'`,
                );
                shops.forEach((s) => recipients.push({type: "SHOP", id: s.id}));

                // Get all banks
                const banks = await db.manyOrNone(
                    `SELECT id FROM banks WHERE status = 'ACTIVE'`,
                );
                banks.forEach((b) => recipients.push({type: "BANK", id: b.id}));
                break;

            case TARGET_AUDIENCES.USERS:
                const allUsers = await db.manyOrNone(
                    `SELECT id FROM users WHERE status = 'ACTIVE'`,
                );
                allUsers.forEach((u) =>
                    recipients.push({type: "USER", id: u.id}),
                );
                break;

            case TARGET_AUDIENCES.SHOPS:
                const allShops = await db.manyOrNone(
                    `SELECT id FROM shops WHERE status = 'APPROVED'`,
                );
                allShops.forEach((s) =>
                    recipients.push({type: "SHOP", id: s.id}),
                );
                break;

            case TARGET_AUDIENCES.BANKS:
                const allBanks = await db.manyOrNone(
                    `SELECT id FROM banks WHERE status = 'ACTIVE'`,
                );
                allBanks.forEach((b) =>
                    recipients.push({type: "BANK", id: b.id}),
                );
                break;

            case TARGET_AUDIENCES.PREMIUM_USERS:
                const premiumUsers = await db.manyOrNone(
                    `SELECT u.id FROM users u
           JOIN credit_scores cs ON cs.user_id = u.id
           WHERE u.status = 'ACTIVE' AND cs.score_tier IN ('VERY_GOOD', 'EXCELLENT')`,
                );
                premiumUsers.forEach((u) =>
                    recipients.push({type: "USER", id: u.id}),
                );
                break;

            case TARGET_AUDIENCES.VERIFIED_SHOPS:
                const verifiedShops = await db.manyOrNone(
                    `SELECT id FROM shops WHERE status = 'APPROVED' AND is_verified = true`,
                );
                verifiedShops.forEach((s) =>
                    recipients.push({type: "SHOP", id: s.id}),
                );
                break;

            case TARGET_AUDIENCES.ACTIVE_USERS:
                const activeUsers = await db.manyOrNone(
                    `SELECT id FROM users 
           WHERE status = 'ACTIVE' 
           AND last_login >= NOW() - INTERVAL '30 days'`,
                );
                activeUsers.forEach((u) =>
                    recipients.push({type: "USER", id: u.id}),
                );
                break;

            case TARGET_AUDIENCES.INACTIVE_USERS:
                const inactiveUsers = await db.manyOrNone(
                    `SELECT id FROM users 
           WHERE status = 'ACTIVE' 
           AND (last_login IS NULL OR last_login < NOW() - INTERVAL '30 days')`,
                );
                inactiveUsers.forEach((u) =>
                    recipients.push({type: "USER", id: u.id}),
                );
                break;

            default:
                throw new ApiError(
                    400,
                    `Invalid target audience: ${targetAudience}`,
                );
        }

        return recipients;
    }

    /**
     * Get recipients by filters
     */
    async _getRecipientsByFilters(targetType, filters) {
        const recipients = [];
        const {tier, region, status, min_score, max_score} = filters;

        let query = "";
        const conditions = ["1=1"];
        const params = [];
        let paramIndex = 1;

        switch (targetType.toUpperCase()) {
            case "USER":
                query = `
          SELECT u.id FROM users u
          LEFT JOIN credit_scores cs ON cs.user_id = u.id
        `;

                if (status) {
                    conditions.push(`u.status = $${paramIndex++}`);
                    params.push(status);
                } else {
                    conditions.push(`u.status = 'ACTIVE'`);
                }

                if (tier) {
                    conditions.push(`cs.score_tier = $${paramIndex++}`);
                    params.push(tier);
                }

                if (region) {
                    conditions.push(`u.district = $${paramIndex++}`);
                    params.push(region);
                }

                if (min_score) {
                    conditions.push(`cs.current_score >= $${paramIndex++}`);
                    params.push(min_score);
                }

                if (max_score) {
                    conditions.push(`cs.current_score <= $${paramIndex++}`);
                    params.push(max_score);
                }

                query += ` WHERE ${conditions.join(" AND ")}`;
                const users = await db.manyOrNone(query, params);
                users.forEach((u) => recipients.push({type: "USER", id: u.id}));
                break;

            case "SHOP":
                query = `SELECT id FROM shops`;

                if (status) {
                    conditions.push(`status = $${paramIndex++}`);
                    params.push(status);
                } else {
                    conditions.push(`status = 'APPROVED'`);
                }

                if (region) {
                    conditions.push(`district = $${paramIndex++}`);
                    params.push(region);
                }

                query += ` WHERE ${conditions.join(" AND ")}`;
                const shops = await db.manyOrNone(query, params);
                shops.forEach((s) => recipients.push({type: "SHOP", id: s.id}));
                break;

            case "BANK":
                query = `SELECT id FROM banks WHERE status = 'ACTIVE'`;
                const banks = await db.manyOrNone(query);
                banks.forEach((b) => recipients.push({type: "BANK", id: b.id}));
                break;

            default:
                throw new ApiError(400, `Invalid target type: ${targetType}`);
        }

        return recipients;
    }

    /**
     * Get email recipients
     */
    async _getEmailRecipients(targetAudience, filters) {
        const recipients = [];
        const baseRecipients =
            await this._getRecipientsByAudience(targetAudience);

        for (const recipient of baseRecipients) {
            let email = null;

            switch (recipient.type) {
                case "USER":
                    const user = await db.oneOrNone(
                        `SELECT email FROM users WHERE id = $1 AND email IS NOT NULL`,
                        [recipient.id],
                    );
                    if (user) email = user.email;
                    break;

                case "SHOP":
                    const shop = await db.oneOrNone(
                        `SELECT shop_email FROM shops WHERE id = $1 AND shop_email IS NOT NULL`,
                        [recipient.id],
                    );
                    if (shop) email = shop.shop_email;
                    break;

                case "BANK":
                    const bank = await db.oneOrNone(
                        `SELECT bank_email FROM banks WHERE id = $1 AND bank_email IS NOT NULL`,
                        [recipient.id],
                    );
                    if (bank) email = bank.bank_email;
                    break;
            }

            if (email) {
                recipients.push({...recipient, email});
            }
        }

        return recipients;
    }

    /**
     * Get SMS recipients
     */
    async _getSMSRecipients(targetAudience, filters) {
        const recipients = [];
        const baseRecipients =
            await this._getRecipientsByAudience(targetAudience);

        for (const recipient of baseRecipients) {
            let phone = null;

            switch (recipient.type) {
                case "USER":
                    const user = await db.oneOrNone(
                        `SELECT phone FROM users WHERE id = $1 AND phone IS NOT NULL AND phone_verified = true`,
                        [recipient.id],
                    );
                    if (user) phone = user.phone;
                    break;

                case "SHOP":
                    const shop = await db.oneOrNone(
                        `SELECT shop_phone FROM shops WHERE id = $1 AND shop_phone IS NOT NULL`,
                        [recipient.id],
                    );
                    if (shop) phone = shop.shop_phone;
                    break;

                case "BANK":
                    const bank = await db.oneOrNone(
                        `SELECT bank_phone FROM banks WHERE id = $1 AND bank_phone IS NOT NULL`,
                        [recipient.id],
                    );
                    if (bank) phone = bank.bank_phone;
                    break;
            }

            if (phone) {
                recipients.push({...recipient, phone});
            }
        }

        return recipients;
    }

    /**
     * Process broadcast notification
     */
    async _processBroadcast(broadcastId, recipients, notificationData) {
        let sent = 0;
        let failed = 0;

        for (const recipient of recipients) {
            try {
                await notificationsService.createNotification(
                    recipient.type,
                    recipient.id,
                    {
                        type: "ANNOUNCEMENT",
                        title: notificationData.title,
                        message: notificationData.message,
                        data: {
                            broadcast_id: broadcastId,
                            ...notificationData.data,
                        },
                    },
                    {
                        sendRealtime:
                            notificationData.channels.includes("PUSH"),
                        sendEmail: notificationData.channels.includes("EMAIL"),
                        sendSms: notificationData.channels.includes("SMS"),
                    },
                );
                sent++;
            } catch (error) {
                failed++;
                logger.warn(
                    `Failed to send broadcast to ${recipient.type}:${recipient.id}:`,
                    error.message,
                );
            }
        }

        // Update broadcast status
        await db.none(
            `UPDATE notification_broadcasts 
       SET status = $1, sent_count = $2, failed_count = $3, completed_at = NOW()
       WHERE id = $4`,
            [failed === 0 ? "COMPLETED" : "PARTIAL", sent, failed, broadcastId],
        );

        return {sent, failed};
    }

    /**
     * Send to recipients
     */
    async _sendToRecipients(recipients, notificationData) {
        let sent = 0;
        let failed = 0;

        for (const recipient of recipients) {
            try {
                await notificationsService.createNotification(
                    recipient.type,
                    recipient.id,
                    {
                        type: "SYSTEM_ALERT",
                        title: notificationData.title,
                        message: notificationData.message,
                        data: notificationData.data,
                    },
                    {
                        sendRealtime:
                            notificationData.channels.includes("PUSH"),
                        sendEmail: notificationData.channels.includes("EMAIL"),
                        sendSms: notificationData.channels.includes("SMS"),
                    },
                );
                sent++;
            } catch (error) {
                failed++;
                logger.warn(
                    `Failed to send notification to ${recipient.type}:${recipient.id}:`,
                    error.message,
                );
            }
        }

        return {sent, failed};
    }

    /**
     * Queue mass emails
     */
    async _queueMassEmails(campaignId, recipients, emailData) {
        const batchSize = 100;
        let queued = 0;

        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize);

            for (const recipient of batch) {
                try {
                    await db.none(
                        `INSERT INTO email_queue (
              campaign_id, recipient_email, recipient_type, recipient_id,
              subject, html_content, text_content, status, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING', NOW())`,
                        [
                            campaignId,
                            recipient.email,
                            recipient.type,
                            recipient.id,
                            emailData.subject,
                            emailData.html_content,
                            emailData.text_content,
                        ],
                    );
                    queued++;
                } catch (error) {
                    logger.warn(
                        `Failed to queue email for ${recipient.email}:`,
                        error.message,
                    );
                }
            }
        }

        return queued;
    }

    /**
     * Queue SMS messages
     */
    async _queueSMSMessages(campaignId, recipients, message, priority) {
        let queued = 0;

        for (const recipient of recipients) {
            try {
                await db.none(
                    `INSERT INTO sms_queue (
            campaign_id, recipient_phone, recipient_type, recipient_id,
            message, priority, status, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, 'PENDING', NOW())`,
                    [
                        campaignId,
                        recipient.phone,
                        recipient.type,
                        recipient.id,
                        message,
                        priority,
                    ],
                );
                queued++;
            } catch (error) {
                logger.warn(
                    `Failed to queue SMS for ${recipient.phone}:`,
                    error.message,
                );
            }
        }

        return queued;
    }

    /**
     * Create audit log
     */
    async _createAuditLog(adminId, action, details) {
        // Map free-form actions to valid action_type CHECK values
        const ACTION_MAP = {
            BROADCAST_NOTIFICATION: "CREATE",
            TARGETED_NOTIFICATION: "CREATE",
            MASS_EMAIL: "CREATE",
            SMS_BLAST: "CREATE",
            CREATE_ANNOUNCEMENT: "CREATE",
            UPDATE_ANNOUNCEMENT: "UPDATE",
            DELETE_ANNOUNCEMENT: "DELETE",
        };
        const mappedAction = ACTION_MAP[action] || "CREATE";

        try {
            await db.none(
                `INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id, description, new_value, ip_address, created_at
        ) VALUES ($1, $2, 'ADMIN', $3, $4, $5, '0.0.0.0'::inet, NOW())`,
                [
                    adminId,
                    mappedAction,
                    adminId,
                    action,
                    JSON.stringify(details),
                ],
            );
        } catch (error) {
            logger.warn("Failed to create audit log:", error.message);
        }
    }
}

module.exports = new AdminCommunicationService();
