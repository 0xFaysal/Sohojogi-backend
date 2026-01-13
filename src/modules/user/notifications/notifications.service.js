/**
 * User Notifications Service
 * ==========================
 * Business logic for user notification management
 * 
 * Features (U-NTF-*):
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
 */

const { db } = require('../../../config/database');
const logger = require('../../../utils/logger');
const ApiError = require('../../../utils/ApiError');
const socketService = require('../../../services/socket.service');
const emailService = require('../../../services/email.service');

// Notification types enum
const NOTIFICATION_TYPES = {
  // Transaction related
  TRANSACTION_PENDING: 'TRANSACTION_PENDING',
  TRANSACTION_APPROVED: 'TRANSACTION_APPROVED',
  TRANSACTION_REJECTED: 'TRANSACTION_REJECTED',
  TRANSACTION_CREATED: 'TRANSACTION_CREATED',
  
  // Payment related
  PAYMENT_REMINDER: 'PAYMENT_REMINDER',
  PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
  PAYMENT_CONFIRMED: 'PAYMENT_CONFIRMED',
  PAYMENT_OVERDUE: 'PAYMENT_OVERDUE',
  
  // Credit score related
  SCORE_INCREASED: 'SCORE_INCREASED',
  SCORE_DECREASED: 'SCORE_DECREASED',
  TIER_UPGRADED: 'TIER_UPGRADED',
  TIER_DOWNGRADED: 'TIER_DOWNGRADED',
  
  // Loan related
  LOAN_OFFER: 'LOAN_OFFER',
  LOAN_APPROVED: 'LOAN_APPROVED',
  LOAN_REJECTED: 'LOAN_REJECTED',
  LOAN_PAYMENT_DUE: 'LOAN_PAYMENT_DUE',
  
  // Security related
  NEW_DEVICE_LOGIN: 'NEW_DEVICE_LOGIN',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
  
  // General
  WELCOME: 'WELCOME',
  PROFILE_UPDATED: 'PROFILE_UPDATED',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
  PROMOTIONAL: 'PROMOTIONAL'
};

class NotificationsService {
  /**
   * ==========================================
   * IN-APP NOTIFICATIONS (U-NTF-004)
   * ==========================================
   */

