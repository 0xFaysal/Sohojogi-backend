/**
 * Common Notifications Controller
 * ================================
 * Handles HTTP requests for notifications across all entity types
 */

const {asyncHandler} = require("../../../utils/asyncHandler");
const {successResponse} = require("../../../utils/response");
const {
    notificationsService,
    NOTIFICATION_TYPES,
    CHANNELS,
} = require("./notifications.service");

/**
 * Helper to extract entity ID from request based on auth middleware pattern:
 *   - User auth sets req.user = { id, ... }
 *   - Shop auth sets req.shop = { id, ... }
 *   - Bank auth sets req.bank = { bank_id, ... }
 *   - Admin auth sets req.admin = { id, ... }
 */
const ENTITY_ID_EXTRACTORS = {
    USER: (req) => req.user?.id,
    SHOP: (req) => req.shop?.id,
    BANK: (req) => req.bank?.bank_id,
    ADMIN: (req) => req.admin?.id,
};

/**
 * Factory function to create entity-specific controllers
 * This allows the same controller to be used for USER, SHOP, BANK, ADMIN
 */
const createNotificationsController = (entityType, entityIdKey) => ({
    /**
     * Get all notifications
     */
    getNotifications: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {
            type,
            isRead,
            channel,
            startDate,
            endDate,
            sortBy,
            sortOrder,
            limit = 20,
            page = 1,
        } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);
        const filters = {
            type,
            isRead: isRead !== undefined ? isRead === "true" : undefined,
            channel,
            startDate,
            endDate,
            sortBy,
            sortOrder,
        };

        const result = await notificationsService.getNotifications(
            entityType,
            entityId,
            filters,
            parseInt(limit),
            offset,
        );

        return successResponse(
            res,
            result,
            "Notifications retrieved successfully",
        );
    }),

    /**
     * Get single notification
     */
    getNotification: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {notificationId} = req.params;

        const result = await notificationsService.getNotificationById(
            entityType,
            entityId,
            notificationId,
        );
        return successResponse(
            res,
            result,
            "Notification retrieved successfully",
        );
    }),

    /**
     * Get unread count
     */
    getUnreadCount: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.getUnreadCount(
            entityType,
            entityId,
        );
        return successResponse(
            res,
            result,
            "Unread count retrieved successfully",
        );
    }),

    /**
     * Get notification types
     */
    getNotificationTypes: asyncHandler(async (req, res) => {
        const result = notificationsService.getNotificationTypes();
        return successResponse(res, result, "Notification types retrieved");
    }),

    /**
     * Get notification summary
     */
    getNotificationSummary: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.getNotificationSummary(
            entityType,
            entityId,
        );
        return successResponse(res, result, "Notification summary retrieved");
    }),

    /**
     * Mark single notification as read
     */
    markAsRead: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {notificationId} = req.params;

        const result = await notificationsService.markAsRead(
            entityType,
            entityId,
            notificationId,
        );
        return successResponse(res, result, "Notification marked as read");
    }),

    /**
     * Mark multiple notifications as read
     */
    markMultipleAsRead: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {notification_ids} = req.body;

        const result = await notificationsService.markMultipleAsRead(
            entityType,
            entityId,
            notification_ids,
        );
        return successResponse(res, result, "Notifications marked as read");
    }),

    /**
     * Mark all notifications as read
     */
    markAllAsRead: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.markAllAsRead(
            entityType,
            entityId,
        );
        return successResponse(res, result, "All notifications marked as read");
    }),

    /**
     * Delete single notification
     */
    deleteNotification: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {notificationId} = req.params;

        const result = await notificationsService.deleteNotification(
            entityType,
            entityId,
            notificationId,
        );
        return successResponse(res, result, "Notification deleted");
    }),

    /**
     * Delete multiple notifications
     */
    deleteMultiple: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {notification_ids} = req.body;

        const result = await notificationsService.deleteMultiple(
            entityType,
            entityId,
            notification_ids,
        );
        return successResponse(res, result, "Notifications deleted");
    }),

    /**
     * Clear all read notifications
     */
    clearRead: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.clearReadNotifications(
            entityType,
            entityId,
        );
        return successResponse(res, result, "Read notifications cleared");
    }),

    /**
     * Clear old notifications (older than X days)
     */
    clearOldNotifications: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {days = 30} = req.query;
        const result = await notificationsService.clearOldNotifications(
            entityType,
            entityId,
            parseInt(days),
        );
        return successResponse(res, result, "Old notifications cleared");
    }),

    /**
     * Get notification preferences
     */
    getPreferences: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.getPreferences(
            entityType,
            entityId,
        );
        return successResponse(
            res,
            result,
            "Notification preferences retrieved",
        );
    }),

    /**
     * Update notification preferences
     */
    updatePreferences: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.updatePreferences(
            entityType,
            entityId,
            req.body,
        );
        return successResponse(res, result, "Notification preferences updated");
    }),

    /**
     * Toggle category notification
     */
    toggleCategoryNotification: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {category, channel, enabled} = req.body;
        const result = await notificationsService.toggleCategoryNotification(
            entityType,
            entityId,
            category,
            channel,
            enabled,
        );
        return successResponse(res, result, "Category notification toggled");
    }),

    /**
     * Set quiet hours
     */
    setQuietHours: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {enabled, start_time, end_time} = req.body;
        const result = await notificationsService.setQuietHours(
            entityType,
            entityId,
            enabled,
            start_time,
            end_time,
        );
        return successResponse(res, result, "Quiet hours updated");
    }),

    /**
     * Get notification statistics
     */
    getStats: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.getStats(
            entityType,
            entityId,
        );
        return successResponse(
            res,
            result,
            "Notification statistics retrieved",
        );
    }),

    /**
     * Get upcoming payment reminders (User only)
     */
    getUpcomingReminders: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {days = 7} = req.query;
        const result = await notificationsService.getUpcomingReminders(
            entityId,
            parseInt(days),
        );
        return successResponse(res, result, "Upcoming reminders retrieved");
    }),

    /**
     * Get security alerts
     */
    getSecurityAlerts: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {limit = 20, page = 1} = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const result = await notificationsService.getSecurityAlerts(
            entityType,
            entityId,
            parseInt(limit),
            offset,
        );
        return successResponse(res, result, "Security alerts retrieved");
    }),

    /**
     * Acknowledge security alert
     */
    acknowledgeSecurityAlert: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const {alertId} = req.params;
        const result = await notificationsService.acknowledgeSecurityAlert(
            entityType,
            entityId,
            alertId,
        );
        return successResponse(res, result, "Security alert acknowledged");
    }),

    // Legacy aliases for backward compatibility
    getSettings: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.getPreferences(
            entityType,
            entityId,
        );
        return successResponse(res, result, "Notification settings retrieved");
    }),

    updateSettings: asyncHandler(async (req, res) => {
        const entityId =
            ENTITY_ID_EXTRACTORS[entityType]?.(req) || req[entityIdKey];
        const result = await notificationsService.updatePreferences(
            entityType,
            entityId,
            req.body,
        );
        return successResponse(res, result, "Notification settings updated");
    }),
});

// Pre-built controllers for each entity type
const userNotificationsController = createNotificationsController(
    "USER",
    "userId",
);
const shopNotificationsController = createNotificationsController(
    "SHOP",
    "shopId",
);
const bankNotificationsController = createNotificationsController(
    "BANK",
    "bankId",
);
const adminNotificationsController = createNotificationsController(
    "ADMIN",
    "adminId",
);

module.exports = {
    createNotificationsController,
    userNotificationsController,
    shopNotificationsController,
    bankNotificationsController,
    adminNotificationsController,
};
