/**
 * Admin Settings Routes
 * =======================
 * Express routes for admin settings management
 */

const express = require('express');
const router = express.Router();
const settingsController = require('./settings.controller');
const { validate, validateParams, validateQuery } = require('../../../middlewares/validate');
const { requireSuperAdmin } = require('../../../middlewares/adminAuth');
const {
  updateSystemSettingsSchema,
  updateTierConfigSchema,
  tierTypeParamSchema,
  updatePaymentSettingsSchema,
  getAuditLogsSchema
} = require('./settings.validation');

/**
 * System Settings
 * ----------------
 */

// GET /admin/settings - Get all system settings
router.get(
  '/',
  settingsController.getSystemSettings
);

// PUT /admin/settings - Update system settings (Super Admin only)
router.put(
  '/',
  requireSuperAdmin,
  validate(updateSystemSettingsSchema),
  settingsController.updateSystemSettings
);

/**
 * Tier Configuration
 * -------------------
 */

// GET /admin/settings/tiers - Get tier configuration
router.get(
  '/tiers',
  settingsController.getTierConfiguration
);

// PUT /admin/settings/tiers/:tierType - Update tier configuration (Super Admin only)
router.put(
  '/tiers/:tierType',
  requireSuperAdmin,
  validateParams(tierTypeParamSchema),
  validate(updateTierConfigSchema),
  settingsController.updateTierConfiguration
);

/**
 * Payment Settings
 * -----------------
 */

// GET /admin/settings/payments - Get payment settings
router.get(
  '/payments',
  settingsController.getPaymentSettings
);

// PUT /admin/settings/payments - Update payment settings (Super Admin only)
router.put(
  '/payments',
  requireSuperAdmin,
  validate(updatePaymentSettingsSchema),
  settingsController.updatePaymentSettings
);

/**
 * Audit & Health
 * ---------------
 */

// GET /admin/settings/audit-logs - Get audit logs (Super Admin only)
router.get(
  '/audit-logs',
  requireSuperAdmin,
  validateQuery(getAuditLogsSchema),
  settingsController.getAuditLogs
);

// GET /admin/settings/health - Get system health status
router.get(
  '/health',
  settingsController.getSystemHealth
);

module.exports = router;