  /**
   * Get all notifications for user
   */
  async getNotifications(userId, filters = {}, limit = 20, offset = 0) {
    try {
      const { type, isRead, channel, startDate, endDate, sortBy = 'created_at', sortOrder = 'DESC' } = filters;

      const conditions = [
        `n.recipient_type = 'USER'`,
        `n.recipient_id = $1`
      ];
      const params = [userId];
      let paramIndex = 2;

      if (type) {
        conditions.push(`n.notification_type = $${paramIndex++}`);
        params.push(type);
      }

      if (typeof isRead === 'boolean') {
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
        'created_at': 'n.created_at',
        'is_read': 'n.is_read'
      };
      const sortColumn = validSortColumns[sortBy] || 'n.created_at';
      const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      params.push(limit, offset);

      const query = `
        SELECT 
          n.notification_id,
          n.notification_type,
          n.title,
          n.message,
          n.data,
          n.channel,
          n.is_read,
          n.read_at,
          n.sent_at,
          n.delivery_status,
          n.created_at
        FROM notifications n
        WHERE ${conditions.join(' AND ')}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

      const countQuery = `
        SELECT COUNT(*) as total
        FROM notifications n
        WHERE ${conditions.join(' AND ')}
      `;

      const unreadQuery = `
        SELECT COUNT(*) as unread
        FROM notifications n
        WHERE n.recipient_type = 'USER' 
          AND n.recipient_id = $1 
          AND n.is_read = false
      `;

      const countParams = params.slice(0, -2);

      const [notifications, countResult, unreadResult] = await Promise.all([
        db.manyOrNone(query, params),
        db.one(countQuery, countParams),
        db.one(unreadQuery, [userId])
      ]);

      return {
        notifications,
        total: parseInt(countResult.total),
        unread: parseInt(unreadResult.unread)
      };
    } catch (error) {
      logger.error('Error fetching notifications:', error);
      throw error;
    }
  }

  /**
   * Get single notification details
   */
  async getNotificationById(userId, notificationId) {
    try {
      const notification = await db.oneOrNone(
        `SELECT 
          notification_id,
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
        WHERE notification_id = $1 
          AND recipient_type = 'USER' 
          AND recipient_id = $2`,
        [notificationId, userId]
      );

      if (!notification) {
        throw ApiError.notFound('Notification not found');
      }

      // Mark as read if not already
      if (!notification.is_read) {
        await this.markAsRead(userId, notificationId);
        notification.is_read = true;
        notification.read_at = new Date();
      }

      return notification;
    } catch (error) {
      logger.error('Error fetching notification:', error);
      throw error;
    }
  }

  /**
   * Get notification count summary
   */
  async getNotificationSummary(userId) {
    try {
      const summary = await db.one(
        `SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE is_read = false) as unread,
          COUNT(*) FILTER (WHERE is_read = true) as read,
          COUNT(*) FILTER (WHERE notification_type LIKE 'TRANSACTION%') as transactions,
          COUNT(*) FILTER (WHERE notification_type LIKE 'PAYMENT%') as payments,
          COUNT(*) FILTER (WHERE notification_type LIKE 'SCORE%' OR notification_type LIKE 'TIER%') as credit_score,
          COUNT(*) FILTER (WHERE notification_type LIKE 'LOAN%') as loans,
          COUNT(*) FILTER (WHERE notification_type IN ('NEW_DEVICE_LOGIN', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED', 'SUSPICIOUS_ACTIVITY')) as security,
          COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') as today
        FROM notifications
        WHERE recipient_type = 'USER' AND recipient_id = $1`,
        [userId]
      );

      // Recent notifications preview
      const recent = await db.manyOrNone(
        `SELECT 
          notification_id,
          notification_type,
          title,
          is_read,
          created_at
        FROM notifications
        WHERE recipient_type = 'USER' AND recipient_id = $1
        ORDER BY created_at DESC
        LIMIT 5`,
        [userId]
      );

      return {
        counts: {
          total: parseInt(summary.total),
          unread: parseInt(summary.unread),
          read: parseInt(summary.read),
          today: parseInt(summary.today)
        },
        by_category: {
          transactions: parseInt(summary.transactions),
          payments: parseInt(summary.payments),
          credit_score: parseInt(summary.credit_score),
          loans: parseInt(summary.loans),
          security: parseInt(summary.security)
        },
        recent
      };
    } catch (error) {
      logger.error('Error fetching notification summary:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(userId, notificationId) {
    try {
      const result = await db.oneOrNone(
        `UPDATE notifications 
         SET is_read = true, read_at = NOW()
         WHERE notification_id = $1 
           AND recipient_type = 'USER' 
           AND recipient_id = $2
           AND is_read = false
         RETURNING notification_id, is_read, read_at`,
        [notificationId, userId]
      );

      if (!result) {
        // Check if notification exists
        const exists = await db.oneOrNone(
          `SELECT notification_id, is_read FROM notifications 
           WHERE notification_id = $1 AND recipient_type = 'USER' AND recipient_id = $2`,
          [notificationId, userId]
        );

        if (!exists) {
          throw ApiError.notFound('Notification not found');
        }

        // Already read
        return { notification_id: notificationId, is_read: true, already_read: true };
      }

      return result;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark multiple notifications as read
   */
  async markMultipleAsRead(userId, notificationIds) {
    try {
      const result = await db.result(
        `UPDATE notifications 
         SET is_read = true, read_at = NOW()
         WHERE notification_id = ANY($1::bigint[])
           AND recipient_type = 'USER' 
           AND recipient_id = $2
           AND is_read = false`,
        [notificationIds, userId]
      );

      return {
        marked_count: result.rowCount,
        notification_ids: notificationIds
      };
    } catch (error) {
      logger.error('Error marking notifications as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId, filter = {}) {
    try {
      const { type, channel } = filter;
      
      const conditions = [
        `recipient_type = 'USER'`,
        `recipient_id = $1`,
        `is_read = false`
      ];
      const params = [userId];
      let paramIndex = 2;

      if (type) {
        conditions.push(`notification_type = $${paramIndex++}`);
        params.push(type);
      }

      if (channel) {
        conditions.push(`channel = $${paramIndex++}`);
        params.push(channel);
      }

      const result = await db.result(
        `UPDATE notifications 
         SET is_read = true, read_at = NOW()
         WHERE ${conditions.join(' AND ')}`,
        params
      );

      return {
        marked_count: result.rowCount
      };
    } catch (error) {
      logger.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(userId, notificationId) {
    try {
      const result = await db.result(
        `DELETE FROM notifications 
         WHERE notification_id = $1 
           AND recipient_type = 'USER' 
           AND recipient_id = $2`,
        [notificationId, userId]
      );

      if (result.rowCount === 0) {
        throw ApiError.notFound('Notification not found');
      }

      return { deleted: true, notification_id: notificationId };
    } catch (error) {
      logger.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Delete multiple notifications
   */
  async deleteMultipleNotifications(userId, notificationIds) {
    try {
      const result = await db.result(
        `DELETE FROM notifications 
         WHERE notification_id = ANY($1::bigint[])
           AND recipient_type = 'USER' 
           AND recipient_id = $2`,
        [notificationIds, userId]
      );

      return {
        deleted_count: result.rowCount,
        notification_ids: notificationIds
      };
    } catch (error) {
      logger.error('Error deleting notifications:', error);
      throw error;
    }
  }

  /**
   * Clear all read notifications (older than X days)
   */
  async clearOldNotifications(userId, daysOld = 30) {
    try {
      const result = await db.result(
        `DELETE FROM notifications 
         WHERE recipient_type = 'USER' 
           AND recipient_id = $1
           AND is_read = true
           AND created_at < NOW() - INTERVAL '${daysOld} days'`,
        [userId]
      );

      return {
        deleted_count: result.rowCount,
        days_threshold: daysOld
      };
    } catch (error) {
      logger.error('Error clearing old notifications:', error);
      throw error;
    }
  }

  /**
   * ==========================================
   * NOTIFICATION PREFERENCES (U-NTF-005)
   * ==========================================
   */

  /**
   * Get user's notification preferences
   */
  async getNotificationPreferences(userId) {
    try {
      // Get from user_preferences table
      const preferences = await db.oneOrNone(
        `SELECT 
          notification_preferences
        FROM user_preferences
        WHERE user_id = $1`,
        [userId]
      );

      // Default preferences if not set
      const defaultPreferences = {
        push_enabled: true,
        email_enabled: true,
        sms_enabled: true,
        in_app_enabled: true,
        categories: {
          transactions: { push: true, email: true, sms: true, in_app: true },
          payments: { push: true, email: true, sms: true, in_app: true },
          credit_score: { push: true, email: true, sms: false, in_app: true },
          loans: { push: true, email: true, sms: true, in_app: true },
          security: { push: true, email: true, sms: true, in_app: true },
          promotions: { push: false, email: true, sms: false, in_app: true },
          announcements: { push: true, email: true, sms: false, in_app: true }
        },
        quiet_hours: {
          enabled: false,
          start: '22:00',
          end: '08:00'
        },
        frequency: {
          payment_reminders: 'daily', // daily, weekly, none
          summary_emails: 'weekly' // daily, weekly, monthly, none
        }
      };

      if (!preferences || !preferences.notification_preferences) {
        // Initialize default preferences
        await db.none(
          `INSERT INTO user_preferences (user_id, notification_preferences)
           VALUES ($1, $2)
           ON CONFLICT (user_id) DO UPDATE 
           SET notification_preferences = $2, updated_at = NOW()`,
          [userId, JSON.stringify(defaultPreferences)]
        );
        return defaultPreferences;
      }

      return preferences.notification_preferences;
    } catch (error) {
      logger.error('Error fetching notification preferences:', error);
      throw error;
    }
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(userId, updates) {
    try {
      // Get current preferences
      const current = await this.getNotificationPreferences(userId);
      
      // Merge updates
      const updated = this._deepMerge(current, updates);

      await db.none(
        `UPDATE user_preferences 
         SET notification_preferences = $1, updated_at = NOW()
         WHERE user_id = $2`,
        [JSON.stringify(updated), userId]
      );

      return updated;
    } catch (error) {
      logger.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  /**
   * Toggle specific notification category
   */
  async toggleCategoryNotification(userId, category, channel, enabled) {
    try {
      const preferences = await this.getNotificationPreferences(userId);
      
      if (!preferences.categories[category]) {
        throw ApiError.badRequest(`Invalid category: ${category}`);
      }

      if (!['push', 'email', 'sms', 'in_app'].includes(channel)) {
        throw ApiError.badRequest(`Invalid channel: ${channel}`);
      }

      preferences.categories[category][channel] = enabled;

      await db.none(
        `UPDATE user_preferences 
         SET notification_preferences = $1, updated_at = NOW()
         WHERE user_id = $2`,
        [JSON.stringify(preferences), userId]
      );

      return {
        category,
        channel,
        enabled,
        preferences: preferences.categories[category]
      };
    } catch (error) {
      logger.error('Error toggling category notification:', error);
      throw error;
    }
  }

  /**
   * Set quiet hours
   */
  async setQuietHours(userId, enabled, startTime = null, endTime = null) {
    try {
      const preferences = await this.getNotificationPreferences(userId);
      
      preferences.quiet_hours = {
        enabled,
        start: startTime || preferences.quiet_hours.start,
        end: endTime || preferences.quiet_hours.end
      };

      await db.none(
        `UPDATE user_preferences 
         SET notification_preferences = $1, updated_at = NOW()
         WHERE user_id = $2`,
        [JSON.stringify(preferences), userId]
      );

      return preferences.quiet_hours;
    } catch (error) {
      logger.error('Error setting quiet hours:', error);
      throw error;
    }
  }

  /**
   * ==========================================
   * PAYMENT REMINDERS (U-NTF-006)
   * ==========================================
   */

  /**
   * Get upcoming payment reminders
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
          AND d.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '${days} days'
        ORDER BY d.due_date ASC`,
        [userId]
      );

      const summary = {
        total_reminders: reminders.length,
        total_amount: reminders.reduce((sum, r) => sum + parseFloat(r.current_balance), 0),
        urgent: reminders.filter(r => r.urgency === 'URGENT').length,
        high: reminders.filter(r => r.urgency === 'HIGH').length
      };

      return { reminders, summary };
    } catch (error) {
      logger.error('Error fetching payment reminders:', error);
      throw error;
    }
  }

