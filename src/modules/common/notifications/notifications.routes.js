/**
 * Common Notifications Routes
 * ===========================
 * Routes for notification management - can be mounted for different entity types
 *
 * This file exports route factory functions that create routes
 * for specific entity types (USER, SHOP, BANK, ADMIN)
 */

const express = require("express");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");
const notificationsValidation = require("./notifications.validation");
const {
    userNotificationsController,
    shopNotificationsController,
    bankNotificationsController,
    adminNotificationsController,
} = require("./notifications.controller");

/**
 * Create notification routes for USER entity
 * @param {Function} authenticateUser - User authentication middleware
 */
const createUserNotificationRoutes = (authenticateUser) => {
    const router = express.Router();

    // All routes require authentication
    if (authenticateUser) {
        router.use(authenticateUser);
    }
    if (generalLimiter) {
        router.use(generalLimiter);
    }

    // Get all notifications
    router.get(
        "/",
        validate(notificationsValidation.getNotifications),
        userNotificationsController.getNotifications,
    );

    // Get unread count
    router.get("/unread-count", userNotificationsController.getUnreadCount);

    // Get notification types
    router.get("/types", userNotificationsController.getNotificationTypes);

    // Get notification summary
    router.get("/summary", userNotificationsController.getNotificationSummary);

    // Get notification stats
    router.get("/stats", userNotificationsController.getStats);

    // Get notification preferences
    router.get("/preferences", userNotificationsController.getPreferences);

    // Update notification preferences
    router.put(
        "/preferences",
        validate(notificationsValidation.updatePreferences),
        userNotificationsController.updatePreferences,
    );

    // Toggle category notification
    router.patch(
        "/preferences/category",
        validate(notificationsValidation.toggleCategory),
        userNotificationsController.toggleCategoryNotification,
    );

    // Set quiet hours
    router.patch(
        "/preferences/quiet-hours",
        validate(notificationsValidation.setQuietHours),
        userNotificationsController.setQuietHours,
    );

    // Get notification settings (legacy alias)
    router.get("/settings", userNotificationsController.getSettings);

    // Update notification settings (legacy alias)
    router.put(
        "/settings",
        validate(notificationsValidation.updateUserSettings),
        userNotificationsController.updateSettings,
    );

    // Get upcoming payment reminders (USER only)
    router.get(
        "/reminders",
        validate(notificationsValidation.getReminders),
        userNotificationsController.getUpcomingReminders,
    );

    // Get security alerts
    router.get(
        "/security",
        validate(notificationsValidation.getSecurityAlerts),
        userNotificationsController.getSecurityAlerts,
    );

    // Acknowledge security alert
    router.patch(
        "/security/:alertId/acknowledge",
        validate(notificationsValidation.acknowledgeAlert),
        userNotificationsController.acknowledgeSecurityAlert,
    );

    // Mark all as read
    router.put("/mark-all-read", userNotificationsController.markAllAsRead);

    // Mark multiple as read
    router.put(
        "/mark-read",
        validate(notificationsValidation.markMultipleAsRead),
        userNotificationsController.markMultipleAsRead,
    );

    // Clear all read notifications
    router.delete("/clear-read", userNotificationsController.clearRead);

    // Clear old notifications
    router.delete(
        "/clear-old",
        validate(notificationsValidation.clearOld),
        userNotificationsController.clearOldNotifications,
    );

    // Delete multiple notifications
    router.delete(
        "/bulk",
        validate(notificationsValidation.deleteMultiple),
        userNotificationsController.deleteMultiple,
    );

    // Get single notification
    router.get(
        "/:notificationId",
        validate(notificationsValidation.getNotification),
        userNotificationsController.getNotification,
    );

    // Mark single notification as read
    router.put(
        "/:notificationId/read",
        validate(notificationsValidation.markAsRead),
        userNotificationsController.markAsRead,
    );

    // Delete single notification
    router.delete(
        "/:notificationId",
        validate(notificationsValidation.deleteNotification),
        userNotificationsController.deleteNotification,
    );

    return router;
};

/**
 * Create notification routes for SHOP entity
 * @param {Function} authenticateShop - Shop authentication middleware
 */
