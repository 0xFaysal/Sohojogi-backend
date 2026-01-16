/**
 * Common Notifications Module
 * ===========================
 * Unified notification handling for all entity types
 */

const { notificationsService, NOTIFICATION_TYPES, CHANNELS, ENTITY_TYPES } = require('./notifications.service');
const {
  createUserNotificationRoutes,
  createShopNotificationRoutes,
  createBankNotificationRoutes,
  createAdminNotificationRoutes
} = require('./notifications.routes');
const notificationsValidation = require('./notifications.validation');

module.exports = {
  // Service and constants
  notificationsService,
  NOTIFICATION_TYPES,
  CHANNELS,
  ENTITY_TYPES,
  
  // Route factories
  createUserNotificationRoutes,
  createShopNotificationRoutes,
  createBankNotificationRoutes,
  createAdminNotificationRoutes,
  
  // Validation schemas
  notificationsValidation
};
