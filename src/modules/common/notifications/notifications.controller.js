/**
 * Common Notifications Controller
 * ================================
 * Handles HTTP requests for notifications across all entity types
 */

const catchAsync = require('../../../utils/catchAsync');
const { successResponse } = require('../../../utils/response');
const { notificationsService, NOTIFICATION_TYPES, CHANNELS } = require('./notifications.service');

/**
 * Factory function to create entity-specific controllers
 * This allows the same controller to be used for USER, SHOP, BANK, ADMIN
 */
const createNotificationsController = (entityType, entityIdKey) => ({
  /**
   * Get all notifications
   */
  getNotifications: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { type, isRead, channel, startDate, endDate, sortBy, sortOrder, limit = 20, page = 1 } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const filters = {
      type,
      isRead: isRead !== undefined ? isRead === 'true' : undefined,
      channel,
      startDate,
      endDate,
      sortBy,
      sortOrder
    };

    const result = await notificationsService.getNotifications(
      entityType,
      entityId,
      filters,
      parseInt(limit),
      offset
    );

    return successResponse(res, result, 'Notifications retrieved successfully');
  }),

  /**
   * Get single notification
   */
  getNotification: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { notificationId } = req.params;

    const result = await notificationsService.getNotificationById(entityType, entityId, notificationId);
    return successResponse(res, result, 'Notification retrieved successfully');
  }),

  /**
   * Get unread count
   */
  getUnreadCount: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.getUnreadCount(entityType, entityId);
    return successResponse(res, result, 'Unread count retrieved successfully');
  }),

  /**
   * Get notification types
   */
  getNotificationTypes: catchAsync(async (req, res) => {
    const result = notificationsService.getNotificationTypes();
    return successResponse(res, result, 'Notification types retrieved');
  }),

  /**
   * Get notification summary
   */
  getNotificationSummary: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.getNotificationSummary(entityType, entityId);
    return successResponse(res, result, 'Notification summary retrieved');
  }),

  /**
   * Mark single notification as read
   */
  markAsRead: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { notificationId } = req.params;

    const result = await notificationsService.markAsRead(entityType, entityId, notificationId);
    return successResponse(res, result, 'Notification marked as read');
  }),

  /**
   * Mark multiple notifications as read
   */
  markMultipleAsRead: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { notification_ids } = req.body;

    const result = await notificationsService.markMultipleAsRead(entityType, entityId, notification_ids);
    return successResponse(res, result, 'Notifications marked as read');
  }),

  /**
   * Mark all notifications as read
   */
  markAllAsRead: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.markAllAsRead(entityType, entityId);
    return successResponse(res, result, 'All notifications marked as read');
  }),

  /**
   * Delete single notification
   */
  deleteNotification: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { notificationId } = req.params;

    const result = await notificationsService.deleteNotification(entityType, entityId, notificationId);
    return successResponse(res, result, 'Notification deleted');
  }),

  /**
   * Delete multiple notifications
   */
  deleteMultiple: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { notification_ids } = req.body;

    const result = await notificationsService.deleteMultiple(entityType, entityId, notification_ids);
    return successResponse(res, result, 'Notifications deleted');
  }),

  /**
   * Clear all read notifications
   */
  clearRead: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.clearReadNotifications(entityType, entityId);
    return successResponse(res, result, 'Read notifications cleared');
  }),

  /**
   * Clear old notifications (older than X days)
   */
  clearOldNotifications: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { days = 30 } = req.query;
    const result = await notificationsService.clearOldNotifications(entityType, entityId, parseInt(days));
    return successResponse(res, result, 'Old notifications cleared');
  }),

  /**
   * Get notification preferences
   */
  getPreferences: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.getPreferences(entityType, entityId);
    return successResponse(res, result, 'Notification preferences retrieved');
  }),

  /**
   * Update notification preferences
   */
  updatePreferences: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.updatePreferences(entityType, entityId, req.body);
    return successResponse(res, result, 'Notification preferences updated');
  }),

  /**
   * Toggle category notification
   */
  toggleCategoryNotification: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { category, channel, enabled } = req.body;
    const result = await notificationsService.toggleCategoryNotification(entityType, entityId, category, channel, enabled);
    return successResponse(res, result, 'Category notification toggled');
  }),

  /**
   * Set quiet hours
   */
  setQuietHours: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { enabled, start_time, end_time } = req.body;
    const result = await notificationsService.setQuietHours(entityType, entityId, enabled, start_time, end_time);
    return successResponse(res, result, 'Quiet hours updated');
  }),

  /**
   * Get notification statistics
   */
  getStats: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.getStats(entityType, entityId);
    return successResponse(res, result, 'Notification statistics retrieved');
  }),

  /**
   * Get upcoming payment reminders (User only)
   */
  getUpcomingReminders: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { days = 7 } = req.query;
    const result = await notificationsService.getUpcomingReminders(entityId, parseInt(days));
    return successResponse(res, result, 'Upcoming reminders retrieved');
  }),

  /**
   * Get security alerts
   */
  getSecurityAlerts: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { limit = 20, page = 1 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const result = await notificationsService.getSecurityAlerts(entityType, entityId, parseInt(limit), offset);
    return successResponse(res, result, 'Security alerts retrieved');
  }),

  /**
   * Acknowledge security alert
   */
  acknowledgeSecurityAlert: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const { alertId } = req.params;
    const result = await notificationsService.acknowledgeSecurityAlert(entityType, entityId, alertId);
    return successResponse(res, result, 'Security alert acknowledged');
  }),

  // Legacy aliases for backward compatibility
  getSettings: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.getPreferences(entityType, entityId);
    return successResponse(res, result, 'Notification settings retrieved');
  }),

  updateSettings: catchAsync(async (req, res) => {
    const entityId = req[entityIdKey];
    const result = await notificationsService.updatePreferences(entityType, entityId, req.body);
    return successResponse(res, result, 'Notification settings updated');
  })
});

// Pre-built controllers for each entity type
const userNotificationsController = createNotificationsController('USER', 'userId');
const shopNotificationsController = createNotificationsController('SHOP', 'shopId');
const bankNotificationsController = createNotificationsController('BANK', 'bankId');
const adminNotificationsController = createNotificationsController('ADMIN', 'adminId');

module.exports = {
  createNotificationsController,
  userNotificationsController,
  shopNotificationsController,
  bankNotificationsController,
  adminNotificationsController
};