const createShopNotificationRoutes = (authenticateShop) => {
    const router = express.Router();

    // All routes require authentication
    router.use(authenticateShop);
    if (generalLimiter) {
        router.use(generalLimiter);
    }

    // Get all notifications
    router.get(
        "/",
        validate(notificationsValidation.getNotifications),
        shopNotificationsController.getNotifications,
    );

    // Get unread count
    router.get("/unread-count", shopNotificationsController.getUnreadCount);

    // Get notification types
    router.get("/types", shopNotificationsController.getNotificationTypes);

    // Get notification summary
    router.get("/summary", shopNotificationsController.getNotificationSummary);

    // Get notification stats
    router.get("/stats", shopNotificationsController.getStats);

    // Get notification preferences
    router.get("/preferences", shopNotificationsController.getPreferences);

    // Update notification preferences
    router.put(
        "/preferences",
        validate(notificationsValidation.updatePreferences),
        shopNotificationsController.updatePreferences,
    );

    // Toggle category notification
    router.patch(
        "/preferences/category",
        validate(notificationsValidation.toggleCategory),
        shopNotificationsController.toggleCategoryNotification,
    );

    // Set quiet hours
    router.patch(
        "/preferences/quiet-hours",
        validate(notificationsValidation.setQuietHours),
        shopNotificationsController.setQuietHours,
    );

    // Get notification settings (legacy alias)
    router.get("/settings", shopNotificationsController.getSettings);

    // Update notification settings (legacy alias)
    router.put(
        "/settings",
        validate(notificationsValidation.updateShopSettings),
        shopNotificationsController.updateSettings,
    );

    // Get security alerts
    router.get(
        "/security",
        validate(notificationsValidation.getSecurityAlerts),
        shopNotificationsController.getSecurityAlerts,
    );

    // Acknowledge security alert
    router.patch(
        "/security/:alertId/acknowledge",
        validate(notificationsValidation.acknowledgeAlert),
        shopNotificationsController.acknowledgeSecurityAlert,
    );

    // Mark all as read
    router.put("/mark-all-read", shopNotificationsController.markAllAsRead);

    // Mark multiple as read
    router.put(
        "/mark-read",
        validate(notificationsValidation.markMultipleAsRead),
        shopNotificationsController.markMultipleAsRead,
    );

    // Clear all read notifications
    router.delete("/clear-read", shopNotificationsController.clearRead);

    // Clear old notifications
    router.delete(
        "/clear-old",
        validate(notificationsValidation.clearOld),
        shopNotificationsController.clearOldNotifications,
    );

    // Delete multiple notifications
    router.delete(
        "/bulk",
        validate(notificationsValidation.deleteMultiple),
        shopNotificationsController.deleteMultiple,
    );

    // Get single notification
    router.get(
        "/:notificationId",
        validate(notificationsValidation.getNotification),
        shopNotificationsController.getNotification,
    );

    // Mark single notification as read
    router.put(
        "/:notificationId/read",
        validate(notificationsValidation.markAsRead),
        shopNotificationsController.markAsRead,
    );

    // Delete single notification
    router.delete(
        "/:notificationId",
        validate(notificationsValidation.deleteNotification),
        shopNotificationsController.deleteNotification,
    );

    return router;
};

/**
 * Create notification routes for BANK entity
 * @param {Function} authenticateBank - Bank authentication middleware
 */
