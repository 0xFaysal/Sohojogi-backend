/**
 * Admin Audit & Security Validation Schemas
 * ==========================================
 * Joi validation schemas for audit and security endpoints
 */

const Joi = require('joi');

// Common pagination schema
const paginationSchema = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
};

// Common date range schema
const dateRangeSchema = {
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom'))
};

/**
 * A-AUD-001 & A-AUD-002: Get audit logs
 */
const getAuditLogsSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    ...dateRangeSchema,
    search: Joi.string().max(100),
    adminId: Joi.string().uuid(),
    actionType: Joi.string().valid(
      'CREATE', 'UPDATE', 'DELETE', 'VIEW', 'LOGIN', 'LOGOUT',
      'APPROVE', 'REJECT', 'SUSPEND', 'ACTIVATE', 'BAN', 'RESOLVE',
      'EXPORT', 'CONFIG', 'RESET', 'VERIFY'
    ),
    targetType: Joi.string().valid(
      'USER', 'SHOP', 'BANK', 'ADMIN', 'TRANSACTION', 'DISPUTE',
      'SETTING', 'REPORT', 'SESSION', 'BLACKLIST', 'SECURITY_ALERT',
      'LOAN', 'PAYMENT', 'CREDIT_SCORE'
    ),
    sortBy: Joi.string().valid('created_at', 'action_type', 'target_type').default('created_at')
  })
});

/**
 * Get audit log details
 */
const getAuditLogDetailsSchema = Joi.object({
  params: Joi.object({
    logId: Joi.string().required()
  })
});

/**
 * A-AUD-003: Export audit logs
 */
const exportAuditLogsSchema = Joi.object({
  query: Joi.object({
    ...dateRangeSchema,
    adminId: Joi.string().uuid(),
    actionType: Joi.string(),
    targetType: Joi.string(),
    format: Joi.string().valid('json', 'csv').default('json')
  })
});

/**
 * A-AUD-004: Get login attempts
 */
const getLoginAttemptsSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    ...dateRangeSchema,
    search: Joi.string().max(100),
    entityType: Joi.string().valid('USER', 'SHOP', 'ADMIN', 'BANK', 'STAFF'),
    success: Joi.boolean(),
    ipAddress: Joi.string().ip(),
    sortBy: Joi.string().valid('created_at', 'entity_type', 'success').default('created_at')
  })
});

/**
 * Get login attempts by IP
 */
const getLoginAttemptsByIPSchema = Joi.object({
  params: Joi.object({
    ipAddress: Joi.string().ip().required()
  })
});

/**
 * A-AUD-005: Get security alerts
 */
const getSecurityAlertsSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    ...dateRangeSchema,
    search: Joi.string().max(100),
    entityType: Joi.string().valid('USER', 'SHOP', 'ADMIN', 'BANK', 'SYSTEM'),
    alertType: Joi.string().max(30),
    severity: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    isResolved: Joi.boolean(),
    sortBy: Joi.string().valid('created_at', 'severity', 'alert_type', 'is_resolved').default('created_at')
  })
});

/**
 * Get security alert details
 */
const getSecurityAlertDetailsSchema = Joi.object({
  params: Joi.object({
    alertId: Joi.string().required()
  })
});

/**
 * Resolve security alert
 */
const resolveSecurityAlertSchema = Joi.object({
  params: Joi.object({
    alertId: Joi.string().required()
  }),
  body: Joi.object({
    resolutionNotes: Joi.string().max(1000).required(),
    notifyUser: Joi.boolean().default(false)
  })
});

/**
 * A-AUD-006: Get blacklist
 */
const getBlacklistSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    search: Joi.string().max(100),
    entityType: Joi.string().valid('USER', 'SHOP', 'IP', 'DEVICE', 'EMAIL', 'PHONE'),
    reason: Joi.string().valid(
      'FRAUD', 'ABUSE', 'SPAM', 'VIOLATION', 'SUSPICIOUS_ACTIVITY',
      'MULTIPLE_ACCOUNTS', 'PAYMENT_FRAUD', 'IDENTITY_THEFT', 'OTHER'
    ),
    isActive: Joi.boolean(),
    isPermanent: Joi.boolean(),
    sortBy: Joi.string().valid('created_at', 'entity_type', 'reason').default('created_at')
  })
});

