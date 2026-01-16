/**
 * Admin Dispute Management Validation Schemas
 * =============================================
 * Joi validation schemas for admin dispute management endpoints
 */

const Joi = require('joi');

// Common schemas
const disputeIdSchema = Joi.object({
  disputeId: Joi.string().uuid().required().messages({
    'string.uuid': 'Invalid dispute ID format',
    'any.required': 'Dispute ID is required'
  })
});

const paginationSchema = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().valid('created_at', 'priority', 'status', 'amount_disputed').default('created_at'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc')
};

/**
 * A-DSP-001: Get Disputes List
 */
const getDisputesSchema = {
  query: Joi.object({
    ...paginationSchema,
    search: Joi.string().max(100).allow('').optional(),
    status: Joi.string().valid('OPEN', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'CLOSED').optional(),
    priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').optional(),
    disputeType: Joi.string().valid('WRONG_AMOUNT', 'DUPLICATE_CHARGE', 'UNAUTHORIZED', 'PRODUCT_ISSUE', 'SERVICE_ISSUE', 'OTHER').optional(),
    assignedTo: Joi.string().uuid().optional(),
    dateFrom: Joi.date().iso().optional(),
    dateTo: Joi.date().iso().optional()
  })
};

/**
 * A-DSP-002: Get Dispute Details
 */
const getDisputeDetailsSchema = {
  params: disputeIdSchema
};

/**
 * A-DSP-003: Assign Dispute
 */
const assignDisputeSchema = {
  params: disputeIdSchema,
  body: Joi.object({
    assignToAdminId: Joi.string().uuid().required().messages({
      'string.uuid': 'Invalid admin ID format',
      'any.required': 'Admin ID to assign is required'
    })
  })
};

/**
 * A-DSP-004: Update Priority
 */
const updatePrioritySchema = {
  params: disputeIdSchema,
  body: Joi.object({
    priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').required().messages({
      'any.only': 'Priority must be LOW, MEDIUM, HIGH, or CRITICAL',
      'any.required': 'Priority is required'
    })
  })
};

/**
 * A-DSP-005: Add Internal Note
 */
const addInternalNoteSchema = {
  params: disputeIdSchema,
  body: Joi.object({
    message: Joi.string().min(5).max(2000).required().messages({
      'string.min': 'Note must be at least 5 characters',
      'string.max': 'Note cannot exceed 2000 characters',
      'any.required': 'Note content is required'
    })
  })
};

/**
 * A-DSP-006: Add Message
 */
const addMessageSchema = {
  params: disputeIdSchema,
  body: Joi.object({
    message: Joi.string().min(1).max(2000).required().messages({
      'string.min': 'Message cannot be empty',
      'string.max': 'Message cannot exceed 2000 characters',
      'any.required': 'Message content is required'
    }),
    attachments: Joi.array().items(
      Joi.object({
        url: Joi.string().uri().required(),
        type: Joi.string().valid('image', 'document', 'other').default('other'),
        name: Joi.string().max(255).optional()
      })
    ).max(5).optional()
  })
};

/**
 * A-DSP-007: Resolve Dispute
 */
const resolveDisputeSchema = {
  params: disputeIdSchema,
  body: Joi.object({
    resolution: Joi.string().valid('FAVOR_USER', 'FAVOR_SHOP', 'COMPROMISE', 'DISMISSED').required().messages({
      'any.only': 'Resolution must be FAVOR_USER, FAVOR_SHOP, COMPROMISE, or DISMISSED',
      'any.required': 'Resolution is required'
    }),
    notes: Joi.string().min(10).max(2000).required().messages({
      'string.min': 'Resolution notes must be at least 10 characters',
      'string.max': 'Resolution notes cannot exceed 2000 characters',
      'any.required': 'Resolution notes are required'
    }),
    adjustments: Joi.object({
      cancelDue: Joi.boolean().optional(),
      adjustAmount: Joi.number().positive().optional(),
      refundAmount: Joi.number().positive().optional(),
      creditScoreAdjustment: Joi.number().integer().min(-50).max(50).optional()
    }).optional()
  })
};

/**
 * A-DSP-008: Escalate Dispute
 */
const escalateDisputeSchema = {
  params: disputeIdSchema,
  body: Joi.object({
    reason: Joi.string().min(10).max(500).required().messages({
      'string.min': 'Escalation reason must be at least 10 characters',
      'string.max': 'Escalation reason cannot exceed 500 characters',
      'any.required': 'Escalation reason is required'
    })
  })
};

/**
 * Get Dispute Stats
 */
const getDisputeStatsSchema = {
  query: Joi.object({
    period: Joi.string().valid('today', 'week', 'month', 'year', 'all').default('month')
  })
};

module.exports = {
  getDisputesSchema,
  getDisputeDetailsSchema,
  assignDisputeSchema,
  updatePrioritySchema,
  addInternalNoteSchema,
  addMessageSchema,
  resolveDisputeSchema,
  escalateDisputeSchema,
  getDisputeStatsSchema
};
