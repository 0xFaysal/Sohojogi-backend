/**
 * Common Feedback Module
 * ======================
 * Feedback functionality for all user types
 * 
 * Access:
 * - USER, SHOP, BANK: Can submit feedback and view own history
 * - ADMIN: Can view all feedback, respond, and manage
 * 
 * Features:
 * - Submit feedback with category and rating
 * - View own feedback history
 * - Admin: View all feedback with filters
 * - Admin: Respond to feedback
 * - Admin: Feedback statistics
 * 
 * Endpoints: 7
 */

const routes = require('./feedback.routes');
const service = require('./feedback.service');
const controller = require('./feedback.controller');
const validation = require('./feedback.validation');

module.exports = {
  routes,
  feedbackRoutes: routes,
  service,
  controller,
  validation
};
