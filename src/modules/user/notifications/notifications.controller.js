/**
 * User Notifications Controller
 * =============================
 * HTTP handlers for user notification operations
 */

const notificationsService = require('./notifications.service');
const { successResponse, errorResponse } = require('../../../utils/responseHandler');
const logger = require('../../../utils/logger');

class NotificationsController {
  /**
   * ==========================================
   * IN-APP NOTIFICATIONS
   * ==========================================
   */

  /**
   * U-NTF-004: Get All Notifications
   * GET /api/v1/user/notifications
   */
  async getNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { 
        page = 1, 
        limit = 20, 
        type, 
        isRead, 
        channel, 
        startDate, 
        endDate,
        sortBy, 
        sortOrder 
      } = req.query;
      const offset = (page - 1) * limit;

      // Convert isRead string to boolean
      let isReadFilter = undefined;
      if (isRead === 'true') isReadFilter = true;
      else if (isRead === 'false') isReadFilter = false;

      const result = await notificationsService.getNotifications(
        userId,
        { type, isRead: isReadFilter, channel, startDate, endDate, sortBy, sortOrder },
        parseInt(limit),
        offset
      );

      return successResponse(res, {
        notifications: result.notifications,
        unread_count: result.unread,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Notifications retrieved successfully');
    } catch (error) {
      logger.error('Controller - getNotifications error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Notification Summary
   * GET /api/v1/user/notifications/summary
   */
  async getNotificationSummary(req, res) {
    try {
      const userId = req.user.id;
      const summary = await notificationsService.getNotificationSummary(userId);

      return successResponse(res, summary, 'Notification summary retrieved successfully');
    } catch (error) {
      logger.error('Controller - getNotificationSummary error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Single Notification
   * GET /api/v1/user/notifications/:notificationId
   */
  async getNotificationById(req, res) {
    try {
      const userId = req.user.id;
      const { notificationId } = req.params;

      const notification = await notificationsService.getNotificationById(userId, notificationId);

      return successResponse(res, { notification }, 'Notification retrieved successfully');
    } catch (error) {
      logger.error('Controller - getNotificationById error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Mark Notification as Read
   * PATCH /api/v1/user/notifications/:notificationId/read
   */
  async markAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { notificationId } = req.params;

      const result = await notificationsService.markAsRead(userId, notificationId);

      return successResponse(res, result, 'Notification marked as read');
    } catch (error) {
      logger.error('Controller - markAsRead error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Mark Multiple Notifications as Read
   * PATCH /api/v1/user/notifications/read
   */
  async markMultipleAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { notification_ids } = req.body;

      const result = await notificationsService.markMultipleAsRead(userId, notification_ids);

      return successResponse(res, result, `${result.marked_count} notifications marked as read`);
    } catch (error) {
      logger.error('Controller - markMultipleAsRead error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Mark All Notifications as Read
   * PATCH /api/v1/user/notifications/read-all
   */
  async markAllAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { type, channel } = req.query;

      const result = await notificationsService.markAllAsRead(userId, { type, channel });

      return successResponse(res, result, `${result.marked_count} notifications marked as read`);
    } catch (error) {
      logger.error('Controller - markAllAsRead error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Delete Notification
   * DELETE /api/v1/user/notifications/:notificationId
   */
  async deleteNotification(req, res) {
    try {
      const userId = req.user.id;
      const { notificationId } = req.params;

      const result = await notificationsService.deleteNotification(userId, notificationId);

      return successResponse(res, result, 'Notification deleted successfully');
    } catch (error) {
      logger.error('Controller - deleteNotification error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Delete Multiple Notifications
   * DELETE /api/v1/user/notifications
   */
  async deleteMultipleNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { notification_ids } = req.body;

      const result = await notificationsService.deleteMultipleNotifications(userId, notification_ids);

      return successResponse(res, result, `${result.deleted_count} notifications deleted`);
    } catch (error) {
      logger.error('Controller - deleteMultipleNotifications error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Clear Old Read Notifications
   * DELETE /api/v1/user/notifications/clear-old
   */
  async clearOldNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { days = 30 } = req.query;

      const result = await notificationsService.clearOldNotifications(userId, parseInt(days));

      return successResponse(res, result, `${result.deleted_count} old notifications cleared`);
    } catch (error) {
      logger.error('Controller - clearOldNotifications error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * NOTIFICATION PREFERENCES
   * ==========================================
   */

  /**
   * U-NTF-005: Get Notification Preferences
   * GET /api/v1/user/notifications/preferences
   */
  async getPreferences(req, res) {
    try {
      const userId = req.user.id;
      const preferences = await notificationsService.getNotificationPreferences(userId);

      return successResponse(res, { preferences }, 'Preferences retrieved successfully');
    } catch (error) {
      logger.error('Controller - getPreferences error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Update Notification Preferences
   * PUT /api/v1/user/notifications/preferences
   */
  async updatePreferences(req, res) {
    try {
      const userId = req.user.id;
      const updates = req.body;

      const preferences = await notificationsService.updateNotificationPreferences(userId, updates);

      return successResponse(res, { preferences }, 'Preferences updated successfully');
    } catch (error) {
      logger.error('Controller - updatePreferences error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Toggle Category Notification
   * PATCH /api/v1/user/notifications/preferences/category
   */
  async toggleCategoryNotification(req, res) {
    try {
      const userId = req.user.id;
      const { category, channel, enabled } = req.body;

      const result = await notificationsService.toggleCategoryNotification(userId, category, channel, enabled);

      return successResponse(res, result, 'Category notification updated');
    } catch (error) {
      logger.error('Controller - toggleCategoryNotification error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Set Quiet Hours
   * PATCH /api/v1/user/notifications/preferences/quiet-hours
   */
  async setQuietHours(req, res) {
    try {
      const userId = req.user.id;
      const { enabled, start_time, end_time } = req.body;

      const result = await notificationsService.setQuietHours(userId, enabled, start_time, end_time);

      return successResponse(res, { quiet_hours: result }, 'Quiet hours updated');
    } catch (error) {
      logger.error('Controller - setQuietHours error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * PAYMENT REMINDERS
   * ==========================================
   */

  /**
   * U-NTF-006: Get Upcoming Payment Reminders
   * GET /api/v1/user/notifications/reminders
   */
  async getUpcomingReminders(req, res) {
    try {
      const userId = req.user.id;
      const { days = 7 } = req.query;

      const result = await notificationsService.getUpcomingReminders(userId, parseInt(days));

      return successResponse(res, result, 'Payment reminders retrieved successfully');
    } catch (error) {
      logger.error('Controller - getUpcomingReminders error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * SECURITY ALERTS
   * ==========================================
   */

  /**
   * U-NTF-010: Get Security Alerts
   * GET /api/v1/user/notifications/security
   */
  async getSecurityAlerts(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      const result = await notificationsService.getSecurityAlerts(userId, parseInt(limit), offset);

      return successResponse(res, {
        alerts: result.alerts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Security alerts retrieved successfully');
    } catch (error) {
      logger.error('Controller - getSecurityAlerts error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Acknowledge Security Alert
   * PATCH /api/v1/user/notifications/security/:alertId/acknowledge
   */
  async acknowledgeSecurityAlert(req, res) {
    try {
      const userId = req.user.id;
      const { alertId } = req.params;

      const result = await notificationsService.acknowledgeSecurityAlert(userId, alertId);

      return successResponse(res, result, 'Security alert acknowledged');
    } catch (error) {
      logger.error('Controller - acknowledgeSecurityAlert error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * UTILITY
   * ==========================================
   */

  /**
   * Get Notification Types
   * GET /api/v1/user/notifications/types
   */
  async getNotificationTypes(req, res) {
    try {
      const types = notificationsService.getNotificationTypes();
      
      return successResponse(res, { types }, 'Notification types retrieved');
    } catch (error) {
      logger.error('Controller - getNotificationTypes error:', error);
      return errorResponse(res, error);
    }
  }
}

module.exports = new NotificationsController();
