/**
 * Admin Transaction Management Controller
 * ========================================
 * HTTP handlers for admin transaction management endpoints
 */

const transactionsService = require('./transactions.service');
const { successResponse, errorResponse } = require('../../../utils/response');

class AdminTransactionController {
  /**
   * A-TXN-001: Get paginated list of transactions
   * GET /api/v1/admin/transactions
   */
  async getTransactions(req, res) {
    try {
      const result = await transactionsService.getTransactions(req.query);
      return successResponse(res, result, 'Transactions retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-008: Get transaction statistics
   * GET /api/v1/admin/transactions/stats
   */
  async getTransactionStats(req, res) {
    try {
      const result = await transactionsService.getTransactionStats();
      return successResponse(res, result, 'Transaction statistics retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-006: Get payment history
   * GET /api/v1/admin/transactions/payments
   */
  async getPayments(req, res) {
    try {
      const result = await transactionsService.getPayments(req.query);
      return successResponse(res, result, 'Payments retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-002: Get detailed transaction information
   * GET /api/v1/admin/transactions/:transactionId
   */
  async getTransactionDetails(req, res) {
    try {
      const result = await transactionsService.getTransactionDetails(req.params.transactionId);
      return successResponse(res, result, 'Transaction details retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-003: Cancel transaction
   * POST /api/v1/admin/transactions/:transactionId/cancel
   */
  async cancelTransaction(req, res) {
    try {
      const { reason } = req.body;
      const result = await transactionsService.cancelTransaction(
        req.params.transactionId,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'Transaction cancelled successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-004: Refund transaction
   * POST /api/v1/admin/transactions/:transactionId/refund
   */
  async refundTransaction(req, res) {
    try {
      const { refundAmount, reason } = req.body;
      const result = await transactionsService.refundTransaction(
        req.params.transactionId,
        refundAmount,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'Refund processed successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-TXN-005: Adjust transaction amount
   * PATCH /api/v1/admin/transactions/:transactionId/adjust
   */
  async adjustTransaction(req, res) {
    try {
      const { newAmount, reason } = req.body;
      const result = await transactionsService.adjustTransaction(
        req.params.transactionId,
        newAmount,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'Transaction adjusted successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }
}

module.exports = new AdminTransactionController();