const createBankNotificationRoutes = (authenticateBank) => {
    const router = express.Router();

    router.use(authenticateBank);
    if (generalLimiter) {
        router.use(generalLimiter);
    }

    router.get(
        "/",
        validate(notificationsValidation.getNotifications),
        bankNotificationsController.getNotifications,
    );

    router.get("/unread-count", bankNotificationsController.getUnreadCount);
    router.get("/types", bankNotificationsController.getNotificationTypes);
    router.get("/summary", bankNotificationsController.getNotificationSummary);
    router.get("/stats", bankNotificationsController.getStats);
    router.get("/preferences", bankNotificationsController.getPreferences);

    router.put(
        "/preferences",
        validate(notificationsValidation.updatePreferences),
        bankNotificationsController.updatePreferences,
    );

    router.patch(
        "/preferences/category",
        validate(notificationsValidation.toggleCategory),
        bankNotificationsController.toggleCategoryNotification,
    );

    router.patch(
        "/preferences/quiet-hours",
        validate(notificationsValidation.setQuietHours),
        bankNotificationsController.setQuietHours,
    );

    router.get("/settings", bankNotificationsController.getSettings);

    router.put(
        "/settings",
        validate(notificationsValidation.updateBankSettings),
        bankNotificationsController.updateSettings,
    );

    router.get(
        "/security",
        validate(notificationsValidation.getSecurityAlerts),
        bankNotificationsController.getSecurityAlerts,
    );

    router.patch(
        "/security/:alertId/acknowledge",
        validate(notificationsValidation.acknowledgeAlert),
        bankNotificationsController.acknowledgeSecurityAlert,
    );

    router.put("/mark-all-read", bankNotificationsController.markAllAsRead);

    router.put(
        "/mark-read",
        validate(notificationsValidation.markMultipleAsRead),
        bankNotificationsController.markMultipleAsRead,
    );

    router.delete("/clear-read", bankNotificationsController.clearRead);

    router.delete(
        "/clear-old",
        validate(notificationsValidation.clearOld),
        bankNotificationsController.clearOldNotifications,
    );

    router.delete(
        "/bulk",
        validate(notificationsValidation.deleteMultiple),
        bankNotificationsController.deleteMultiple,
    );

    router.get(
        "/:notificationId",
        validate(notificationsValidation.getNotification),
        bankNotificationsController.getNotification,
    );

    router.put(
        "/:notificationId/read",
        validate(notificationsValidation.markAsRead),
        bankNotificationsController.markAsRead,
    );

    router.delete(
        "/:notificationId",
        validate(notificationsValidation.deleteNotification),
        bankNotificationsController.deleteNotification,
    );

    return router;
};

/**
 * Create notification routes for ADMIN entity
 * @param {Function} authenticateAdmin - Admin authentication middleware
 */
const createAdminNotificationRoutes = (authenticateAdmin) => {
    const router = express.Router();

    router.use(authenticateAdmin);
    if (generalLimiter) {
        router.use(generalLimiter);
    }

    router.get(
        "/",
        validate(notificationsValidation.getNotifications),
        adminNotificationsController.getNotifications,
    );

    router.get("/unread-count", adminNotificationsController.getUnreadCount);
    router.get("/types", adminNotificationsController.getNotificationTypes);
    router.get("/summary", adminNotificationsController.getNotificationSummary);
    router.get("/stats", adminNotificationsController.getStats);
    router.get("/preferences", adminNotificationsController.getPreferences);

    router.put(
        "/preferences",
        validate(notificationsValidation.updatePreferences),
        adminNotificationsController.updatePreferences,
    );

    router.patch(
        "/preferences/category",
        validate(notificationsValidation.toggleCategory),
        adminNotificationsController.toggleCategoryNotification,
    );

    router.patch(
        "/preferences/quiet-hours",
        validate(notificationsValidation.setQuietHours),
        adminNotificationsController.setQuietHours,
    );

    router.get("/settings", adminNotificationsController.getSettings);

    router.put(
        "/settings",
        validate(notificationsValidation.updateAdminSettings),
        adminNotificationsController.updateSettings,
    );

    router.get(
        "/security",
        validate(notificationsValidation.getSecurityAlerts),
        adminNotificationsController.getSecurityAlerts,
    );

    router.patch(
        "/security/:alertId/acknowledge",
        validate(notificationsValidation.acknowledgeAlert),
        adminNotificationsController.acknowledgeSecurityAlert,
    );

    router.put("/mark-all-read", adminNotificationsController.markAllAsRead);

    router.put(
        "/mark-read",
        validate(notificationsValidation.markMultipleAsRead),
        adminNotificationsController.markMultipleAsRead,
    );

    router.delete("/clear-read", adminNotificationsController.clearRead);

    router.delete(
        "/clear-old",
        validate(notificationsValidation.clearOld),
        adminNotificationsController.clearOldNotifications,
    );

    router.delete(
        "/bulk",
        validate(notificationsValidation.deleteMultiple),
        adminNotificationsController.deleteMultiple,
    );

    router.get(
        "/:notificationId",
        validate(notificationsValidation.getNotification),
        adminNotificationsController.getNotification,
    );

    router.put(
        "/:notificationId/read",
        validate(notificationsValidation.markAsRead),
        adminNotificationsController.markAsRead,
    );

    router.delete(
        "/:notificationId",
        validate(notificationsValidation.deleteNotification),
        adminNotificationsController.deleteNotification,
    );

    return router;
};

module.exports = {
    createUserNotificationRoutes,
    createShopNotificationRoutes,
    createBankNotificationRoutes,
    createAdminNotificationRoutes,
};
