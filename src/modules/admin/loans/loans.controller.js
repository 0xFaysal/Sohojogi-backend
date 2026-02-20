/**
 * Admin Loans Management Controller
 * ====================================
 * HTTP handlers for admin loan management endpoints
 */

const loansService = require("./loans.service");
const logger = require("../../../utils/logger");

class AdminLoansController {
    /** GET /admin/loans */
    async getLoans(req, res, next) {
        try {
            const result = await loansService.getLoans(req.query);
            res.json({success: true, message: "Loans retrieved", data: result});
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/stats */
    async getStats(req, res, next) {
        try {
            const result = await loansService.getStats();
            res.json({
                success: true,
                message: "Loan stats retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/:loanId */
    async getLoanDetails(req, res, next) {
        try {
            const result = await loansService.getLoanDetails(req.params.loanId);
            res.json({
                success: true,
                message: "Loan details retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/applications */
    async getApplications(req, res, next) {
        try {
            const result = await loansService.getApplications(req.query);
            res.json({
                success: true,
                message: "Applications retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/applications/:applicationId */
    async getApplicationDetails(req, res, next) {
        try {
            const result = await loansService.getApplicationDetails(
                parseInt(req.params.applicationId),
            );
            res.json({
                success: true,
                message: "Application details retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** PATCH /admin/loans/applications/:applicationId/status */
    async updateApplicationStatus(req, res, next) {
        try {
            const result = await loansService.updateApplicationStatus(
                parseInt(req.params.applicationId),
                req.body,
                req.admin.id,
            );
            res.json({
                success: true,
                message: "Application status updated",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/products */
    async getProducts(req, res, next) {
        try {
            const result = await loansService.getProducts(req.query);
            res.json({
                success: true,
                message: "Loan products retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/:loanId/repayments */
    async getRepayments(req, res, next) {
        try {
            const result = await loansService.getRepayments(
                req.params.loanId,
                req.query,
            );
            res.json({
                success: true,
                message: "Repayments retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/:loanId/emi-schedule */
    async getEmiSchedule(req, res, next) {
        try {
            const result = await loansService.getEmiSchedule(
                req.params.loanId,
                req.query,
            );
            res.json({
                success: true,
                message: "EMI schedule retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /** GET /admin/loans/:loanId/disbursements */
    async getDisbursements(req, res, next) {
        try {
            const result = await loansService.getDisbursements(
                req.params.loanId,
            );
            res.json({
                success: true,
                message: "Disbursements retrieved",
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AdminLoansController();
