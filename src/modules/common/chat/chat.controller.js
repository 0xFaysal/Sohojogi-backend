/**
 * Common Chat Controller
 * ======================
 * HTTP request handlers for chat functionality
 * Used by all participant types: USER, SHOP, BANK, ADMIN
 */

const chatService = require('./chat.service');
const { successResponse, errorResponse, createdResponse } = require('../../../utils/response');
const logger = require('../../../utils/logger');

class ChatController {
  /**
   * ==========================================
   * CONVERSATION MANAGEMENT
   * ==========================================
   */

  /**
   * Start/Get conversation with another participant
   * POST /api/v1/chat/conversations
   */
  async startConversation(req, res) {
    try {
      const { type: senderType, id: senderId } = req.user;
      const { target_type, target_id } = req.body;

      const result = await chatService.getOrCreateConversation(
        senderType, senderId, target_type, target_id
      );

      return successResponse(res, result, 'Conversation ready');
    } catch (error) {
      logger.error('Controller - startConversation error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get all conversations
   * GET /api/v1/chat/conversations
   */
  async getConversations(req, res) {
    try {
      const { type: participantType, id: participantId } = req.user;
      const { 
        filterType, 
        hasUnread, 
        sortBy, 
        sortOrder,
        page = 1, 
        limit = 20 
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);

      const result = await chatService.getConversations(
        participantType,
        participantId,
        { 
          filterType, 
          hasUnread: hasUnread === 'true',
          sortBy, 
          sortOrder 
        },
        parseInt(limit),
        offset
      );

      return successResponse(res, {
        conversations: result.conversations,
        total_unread: result.total_unread,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / parseInt(limit))
        }
      }, 'Conversations retrieved successfully');
    } catch (error) {
      logger.error('Controller - getConversations error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * MESSAGES
   * ==========================================
   */

  /**
   * Get messages in a conversation
   * GET /api/v1/chat/conversations/:conversationId/messages
   */
  async getMessages(req, res) {
    try {
      const { type: participantType, id: participantId } = req.user;
      const { conversationId } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);

      const result = await chatService.getMessages(
        participantType, 
        participantId, 
        parseInt(conversationId), 
        parseInt(limit), 
        offset
      );

      return successResponse(res, {
        messages: result.messages,
        conversation: result.conversation,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / parseInt(limit))
        }
      }, 'Messages retrieved successfully');
    } catch (error) {
      logger.error('Controller - getMessages error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Send a message
   * POST /api/v1/chat/conversations/:conversationId/messages
   */
  async sendMessage(req, res) {
    try {
      const { type: senderType, id: senderId } = req.user;
      const { conversationId } = req.params;
      const { content, type, attachments } = req.body;

      const result = await chatService.sendMessage(
        senderType, 
        senderId, 
        parseInt(conversationId), 
        { content, type, attachments }
      );

      return createdResponse(res, result, 'Message sent successfully');
    } catch (error) {
      logger.error('Controller - sendMessage error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Send attachment in chat
   * POST /api/v1/chat/conversations/:conversationId/attachments
   */
  async sendAttachment(req, res) {
    try {
      const { type: senderType, id: senderId } = req.user;
      const { conversationId } = req.params;
      const { file_url, file_name, file_type, file_size, thumbnail_url } = req.body;

      const result = await chatService.sendAttachment(
        senderType, 
        senderId, 
        parseInt(conversationId), 
        { file_url, file_name, file_type, file_size, thumbnail_url }
      );

      return createdResponse(res, result, 'Attachment sent successfully');
    } catch (error) {
      logger.error('Controller - sendAttachment error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * TYPING INDICATOR
   * ==========================================
   */

  /**
   * Send typing indicator
   * POST /api/v1/chat/conversations/:conversationId/typing
   */
  async sendTypingIndicator(req, res) {
    try {
      const { type: senderType, id: senderId } = req.user;
      const { conversationId } = req.params;
      const { is_typing } = req.body;

      const result = await chatService.emitTyping(
        senderType, senderId, parseInt(conversationId), is_typing
      );

      return successResponse(res, result, 'Typing indicator sent');
    } catch (error) {
      logger.error('Controller - sendTypingIndicator error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * BLOCK/UNBLOCK
   * ==========================================
   */

  /**
   * Block a participant
   * POST /api/v1/chat/block
   */
  async blockParticipant(req, res) {
    try {
      const { type: blockerType, id: blockerId } = req.user;
      const { target_type, target_id } = req.body;

      const result = await chatService.blockParticipant(
        blockerType, blockerId, target_type, target_id
      );

      return successResponse(res, result, 'Participant blocked successfully');
    } catch (error) {
      logger.error('Controller - blockParticipant error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Unblock a participant
   * DELETE /api/v1/chat/block
   */
  async unblockParticipant(req, res) {
    try {
      const { type: blockerType, id: blockerId } = req.user;
      const { target_type, target_id } = req.body;

      const result = await chatService.unblockParticipant(
        blockerType, blockerId, target_type, target_id
      );

      return successResponse(res, result, 'Participant unblocked successfully');
    } catch (error) {
      logger.error('Controller - unblockParticipant error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get blocked participants
   * GET /api/v1/chat/blocked
   */
  async getBlockedList(req, res) {
    try {
      const { type: participantType, id: participantId } = req.user;

      const result = await chatService.getBlockedList(participantType, participantId);

      return successResponse(res, result, 'Blocked list retrieved');
    } catch (error) {
      logger.error('Controller - getBlockedList error:', error);
      return errorResponse(res, error);
    }
  }
}

module.exports = new ChatController();
