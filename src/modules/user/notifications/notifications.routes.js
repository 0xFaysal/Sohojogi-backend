/**
 * User Notifications Routes
 * =========================
 * Express routes for user notification operations
 * 
 * Base Path: /api/v1/user/notifications
 */

const express = require('express');
const router = express.Router();

const notificationsController = require('./notifications.controller');
const notificationsValidation = require('./notifications.validation');
const { authenticate } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { standardLimiter } = require('../../../middleware/rateLimiter');

// All routes require authentication
router.use(authenticate);

/**
 * ==========================================
 * NOTIFICATION TYPES & SUMMARY
 * ==========================================
 */

/**
 * @route   GET /types
 * @desc    Get all notification types
 * @access  Private
 */
router.get(
  '/types',
  standardLimiter,
  notificationsController.getNotificationTypes
);

/**
 * @route   GET /summary
 * @desc    Get notification count summary
 * @access  Private
 */
router.get(
  '/summary',
  standardLimiter,
  notificationsController.getNotificationSummary
);

/**
 * ==========================================
 * NOTIFICATION PREFERENCES
 * ==========================================
 */

/**
 * @route   GET /preferences
 * @desc    U-NTF-005: Get notification preferences
 * @access  Private
 */
router.get(
  '/preferences',
  standardLimiter,
  notificationsController.getPreferences
);

/**
 * @route   PUT /preferences
 * @desc    Update notification preferences
 * @access  Private
 */
router.put(
  '/preferences',
  standardLimiter,
  validate(notificationsValidation.updatePreferences, 'body'),
  notificationsController.updatePreferences
);

/**
 * @route   PATCH /preferences/category
 * @desc    Toggle category notification setting
 * @access  Private
 */
router.patch(
  '/preferences/category',
  standardLimiter,
  validate(notificationsValidation.toggleCategoryNotification, 'body'),
  notificationsController.toggleCategoryNotification
);

/**
 * @route   PATCH /preferences/quiet-hours
 * @desc    Set quiet hours for notifications
 * @access  Private
 */
router.patch(
  '/preferences/quiet-hours',
  standardLimiter,
  validate(notificationsValidation.setQuietHours, 'body'),
  notificationsController.setQuietHours
);

/**
 * ==========================================
 * PAYMENT REMINDERS
 * ==========================================
 */

/**
 * @route   GET /reminders
 * @desc    U-NTF-006: Get upcoming payment reminders
 * @access  Private
 */
router.get(
  '/reminders',
  standardLimiter,
  validate(notificationsValidation.getUpcomingReminders, 'query'),
  notificationsController.getUpcomingReminders
);

/**
 * ==========================================
 * SECURITY ALERTS
 * ==========================================
 */

/**
 * @route   GET /security
 * @desc    U-NTF-010: Get security alerts
 * @access  Private
 */
router.get(
  '/security',
  standardLimiter,
  validate(notificationsValidation.getSecurityAlerts, 'query'),
  notificationsController.getSecurityAlerts
);

/**
 * @route   PATCH /security/:alertId/acknowledge
 * @desc    Acknowledge a security alert
 * @access  Private
 */
router.patch(
  '/security/:alertId/acknowledge',
  standardLimiter,
  validate(notificationsValidation.acknowledgeSecurityAlert, 'params'),
  notificationsController.acknowledgeSecurityAlert
);

/**
 * ==========================================
 * BULK OPERATIONS
 * ==========================================
 */

/**
 * @route   PATCH /read
 * @desc    Mark multiple notifications as read
 * @access  Private
 */
router.patch(
  '/read',
  standardLimiter,
  validate(notificationsValidation.markMultipleAsRead, 'body'),
  notificationsController.markMultipleAsRead
);

/**
 * @route   PATCH /read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.patch(
  '/read-all',
  standardLimiter,
  validate(notificationsValidation.markAllAsRead, 'query'),
  notificationsController.markAllAsRead
);

/**
 * @route   DELETE /clear-old
 * @desc    Clear old read notifications
 * @access  Private
 */
router.delete(
  '/clear-old',
  standardLimiter,
  validate(notificationsValidation.clearOldNotifications, 'query'),
  notificationsController.clearOldNotifications
);

/**
 * ==========================================
 * INDIVIDUAL NOTIFICATIONS
 * ==========================================
 */

/**
 * @route   GET /
 * @desc    U-NTF-004: Get all notifications
 * @access  Private
 */
router.get(
  '/',
  standardLimiter,
  validate(notificationsValidation.getNotifications, 'query'),
  notificationsController.getNotifications
);

/**
 * @route   DELETE /
 * @desc    Delete multiple notifications
 * @access  Private
 */
router.delete(
  '/',
  standardLimiter,
  validate(notificationsValidation.deleteMultipleNotifications, 'body'),
  notificationsController.deleteMultipleNotifications
);

/**
 * @route   GET /:notificationId
 * @desc    Get single notification details
 * @access  Private
 */
router.get(
  '/:notificationId',
  standardLimiter,
  validate(notificationsValidation.getNotificationById, 'params'),
  notificationsController.getNotificationById
);

/**
 * @route   PATCH /:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.patch(
  '/:notificationId/read',
  standardLimiter,
  validate(notificationsValidation.markAsRead, 'params'),
  notificationsController.markAsRead
);

/**
 * @route   DELETE /:notificationId
 * @desc    Delete a notification
 * @access  Private
 */
router.delete(
  '/:notificationId',
  standardLimiter,
  validate(notificationsValidation.deleteNotification, 'params'),
  notificationsController.deleteNotification
);

module.exports = router;
