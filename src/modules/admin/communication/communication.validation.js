/**
 * Admin Communication Validation Schemas
 * ========================================
 * Joi validation schemas for admin communication endpoints
 */

const Joi = require("joi");

// Common enums
const TARGET_AUDIENCES = [
  "ALL",
  "USERS",
  "SHOPS",
  "BANKS",
  "PREMIUM_USERS",
  "VERIFIED_SHOPS",
  "ACTIVE_USERS",
  "INACTIVE_USERS",
];

const ANNOUNCEMENT_TYPES = ["INFO", "WARNING", "PROMOTION", "MAINTENANCE", "UPDATE"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const DISPLAY_TYPES = ["BANNER", "POPUP", "INLINE"];
const CHANNELS = ["IN_APP", "PUSH", "EMAIL", "SMS"];
const TARGET_TYPES = ["USER", "SHOP", "BANK"];
const MESSAGE_TYPES = ["TEXT", "IMAGE", "FILE", "VOICE", "SYSTEM"];

/**
 * A-COM-005: Broadcast notification validation
 */
const sendBroadcast = Joi.object({
  title: Joi.string().min(3).max(200).required().messages({
    "string.min": "Title must be at least 3 characters",
    "string.max": "Title cannot exceed 200 characters",
    "any.required": "Title is required",
  }),
  message: Joi.string().min(10).max(1000).required().messages({
    "string.min": "Message must be at least 10 characters",
    "string.max": "Message cannot exceed 1000 characters",
    "any.required": "Message is required",
  }),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .default("ALL"),
  channels: Joi.array()
    .items(Joi.string().valid(...CHANNELS))
    .min(1)
    .default(["IN_APP"]),
  priority: Joi.string()
    .valid(...PRIORITIES)
    .default("MEDIUM"),
  scheduled_at: Joi.date().iso().greater("now").optional().messages({
    "date.greater": "Scheduled time must be in the future",
  }),
  data: Joi.object().default({}),
});

/**
 * A-COM-006: Targeted notification validation
 */
const sendTargeted = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  message: Joi.string().min(10).max(1000).required(),
  target_type: Joi.string()
    .valid(...TARGET_TYPES)
    .required()
    .messages({
      "any.required": "Target type (USER, SHOP, BANK) is required",
    }),
  target_ids: Joi.array().items(Joi.string().uuid()).optional(),
  filters: Joi.object({
    tier: Joi.string().optional(),
    region: Joi.string().optional(),
    status: Joi.string().optional(),
    min_score: Joi.number().min(0).max(1000).optional(),
    max_score: Joi.number().min(0).max(1000).optional(),
  }).optional(),
  channels: Joi.array()
    .items(Joi.string().valid(...CHANNELS))
    .min(1)
    .default(["IN_APP"]),
  priority: Joi.string()
    .valid(...PRIORITIES)
    .default("MEDIUM"),
  data: Joi.object().default({}),
}).or("target_ids", "filters");

/**
 * A-COM-007: Mass email validation
 */
const sendMassEmail = Joi.object({
  subject: Joi.string().min(5).max(200).required().messages({
    "string.min": "Subject must be at least 5 characters",
    "string.max": "Subject cannot exceed 200 characters",
    "any.required": "Subject is required",
  }),
  html_content: Joi.string().max(50000).optional(),
  text_content: Joi.string().max(10000).optional(),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .default("ALL"),
  filters: Joi.object().optional(),
  scheduled_at: Joi.date().iso().greater("now").optional(),
  template_id: Joi.string().uuid().optional(),
  template_vars: Joi.object().optional(),
}).or("html_content", "text_content", "template_id");

/**
 * A-COM-008: SMS blast validation
 */
const sendSMSBlast = Joi.object({
  message: Joi.string().min(10).max(160).required().messages({
    "string.min": "SMS message must be at least 10 characters",
    "string.max": "SMS message cannot exceed 160 characters",
    "any.required": "Message is required",
  }),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .default("ALL"),
  filters: Joi.object().optional(),
  scheduled_at: Joi.date().iso().greater("now").optional(),
  priority: Joi.string()
    .valid(...PRIORITIES)
    .default("MEDIUM"),
});

/**
 * A-COM-011: Message history query validation
 */
