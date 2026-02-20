/**
 * User Transactions Controller
 * ============================
 * HTTP handlers for user transaction operations
 */

const transactionsService = require("./transactions.service");
const {
    successResponse,
    errorResponse,
} = require("../../../utils/responseHandler");
const logger = require("../../../utils/logger");

class TransactionsController {
    /**
     * ==========================================
     * DUES MANAGEMENT
     * ==========================================
     */

    /**
     * U-TXN-001: Get Active Dues
     * GET /api/v1/user/transactions/dues/active
     */
    async getActiveDues(req, res) {
        try {
            const userId = req.user.id;
            const {
                page = 1,
                limit = 20,
                shopId,
                status,
                sortBy,
                sortOrder,
            } = req.query;
            const offset = (page - 1) * limit;

            const result = await transactionsService.getActiveDues(
                userId,
                {shopId, status, sortBy, sortOrder},
                parseInt(limit),
                offset,
            );

            return successResponse(
                res,
                {
                    dues: result.dues,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: result.total,
                        totalPages: Math.ceil(result.total / limit),
                    },
                },
                "Active dues retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getActiveDues error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-002: Transaction History
     * GET /api/v1/user/transactions/history
     */
    async getTransactionHistory(req, res) {
        try {
            const userId = req.user.id;
            const {
                page = 1,
                limit = 20,
                shopId,
                status,
                startDate,
                endDate,
                minAmount,
                maxAmount,
                sortBy,
                sortOrder,
            } = req.query;
            const offset = (page - 1) * limit;

            const result = await transactionsService.getTransactionHistory(
                userId,
                {
                    shopId,
                    status,
                    startDate,
                    endDate,
                    minAmount,
                    maxAmount,
                    sortBy,
                    sortOrder,
                },
                parseInt(limit),
                offset,
            );

            return successResponse(
                res,
                {
                    transactions: result.transactions,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: result.total,
                        totalPages: Math.ceil(result.total / limit),
                    },
                },
                "Transaction history retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getTransactionHistory error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-003: Transaction Details
     * GET /api/v1/user/transactions/dues/:dueId
     */
    async getTransactionDetails(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;

            const transaction = await transactionsService.getTransactionDetails(
                userId,
                dueId,
            );

            return successResponse(
                res,
                {transaction},
                "Transaction details retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getTransactionDetails error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-004: Approve Transaction
     * POST /api/v1/user/transactions/dues/:dueId/approve
     */
    async approveTransaction(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;

            const result = await transactionsService.approveTransaction(
                userId,
                dueId,
            );

            return successResponse(
                res,
                {
                    transaction: result,
                },
                "Transaction approved successfully",
                200,
            );
        } catch (error) {
            logger.error("Controller - approveTransaction error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-005: Reject Transaction
     * POST /api/v1/user/transactions/dues/:dueId/reject
     */
    async rejectTransaction(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;
            const {reason} = req.body;

            const result = await transactionsService.rejectTransaction(
                userId,
                dueId,
                reason,
            );

            return successResponse(
                res,
                {
                    transaction: result,
                },
                "Transaction rejected successfully",
                200,
            );
        } catch (error) {
            logger.error("Controller - rejectTransaction error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-006: Get Due Items
     * GET /api/v1/user/transactions/dues/:dueId/items
     */
    async getDueItems(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;

            const result = await transactionsService.getDueItems(userId, dueId);

            return successResponse(
                res,
                result,
                "Due items retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getDueItems error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * PAYMENTS
     * ==========================================
     */

    /**
     * U-TXN-007: Get Payment History
     * GET /api/v1/user/transactions/payments
     */
    async getPaymentHistory(req, res) {
        try {
            const userId = req.user.id;
            const {
                page = 1,
                limit = 20,
                shopId,
                status,
                paymentMethod,
                startDate,
                endDate,
                sortBy,
                sortOrder,
            } = req.query;
            const offset = (page - 1) * limit;

            const result = await transactionsService.getPaymentHistory(
                userId,
                {
                    shopId,
                    status,
                    paymentMethod,
                    startDate,
                    endDate,
                    sortBy,
                    sortOrder,
                },
                parseInt(limit),
                offset,
            );

            return successResponse(
                res,
                {
                    payments: result.payments,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: result.total,
                        totalPages: Math.ceil(result.total / limit),
                    },
                },
                "Payment history retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getPaymentHistory error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-008: Get Payment Details
     * GET /api/v1/user/transactions/payments/:paymentId
     */
    async getPaymentDetails(req, res) {
        try {
            const userId = req.user.id;
            const {paymentId} = req.params;

            const payment = await transactionsService.getPaymentDetails(
                userId,
                paymentId,
            );

            return successResponse(
                res,
                {payment},
                "Payment details retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getPaymentDetails error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-014: Mark Cash Payment
     * POST /api/v1/user/transactions/dues/:dueId/pay/cash
     */
    async markCashPayment(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;
            const {amount, notes} = req.body;

            const payment = await transactionsService.markCashPayment(
                userId,
                dueId,
                {amount, notes},
            );

            return successResponse(
                res,
                {
                    payment,
                    message: "Cash payment marked. Awaiting shop confirmation.",
                },
                "Cash payment recorded successfully",
                201,
            );
        } catch (error) {
            logger.error("Controller - markCashPayment error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-021: Process Partial Payment
     * POST /api/v1/user/transactions/dues/:dueId/pay
     */
    async processPayment(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;
            const {amount, payment_method, transaction_id} = req.body;

            // Route SSL_COMMERZ to dedicated handler
            if (payment_method === "SSL_COMMERZ") {
                const result = await transactionsService.initiateSSLPayment(
                    userId,
                    dueId,
                    amount,
                );
                return successResponse(
                    res,
                    result,
                    "SSLCommerz payment initiated",
                    201,
                );
            }

            const result = await transactionsService.processPartialPayment(
                userId,
                dueId,
                amount,
                payment_method,
                transaction_id,
            );

            return successResponse(
                res,
                {
                    payment: result.payment,
                    due: result.due,
                },
                "Payment processed successfully",
                200,
            );
        } catch (error) {
            logger.error("Controller - processPayment error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * DISPUTES
     * ==========================================
     */

    /**
     * U-TXN-011: Create Dispute
     * POST /api/v1/user/transactions/dues/:dueId/dispute
     */
    async createDispute(req, res) {
        try {
            const userId = req.user.id;
            const {dueId} = req.params;
            const disputeData = req.body;

            const dispute = await transactionsService.createDispute(
                userId,
                dueId,
                disputeData,
            );

            return successResponse(
                res,
                {
                    dispute,
                },
                "Dispute filed successfully",
                201,
            );
        } catch (error) {
            logger.error("Controller - createDispute error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * Get User Disputes List
     * GET /api/v1/user/transactions/disputes
     */
    async getUserDisputes(req, res) {
        try {
            const userId = req.user.id;
            const {page = 1, limit = 20, status, sortBy, sortOrder} = req.query;
            const offset = (page - 1) * limit;

            const result = await transactionsService.getUserDisputes(
                userId,
                {status, sortBy, sortOrder},
                parseInt(limit),
                offset,
            );

            return successResponse(
                res,
                {
                    disputes: result.disputes,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total: result.total,
                        totalPages: Math.ceil(result.total / limit),
                    },
                },
                "Disputes retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getUserDisputes error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-012: Get Dispute Details
     * GET /api/v1/user/transactions/disputes/:disputeId
     */
    async getDisputeDetails(req, res) {
        try {
            const userId = req.user.id;
            const {disputeId} = req.params;

            const dispute = await transactionsService.getDisputeDetails(
                userId,
                disputeId,
            );

            return successResponse(
                res,
                {dispute},
                "Dispute details retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getDisputeDetails error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-013: Add Dispute Message
     * POST /api/v1/user/transactions/disputes/:disputeId/messages
     */
    async addDisputeMessage(req, res) {
        try {
            const userId = req.user.id;
            const {disputeId} = req.params;
            const {message, attachments} = req.body;

            const result = await transactionsService.addDisputeMessage(
                userId,
                disputeId,
                {message, attachments},
            );

            return successResponse(
                res,
                {
                    message: result,
                },
                "Message added successfully",
                201,
            );
        } catch (error) {
            logger.error("Controller - addDisputeMessage error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * DASHBOARD & ANALYTICS
     * ==========================================
     */

    /**
     * U-TXN-015: Get Due Summary Dashboard
     * GET /api/v1/user/transactions/summary
     */
    async getDueSummary(req, res) {
        try {
            const userId = req.user.id;

            const summary = await transactionsService.getDueSummary(userId);

            return successResponse(
                res,
                summary,
                "Due summary retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getDueSummary error:", error);
            return errorResponse(res, error);
        }
    }

    /**
     * U-TXN-018: Get Transaction Analytics
     * GET /api/v1/user/transactions/analytics
     */
    async getTransactionAnalytics(req, res) {
        try {
            const userId = req.user.id;
            const {period = "6months"} = req.query;

            const analytics = await transactionsService.getTransactionAnalytics(
                userId,
                period,
            );

            return successResponse(
                res,
                analytics,
                "Analytics retrieved successfully",
            );
        } catch (error) {
            logger.error("Controller - getTransactionAnalytics error:", error);
            return errorResponse(res, error);
        }
    }
}

module.exports = new TransactionsController();