/**
 * Add to blacklist
 */
const addToBlacklistSchema = Joi.object({
  body: Joi.object({
    entityType: Joi.string().valid('USER', 'SHOP', 'IP', 'DEVICE', 'EMAIL', 'PHONE').required(),
    entityId: Joi.string().uuid().when('entityType', {
      is: Joi.valid('USER', 'SHOP'),
      then: Joi.required()
    }),
    entityValue: Joi.string().max(255).when('entityType', {
      is: Joi.valid('EMAIL', 'PHONE', 'DEVICE'),
      then: Joi.required()
    }),
    ipAddress: Joi.string().ip().when('entityType', {
      is: 'IP',
      then: Joi.required()
    }),
    reason: Joi.string().valid(
      'FRAUD', 'ABUSE', 'SPAM', 'VIOLATION', 'SUSPICIOUS_ACTIVITY',
      'MULTIPLE_ACCOUNTS', 'PAYMENT_FRAUD', 'IDENTITY_THEFT', 'OTHER'
    ).required(),
    description: Joi.string().max(1000),
    evidence: Joi.object(),
    isPermanent: Joi.boolean().default(false),
    expiresAt: Joi.date().iso().when('isPermanent', {
      is: false,
      then: Joi.required()
    })
  })
});

/**
 * Remove from blacklist
 */
const removeFromBlacklistSchema = Joi.object({
  params: Joi.object({
    blacklistId: Joi.string().required()
  }),
  body: Joi.object({
    reason: Joi.string().max(500).required()
  })
});

/**
 * Check blacklist status
 */
const checkBlacklistStatusSchema = Joi.object({
  query: Joi.object({
    ipAddress: Joi.string().ip(),
    entityType: Joi.string().valid('USER', 'SHOP', 'BANK'),
    entityId: Joi.string().uuid()
  }).or('ipAddress', 'entityId')
});

/**
 * A-AUD-007: Get sessions
 */
const getSessionsSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    entityType: Joi.string().valid('ADMIN', 'USER', 'SHOP', 'BANK'),
    search: Joi.string().max(100),
    isActive: Joi.boolean().default(true),
    sortBy: Joi.string().valid('last_activity', 'created_at', 'expires_at').default('last_activity')
  })
});

/**
 * Kill session
 */
const killSessionSchema = Joi.object({
  params: Joi.object({
    sessionId: Joi.string().required()
  }),
  body: Joi.object({
    entityType: Joi.string().valid('ADMIN', 'USER', 'SHOP', 'BANK').required()
  })
});

/**
 * Kill all entity sessions
 */
const killAllEntitySessionsSchema = Joi.object({
  params: Joi.object({
    entityId: Joi.string().uuid().required()
  }),
  body: Joi.object({
    entityType: Joi.string().valid('ADMIN', 'USER', 'SHOP', 'BANK').required()
  })
});

/**
 * A-AUD-010: Get API access logs
 */
const getApiAccessLogsSchema = Joi.object({
  query: Joi.object({
    ...paginationSchema,
    ...dateRangeSchema,
    search: Joi.string().max(100),
    keyId: Joi.number().integer(),
    method: Joi.string().valid('GET', 'POST', 'PUT', 'PATCH', 'DELETE'),
    statusCode: Joi.number().integer().min(100).max(599),
    sortBy: Joi.string().valid('created_at', 'response_time_ms', 'status_code').default('created_at')
  })
});

module.exports = {
  getAuditLogsSchema,
  getAuditLogDetailsSchema,
  exportAuditLogsSchema,
  getLoginAttemptsSchema,
  getLoginAttemptsByIPSchema,
  getSecurityAlertsSchema,
  getSecurityAlertDetailsSchema,
  resolveSecurityAlertSchema,
  getBlacklistSchema,
  addToBlacklistSchema,
  removeFromBlacklistSchema,
  checkBlacklistStatusSchema,
  getSessionsSchema,
  killSessionSchema,
  killAllEntitySessionsSchema,
  getApiAccessLogsSchema
};