const messageHistoryQuery = Joi.object({
  participant_type: Joi.string()
    .valid(...TARGET_TYPES, "ADMIN")
    .optional(),
  participant_id: Joi.string().uuid().optional(),
  search: Joi.string().max(100).optional(),
  start_date: Joi.date().iso().optional(),
  end_date: Joi.date().iso().optional(),
  message_type: Joi.string()
    .valid(...MESSAGE_TYPES)
    .optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_by: Joi.string().valid("created_at", "conversation_id").default("created_at"),
  sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
});

/**
 * Conversations query validation
 */
const conversationsQuery = Joi.object({
  participant_type: Joi.string()
    .valid(...TARGET_TYPES, "ADMIN")
    .optional(),
  has_unread: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_by: Joi.string()
    .valid("last_message_at", "created_at", "total_unread")
    .default("last_message_at"),
  sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
});

/**
 * A-COM-012: Create announcement validation
 */
const createAnnouncement = Joi.object({
  title: Joi.string().min(5).max(200).required().messages({
    "string.min": "Title must be at least 5 characters",
    "string.max": "Title cannot exceed 200 characters",
    "any.required": "Title is required",
  }),
  content: Joi.string().min(10).max(5000).required().messages({
    "string.min": "Content must be at least 10 characters",
    "string.max": "Content cannot exceed 5000 characters",
    "any.required": "Content is required",
  }),
  announcement_type: Joi.string()
    .valid(...ANNOUNCEMENT_TYPES)
    .default("INFO"),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .default("ALL"),
  priority: Joi.string()
    .valid(...PRIORITIES)
    .default("MEDIUM"),
  display_type: Joi.string()
    .valid(...DISPLAY_TYPES)
    .default("BANNER"),
  link_url: Joi.string().uri().max(500).optional(),
  start_date: Joi.date().iso().optional(),
  end_date: Joi.date().iso().optional(),
  is_active: Joi.boolean().default(true),
});

/**
 * Update announcement validation
 */
const updateAnnouncement = Joi.object({
  title: Joi.string().min(5).max(200).optional(),
  content: Joi.string().min(10).max(5000).optional(),
  announcement_type: Joi.string()
    .valid(...ANNOUNCEMENT_TYPES)
    .optional(),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .optional(),
  priority: Joi.string()
    .valid(...PRIORITIES)
    .optional(),
  display_type: Joi.string()
    .valid(...DISPLAY_TYPES)
    .optional(),
  link_url: Joi.string().uri().max(500).allow(null).optional(),
  start_date: Joi.date().iso().allow(null).optional(),
  end_date: Joi.date().iso().allow(null).optional(),
  is_active: Joi.boolean().optional(),
}).min(1);

/**
 * Announcements query validation
 */
const announcementsQuery = Joi.object({
  announcement_type: Joi.string()
    .valid(...ANNOUNCEMENT_TYPES)
    .optional(),
  target_audience: Joi.string()
    .valid(...TARGET_AUDIENCES)
    .optional(),
  is_active: Joi.boolean().optional(),
  current_only: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_by: Joi.string()
    .valid("created_at", "start_date", "priority", "title")
    .default("created_at"),
  sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
});

/**
 * Announcement ID param validation
 */
const announcementIdParam = Joi.object({
  id: Joi.number().integer().positive().required(),
});

/**
 * Broadcast history query validation
 */
const broadcastHistoryQuery = Joi.object({
  status: Joi.string()
    .valid("SCHEDULED", "SENDING", "COMPLETED", "PARTIAL", "FAILED")
    .optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
});

/**
 * Campaign history query validation
 */
const campaignHistoryQuery = Joi.object({
  status: Joi.string()
    .valid("SCHEDULED", "SENDING", "COMPLETED", "PARTIAL", "FAILED")
    .optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort_order: Joi.string().valid("ASC", "DESC").default("DESC"),
});

module.exports = {
  sendBroadcast,
  sendTargeted,
  sendMassEmail,
  sendSMSBlast,
  messageHistoryQuery,
  conversationsQuery,
  createAnnouncement,
  updateAnnouncement,
  announcementsQuery,
  announcementIdParam,
  broadcastHistoryQuery,
  campaignHistoryQuery,
};
