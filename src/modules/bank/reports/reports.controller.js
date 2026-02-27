/**
 * Bank Reports Controller
 * =======================
 * Handles HTTP requests for report generation and download.
 */

const reportsService = require("./reports.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Get loan summary report
 * GET /api/v1/bank/reports/loan-summary
 */
const getLoanSummaryReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        from_date: req.query.from_date,
        to_date: req.query.to_date,
        status: req.query.status,
    };

    const report = await reportsService.getLoanSummaryReport(bankId, filters);

    res.status(200).json(
        ApiResponse.success(report, "Loan summary report generated successfully")
    );
});

/**
 * Get disbursement report
 * GET /api/v1/bank/reports/disbursement
 */
const getDisbursementReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        from_date: req.query.from_date,
        to_date: req.query.to_date,
        shop_id: req.query.shop_id,
    };

    const report = await reportsService.getDisbursementReport(bankId, filters);

    res.status(200).json(
        ApiResponse.success(report, "Disbursement report generated successfully")
    );
});

/**
 * Get repayment report
 * GET /api/v1/bank/reports/repayment
 */
const getRepaymentReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        from_date: req.query.from_date,
        to_date: req.query.to_date,
        user_id: req.query.user_id,
    };

    const report = await reportsService.getRepaymentReport(bankId, filters);

    res.status(200).json(
        ApiResponse.success(report, "Repayment report generated successfully")
    );
});

/**
 * Get overdue EMI report
 * GET /api/v1/bank/reports/overdue
 */
const getOverdueReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        days_overdue_min: parseInt(req.query.days_overdue_min) || undefined,
        days_overdue_max: parseInt(req.query.days_overdue_max) || undefined,
    };

    const report = await reportsService.getOverdueReport(bankId, filters);

    res.status(200).json(
        ApiResponse.success(report, "Overdue report generated successfully")
    );
});

/**
 * Get application status report
 * GET /api/v1/bank/reports/applications
 */
const getApplicationReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        from_date: req.query.from_date,
        to_date: req.query.to_date,
    };

    const report = await reportsService.getApplicationReport(bankId, filters);

    res.status(200).json(
        ApiResponse.success(report, "Application report generated successfully")
    );
});

/**
 * Generate and save PDF report
 * POST /api/v1/bank/reports/generate-pdf
 */
const generatePdfReport = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const { report_type, filters } = req.body;

    let reportData;
    switch (report_type) {
        case "loan_summary":
            reportData = await reportsService.getLoanSummaryReport(bankId, filters);
            break;
        case "disbursement":
            reportData = await reportsService.getDisbursementReport(bankId, filters);
            break;
        case "repayment":
            reportData = await reportsService.getRepaymentReport(bankId, filters);
            break;
        case "overdue":
            reportData = await reportsService.getOverdueReport(bankId, filters);
            break;
        case "applications":
            reportData = await reportsService.getApplicationReport(bankId, filters);
            break;
        default:
            return res.status(400).json({
                success: false,
                message: "Invalid report type"
            });
    }

    // Save the report metadata (PDF generation would happen client-side or via a PDF service)
    const savedReport = await reportsService.saveGeneratedReport(
        bankId,
        report_type,
        reportData
    );

    res.status(200).json(
        ApiResponse.success({
            report_id: savedReport.id,
            report_type,
            data: reportData,
        }, "Report data prepared for PDF generation")
    );
});

/**
 * Get list of generated reports
 * GET /api/v1/bank/reports/history
 */
const getReportHistory = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await reportsService.getGeneratedReports(bankId, page, limit);

    res.status(200).json(
        ApiResponse.success(result, "Report history retrieved successfully")
    );
});

module.exports = {
    getLoanSummaryReport,
    getDisbursementReport,
    getRepaymentReport,
    getOverdueReport,
    getApplicationReport,
    generatePdfReport,
    getReportHistory,
};
