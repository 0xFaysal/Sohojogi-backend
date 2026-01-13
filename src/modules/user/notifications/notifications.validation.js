/**
 * User Notifications Validation Schemas
 * =====================================
 * Joi validation schemas for notification endpoints
 */

const Joi = require('joi');

// Valid enums
const NOTIFICATION_TYPES = [
  'TRANSACTION_PENDING', 'TRANSACTION_APPROVED', 'TRANSACTION_REJECTED', 'TRANSACTION_CREATED',
  'PAYMENT_REMINDER', 'PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_OVERDUE',
  'SCORE_INCREASED', 'SCORE_DECREASED', 'TIER_UPGRADED', 'TIER_DOWNGRADED',
  'LOAN_OFFER', 'LOAN_APPROVED', 'LOAN_REJECTED', 'LOAN_PAYMENT_DUE',
  'NEW_DEVICE_LOGIN', 'PASSWORD_CHANGED', 'ACCOUNT_LOCKED', 'SUSPICIOUS_ACTIVITY',
  'WELCOME', 'PROFILE_UPDATED', 'ANNOUNCEMENT', 'PROMOTIONAL'
];

const CHANNELS = ['PUSH', 'EMAIL', 'SMS', 'IN_APP'];

const NOTIFICATION_CATEGORIES = [
  'transactions', 'payments', 'credit_score', 'loans', 'security', 'promotions', 'announcements'
];

const FREQUENCY_OPTIONS = ['daily', 'weekly', 'monthly', 'none'];

const notificationsValidation = {
  /**
   * ==========================================
   * NOTIFICATIONS LIST & DETAILS
   * ==========================================
   */

  // GET /notifications
  getNotifications: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    type: Joi.string().valid(...NOTIFICATION_TYPES),
    isRead: Joi.string().valid('true', 'false'),
    channel: Joi.string().valid(...CHANNELS),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
    sortBy: Joi.string().valid('created_at', 'is_read').default('created_at'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
  }),

  // GET /notifications/:notificationId
  getNotificationById: Joi.object({
    notificationId: Joi.number().integer().positive().required()
  }),

  /**
   * ==========================================
   * MARK AS READ
   * ==========================================
   */

  // PATCH /notifications/:notificationId/read
  markAsRead: Joi.object({
    notificationId: Joi.number().integer().positive().required()
  }),

  // PATCH /notifications/read
  markMultipleAsRead: Joi.object({
    notification_ids: Joi.array()
      .items(Joi.number().integer().positive())
      .min(1)
      .max(100)
      .required()
      .messages({
        'array.min': 'At least one notification ID is required',
        'array.max': 'Cannot mark more than 100 notifications at once'
      })
  }),

  // PATCH /notifications/read-all
  markAllAsRead: Joi.object({
    type: Joi.string().valid(...NOTIFICATION_TYPES),
    channel: Joi.string().valid(...CHANNELS)
  }),

  /**
   * ==========================================
   * DELETE NOTIFICATIONS
   * ==========================================
   */

  // DELETE /notifications/:notificationId
  deleteNotification: Joi.object({
    notificationId: Joi.number().integer().positive().required()
  }),

  // DELETE /notifications
  deleteMultipleNotifications: Joi.object({
    notification_ids: Joi.array()
      .items(Joi.number().integer().positive())
      .min(1)
      .max(100)
      .required()
  }),

  // DELETE /notifications/clear-old
  clearOldNotifications: Joi.object({
    days: Joi.number().integer().min(7).max(365).default(30)
  }),

  /**
   * ==========================================
   * PREFERENCES
   * ==========================================
   */

  // PUT /notifications/preferences
  updatePreferences: Joi.object({
    push_enabled: Joi.boolean(),
    email_enabled: Joi.boolean(),
    sms_enabled: Joi.boolean(),
    in_app_enabled: Joi.boolean(),
    categories: Joi.object().pattern(
      Joi.string().valid(...NOTIFICATION_CATEGORIES),
      Joi.object({
        push: Joi.boolean(),
        email: Joi.boolean(),
        sms: Joi.boolean(),
        in_app: Joi.boolean()
      })
    ),
    quiet_hours: Joi.object({
      enabled: Joi.boolean(),
      start: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
      end: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    }),
    frequency: Joi.object({
      payment_reminders: Joi.string().valid(...FREQUENCY_OPTIONS),
      summary_emails: Joi.string().valid(...FREQUENCY_OPTIONS)
    })
  }),

  // PATCH /notifications/preferences/category
  toggleCategoryNotification: Joi.object({
    category: Joi.string().valid(...NOTIFICATION_CATEGORIES).required()
      .messages({
        'any.only': `Category must be one of: ${NOTIFICATION_CATEGORIES.join(', ')}`
      }),
    channel: Joi.string().valid('push', 'email', 'sms', 'in_app').required()
      .messages({
        'any.only': 'Channel must be one of: push, email, sms, in_app'
      }),
    enabled: Joi.boolean().required()
  }),

  // PATCH /notifications/preferences/quiet-hours
  setQuietHours: Joi.object({
    enabled: Joi.boolean().required(),
    start_time: Joi.string()
      .pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .when('enabled', {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional()
      })
      .messages({
        'string.pattern.base': 'Start time must be in HH:MM format'
      }),
    end_time: Joi.string()
      .pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .when('enabled', {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional()
      })
      .messages({
        'string.pattern.base': 'End time must be in HH:MM format'
      })
  }),

  /**
   * ==========================================
   * REMINDERS & SECURITY
   * ==========================================
   */

  // GET /notifications/reminders
  getUpcomingReminders: Joi.object({
    days: Joi.number().integer().min(1).max(30).default(7)
  }),

  // GET /notifications/security
  getSecurityAlerts: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20)
  }),

  // PATCH /notifications/security/:alertId/acknowledge
  acknowledgeSecurityAlert: Joi.object({
    alertId: Joi.number().integer().positive().required()
  })
};

module.exports = notificationsValidation;
