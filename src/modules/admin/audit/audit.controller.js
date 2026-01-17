/**
 * Admin Audit & Security Controller
 * ==================================
 * HTTP request handlers for audit logs, security alerts, and system security
 * 
 * Features:
 * - A-AUD-001: View Audit Logs
 * - A-AUD-002: Filter Audit Logs
 * - A-AUD-003: Export Audit Logs
 * - A-AUD-004: Login Attempt Logs
 * - A-AUD-005: Security Alerts
 * - A-AUD-006: IP Whitelist/Blacklist
 * - A-AUD-007: Session Management
 * - A-AUD-008: Data Backup Status
 * - A-AUD-009: Database Health
 * - A-AUD-010: API Access Logs
 */

const auditService = require('./audit.service');
const { asyncHandler } = require('../../../utils/asyncHandler');

/**
 * A-AUD-001 & A-AUD-002: Get audit logs with filters
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const result = await auditService.getAuditLogs(req.query);
  res.json({
    success: true,
    message: 'Audit logs retrieved successfully',
    data: result
  });
});

/**
 * Get single audit log details
 */
const getAuditLogDetails = asyncHandler(async (req, res) => {
  const { logId } = req.params;
  const result = await auditService.getAuditLogDetails(logId);
  res.json({
    success: true,
    message: 'Audit log details retrieved successfully',
    data: result
  });
});

/**
 * A-AUD-003: Export audit logs
 */
const exportAuditLogs = asyncHandler(async (req, res) => {
  const result = await auditService.exportAuditLogs(req.query);
  
  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
  
  if (result.contentType === 'text/csv') {
    res.send(result.data);
  } else {
    res.json({
      success: true,
      message: 'Audit logs exported successfully',
      data: result.data,
      totalRecords: result.totalRecords
    });
  }
});

/**
 * A-AUD-004: Get login attempt logs
 */
const getLoginAttempts = asyncHandler(async (req, res) => {
  const result = await auditService.getLoginAttempts(req.query);
  res.json({
    success: true,
    message: 'Login attempts retrieved successfully',
    data: result
  });
});

/**
 * Get login attempts by IP address
 */
const getLoginAttemptsByIP = asyncHandler(async (req, res) => {
  const { ipAddress } = req.params;
  const result = await auditService.getLoginAttemptsByIP(ipAddress);
  res.json({
    success: true,
    message: 'Login attempts for IP retrieved successfully',
    data: result
  });
});

/**
 * A-AUD-005: Get security alerts
 */
const getSecurityAlerts = asyncHandler(async (req, res) => {
  const result = await auditService.getSecurityAlerts(req.query);
  res.json({
    success: true,
    message: 'Security alerts retrieved successfully',
    data: result
  });
});

/**
 * Get security alert details
 */
const getSecurityAlertDetails = asyncHandler(async (req, res) => {
  const { alertId } = req.params;
  const result = await auditService.getSecurityAlertDetails(alertId);
  res.json({
    success: true,
    message: 'Security alert details retrieved successfully',
    data: result
  });
});

/**
 * Resolve a security alert
 */
const resolveSecurityAlert = asyncHandler(async (req, res) => {
  const { alertId } = req.params;
  const result = await auditService.resolveSecurityAlert(alertId, req.body, req.admin.id);
  res.json({
    success: true,
    message: 'Security alert resolved successfully',
    data: result
  });
});

/**
 * A-AUD-006: Get blacklist entries
 */
const getBlacklist = asyncHandler(async (req, res) => {
  const result = await auditService.getBlacklist(req.query);
  res.json({
    success: true,
    message: 'Blacklist retrieved successfully',
    data: result
  });
});

/**
 * Add entry to blacklist
 */
const addToBlacklist = asyncHandler(async (req, res) => {
  const result = await auditService.addToBlacklist(req.body, req.admin.id);
  res.status(201).json({
    success: true,
    message: 'Added to blacklist successfully',
    data: result
  });
});

/**
 * Remove entry from blacklist
 */
const removeFromBlacklist = asyncHandler(async (req, res) => {
  const { blacklistId } = req.params;
  const { reason } = req.body;
  const result = await auditService.removeFromBlacklist(blacklistId, req.admin.id, reason);
  res.json({
    success: true,
    message: 'Removed from blacklist successfully',
    data: result
  });
});

/**
 * Check blacklist status
 */
const checkBlacklistStatus = asyncHandler(async (req, res) => {
  const { ipAddress, entityType, entityId } = req.query;
  const result = await auditService.checkBlacklistStatus(ipAddress, entityType, entityId);
  res.json({
    success: true,
    message: 'Blacklist status checked',
    data: result
  });
});

/**
 * A-AUD-007: Get all active sessions
 */
const getAllSessions = asyncHandler(async (req, res) => {
  const result = await auditService.getAllSessions(req.query);
  res.json({
    success: true,
    message: 'Sessions retrieved successfully',
    data: result
  });
});

/**
 * Kill a specific session
 */
const killSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { entityType } = req.body;
  const result = await auditService.killSession(sessionId, entityType, req.admin.id);
  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * Kill all sessions for an entity
 */
const killAllEntitySessions = asyncHandler(async (req, res) => {
  const { entityId } = req.params;
  const { entityType } = req.body;
  const result = await auditService.killAllEntitySessions(entityId, entityType, req.admin.id);
  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * A-AUD-008: Get backup status
 */
const getBackupStatus = asyncHandler(async (req, res) => {
  const result = await auditService.getBackupStatus();
  res.json({
    success: true,
    message: 'Backup status retrieved successfully',
    data: result
  });
});

/**
 * A-AUD-009: Get database health
 */
const getDatabaseHealth = asyncHandler(async (req, res) => {
  const result = await auditService.getDatabaseHealth();
  res.json({
    success: true,
    message: 'Database health retrieved successfully',
    data: result
  });
});

/**
 * A-AUD-010: Get API access logs
 */
const getApiAccessLogs = asyncHandler(async (req, res) => {
  const result = await auditService.getApiAccessLogs(req.query);
  res.json({
    success: true,
    message: 'API access logs retrieved successfully',
    data: result
  });
});

/**
 * Get API keys overview
 */
const getApiKeysOverview = asyncHandler(async (req, res) => {
  const result = await auditService.getApiKeysOverview();
  res.json({
    success: true,
    message: 'API keys overview retrieved successfully',
    data: result
  });
});

/**
 * Get action type statistics
 */
const getActionTypeStats = asyncHandler(async (req, res) => {
  const result = await auditService.getActionTypeStats();
  res.json({
    success: true,
    message: 'Action type stats retrieved successfully',
    data: result
  });
});

module.exports = {
  getAuditLogs,
  getAuditLogDetails,
  exportAuditLogs,
  getLoginAttempts,
  getLoginAttemptsByIP,
  getSecurityAlerts,
  getSecurityAlertDetails,
  resolveSecurityAlert,
  getBlacklist,
  addToBlacklist,
  removeFromBlacklist,
  checkBlacklistStatus,
  getAllSessions,
  killSession,
  killAllEntitySessions,
  getBackupStatus,
  getDatabaseHealth,
  getApiAccessLogs,
  getApiKeysOverview,
  getActionTypeStats
};
