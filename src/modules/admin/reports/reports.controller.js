/**
 * Admin Reports Controller
 * =========================
 * HTTP handlers for admin reporting endpoints
 */

const reportsService = require('./reports.service');
const { sendSuccess } = require('../../../utils/responseHandler');

class AdminReportsController {
  /**
   * GET /admin/reports/overview
   * Get platform overview dashboard
   */
  async getPlatformOverview(req, res, next) {
    try {
      const overview = await reportsService.getPlatformOverview();
      sendSuccess(res, overview, 'Platform overview retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/revenue
   * Get revenue report
   */
  async getRevenueReport(req, res, next) {
    try {
      const { dateFrom, dateTo, groupBy } = req.query;
      const report = await reportsService.getRevenueReport({ dateFrom, dateTo, groupBy });
      sendSuccess(res, report, 'Revenue report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/users
   * Get user growth report
   */
  async getUserGrowthReport(req, res, next) {
    try {
      const { dateFrom, dateTo, groupBy } = req.query;
      const report = await reportsService.getUserGrowthReport({ dateFrom, dateTo, groupBy });
      sendSuccess(res, report, 'User growth report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/shops
   * Get shop growth report
   */
  async getShopGrowthReport(req, res, next) {
    try {
      const { dateFrom, dateTo, groupBy } = req.query;
      const report = await reportsService.getShopGrowthReport({ dateFrom, dateTo, groupBy });
      sendSuccess(res, report, 'Shop growth report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/transactions
   * Get transaction report
   */
  async getTransactionReport(req, res, next) {
    try {
      const { dateFrom, dateTo, groupBy } = req.query;
      const report = await reportsService.getTransactionReport({ dateFrom, dateTo, groupBy });
      sendSuccess(res, report, 'Transaction report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/disputes
   * Get dispute report
   */
  async getDisputeReport(req, res, next) {
    try {
      const { dateFrom, dateTo, groupBy } = req.query;
      const report = await reportsService.getDisputeReport({ dateFrom, dateTo, groupBy });
      sendSuccess(res, report, 'Dispute report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/credit-scores
   * Get credit score report
   */
  async getCreditScoreReport(req, res, next) {
    try {
      const report = await reportsService.getCreditScoreReport();
      sendSuccess(res, report, 'Credit score report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/reports/export/:reportType
   * Export report data
   */
  async exportReport(req, res, next) {
    try {
      const { reportType } = req.params;
      const { dateFrom, dateTo, groupBy, format } = req.query;
      
      const result = await reportsService.exportReport(
        reportType,
        { dateFrom, dateTo, groupBy },
        format || 'json'
      );

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
        return res.send(result.data);
      }

      sendSuccess(res, result, 'Report exported successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminReportsController();
