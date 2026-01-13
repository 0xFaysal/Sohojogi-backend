/**
 * User Notifications Module
 * =========================
 * Handles user notifications, preferences, reminders, and security alerts
 */

const routes = require('./notifications.routes');
const service = require('./notifications.service');
const controller = require('./notifications.controller');
const validation = require('./notifications.validation');

module.exports = {
  routes,
  service,
  controller,
  validation
};
