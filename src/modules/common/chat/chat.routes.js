/**
 * Common Chat Routes
 * ==================
 * Express routes for real-time chat functionality
 * Used by all participant types: USER, SHOP, BANK, ADMIN
 * 
 * Base Path: /api/v1/chat
 */

const express = require('express');
const router = express.Router();

const chatController = require('./chat.controller');
const chatValidation = require('./chat.validation');
const { authenticateAny } = require('../../../middlewares/auth');
const validate = require('../../../middlewares/validate');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

// All routes require authentication (any user type)
router.use(authenticateAny);

/**
 * ==========================================
 * CONVERSATION ROUTES
 * ==========================================
 */

/**
 * @route   POST /conversations
 * @desc    Start/Get conversation with another participant
 * @access  Private (All user types)
 */
router.post(
  '/conversations',
  generalLimiter,
  validate(chatValidation.startConversation, 'body'),
  chatController.startConversation
);

/**
 * @route   GET /conversations
 * @desc    Get all conversations
 * @access  Private (All user types)
 */
router.get(
  '/conversations',
  generalLimiter,
  validate(chatValidation.conversationsQuery, 'query'),
  chatController.getConversations
);

/**
 * ==========================================
 * MESSAGE ROUTES
 * ==========================================
 */

/**
 * @route   GET /conversations/:conversationId/messages
 * @desc    Get messages in a conversation
 * @access  Private (All user types)
 */
router.get(
  '/conversations/:conversationId/messages',
  generalLimiter,
  validate(chatValidation.conversationIdParam, 'params'),
  validate(chatValidation.messagesQuery, 'query'),
  chatController.getMessages
);

/**
 * @route   POST /conversations/:conversationId/messages
 * @desc    Send a message
 * @access  Private (All user types)
 */
router.post(
  '/conversations/:conversationId/messages',
  generalLimiter,
  validate(chatValidation.conversationIdParam, 'params'),
  validate(chatValidation.sendMessage, 'body'),
  chatController.sendMessage
);

/**
 * @route   POST /conversations/:conversationId/attachments
 * @desc    Send attachment in chat
 * @access  Private (All user types)
 */
router.post(
  '/conversations/:conversationId/attachments',
  generalLimiter,
  validate(chatValidation.conversationIdParam, 'params'),
  validate(chatValidation.sendAttachment, 'body'),
  chatController.sendAttachment
);

/**
 * @route   POST /conversations/:conversationId/typing
 * @desc    Send typing indicator
 * @access  Private (All user types)
 */
router.post(
  '/conversations/:conversationId/typing',
  generalLimiter,
  validate(chatValidation.conversationIdParam, 'params'),
  validate(chatValidation.typingIndicator, 'body'),
  chatController.sendTypingIndicator
);

/**
 * ==========================================
 * BLOCK ROUTES
 * ==========================================
 */

/**
 * @route   POST /block
 * @desc    Block a participant
 * @access  Private (All user types)
 */
router.post(
  '/block',
  strictLimiter,
  validate(chatValidation.blockParticipant, 'body'),
  chatController.blockParticipant
);

/**
 * @route   DELETE /block
 * @desc    Unblock a participant
 * @access  Private (All user types)
 */
router.delete(
  '/block',
  strictLimiter,
  validate(chatValidation.blockParticipant, 'body'),
  chatController.unblockParticipant
);

/**
 * @route   GET /blocked
 * @desc    Get blocked participants list
 * @access  Private (All user types)
 */
router.get(
  '/blocked',
  generalLimiter,
  chatController.getBlockedList
);

module.exports = router;
