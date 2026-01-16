/**
 * Admin Audit & Security Routes
 * ==============================
 * Express routes for audit logs, security alerts, and system security management
 * 
 * Features:
 * - A-AUD-001: View Audit Logs [H] - Super Admin, Admin
 * - A-AUD-002: Filter Audit Logs [H] - Super Admin, Admin
 * - A-AUD-003: Export Audit Logs [M] - Super Admin, Admin
 * - A-AUD-004: Login Attempt Logs [H] - Super Admin, Admin
 * - A-AUD-005: Security Alerts [H] - Super Admin, Admin
 * - A-AUD-006: IP Whitelist/Blacklist [M] - Super Admin Only
 * - A-AUD-007: Session Management [M] - Super Admin Only
 * - A-AUD-008: Data Backup Status [M] - Super Admin Only
 * - A-AUD-009: Database Health [M] - Super Admin Only
 * - A-AUD-010: API Access Logs [M] - Super Admin, Admin
 * 
 * Role Access:
 * - 👑 Super Admin: Full access (all features)
 * - 👔 Admin: View audit logs, login attempts, security alerts, API logs
 * - 👁️ Moderator: No access
 */

const express = require('express');
const router = express.Router();
const auditController = require('./audit.controller');
const validate = require('../../../middlewares/validate');
const auditValidation = require('./audit.validation');
const { authenticateAdmin, requireRole, requireSuperAdmin } = require('../../../middlewares/adminAuth');

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================================
// A-AUD-001 & A-AUD-002: AUDIT LOGS
// Access: Super Admin, Admin
// ============================================

/**
 * @route   GET /api/v1/admin/audit/logs
 * @desc    Get audit logs with filters and pagination
 * @access  Super Admin, Admin
 */
router.get(
  '/logs',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getAuditLogsSchema),
  auditController.getAuditLogs
);

/**
 * @route   GET /api/v1/admin/audit/logs/stats
 * @desc    Get action type statistics
 * @access  Super Admin, Admin
 */
router.get(
  '/logs/stats',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  auditController.getActionTypeStats
);

/**
 * @route   GET /api/v1/admin/audit/logs/:logId
 * @desc    Get single audit log details
 * @access  Super Admin, Admin
 */
router.get(
  '/logs/:logId',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getAuditLogDetailsSchema),
  auditController.getAuditLogDetails
);

// ============================================
// A-AUD-003: EXPORT AUDIT LOGS
// Access: Super Admin, Admin
// ============================================

/**
 * @route   GET /api/v1/admin/audit/logs/export
 * @desc    Export audit logs (JSON/CSV)
 * @access  Super Admin, Admin
 */
router.get(
  '/export',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.exportAuditLogsSchema),
  auditController.exportAuditLogs
);

// ============================================
// A-AUD-004: LOGIN ATTEMPT LOGS
// Access: Super Admin, Admin
// ============================================

/**
 * @route   GET /api/v1/admin/audit/login-attempts
 * @desc    Get login attempt logs
 * @access  Super Admin, Admin
 */
router.get(
  '/login-attempts',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getLoginAttemptsSchema),
  auditController.getLoginAttempts
);

/**
 * @route   GET /api/v1/admin/audit/login-attempts/ip/:ipAddress
 * @desc    Get login attempts for specific IP
 * @access  Super Admin, Admin
 */
router.get(
  '/login-attempts/ip/:ipAddress',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getLoginAttemptsByIPSchema),
  auditController.getLoginAttemptsByIP
);

// ============================================
// A-AUD-005: SECURITY ALERTS
// Access: Super Admin, Admin
// ============================================

/**
 * @route   GET /api/v1/admin/audit/security-alerts
 * @desc    Get security alerts with filters
 * @access  Super Admin, Admin
 */
router.get(
  '/security-alerts',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getSecurityAlertsSchema),
  auditController.getSecurityAlerts
);

/**
 * @route   GET /api/v1/admin/audit/security-alerts/:alertId
 * @desc    Get security alert details
 * @access  Super Admin, Admin
 */
router.get(
  '/security-alerts/:alertId',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getSecurityAlertDetailsSchema),
  auditController.getSecurityAlertDetails
);