  /**
   * ==========================================
   * SECURITY ALERTS (U-NTF-010)
   * ==========================================
   */

  /**
   * Get security alerts for user
   */
  async getSecurityAlerts(userId, limit = 20, offset = 0) {
    try {
      const query = `
        SELECT 
          alert_id,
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
        WHERE entity_type = 'USER' AND entity_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;

      const countQuery = `
        SELECT COUNT(*) as total
        FROM security_alerts
        WHERE entity_type = 'USER' AND entity_id = $1
      `;

      const [alerts, countResult] = await Promise.all([
        db.manyOrNone(query, [userId, limit, offset]),
        db.one(countQuery, [userId])
      ]);

      return {
        alerts,
        total: parseInt(countResult.total)
      };
    } catch (error) {
      logger.error('Error fetching security alerts:', error);
      throw error;
    }
  }

  /**
   * Acknowledge security alert
   */
  async acknowledgeSecurityAlert(userId, alertId) {
    try {
      const result = await db.oneOrNone(
        `UPDATE security_alerts 
         SET is_resolved = true, resolved_at = NOW()
         WHERE alert_id = $1 
           AND entity_type = 'USER' 
           AND entity_id = $2
           AND is_resolved = false
         RETURNING alert_id, is_resolved, resolved_at`,
        [alertId, userId]
      );

      if (!result) {
        throw ApiError.notFound('Security alert not found or already acknowledged');
      }

      return result;
    } catch (error) {
      logger.error('Error acknowledging security alert:', error);
      throw error;
    }
  }

  /**
   * ==========================================
   * NOTIFICATION CREATION (Internal)
   * ==========================================
   */

  /**
   * Create a notification (used by other services)
   * Supports real-time Socket.io delivery and email notifications
   */
  async createNotification(recipientType, recipientId, notificationType, title, message, data = null, channel = 'IN_APP') {
    try {
      // Insert notification into database
      const notification = await db.one(
        `INSERT INTO notifications (
          recipient_type, recipient_id, notification_type,
          title, message, data, channel, delivery_status, sent_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'SENT', NOW())
        RETURNING notification_id, notification_type, title, message, data, channel, created_at`,
        [recipientType, recipientId, notificationType, title, message, data ? JSON.stringify(data) : null, channel]
      );

      // Send real-time notification via Socket.io
      this._sendRealTimeNotification(recipientType, recipientId, notification);

      // Send email notification if channel is EMAIL or preferences allow
      if (channel === 'EMAIL' || channel === 'ALL') {
        await this._sendEmailNotification(recipientType, recipientId, notification);
      }

      logger.info(`📨 Notification created: ${notificationType} for ${recipientType}_${recipientId}`);
      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create notification with all channels (real-time + email)
   */
  async createMultiChannelNotification(recipientType, recipientId, notificationType, title, message, data = null, options = {}) {
    try {
      const { sendEmail = true, sendPush = true, priority = 'NORMAL' } = options;

      // Insert notification into database
      const notification = await db.one(
        `INSERT INTO notifications (
          recipient_type, recipient_id, notification_type,
          title, message, data, channel, delivery_status, sent_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'ALL', 'SENT', NOW())
        RETURNING notification_id, notification_type, title, message, data, channel, created_at`,
        [recipientType, recipientId, notificationType, title, message, data ? JSON.stringify(data) : null]
      );

      // Send real-time notification via Socket.io
      this._sendRealTimeNotification(recipientType, recipientId, notification);

      // Send email notification
      if (sendEmail) {
        await this._sendEmailNotification(recipientType, recipientId, notification);
      }

      // TODO: Send push notification (Firebase/APNS)
      // if (sendPush) {
      //   await this._sendPushNotification(recipientType, recipientId, notification);
      // }

      logger.info(`📨 Multi-channel notification created: ${notificationType} for ${recipientType}_${recipientId}`);
      return notification;
    } catch (error) {
      logger.error('Error creating multi-channel notification:', error);
      throw error;
    }
  }

  /**
   * Send real-time notification via Socket.io
   */
  _sendRealTimeNotification(recipientType, recipientId, notification) {
    try {
      socketService.emitNotification(recipientType, recipientId, notification);
      logger.debug(`🔌 Real-time notification sent to ${recipientType}_${recipientId}`);
    } catch (error) {
      logger.error('Error sending real-time notification:', error);
      // Don't throw - notification is already saved in DB
    }
  }

  /**
   * Send email notification
   */
  async _sendEmailNotification(recipientType, recipientId, notification) {
    try {
      // Get recipient's email
      let email, name;

      if (recipientType === 'USER') {
        const user = await db.oneOrNone(
          'SELECT email, full_name as name FROM users WHERE id = $1',
          [recipientId]
        );
        if (user) {
          email = user.email;
          name = user.name;
        }
      } else if (recipientType === 'SHOP') {
        const shop = await db.oneOrNone(
          'SELECT contact_email as email, shop_name as name FROM shops WHERE id = $1',
          [recipientId]
        );
        if (shop) {
          email = shop.email;
          name = shop.name;
        }
      }

      if (!email) {
        logger.warn(`No email found for ${recipientType}_${recipientId}`);
        return;
      }

      // Check notification preferences
      const shouldSend = await this._checkEmailPreference(recipientType, recipientId, notification.notification_type);
      if (!shouldSend) {
        logger.debug(`Email notification disabled for ${recipientType}_${recipientId}`);
        return;
      }

      // Send email based on notification type
      await emailService.sendNotificationEmail(email, notification, name);
      logger.info(`📧 Email notification sent to ${email}`);
    } catch (error) {
      logger.error('Error sending email notification:', error);
      // Don't throw - notification is already saved in DB
    }
  }

  /**
   * Check if user has email notifications enabled for this type
   */
  async _checkEmailPreference(recipientType, recipientId, notificationType) {
    try {
      if (recipientType !== 'USER') return true; // Always send for shops/admins

      const preferences = await db.oneOrNone(
        'SELECT notification_preferences FROM user_preferences WHERE user_id = $1',
        [recipientId]
      );

      if (!preferences || !preferences.notification_preferences) {
        return true; // Default to enabled
      }

      const prefs = preferences.notification_preferences;
      
      // Check global email toggle
      if (prefs.email_enabled === false) return false;

      // Check category-specific preference
      const category = this._getNotificationCategory(notificationType);
      if (prefs.categories && prefs.categories[category]) {
        return prefs.categories[category].email !== false;
      }

      return true;
    } catch (error) {
      logger.error('Error checking email preference:', error);
      return true; // Default to enabled on error
    }
  }

  /**
   * Get notification category from type
   */
  _getNotificationCategory(notificationType) {
    if (notificationType.startsWith('TRANSACTION')) return 'transactions';
    if (notificationType.startsWith('PAYMENT')) return 'payments';
    if (notificationType.startsWith('SCORE') || notificationType.startsWith('TIER')) return 'credit_score';
    if (notificationType.startsWith('LOAN')) return 'loans';
    if (['NEW_DEVICE_LOGIN', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED', 'SUSPICIOUS_ACTIVITY'].includes(notificationType)) return 'security';
    if (notificationType === 'PROMOTIONAL') return 'promotions';
    if (notificationType === 'ANNOUNCEMENT') return 'announcements';
    return 'general';
  }

  /**
   * Send payment reminder notification (with email)
   */
  async sendPaymentReminderNotification(userId, reminderData) {
    try {
      const { due_id, shop_name, amount, due_date, due_code, days_until_due } = reminderData;
      
      const title = days_until_due <= 1 
        ? `⚠️ Urgent: Payment Due ${days_until_due === 0 ? 'Today' : 'Tomorrow'}`
        : `Payment Reminder: ${days_until_due} days left`;
      
      const message = `Payment of ৳${parseFloat(amount).toLocaleString()} to ${shop_name} is due ${days_until_due === 0 ? 'today' : days_until_due === 1 ? 'tomorrow' : `in ${days_until_due} days`}.`;

      // Create notification
      const notification = await this.createNotification(
        'USER',
        userId,
        'PAYMENT_REMINDER',
        title,
        message,
        { due_id, due_code, shop_name, amount, due_date, days_until_due },
        'ALL'
      );

      // Emit real-time reminder
      socketService.emitPaymentReminder(userId, reminderData);

      // Send reminder email
      const user = await db.oneOrNone(
        'SELECT email, full_name FROM users WHERE id = $1',
        [userId]
      );
      
      if (user && user.email) {
        await emailService.sendPaymentReminderEmail(user.email, reminderData, user.full_name);
      }

      return notification;
    } catch (error) {
      logger.error('Error sending payment reminder:', error);
      throw error;
    }
  }

  /**
   * Send credit score change notification (with email)
   */
  async sendScoreChangeNotification(userId, scoreData) {
    try {
      const { old_score, new_score, change_reason } = scoreData;
      const isIncrease = new_score > old_score;
      const diff = Math.abs(new_score - old_score);
      
      const title = isIncrease 
        ? `📈 Credit Score Increased by ${diff} points!`
        : `📉 Credit Score Decreased by ${diff} points`;
      
      const message = isIncrease
        ? `Great job! Your credit score increased from ${old_score} to ${new_score}.`
        : `Your credit score changed from ${old_score} to ${new_score}. ${change_reason || ''}`;

      // Create notification
      const notification = await this.createNotification(
        'USER',
        userId,
        isIncrease ? 'SCORE_INCREASED' : 'SCORE_DECREASED',
        title,
        message,
        { old_score, new_score, change_reason },
        'ALL'
      );

      // Emit real-time score update
      socketService.emitScoreUpdate(userId, { ...scoreData, increased: isIncrease });

      // Send email
      const user = await db.oneOrNone(
        'SELECT email, full_name FROM users WHERE id = $1',
        [userId]
      );
      
      if (user && user.email) {
        await emailService.sendScoreChangeEmail(user.email, scoreData, user.full_name);
      }

      return notification;
    } catch (error) {
      logger.error('Error sending score change notification:', error);
      throw error;
    }
  }

  /**
   * Create and send security alert (with email)
   */
  async createSecurityAlert(userId, alertType, severity, description, metadata = {}) {
    try {
      const { ip_address, device_info, location } = metadata;

      // Insert security alert
      const alert = await db.one(
        `INSERT INTO security_alerts (
          entity_type, entity_id, alert_type, severity, description,
          metadata, ip_address, device_info
        ) VALUES ('USER', $1, $2, $3, $4, $5, $6, $7)
        RETURNING alert_id, alert_type, severity, description, ip_address, device_info, created_at`,
        [userId, alertType, severity, description, JSON.stringify(metadata), ip_address, device_info]
      );

      // Create notification
      const notification = await this.createNotification(
        'USER',
        userId,
        alertType,
        `🔒 Security Alert: ${alertType.replace(/_/g, ' ')}`,
        description,
        { alert_id: alert.alert_id, severity, ip_address, device_info },
        'ALL'
      );

      // Emit real-time security alert
      socketService.emitSecurityAlert(userId, alert);

      // Send security alert email
      const user = await db.oneOrNone(
        'SELECT email, full_name FROM users WHERE id = $1',
        [userId]
      );
      
      if (user && user.email) {
        await emailService.sendSecurityAlertEmail(
          user.email,
          { alert_type: alertType, severity, description, ip_address, device_info, location },
          user.full_name
        );
      }

      return { alert, notification };
    } catch (error) {
      logger.error('Error creating security alert:', error);
      throw error;
    }
  }

  /**
   * Send transaction notification (with email)
   */
  async sendTransactionNotification(userId, transactionData) {
    try {
      const { transaction_type, amount, shop_name, status, due_code, due_id } = transactionData;
      
      const titles = {
        DUE_CREATED: `📝 New Due: ৳${parseFloat(amount).toLocaleString()}`,
        PAYMENT_RECEIVED: `✅ Payment Confirmed: ৳${parseFloat(amount).toLocaleString()}`,
        TRANSACTION_PENDING: `⏳ Pending Approval: ৳${parseFloat(amount).toLocaleString()}`,
        TRANSACTION_APPROVED: `✓ Transaction Approved`
      };
      
      const messages = {
        DUE_CREATED: `${shop_name} recorded a new due of ৳${parseFloat(amount).toLocaleString()}.`,
        PAYMENT_RECEIVED: `Your payment of ৳${parseFloat(amount).toLocaleString()} to ${shop_name} has been confirmed.`,
        TRANSACTION_PENDING: `${shop_name} wants to record ৳${parseFloat(amount).toLocaleString()}. Please approve or reject.`,
        TRANSACTION_APPROVED: `You approved the transaction of ৳${parseFloat(amount).toLocaleString()} from ${shop_name}.`
      };

      const title = titles[transaction_type] || `Transaction Update: ৳${parseFloat(amount).toLocaleString()}`;
      const message = messages[transaction_type] || `Transaction of ৳${parseFloat(amount).toLocaleString()} with ${shop_name}`;

      // Create notification
      const notification = await this.createNotification(
        'USER',
        userId,
        transaction_type,
        title,
        message,
        { due_id, due_code, shop_name, amount, status },
        'ALL'
      );

      // Emit real-time transaction notification
      if (transaction_type === 'TRANSACTION_PENDING') {
        socketService.emitTransactionPending(userId, transactionData);
      }

      // Send email
      const user = await db.oneOrNone(
        'SELECT email, full_name FROM users WHERE id = $1',
        [userId]
      );
      
      if (user && user.email) {
        await emailService.sendTransactionEmail(user.email, transactionData, user.full_name);
      }

      return notification;
    } catch (error) {
      logger.error('Error sending transaction notification:', error);
      throw error;
    }
  }

  /**
   * Queue notification for async delivery
   */
  async queueNotification(recipientType, recipientId, notificationType, channel, title, message, data = null, priority = 5, scheduledAt = null) {
    try {
      const queued = await db.one(
        `INSERT INTO notification_queue (
          recipient_type, recipient_id, notification_type,
          channel, title, message, data_payload, priority, scheduled_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, NOW()))
        RETURNING queue_id, status, scheduled_at`,
        [recipientType, recipientId, notificationType, channel, title, message, data ? JSON.stringify(data) : null, priority, scheduledAt]
      );

      return queued;
    } catch (error) {
      logger.error('Error queuing notification:', error);
      throw error;
    }
  }

  /**
   * Batch create notifications
   */
  async createBulkNotifications(notifications) {
    try {
      const values = notifications.map((n, i) => {
        const baseIndex = i * 7;
        return `($${baseIndex + 1}, $${baseIndex + 2}, $${baseIndex + 3}, $${baseIndex + 4}, $${baseIndex + 5}, $${baseIndex + 6}, $${baseIndex + 7}, 'SENT', NOW())`;
      }).join(', ');

      const params = notifications.flatMap(n => [
        n.recipient_type,
        n.recipient_id,
        n.notification_type,
        n.title,
        n.message,
        n.data ? JSON.stringify(n.data) : null,
        n.channel || 'IN_APP'
      ]);

      const result = await db.result(
        `INSERT INTO notifications (
          recipient_type, recipient_id, notification_type,
          title, message, data, channel, delivery_status, sent_at
        ) VALUES ${values}`,
        params
      );

      return { created_count: result.rowCount };
    } catch (error) {
      logger.error('Error creating bulk notifications:', error);
      throw error;
    }
  }

  /**
   * ==========================================
   * HELPER METHODS
   * ==========================================
   */

  /**
   * Deep merge objects
   */
  _deepMerge(target, source) {
    const result = { ...target };
    
    for (const key of Object.keys(source)) {
      if (source[key] instanceof Object && key in target) {
        result[key] = this._deepMerge(target[key], source[key]);
      } else {
        result[key] = source[key];
      }
    }
    
    return result;
  }

  /**
   * Get notification type info
   */
  getNotificationTypes() {
    return NOTIFICATION_TYPES;
  }
}

module.exports = new NotificationsService();
