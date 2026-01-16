/**
 * Admin Settings Controller
 * ==========================
 * HTTP handlers for admin settings endpoints
 */

const settingsService = require('./settings.service');
const { sendSuccess } = require('../../../utils/responseHandler');

class AdminSettingsController {
  /**
   * GET /admin/settings
   * Get all system settings
   */
  async getSystemSettings(req, res, next) {
    try {
      const settings = await settingsService.getSystemSettings();
      sendSuccess(res, settings, 'System settings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /admin/settings
   * Update system settings
   */
  async updateSystemSettings(req, res, next) {
    try {
      const { settings } = req.body;
      const result = await settingsService.updateSystemSettings(settings, req.admin.id);
      sendSuccess(res, result, 'System settings updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/settings/tiers
   * Get tier configuration
   */
  async getTierConfiguration(req, res, next) {
    try {
      const tiers = await settingsService.getTierConfiguration();
      sendSuccess(res, tiers, 'Tier configuration retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /admin/settings/tiers/:tierType
   * Update tier configuration
   */
  async updateTierConfiguration(req, res, next) {
    try {
      const { tierType } = req.params;
      const tier = await settingsService.updateTierConfiguration(tierType, req.body, req.admin.id);
      sendSuccess(res, tier, 'Tier configuration updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/settings/payments
   * Get payment settings
   */
  async getPaymentSettings(req, res, next) {
    try {
      const settings = await settingsService.getPaymentSettings();
      sendSuccess(res, settings, 'Payment settings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /admin/settings/payments
   * Update payment settings
   */
  async updatePaymentSettings(req, res, next) {
    try {
      const result = await settingsService.updatePaymentSettings(req.body, req.admin.id);
      sendSuccess(res, result, 'Payment settings updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/settings/audit-logs
   * Get audit logs
   */
  async getAuditLogs(req, res, next) {
    try {
      const { page, limit, adminId, action, entityType, dateFrom, dateTo, sortOrder } = req.query;
      const logs = await settingsService.getAuditLogs({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 50,
        adminId,
        action,
        entityType,
        dateFrom,
        dateTo,
        sortOrder
      });
      sendSuccess(res, logs, 'Audit logs retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/settings/health
   * Get system health status
   */
  async getSystemHealth(req, res, next) {
    try {
      const health = await settingsService.getSystemHealth();
      sendSuccess(res, health, 'System health retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminSettingsController();
