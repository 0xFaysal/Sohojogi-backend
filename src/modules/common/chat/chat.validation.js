/**
 * Common Chat Validation Schemas
 * ===============================
 * Joi validation schemas for chat endpoints
 */

const Joi = require('joi');

/**
 * ==========================================
 * CONVERSATION VALIDATIONS
 * ==========================================
 */

const startConversation = Joi.object({
  target_type: Joi.string()
    .valid('USER', 'SHOP', 'BANK', 'ADMIN')
    .required()
    .messages({
      'any.only': 'Target type must be USER, SHOP, BANK, or ADMIN',
      'any.required': 'Target type is required'
    }),
  target_id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid target ID format',
      'any.required': 'Target ID is required'
    })
});

const conversationsQuery = Joi.object({
  filterType: Joi.string()
    .valid('USER', 'SHOP', 'BANK', 'ADMIN')
    .messages({
      'any.only': 'Filter type must be USER, SHOP, BANK, or ADMIN'
    }),
  hasUnread: Joi.string()
    .valid('true', 'false'),
  sortBy: Joi.string()
    .valid('last_message_at', 'created_at', 'unread')
    .default('last_message_at'),
  sortOrder: Joi.string()
    .valid('ASC', 'DESC', 'asc', 'desc')
    .default('DESC'),
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(20)
});

/**
 * ==========================================
 * MESSAGE VALIDATIONS
 * ==========================================
 */

const messagesQuery = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(50)
});

const sendMessage = Joi.object({
  content: Joi.string()
    .trim()
    .min(1)
    .max(5000)
    .required()
    .messages({
      'string.empty': 'Message content cannot be empty',
      'string.max': 'Message content cannot exceed 5000 characters',
      'any.required': 'Message content is required'
    }),
  type: Joi.string()
    .valid('TEXT', 'IMAGE', 'FILE', 'VOICE', 'SYSTEM')
    .default('TEXT'),
  attachments: Joi.array()
    .items(Joi.object({
      url: Joi.string().uri().required(),
      name: Joi.string().max(255),
      type: Joi.string().max(100),
      size: Joi.number().integer().max(52428800), // 50MB max
      thumbnail: Joi.string().uri()
    }))
    .max(10)
    .allow(null)
});

const sendAttachment = Joi.object({
  file_url: Joi.string()
    .uri()
    .required()
    .messages({
      'string.uri': 'Invalid file URL',
      'any.required': 'File URL is required'
    }),
  file_name: Joi.string()
    .max(255)
    .required()
    .messages({
      'any.required': 'File name is required'
    }),
  file_type: Joi.string()
    .max(100)
    .required()
    .messages({
      'any.required': 'File type is required'
    }),
  file_size: Joi.number()
    .integer()
    .max(52428800) // 50MB
    .required()
    .messages({
      'number.max': 'File size cannot exceed 50MB',
      'any.required': 'File size is required'
    }),
  thumbnail_url: Joi.string()
    .uri()
    .allow(null)
});

/**
 * ==========================================
 * TYPING VALIDATION
 * ==========================================
 */

const typingIndicator = Joi.object({
  is_typing: Joi.boolean()
    .required()
    .messages({
      'any.required': 'Typing status is required'
    })
});

/**
 * ==========================================
 * BLOCK VALIDATIONS
 * ==========================================
 */

const blockParticipant = Joi.object({
  target_type: Joi.string()
    .valid('USER', 'SHOP', 'BANK')
    .required()
    .messages({
      'any.only': 'Target type must be USER, SHOP, or BANK',
      'any.required': 'Target type is required'
    }),
  target_id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid target ID',
      'any.required': 'Target ID is required'
    })
});

/**
 * ==========================================
 * PARAM VALIDATIONS
 * ==========================================
 */

const conversationIdParam = Joi.object({
  conversationId: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Invalid conversation ID',
      'any.required': 'Conversation ID is required'
    })
});

module.exports = {
  // Conversations
  startConversation,
  conversationsQuery,
  
  // Messages
  messagesQuery,
  sendMessage,
  sendAttachment,
  
  // Typing
  typingIndicator,
  
  // Block
  blockParticipant,
  
  // Params
  conversationIdParam
};
