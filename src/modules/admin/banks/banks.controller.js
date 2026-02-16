/**
 * Admin Bank Management Controller (Simplified)
 * ===============================================
 * HTTP handlers for admin bank management endpoints
 * 
 * NOTE: Single bank system. No branches, contacts, documents, API keys.
 */

const banksService = require('./banks.service');
const logger = require('../../../utils/logger');

class AdminBankController {
  /**
   * A-BNK-001: Get the platform bank
   * GET /api/v1/admin/banks
   */
  async getBank(req, res, next) {
    try {
      const result = await banksService.getBank();
      res.json({
        success: true,
        message: 'Bank retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get bank statistics for dashboard
   * GET /api/v1/admin/banks/stats
   */
  async getBankStats(req, res, next) {
    try {
      const stats = await banksService.getBankStats();
      res.json({
        success: true,
        message: 'Bank statistics retrieved successfully',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-002: Create the platform bank
   * POST /api/v1/admin/banks
   */
  async createBank(req, res, next) {
    try {
      const result = await banksService.createBank(
        { ...req.body, ipAddress: req.ip },
        req.admin.id
      );
      res.status(201).json({
        success: true,
        message: 'Bank created successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-003: Get bank details
   * GET /api/v1/admin/banks/:bankId
   */
  async getBankDetails(req, res, next) {
    try {
      const result = await banksService.getBankDetails(req.params.bankId);
      res.json({
        success: true,
        message: 'Bank details retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-004: Update bank details
   * PUT /api/v1/admin/banks/:bankId
   */
  async updateBank(req, res, next) {
    try {
      const result = await banksService.updateBank(
        req.params.bankId,
        { ...req.body, ipAddress: req.ip },
        req.admin.id
      );
      res.json({
        success: true,
        message: 'Bank updated successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-005: Get bank loan portfolio
   * GET /api/v1/admin/banks/:bankId/loans
   */
  async getBankLoanPortfolio(req, res, next) {
    try {
      const result = await banksService.getBankLoanPortfolio(
        req.params.bankId,
        req.query
      );
      res.json({
        success: true,
        message: 'Bank loan portfolio retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-006: Get bank commission details
   * GET /api/v1/admin/banks/:bankId/commission
   */
  async getBankCommission(req, res, next) {
    try {
      const result = await banksService.getBankCommission(
        req.params.bankId,
        req.query
      );
      res.json({
        success: true,
        message: 'Bank commission details retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-009: Suspend bank
   * POST /api/v1/admin/banks/:bankId/suspend
   */
  async suspendBank(req, res, next) {
    try {
      const result = await banksService.suspendBank(
        req.params.bankId,
        { ...req.body, ipAddress: req.ip },
        req.admin.id
      );
      res.json({
        success: true,
        message: 'Bank suspended successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-010: Activate bank
   * POST /api/v1/admin/banks/:bankId/activate
   */
  async activateBank(req, res, next) {
    try {
      const result = await banksService.activateBank(
        req.params.bankId,
        { ...req.body, ipAddress: req.ip },
        req.admin.id
      );
      res.json({
        success: true,
        message: 'Bank activated successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-011: Delete bank
   * DELETE /api/v1/admin/banks/:bankId
   */
  async deleteBank(req, res, next) {
    try {
      const result = await banksService.deleteBank(
        req.params.bankId,
        { ...req.body, ipAddress: req.ip },
        req.admin.id
      );
      res.json({
        success: true,
        message: 'Bank deleted successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * A-BNK-012: Get bank activity
   * GET /api/v1/admin/banks/:bankId/activity
   */
  async getBankActivity(req, res, next) {
    try {
      const result = await banksService.getBankActivity(
        req.params.bankId,
        req.query
      );
      res.json({
        success: true,
        message: 'Bank activity retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Force logout bank
   * POST /api/v1/admin/banks/:bankId/force-logout
   */
  async forceLogoutBank(req, res, next) {
    try {
      const result = await banksService.forceLogoutBank(
        req.params.bankId,
        req.admin.id
      );
      res.json({
        success: true,
        message: 'Bank force logged out successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminBankController();
