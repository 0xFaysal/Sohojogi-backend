/**
 * Bank Applications Controller
 * ============================
 * Handles HTTP requests for loan application management.
 */

const applicationsService = require("./applications.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Get all applications with filters
 * GET /api/v1/bank/applications
 */
const getApplications = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        status: req.query.status,
        search: req.query.search,
        from_date: req.query.from_date,
        to_date: req.query.to_date,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
    };

    const result = await applicationsService.getApplications(bankId, filters);

    res.status(200).json(
        ApiResponse.success(result, "Applications retrieved successfully")
    );
});

/**
 * Get single application details
 * GET /api/v1/bank/applications/:id
 */
const getApplicationById = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;

    const application = await applicationsService.getApplicationById(applicationId, bankId);

    res.status(200).json(
        ApiResponse.success({ application }, "Application retrieved successfully")
    );
});

/**
 * Get user details for application (includes NID)
 * GET /api/v1/bank/applications/:id/user-details
 */
const getUserDetails = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;

    const details = await applicationsService.getUserDetails(applicationId, bankId);

    res.status(200).json(
        ApiResponse.success(details, "User details retrieved successfully")
    );
});

/**
 * Get shop details for application
 * GET /api/v1/bank/applications/:id/shop-details
 */
const getShopDetails = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;

    const details = await applicationsService.getShopDetails(applicationId, bankId);

    res.status(200).json(
        ApiResponse.success(details, "Shop details retrieved successfully")
    );
});

/**
 * Get transaction history for application user
 * GET /api/v1/bank/applications/:id/transactions
 */
const getTransactionHistory = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;
    const limit = parseInt(req.query.limit) || 20;

    const transactions = await applicationsService.getTransactionHistory(applicationId, bankId, limit);

    res.status(200).json(
        ApiResponse.success(transactions, "Transaction history retrieved successfully")
    );
});

/**
 * Get credit score history for application user
 * GET /api/v1/bank/applications/:id/credit-history
 */
const getCreditHistory = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;
    const limit = parseInt(req.query.limit) || 20;

    const history = await applicationsService.getCreditHistory(applicationId, bankId, limit);

    res.status(200).json(
        ApiResponse.success({ history }, "Credit history retrieved successfully")
    );
});

/**
 * Get complete application details (combined endpoint)
 * GET /api/v1/bank/applications/:id/full
 */
const getFullApplicationDetails = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;

    const [application, userDetails, shopDetails, transactions, creditHistory] = await Promise.all([
        applicationsService.getApplicationById(applicationId, bankId),
        applicationsService.getUserDetails(applicationId, bankId),
        applicationsService.getShopDetails(applicationId, bankId),
        applicationsService.getTransactionHistory(applicationId, bankId, 20),
        applicationsService.getCreditHistory(applicationId, bankId, 20),
    ]);

    res.status(200).json(
        ApiResponse.success({
            application,
            user: userDetails,
            shop: shopDetails,
            transactions,
            credit_history: creditHistory,
        }, "Full application details retrieved successfully")
    );
});

/**
 * Approve application
 * POST /api/v1/bank/applications/:id/approve
 */
const approveApplication = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;
    const { approved_amount, notes } = req.body;

    const application = await applicationsService.approveApplication(applicationId, bankId, {
        approved_amount,
        notes,
    });

    res.status(200).json(
        ApiResponse.success({ application }, "Application approved successfully")
    );
});

/**
 * Reject application
 * POST /api/v1/bank/applications/:id/reject
 */
const rejectApplication = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;
    const { reason } = req.body;

    const application = await applicationsService.rejectApplication(applicationId, bankId, {
        reason,
    });

    res.status(200).json(
        ApiResponse.success({ application }, "Application rejected successfully")
    );
});

/**
 * Mark application as under review
 * POST /api/v1/bank/applications/:id/review
 */
const markUnderReview = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;

    const application = await applicationsService.markUnderReview(applicationId, bankId);

    res.status(200).json(
        ApiResponse.success({ application }, "Application marked as under review")
    );
});

/**
 * Request additional documents
 * POST /api/v1/bank/applications/:id/request-documents
 */
const requestDocuments = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const applicationId = req.params.id;
    const { documents_required, message } = req.body;

    const application = await applicationsService.requestDocuments(applicationId, bankId, {
        documents_required,
        message,
    });

    res.status(200).json(
        ApiResponse.success({ application }, "Document request sent successfully")
    );
});

module.exports = {
    getApplications,
    getApplicationById,
    getUserDetails,
    getShopDetails,
    getTransactionHistory,
    getCreditHistory,
    getFullApplicationDetails,
    approveApplication,
    rejectApplication,
    markUnderReview,
    requestDocuments,
};