/**
 * @route   POST /api/v1/admin/audit/security-alerts/:alertId/resolve
 * @desc    Resolve a security alert
 * @access  Super Admin, Admin
 */
router.post(
  '/security-alerts/:alertId/resolve',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.resolveSecurityAlertSchema),
  auditController.resolveSecurityAlert
);

// ============================================
// A-AUD-006: BLACKLIST MANAGEMENT
// Access: Super Admin Only
// ============================================

/**
 * @route   GET /api/v1/admin/audit/blacklist
 * @desc    Get blacklist entries
 * @access  Super Admin Only
 */
router.get(
  '/blacklist',
  requireSuperAdmin,
  validate(auditValidation.getBlacklistSchema),
  auditController.getBlacklist
);

/**
 * @route   POST /api/v1/admin/audit/blacklist
 * @desc    Add entry to blacklist
 * @access  Super Admin Only
 */
router.post(
  '/blacklist',
  requireSuperAdmin,
  validate(auditValidation.addToBlacklistSchema),
  auditController.addToBlacklist
);

/**
 * @route   DELETE /api/v1/admin/audit/blacklist/:blacklistId
 * @desc    Remove entry from blacklist
 * @access  Super Admin Only
 */
router.delete(
  '/blacklist/:blacklistId',
  requireSuperAdmin,
  validate(auditValidation.removeFromBlacklistSchema),
  auditController.removeFromBlacklist
);

/**
 * @route   GET /api/v1/admin/audit/blacklist/check
 * @desc    Check if IP or entity is blacklisted
 * @access  Super Admin Only
 */
router.get(
  '/blacklist/check',
  requireSuperAdmin,
  validate(auditValidation.checkBlacklistStatusSchema),
  auditController.checkBlacklistStatus
);

// ============================================
// A-AUD-007: SESSION MANAGEMENT
// Access: Super Admin Only
// ============================================

/**
 * @route   GET /api/v1/admin/audit/sessions
 * @desc    Get all active sessions across entities
 * @access  Super Admin Only
 */
router.get(
  '/sessions',
  requireSuperAdmin,
  validate(auditValidation.getSessionsSchema),
  auditController.getAllSessions
);

/**
 * @route   DELETE /api/v1/admin/audit/sessions/:sessionId
 * @desc    Kill a specific session
 * @access  Super Admin Only
 */
router.delete(
  '/sessions/:sessionId',
  requireSuperAdmin,
  validate(auditValidation.killSessionSchema),
  auditController.killSession
);

/**
 * @route   DELETE /api/v1/admin/audit/sessions/entity/:entityId
 * @desc    Kill all sessions for an entity
 * @access  Super Admin Only
 */
router.delete(
  '/sessions/entity/:entityId',
  requireSuperAdmin,
  validate(auditValidation.killAllEntitySessionsSchema),
  auditController.killAllEntitySessions
);

// ============================================
// A-AUD-008: BACKUP STATUS
// Access: Super Admin Only
// ============================================

/**
 * @route   GET /api/v1/admin/audit/backup-status
 * @desc    Get data backup status and logs
 * @access  Super Admin Only
 */
router.get(
  '/backup-status',
  requireSuperAdmin,
  auditController.getBackupStatus
);

// ============================================
// A-AUD-009: DATABASE HEALTH
// Access: Super Admin Only
// ============================================

/**
 * @route   GET /api/v1/admin/audit/database-health
 * @desc    Get database health metrics
 * @access  Super Admin Only
 */
router.get(
  '/database-health',
  requireSuperAdmin,
  auditController.getDatabaseHealth
);

// ============================================
// A-AUD-010: API ACCESS LOGS
// Access: Super Admin, Admin
// ============================================

/**
 * @route   GET /api/v1/admin/audit/api-logs
 * @desc    Get API access logs
 * @access  Super Admin, Admin
 */
router.get(
  '/api-logs',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(auditValidation.getApiAccessLogsSchema),
  auditController.getApiAccessLogs
);

/**
 * @route   GET /api/v1/admin/audit/api-keys
 * @desc    Get API keys overview
 * @access  Super Admin, Admin
 */
router.get(
  '/api-keys',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  auditController.getApiKeysOverview
);

module.exports = router;
