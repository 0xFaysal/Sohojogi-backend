/**
 * Common Notifications Service
 * ============================
 * Unified notification management for all entity types (USER, SHOP, BANK, ADMIN)
 *
 * This is a COMMON module that handles notifications for all entities.
 * It supports real-time push notifications via Socket.io.
 *
 * User Features (U-NTF-*):
 * - U-NTF-001: Push Notifications [H]
 * - U-NTF-002: SMS Notifications [H]
 * - U-NTF-003: Email Notifications [M]
 * - U-NTF-004: In-App Notifications [H]
 * - U-NTF-005: Notification Settings [M]
 * - U-NTF-006: Payment Reminders [H]
 * - U-NTF-007: Score Change Alerts [M]
 * - U-NTF-008: New Offer Alerts [L]
 * - U-NTF-009: Transaction Alerts [H]
 * - U-NTF-010: Security Alerts [H]
 *
 * Shop Features (S-NTF-*):
 * - S-NTF-001: Push Alerts [H]
 * - S-NTF-002: Approval Alerts [H]
 * - S-NTF-003: Pay Alerts [H]
 * - S-NTF-004: Overdue Alerts [H]
 * - S-NTF-005: New Customer [M]
 *
 * Bank Features (B-NTF-*) - similar structure
 * Admin Features (A-NTF-*) - similar structure
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const socketService = require("../../../services/socket.service");
const emailService = require("../../../services/email.service");

// Valid entity types for notifications
const ENTITY_TYPES = ["USER", "SHOP", "BANK", "ADMIN"];

// Notification types enum - common for all entities
const NOTIFICATION_TYPES = {
    // Transaction related
    TRANSACTION_PENDING: "TRANSACTION_PENDING",
    TRANSACTION_APPROVED: "TRANSACTION_APPROVED",
    TRANSACTION_REJECTED: "TRANSACTION_REJECTED",
    TRANSACTION_CREATED: "TRANSACTION_CREATED",

    // Payment related
    PAYMENT_REMINDER: "PAYMENT_REMINDER",
    PAYMENT_RECEIVED: "PAYMENT_RECEIVED",
    PAYMENT_CONFIRMED: "PAYMENT_CONFIRMED",
    PAYMENT_OVERDUE: "PAYMENT_OVERDUE",
    PAYMENT_DUE_SOON: "PAYMENT_DUE_SOON",

    // Due related (Shop specific)
    DUE_CREATED: "DUE_CREATED",
    DUE_APPROVED: "DUE_APPROVED",
    DUE_REJECTED: "DUE_REJECTED",
    DUE_OVERDUE: "DUE_OVERDUE",

    // Customer related (Shop specific)
    NEW_CUSTOMER: "NEW_CUSTOMER",
    CUSTOMER_FIRST_PURCHASE: "CUSTOMER_FIRST_PURCHASE",

    // Credit score related (User specific)
    SCORE_INCREASED: "SCORE_INCREASED",
    SCORE_DECREASED: "SCORE_DECREASED",
    TIER_UPGRADED: "TIER_UPGRADED",
    TIER_DOWNGRADED: "TIER_DOWNGRADED",

    // Loan related
    LOAN_OFFER: "LOAN_OFFER",
    LOAN_APPROVED: "LOAN_APPROVED",
    LOAN_REJECTED: "LOAN_REJECTED",
    LOAN_PAYMENT_DUE: "LOAN_PAYMENT_DUE",
    LOAN_DISBURSED: "LOAN_DISBURSED",

    // Security related
    NEW_DEVICE_LOGIN: "NEW_DEVICE_LOGIN",
    PASSWORD_CHANGED: "PASSWORD_CHANGED",
    ACCOUNT_LOCKED: "ACCOUNT_LOCKED",
    SUSPICIOUS_ACTIVITY: "SUSPICIOUS_ACTIVITY",
    TWO_FACTOR_ENABLED: "TWO_FACTOR_ENABLED",

    // General
    WELCOME: "WELCOME",
    PROFILE_UPDATED: "PROFILE_UPDATED",
    ANNOUNCEMENT: "ANNOUNCEMENT",
    PROMOTIONAL: "PROMOTIONAL",
    SYSTEM_ALERT: "SYSTEM_ALERT",
};

// Notification channels
const CHANNELS = {
    IN_APP: "IN_APP",
    PUSH: "PUSH",
    SMS: "SMS",
    EMAIL: "EMAIL",
};

class CommonNotificationsService {
    /**
     * ==========================================
     * GET NOTIFICATIONS
     * ==========================================
     */

    /**
     * Get all notifications for any entity type
     * @param {string} entityType - USER, SHOP, BANK, ADMIN
     * @param {string} entityId - UUID of the entity
     * @param {object} filters - Filtering options
     * @param {number} limit - Results per page
     * @param {number} offset - Pagination offset
     */
    async getNotifications(
        entityType,
        entityId,
        filters = {},
        limit = 20,
        offset = 0,
    ) {
        try {
            this._validateEntityType(entityType);

            const {
                type,
                isRead,
                channel,
                startDate,
                endDate,
                sortBy = "created_at",
                sortOrder = "DESC",
            } = filters;

            const conditions = [`n.recipient_type = $1`, `n.recipient_id = $2`];
            const params = [entityType, entityId];
            let paramIndex = 3;

            if (type) {
                conditions.push(`n.notification_type = $${paramIndex++}`);
                params.push(type);
            }

            if (typeof isRead === "boolean") {
                conditions.push(`n.is_read = $${paramIndex++}`);
                params.push(isRead);
            }

            if (channel) {
                conditions.push(`n.channel = $${paramIndex++}`);
                params.push(channel);
            }

            if (startDate) {
                conditions.push(`n.created_at >= $${paramIndex++}`);
                params.push(startDate);
            }

            if (endDate) {
                conditions.push(`n.created_at <= $${paramIndex++}`);
                params.push(endDate);
            }

            const validSortColumns = {
                created_at: "n.created_at",
                is_read: "n.is_read",
                notification_type: "n.notification_type",
            };
            const sortColumn = validSortColumns[sortBy] || "n.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          n.id,
          n.notification_type,
          n.title,
          n.message,
          n.data,
          n.channel,
          n.is_read,
          n.read_at,
          n.sent_at,
          n.delivery_status,
          n.related_type,
          n.related_id,
          n.priority,
          n.created_at
        FROM notifications n
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM notifications n
        WHERE ${conditions.join(" AND ")}
      `;

            const unreadQuery = `
        SELECT COUNT(*) as unread
        FROM notifications n
        WHERE n.recipient_type = $1 
          AND n.recipient_id = $2 
          AND n.is_read = false
      `;

            const countParams = params.slice(0, -2);

            const [notifications, countResult, unreadResult] =
                await Promise.all([
                    db.manyOrNone(query, params),
                    db.one(countQuery, countParams),
                    db.one(unreadQuery, [entityType, entityId]),
                ]);

            return {
                notifications,
                total: parseInt(countResult.total),
                unread: parseInt(unreadResult.unread),
                page: Math.floor(offset / limit) + 1,
                pages: Math.ceil(parseInt(countResult.total) / limit),
            };
        } catch (error) {
            logger.error(`Error fetching ${entityType} notifications:`, error);
            throw error;
        }
    }

    /**
     * Get single notification details
     */
    async getNotificationById(entityType, entityId, notificationId) {
        try {
            this._validateEntityType(entityType);

            const notification = await db.oneOrNone(
                `SELECT 
          id,
          notification_type,
          title,
          message,
          data,
          channel,
          is_read,
          read_at,
          sent_at,
          delivery_status,
          created_at
        FROM notifications
        WHERE id = $1 
          AND recipient_type = $2 
          AND recipient_id = $3`,
                [notificationId, entityType, entityId],
            );

            if (!notification) {
                throw ApiError.notFound("Notification not found");
            }

            // Auto-mark as read if not already
            if (!notification.is_read) {
                await this.markAsRead(entityType, entityId, notificationId);
                notification.is_read = true;
                notification.read_at = new Date();
            }

            return {notification};
        } catch (error) {
            logger.error("Error fetching notification by ID:", error);
            throw error;
        }
    }

    /**
     * Get unread count
     */
    async getUnreadCount(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.one(
                `SELECT COUNT(*) as count
         FROM notifications
         WHERE recipient_type = $1 
           AND recipient_id = $2 
           AND is_read = false`,
                [entityType, entityId],
            );

            return {unread_count: parseInt(result.count)};
        } catch (error) {
            logger.error("Error fetching unread count:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * MARK NOTIFICATIONS
     * ==========================================
     */

    /**
     * Mark single notification as read
     */
    async markAsRead(entityType, entityId, notificationId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.result(
                `UPDATE notifications
         SET is_read = true, read_at = NOW()
         WHERE id = $1 
           AND recipient_type = $2 
           AND recipient_id = $3 
           AND is_read = false`,
                [notificationId, entityType, entityId],
            );

            if (result.rowCount === 0) {
                // Check if notification exists
                const exists = await db.oneOrNone(
                    "SELECT id FROM notifications WHERE id = $1 AND recipient_type = $2 AND recipient_id = $3",
                    [notificationId, entityType, entityId],
                );
                if (!exists) {
                    throw ApiError.notFound("Notification not found");
                }
            }

            return {message: "Notification marked as read"};
        } catch (error) {
            logger.error("Error marking notification as read:", error);
            throw error;
        }
    }

    /**
     * Mark multiple notifications as read
     */
    async markMultipleAsRead(entityType, entityId, notificationIds) {
        try {
            this._validateEntityType(entityType);

            if (
                !Array.isArray(notificationIds) ||
                notificationIds.length === 0
            ) {
                throw ApiError.badRequest("Notification IDs array is required");
            }

            const result = await db.result(
                `UPDATE notifications
         SET is_read = true, read_at = NOW()
         WHERE id = ANY($1::bigint[])
           AND recipient_type = $2 
           AND recipient_id = $3 
           AND is_read = false`,
                [notificationIds, entityType, entityId],
            );

            return {
                message: "Notifications marked as read",
                updated_count: result.rowCount,
            };
        } catch (error) {
            logger.error(
                "Error marking multiple notifications as read:",
                error,
            );
            throw error;
        }
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.result(
                `UPDATE notifications
         SET is_read = true, read_at = NOW()
         WHERE recipient_type = $1 
           AND recipient_id = $2 
           AND is_read = false`,
                [entityType, entityId],
            );

            return {
                message: "All notifications marked as read",
                updated_count: result.rowCount,
            };
        } catch (error) {
            logger.error("Error marking all notifications as read:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * DELETE NOTIFICATIONS
     * ==========================================
     */

    /**
     * Delete single notification
     */
    async deleteNotification(entityType, entityId, notificationId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.result(
                `DELETE FROM notifications
         WHERE id = $1 
           AND recipient_type = $2 
           AND recipient_id = $3`,
                [notificationId, entityType, entityId],
            );

            if (result.rowCount === 0) {
                throw ApiError.notFound("Notification not found");
            }

            return {message: "Notification deleted"};
        } catch (error) {
            logger.error("Error deleting notification:", error);
            throw error;
        }
    }

    /**
     * Delete multiple notifications
     */
    async deleteMultiple(entityType, entityId, notificationIds) {
        try {
            this._validateEntityType(entityType);

            if (
                !Array.isArray(notificationIds) ||
                notificationIds.length === 0
            ) {
                throw ApiError.badRequest("Notification IDs array is required");
            }

            const result = await db.result(
                `DELETE FROM notifications
         WHERE id = ANY($1::bigint[])
           AND recipient_type = $2 
           AND recipient_id = $3`,
                [notificationIds, entityType, entityId],
            );

            return {
                message: "Notifications deleted",
                deleted_count: result.rowCount,
            };
        } catch (error) {
            logger.error("Error deleting multiple notifications:", error);
            throw error;
        }
    }

    /**
     * Clear all read notifications
     */
    async clearReadNotifications(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.result(
                `DELETE FROM notifications
         WHERE recipient_type = $1 
           AND recipient_id = $2 
           AND is_read = true`,
                [entityType, entityId],
            );

            return {
                message: "Read notifications cleared",
                deleted_count: result.rowCount,
            };
        } catch (error) {
            logger.error("Error clearing read notifications:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * NOTIFICATION SETTINGS
     * ==========================================
     */

    /**
     * Get notification settings for entity
     */
    async getSettings(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            // Get settings from the appropriate settings table
            let settings;

            if (entityType === "USER") {
                settings = await db.oneOrNone(
                    `SELECT 
            user_id,
            push_notifications,
            sms_notifications,
            email_notifications,
            payment_reminders,
            score_alerts,
            promotional_offers,
            security_alerts,
            transaction_alerts,
            new_offer_alerts
           FROM notification_settings
           WHERE user_id = $1`,
                    [entityId],
                );
            } else if (entityType === "SHOP") {
                // Check if shop has notification settings in shop_settings
                settings = await db.oneOrNone(
                    `SELECT 
            shop_id,
            push_notifications,
            sms_notifications,
            email_notifications,
            payment_alerts,
            approval_alerts,
            overdue_alerts,
            new_customer_alerts,
            low_stock_alerts
           FROM shop_settings
           WHERE shop_id = $1`,
                    [entityId],
                );

                // Return default if not found
                if (!settings) {
                    settings = {
                        shop_id: entityId,
                        push_notifications: true,
                        sms_notifications: true,
                        email_notifications: true,
                        payment_alerts: true,
                        approval_alerts: true,
                        overdue_alerts: true,
                        new_customer_alerts: true,
                        low_stock_alerts: true,
                    };
                }
            } else if (entityType === "BANK") {
                // Bank notification settings
                settings = await db.oneOrNone(
                    `SELECT 
            id as bank_id,
            TRUE as push_notifications,
            TRUE as sms_notifications,
            TRUE as email_notifications
           FROM banks
           WHERE id = $1`,
                    [entityId],
                );
            } else {
                // Admin - default settings
                settings = {
                    admin_id: entityId,
                    push_notifications: true,
                    email_notifications: true,
                    system_alerts: true,
                };
            }

            if (!settings) {
                // Return defaults
                settings = {
                    entity_id: entityId,
                    push_notifications: true,
                    sms_notifications: true,
                    email_notifications: true,
                };
            }

            return {settings};
        } catch (error) {
            logger.error("Error fetching notification settings:", error);
            throw error;
        }
    }

    /**
     * Update notification settings
     */
    async updateSettings(entityType, entityId, settingsData) {
        try {
            this._validateEntityType(entityType);

            if (entityType === "USER") {
                // Upsert into notification_settings
                await db.none(
                    `INSERT INTO notification_settings (user_id, push_notifications, sms_notifications, 
            email_notifications, payment_reminders, score_alerts, promotional_offers, 
            security_alerts, transaction_alerts, new_offer_alerts)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (user_id) 
           DO UPDATE SET 
             push_notifications = COALESCE($2, notification_settings.push_notifications),
             sms_notifications = COALESCE($3, notification_settings.sms_notifications),
             email_notifications = COALESCE($4, notification_settings.email_notifications),
             payment_reminders = COALESCE($5, notification_settings.payment_reminders),
             score_alerts = COALESCE($6, notification_settings.score_alerts),
             promotional_offers = COALESCE($7, notification_settings.promotional_offers),
             security_alerts = COALESCE($8, notification_settings.security_alerts),
             transaction_alerts = COALESCE($9, notification_settings.transaction_alerts),
             new_offer_alerts = COALESCE($10, notification_settings.new_offer_alerts),
             updated_at = NOW()`,
                    [
                        entityId,
                        settingsData.push_notifications,
                        settingsData.sms_notifications,
                        settingsData.email_notifications,
                        settingsData.payment_reminders,
                        settingsData.score_alerts,
                        settingsData.promotional_offers,
                        settingsData.security_alerts,
                        settingsData.transaction_alerts,
                        settingsData.new_offer_alerts,
                    ],
                );
            } else if (entityType === "SHOP") {
                // Update shop_settings
                await db.none(
                    `UPDATE shop_settings
           SET push_notifications = COALESCE($2, push_notifications),
               sms_notifications = COALESCE($3, sms_notifications),
               email_notifications = COALESCE($4, email_notifications),
               payment_alerts = COALESCE($5, payment_alerts),
               approval_alerts = COALESCE($6, approval_alerts),
               overdue_alerts = COALESCE($7, overdue_alerts),
               new_customer_alerts = COALESCE($8, new_customer_alerts),
               low_stock_alerts = COALESCE($9, low_stock_alerts),
               updated_at = NOW()
           WHERE shop_id = $1`,
                    [
                        entityId,
                        settingsData.push_notifications,
                        settingsData.sms_notifications,
                        settingsData.email_notifications,
                        settingsData.payment_alerts,
                        settingsData.approval_alerts,
                        settingsData.overdue_alerts,
                        settingsData.new_customer_alerts,
                        settingsData.low_stock_alerts,
                    ],
                );
            }

            return {
                message: "Notification settings updated",
                settings: await this.getSettings(entityType, entityId),
            };
        } catch (error) {
            logger.error("Error updating notification settings:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * CREATE & SEND NOTIFICATIONS
     * ==========================================
     */

    /**
     * Create and optionally send a notification
     * This is the main method used by other services to create notifications
     */
    async createNotification(
        entityType,
        entityId,
        notificationData,
        options = {},
    ) {
        try {
            this._validateEntityType(entityType);

            const {
                sendRealtime = true,
                sendEmail = false,
                sendSms = false,
            } = options;
            const {
                type,
                title,
                message,
                data = {},
                channel = CHANNELS.IN_APP,
            } = notificationData;

            // Insert notification
            const notification = await db.one(
                `INSERT INTO notifications 
          (recipient_type, recipient_id, notification_type, title, message, data, channel, sent_at, delivery_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), 'SENT')
         RETURNING *`,
                [
                    entityType,
                    entityId,
                    type,
                    title,
                    message,
                    JSON.stringify(data),
                    channel,
                ],
            );

            // Send real-time push notification via socket
            if (sendRealtime && socketService.io) {
                try {
                    socketService.sendToEntity(
                        entityType,
                        entityId,
                        "notification",
                        {
                            id: notification.id,
                            type: notification.notification_type,
                            title: notification.title,
                            message: notification.message,
                            data: notification.data,
                            created_at: notification.created_at,
                        },
                    );
                } catch (socketError) {
                    logger.warn(
                        "Failed to send real-time notification:",
                        socketError.message,
                    );
                }
            }

            // Queue email if requested
            if (sendEmail) {
                try {
                    await this._queueEmailNotification(
                        entityType,
                        entityId,
                        notification,
                    );
                } catch (emailError) {
                    logger.warn(
                        "Failed to queue email notification:",
                        emailError.message,
                    );
                }
            }

            // Queue SMS if requested
            if (sendSms) {
                try {
                    await this._queueSmsNotification(
                        entityType,
                        entityId,
                        notification,
                    );
                } catch (smsError) {
                    logger.warn(
                        "Failed to queue SMS notification:",
                        smsError.message,
                    );
                }
            }

            logger.info(
                `Notification created for ${entityType}:${entityId} - ${type}`,
            );
            return notification;
        } catch (error) {
            logger.error("Error creating notification:", error);
            throw error;
        }
    }

    /**
     * Send bulk notifications (e.g., announcements)
     */
    async sendBulkNotification(
        entityType,
        entityIds,
        notificationData,
        options = {},
    ) {
        try {
            this._validateEntityType(entityType);

            const results = {
                successful: 0,
                failed: 0,
                errors: [],
            };

            for (const entityId of entityIds) {
                try {
                    await this.createNotification(
                        entityType,
                        entityId,
                        notificationData,
                        options,
                    );
                    results.successful++;
                } catch (error) {
                    results.failed++;
                    results.errors.push({entityId, error: error.message});
                }
            }

            return results;
        } catch (error) {
            logger.error("Error sending bulk notifications:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * NOTIFICATION HISTORY & STATS
     * ==========================================
     */

    /**
     * Get notification statistics
     */
    async getStats(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            const stats = await db.one(
                `SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE is_read = false) as unread,
          COUNT(*) FILTER (WHERE is_read = true) as read,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as last_24h,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as last_7d,
          COUNT(*) FILTER (WHERE notification_type LIKE 'PAYMENT%') as payment_related,
          COUNT(*) FILTER (WHERE notification_type LIKE 'TRANSACTION%') as transaction_related,
          COUNT(*) FILTER (WHERE notification_type LIKE 'SECURITY%' OR notification_type IN ('NEW_DEVICE_LOGIN', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED')) as security_related
         FROM notifications
         WHERE recipient_type = $1 AND recipient_id = $2`,
                [entityType, entityId],
            );

            return {
                total: parseInt(stats.total),
                unread: parseInt(stats.unread),
                read: parseInt(stats.read),
                last_24h: parseInt(stats.last_24h),
                last_7d: parseInt(stats.last_7d),
                by_category: {
                    payment: parseInt(stats.payment_related),
                    transaction: parseInt(stats.transaction_related),
                    security: parseInt(stats.security_related),
                },
            };
        } catch (error) {
            logger.error("Error fetching notification stats:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * HELPER METHODS
     * ==========================================
     */

    /**
     * Validate entity type
     */
    _validateEntityType(entityType) {
        if (!ENTITY_TYPES.includes(entityType)) {
            throw ApiError.badRequest(
                `Invalid entity type: ${entityType}. Must be one of: ${ENTITY_TYPES.join(", ")}`,
            );
        }
    }

    /**
     * Get notification types list
     */
    getNotificationTypes() {
        return {
            types: Object.keys(NOTIFICATION_TYPES),
            categories: {
                transaction: [
                    "TRANSACTION_PENDING",
                    "TRANSACTION_APPROVED",
                    "TRANSACTION_REJECTED",
                    "TRANSACTION_CREATED",
                ],
                payment: [
                    "PAYMENT_REMINDER",
                    "PAYMENT_RECEIVED",
                    "PAYMENT_CONFIRMED",
                    "PAYMENT_OVERDUE",
                    "PAYMENT_DUE_SOON",
                ],
                due: [
                    "DUE_CREATED",
                    "DUE_APPROVED",
                    "DUE_REJECTED",
                    "DUE_OVERDUE",
                ],
                customer: ["NEW_CUSTOMER", "CUSTOMER_FIRST_PURCHASE"],
                credit_score: [
                    "SCORE_INCREASED",
                    "SCORE_DECREASED",
                    "TIER_UPGRADED",
                    "TIER_DOWNGRADED",
                ],
                loan: [
                    "LOAN_OFFER",
                    "LOAN_APPROVED",
                    "LOAN_REJECTED",
                    "LOAN_PAYMENT_DUE",
                    "LOAN_DISBURSED",
                ],
                security: [
                    "NEW_DEVICE_LOGIN",
                    "PASSWORD_CHANGED",
                    "ACCOUNT_LOCKED",
                    "SUSPICIOUS_ACTIVITY",
                    "TWO_FACTOR_ENABLED",
                ],
                general: [
                    "WELCOME",
                    "PROFILE_UPDATED",
                    "ANNOUNCEMENT",
                    "PROMOTIONAL",
                    "SYSTEM_ALERT",
                ],
            },
            channels: Object.keys(CHANNELS),
        };
    }

    /**
     * Get notification summary with counts by category
     */
    async getNotificationSummary(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            const summary = await db.one(
                `SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE is_read = false) as unread,
          COUNT(*) FILTER (WHERE is_read = true) as read,
          COUNT(*) FILTER (WHERE notification_type LIKE 'TRANSACTION%') as transactions,
          COUNT(*) FILTER (WHERE notification_type LIKE 'PAYMENT%') as payments,
          COUNT(*) FILTER (WHERE notification_type LIKE 'SCORE%' OR notification_type LIKE 'TIER%') as credit_score,
          COUNT(*) FILTER (WHERE notification_type LIKE 'LOAN%') as loans,
          COUNT(*) FILTER (WHERE notification_type LIKE 'DUE%') as dues,
          COUNT(*) FILTER (WHERE notification_type IN ('NEW_DEVICE_LOGIN', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED', 'SUSPICIOUS_ACTIVITY')) as security,
          COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as today
        FROM notifications
        WHERE recipient_type = $1 AND recipient_id = $2`,
                [entityType, entityId],
            );

            // Recent notifications preview
            const recent = await db.manyOrNone(
                `SELECT 
          id,
          notification_type,
          title,
          is_read,
          created_at
        FROM notifications
        WHERE recipient_type = $1 AND recipient_id = $2
        ORDER BY created_at DESC
        LIMIT 5`,
                [entityType, entityId],
            );

            return {
                total: parseInt(summary.total),
                unread: parseInt(summary.unread),
                read: parseInt(summary.read),
                by_category: {
                    transactions: parseInt(summary.transactions),
                    payments: parseInt(summary.payments),
                    credit_score: parseInt(summary.credit_score),
                    loans: parseInt(summary.loans),
                    dues: parseInt(summary.dues),
                    security: parseInt(summary.security),
                },
                today: parseInt(summary.today),
                recent,
            };
        } catch (error) {
            logger.error("Error fetching notification summary:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * NOTIFICATION PREFERENCES (U-NTF-005)
     * ==========================================
     */

    /**
     * Get notification preferences with defaults
     */
    async getPreferences(entityType, entityId) {
        try {
            this._validateEntityType(entityType);

            // Default preferences structure
            const defaultPreferences = {
                push_enabled: true,
                email_enabled: true,
                sms_enabled: true,
                in_app_enabled: true,
                categories: {
                    transactions: {
                        push: true,
                        email: true,
                        sms: true,
                        in_app: true,
                    },
                    payments: {
                        push: true,
                        email: true,
                        sms: true,
                        in_app: true,
                    },
                    credit_score: {
                        push: true,
                        email: true,
                        sms: false,
                        in_app: true,
                    },
                    loans: {push: true, email: true, sms: true, in_app: true},
                    dues: {push: true, email: true, sms: true, in_app: true},
                    security: {
                        push: true,
                        email: true,
                        sms: true,
                        in_app: true,
                    },
                    promotions: {
                        push: false,
                        email: true,
                        sms: false,
                        in_app: true,
                    },
                    announcements: {
                        push: true,
                        email: true,
                        sms: false,
                        in_app: true,
                    },
                },
                quiet_hours: {
                    enabled: false,
                    start: "22:00",
                    end: "08:00",
                },
                frequency: {
                    payment_reminders: "daily",
                    summary_emails: "weekly",
                },
            };

            let preferences = null;

            if (entityType === "USER") {
                // user_preferences table dropped - preferences will be null, defaults returned below
                preferences = null;
            } else if (entityType === "SHOP") {
                const result = await db.oneOrNone(
                    `SELECT notification_preferences FROM shop_settings WHERE shop_id = $1`,
                    [entityId],
                );
                preferences = result?.notification_preferences;
            }

            if (!preferences) {
                // Initialize default preferences
                if (entityType === "USER") {
                    // user_preferences table dropped - skip DB write
                } else if (entityType === "SHOP") {
                    await db.none(
                        `UPDATE shop_settings SET notification_preferences = $2, updated_at = NOW() WHERE shop_id = $1`,
                        [entityId, JSON.stringify(defaultPreferences)],
                    );
                }
                return {preferences: defaultPreferences};
            }

            return {preferences};
        } catch (error) {
            logger.error("Error fetching notification preferences:", error);
            throw error;
        }
    }

    /**
     * Update notification preferences
     */
    async updatePreferences(entityType, entityId, updates) {
        try {
            this._validateEntityType(entityType);

            const {preferences: current} = await this.getPreferences(
                entityType,
                entityId,
            );
            const updated = this._deepMerge(current, updates);

            if (entityType === "USER") {
                // user_preferences table dropped - skip DB write
            } else if (entityType === "SHOP") {
                await db.none(
                    `UPDATE shop_settings 
           SET notification_preferences = $1, updated_at = NOW()
           WHERE shop_id = $2`,
                    [JSON.stringify(updated), entityId],
                );
            }

            return {preferences: updated};
        } catch (error) {
            logger.error("Error updating notification preferences:", error);
            throw error;
        }
    }

    /**
     * Toggle specific notification category
     */
    async toggleCategoryNotification(
        entityType,
        entityId,
        category,
        channel,
        enabled,
    ) {
        try {
            this._validateEntityType(entityType);

            const {preferences} = await this.getPreferences(
                entityType,
                entityId,
            );

            if (!preferences.categories[category]) {
                throw ApiError.badRequest(`Invalid category: ${category}`);
            }

            if (!["push", "email", "sms", "in_app"].includes(channel)) {
                throw ApiError.badRequest(`Invalid channel: ${channel}`);
            }

            preferences.categories[category][channel] = enabled;

            if (entityType === "USER") {
                // user_preferences table dropped - skip DB write
            } else if (entityType === "SHOP") {
                await db.none(
                    `UPDATE shop_settings 
           SET notification_preferences = $1, updated_at = NOW()
           WHERE shop_id = $2`,
                    [JSON.stringify(preferences), entityId],
                );
            }

            return {
                category,
                channel,
                enabled,
                category_preferences: preferences.categories[category],
            };
        } catch (error) {
            logger.error("Error toggling category notification:", error);
            throw error;
        }
    }

    /**
     * Set quiet hours
     */
    async setQuietHours(
        entityType,
        entityId,
        enabled,
        startTime = null,
        endTime = null,
    ) {
        try {
            this._validateEntityType(entityType);

            const {preferences} = await this.getPreferences(
                entityType,
                entityId,
            );

            preferences.quiet_hours = {
                enabled,
                start: startTime || preferences.quiet_hours.start,
                end: endTime || preferences.quiet_hours.end,
            };

            if (entityType === "USER") {
                // user_preferences table dropped - skip DB write
            } else if (entityType === "SHOP") {
                await db.none(
                    `UPDATE shop_settings 
           SET notification_preferences = $1, updated_at = NOW()
           WHERE shop_id = $2`,
                    [JSON.stringify(preferences), entityId],
                );
            }

            return {quiet_hours: preferences.quiet_hours};
        } catch (error) {
            logger.error("Error setting quiet hours:", error);
            throw error;
        }
    }

    /**
     * Clear old notifications
     */
    async clearOldNotifications(entityType, entityId, daysOld = 30) {
        try {
            this._validateEntityType(entityType);

            const result = await db.result(
                `DELETE FROM notifications
         WHERE recipient_type = $1 
           AND recipient_id = $2 
           AND is_read = true
           AND created_at < NOW() - INTERVAL '${parseInt(daysOld)} days'`,
                [entityType, entityId],
            );

            return {
                message: "Old notifications cleared",
                deleted_count: result.rowCount,
            };
        } catch (error) {
            logger.error("Error clearing old notifications:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PAYMENT REMINDERS (U-NTF-006) - User specific
     * ==========================================
     */

    /**
     * Get upcoming payment reminders for a user
     */
    async getUpcomingReminders(userId, days = 7) {
        try {
            const reminders = await db.manyOrNone(
                `SELECT 
          d.id as due_id,
          d.due_code,
          d.current_balance,
          d.due_date,
          d.grace_period_days,
          d.status,
          s.shop_name,
          s.shop_logo,
          (d.due_date - CURRENT_DATE) as days_until_due,
          CASE 
            WHEN (d.due_date - CURRENT_DATE) <= 1 THEN 'URGENT'
            WHEN (d.due_date - CURRENT_DATE) <= 3 THEN 'HIGH'
            WHEN (d.due_date - CURRENT_DATE) <= 7 THEN 'MEDIUM'
            ELSE 'LOW'
          END as urgency
        FROM dues d
        INNER JOIN shops s ON d.shop_id = s.id
        WHERE d.user_id = $1
          AND d.status IN ('ACTIVE', 'PARTIALLY_PAID')
          AND d.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '${parseInt(days)} days'
        ORDER BY d.due_date ASC`,
                [userId],
            );

            const summary = {
                total_reminders: reminders.length,
                total_amount: reminders.reduce(
                    (sum, r) => sum + parseFloat(r.current_balance),
                    0,
                ),
                urgent: reminders.filter((r) => r.urgency === "URGENT").length,
                high: reminders.filter((r) => r.urgency === "HIGH").length,
            };

            return {reminders, summary};
        } catch (error) {
            logger.error("Error fetching payment reminders:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * SECURITY ALERTS (U-NTF-010)
     * ==========================================
     */

    /**
     * Get security alerts
     */
    async getSecurityAlerts(entityType, entityId, limit = 20, offset = 0) {
        try {
            this._validateEntityType(entityType);

            const query = `
        SELECT 
          id as alert_id,
          alert_type,
          severity,
          description,
          metadata,
          ip_address,
          device_info,
          is_resolved,
          resolved_at,
          created_at
        FROM security_alerts
        WHERE entity_type = $1 AND entity_id = $2
        ORDER BY created_at DESC
        LIMIT $3 OFFSET $4
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM security_alerts
        WHERE entity_type = $1 AND entity_id = $2
      `;

            const [alerts, countResult] = await Promise.all([
                db.manyOrNone(query, [entityType, entityId, limit, offset]),
                db.one(countQuery, [entityType, entityId]),
            ]);

            return {
                alerts,
                total: parseInt(countResult.total),
                page: Math.floor(offset / limit) + 1,
                pages: Math.ceil(parseInt(countResult.total) / limit),
            };
        } catch (error) {
            logger.error("Error fetching security alerts:", error);
            throw error;
        }
    }

    /**
     * Acknowledge security alert
     */
    async acknowledgeSecurityAlert(entityType, entityId, alertId) {
        try {
            this._validateEntityType(entityType);

            const result = await db.oneOrNone(
                `UPDATE security_alerts 
         SET is_resolved = true, resolved_at = NOW()
         WHERE id = $1 
           AND entity_type = $2 
           AND entity_id = $3
           AND is_resolved = false
         RETURNING id as alert_id, is_resolved, resolved_at`,
                [alertId, entityType, entityId],
            );

            if (!result) {
                throw ApiError.notFound(
                    "Security alert not found or already acknowledged",
                );
            }

            return result;
        } catch (error) {
            logger.error("Error acknowledging security alert:", error);
            throw error;
        }
    }

    /**
     * Create security alert
     */
    async createSecurityAlert(
        entityType,
        entityId,
        alertType,
        severity,
        description,
        metadata = {},
    ) {
        try {
            this._validateEntityType(entityType);

            const {ip_address, device_info, location} = metadata;

            // Insert security alert
            const alert = await db.one(
                `INSERT INTO security_alerts (
          entity_type, entity_id, alert_type, severity, description,
          metadata, ip_address, device_info
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id as alert_id, alert_type, severity, description, ip_address, device_info, created_at`,
                [
                    entityType,
                    entityId,
                    alertType,
                    severity,
                    description,
                    JSON.stringify(metadata),
                    ip_address,
                    device_info,
                ],
            );

            // Create notification
            const notification = await this.createNotification(
                entityType,
                entityId,
                {
                    type: alertType,
                    title: `🔒 Security Alert: ${alertType.replace(/_/g, " ")}`,
                    message: description,
                    data: {
                        alert_id: alert.alert_id,
                        severity,
                        ip_address,
                        device_info,
                    },
                },
                {sendRealtime: true, sendEmail: true},
            );

            // Emit real-time security alert
            if (socketService.io) {
                socketService.sendToEntity(
                    entityType,
                    entityId,
                    "security_alert",
                    alert,
                );
            }

            return {alert, notification};
        } catch (error) {
            logger.error("Error creating security alert:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * SPECIALIZED NOTIFICATION CREATORS (Internal use)
     * ==========================================
     */

    /**
     * Send payment reminder notification
     */
    async sendPaymentReminderNotification(userId, reminderData) {
        try {
            const {
                due_id,
                shop_name,
                amount,
                due_date,
                due_code,
                days_until_due,
            } = reminderData;

            const title =
                days_until_due <= 1
                    ? `⚠️ Urgent: Payment Due ${days_until_due === 0 ? "Today" : "Tomorrow"}`
                    : `Payment Reminder: ${days_until_due} days left`;

            const message = `Payment of ৳${parseFloat(amount).toLocaleString()} to ${shop_name} is due ${days_until_due === 0 ? "today" : days_until_due === 1 ? "tomorrow" : `in ${days_until_due} days`}.`;

            const notification = await this.createNotification(
                "USER",
                userId,
                {
                    type: "PAYMENT_REMINDER",
                    title,
                    message,
                    data: {
                        due_id,
                        due_code,
                        shop_name,
                        amount,
                        due_date,
                        days_until_due,
                    },
                },
                {sendRealtime: true, sendEmail: true},
            );

            return notification;
        } catch (error) {
            logger.error("Error sending payment reminder:", error);
            throw error;
        }
    }

    /**
     * Send score change notification
     */
    async sendScoreChangeNotification(userId, scoreData) {
        try {
            const {old_score, new_score, change_reason} = scoreData;
            const isIncrease = new_score > old_score;
            const diff = Math.abs(new_score - old_score);

            const title = isIncrease
                ? `📈 Credit Score Increased by ${diff} points!`
                : `📉 Credit Score Decreased by ${diff} points`;

            const message = isIncrease
                ? `Great job! Your credit score increased from ${old_score} to ${new_score}.`
                : `Your credit score changed from ${old_score} to ${new_score}. ${change_reason || ""}`;

            const notification = await this.createNotification(
                "USER",
                userId,
                {
                    type: isIncrease ? "SCORE_INCREASED" : "SCORE_DECREASED",
                    title,
                    message,
                    data: {old_score, new_score, change_reason},
                },
                {sendRealtime: true, sendEmail: true},
            );

            return notification;
        } catch (error) {
            logger.error("Error sending score change notification:", error);
            throw error;
        }
    }

    /**
     * Send transaction notification
     */
    async sendTransactionNotification(userId, transactionData) {
        try {
            const {
                transaction_type,
                amount,
                shop_name,
                status,
                due_code,
                due_id,
            } = transactionData;

            const titles = {
                DUE_CREATED: `📝 New Due: ৳${parseFloat(amount).toLocaleString()}`,
                PAYMENT_RECEIVED: `✅ Payment Confirmed: ৳${parseFloat(amount).toLocaleString()}`,
                TRANSACTION_PENDING: `⏳ Pending Approval: ৳${parseFloat(amount).toLocaleString()}`,
                TRANSACTION_APPROVED: `✓ Transaction Approved`,
            };

            const messages = {
                DUE_CREATED: `${shop_name} recorded a new due of ৳${parseFloat(amount).toLocaleString()}.`,
                PAYMENT_RECEIVED: `Your payment of ৳${parseFloat(amount).toLocaleString()} to ${shop_name} has been confirmed.`,
                TRANSACTION_PENDING: `${shop_name} wants to record ৳${parseFloat(amount).toLocaleString()}. Please approve or reject.`,
                TRANSACTION_APPROVED: `You approved the transaction of ৳${parseFloat(amount).toLocaleString()} from ${shop_name}.`,
            };

            const title =
                titles[transaction_type] ||
                `Transaction Update: ৳${parseFloat(amount).toLocaleString()}`;
            const message =
                messages[transaction_type] ||
                `Transaction of ৳${parseFloat(amount).toLocaleString()} with ${shop_name}`;

            const notification = await this.createNotification(
                "USER",
                userId,
                {
                    type: transaction_type,
                    title,
                    message,
                    data: {due_id, due_code, shop_name, amount, status},
                },
                {sendRealtime: true, sendEmail: true},
            );

            return notification;
        } catch (error) {
            logger.error("Error sending transaction notification:", error);
            throw error;
        }
    }

    /**
     * Deep merge helper
     */
    _deepMerge(target, source) {
        const result = {...target};
        for (const key of Object.keys(source)) {
            if (
                source[key] &&
                typeof source[key] === "object" &&
                !Array.isArray(source[key])
            ) {
                result[key] = this._deepMerge(target[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        return result;
    }

    /**
     * Public convenience method — send an email to a specific entity.
     * Does NOT insert a notifications row; use after a raw INSERT.
     * Non-blocking: errors are logged but not thrown.
     */
    async sendEmailToEntity(entityType, entityId, title, message) {
        try {
            await this._queueEmailNotification(entityType, entityId, {
                id: null,
                title,
                message,
                notification_type: title,
            });
        } catch (err) {
            logger.warn(
                `sendEmailToEntity failed for ${entityType}:${entityId}: ${err.message}`,
            );
        }
    }

    /**
     * Queue / send email notification
     */
    async _queueEmailNotification(entityType, entityId, notification) {
        let email;
        let recipientName = "";

        if (entityType === "USER") {
            const user = await db.oneOrNone(
                "SELECT email, first_name, last_name FROM users WHERE id = $1",
                [entityId],
            );
            email = user?.email;
            recipientName = [user?.first_name, user?.last_name]
                .filter(Boolean)
                .join(" ");
        } else if (entityType === "SHOP") {
            const shop = await db.oneOrNone(
                "SELECT shop_email, shop_name FROM shops WHERE id = $1",
                [entityId],
            );
            email = shop?.shop_email;
            recipientName = shop?.shop_name || "";
        } else if (entityType === "BANK") {
            const bank = await db.oneOrNone(
                "SELECT bank_email, bank_name FROM banks WHERE id = $1",
                [entityId],
            );
            email = bank?.bank_email;
            recipientName = bank?.bank_name || "";
        } else if (entityType === "ADMIN") {
            const admin = await db.oneOrNone(
                "SELECT email FROM admins WHERE id = $1",
                [entityId],
            );
            email = admin?.email;
        }

        if (!email) {
            logger.warn(
                `No email found for ${entityType}:${entityId}, skipping email notification`,
            );
            return;
        }

        try {
            // Insert into email_queue for tracking
            await db.none(
                `INSERT INTO email_queue 
                    (recipient_email, recipient_type, recipient_id, subject, html_content, text_content, status)
                 VALUES ($1, $2, $3, $4, $5, $6, 'PENDING')`,
                [
                    email,
                    entityType,
                    entityId,
                    notification.title,
                    this._buildEmailHtml(
                        notification.title,
                        notification.message,
                        recipientName,
                    ),
                    notification.message,
                ],
            );

            // Send the email directly
            await emailService.sendEmail({
                to: email,
                subject: notification.title,
                html: this._buildEmailHtml(
                    notification.title,
                    notification.message,
                    recipientName,
                ),
                text: notification.message,
            });

            // Mark email_queue entry as SENT
            await db.none(
                `UPDATE email_queue SET status = 'SENT', sent_at = NOW()
                 WHERE recipient_email = $1 AND recipient_id = $2 AND subject = $3 AND status = 'PENDING'
                 ORDER BY created_at DESC LIMIT 1`,
                [email, entityId, notification.title],
            );

            // Update notification delivery_status
            if (notification.id) {
                await db.none(
                    `UPDATE notifications SET delivery_status = 'SENT' WHERE id = $1`,
                    [notification.id],
                );
            }

            logger.info(
                `📧 Email notification sent to ${email} for ${entityType}:${entityId} - ${notification.notification_type || notification.type}`,
            );
        } catch (error) {
            logger.error(
                `📧 Failed to send email notification to ${email}:`,
                error.message,
            );

            // Mark email_queue entry as FAILED
            await db.none(
                `UPDATE email_queue SET status = 'FAILED', last_error = $1
                 WHERE recipient_email = $2 AND recipient_id = $3 AND subject = $4 AND status = 'PENDING'
                 ORDER BY created_at DESC LIMIT 1`,
                [error.message, email, entityId, notification.title],
            ).catch(() => {});
        }
    }

    /**
     * Build HTML email for a notification
     */
    _buildEmailHtml(title, message, recipientName = "") {
        const greeting = recipientName ? `Hello ${recipientName},` : "Hello,";
        return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f4f4f4;">
  <table role="presentation" style="width:100%;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:30px 0;">
        <table role="presentation" style="width:600px;border-collapse:collapse;background-color:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <tr>
            <td style="padding:30px 40px 20px 40px;text-align:center;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);border-radius:8px 8px 0 0;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:bold;">SOHOJOGI</h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:13px;">Decentralized Credit Platform</p>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 40px;">
              <p style="color:#555;font-size:15px;margin:0 0 10px;">${greeting}</p>
              <h2 style="margin:0 0 15px;color:#333;font-size:20px;">${title}</h2>
              <p style="color:#555;font-size:15px;line-height:1.6;margin:0 0 20px;">${message}</p>
              <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
              <p style="color:#999;font-size:12px;margin:0;">This is an automated notification from Sohojogi. Please do not reply to this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
    }

    /**
     * Queue SMS notification
     */
    async _queueSmsNotification(entityType, entityId, notification) {
        let phone;

        if (entityType === "USER") {
            const user = await db.oneOrNone(
                "SELECT phone FROM users WHERE id = $1",
                [entityId],
            );
            phone = user?.phone;
        } else if (entityType === "SHOP") {
            const shop = await db.oneOrNone(
                "SELECT shop_phone FROM shops WHERE id = $1",
                [entityId],
            );
            phone = shop?.shop_phone;
        } else if (entityType === "BANK") {
            const bank = await db.oneOrNone(
                "SELECT bank_phone FROM banks WHERE id = $1",
                [entityId],
            );
            phone = bank?.bank_phone;
        }

        if (phone) {
            // SMS provider not yet configured — log for future integration
            logger.info(
                `SMS notification queued for ${entityType}:${entityId} to ${phone} (SMS provider not configured)`,
            );
        }
    }
}

module.exports = {
    notificationsService: new CommonNotificationsService(),
    NOTIFICATION_TYPES,
    CHANNELS,
    ENTITY_TYPES,
};
