/**
 * Common Chat Module
 * ==================
 * Real-time chat functionality for all user types
 * 
 * Participants: USER, SHOP, BANK, ADMIN
 * 
 * Features:
 * - Start/get conversations
 * - Send/receive messages with attachments
 * - Real-time delivery via Socket.io
 * - Typing indicators
 * - Block/unblock participants
 * - Online status
 * 
 * Endpoints: 9
 */

const routes = require('./chat.routes');
const service = require('./chat.service');
const controller = require('./chat.controller');
const validation = require('./chat.validation');

module.exports = {
  routes,
  chatRoutes: routes,
  service,
  controller,
  validation
};
