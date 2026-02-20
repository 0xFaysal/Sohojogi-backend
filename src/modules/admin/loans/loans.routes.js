/**
 * Admin Loans Management Routes
 * ================================
 * All admin loan management endpoints
 *
 * Features:
 *   - List / search loans
 *   - Loan statistics dashboard
 *   - Loan detail view (EMI, repayments, disbursements)
 *   - Loan applications management
 *   - Loan products listing
 *
 * Route prefix: /api/v1/admin/loans
 */

const express = require("express");
const router = express.Router();
const loansController = require("./loans.controller");
const validate = require("../../../middlewares/validate");
const {
    authenticateAdmin,
    requireRole,
} = require("../../../middlewares/adminAuth");
const {
    getLoansSchema,
    getLoansStatsSchema,
    getLoanDetailsSchema,
    getApplicationsSchema,
    getApplicationDetailsSchema,
    updateApplicationStatusSchema,
    getProductsSchema,
    getRepaymentSchema,
    getEmiScheduleSchema,
    getDisbursementsSchema,
} = require("./loans.validation");

// All routes require admin authentication
router.use(authenticateAdmin);

// ── Statistics ───────────────────────────────────────────
router.get(
    "/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    loansController.getStats,
);

// ── Applications (before /:loanId to avoid route conflict)
router.get(
    "/applications",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getApplicationsSchema),
    loansController.getApplications,
);

router.get(
    "/applications/:applicationId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getApplicationDetailsSchema),
    loansController.getApplicationDetails,
);

router.patch(
    "/applications/:applicationId/status",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(updateApplicationStatusSchema),
    loansController.updateApplicationStatus,
);

// ── Loan Products ────────────────────────────────────────
router.get(
    "/products",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getProductsSchema),
    loansController.getProducts,
);

// ── Loans list ───────────────────────────────────────────
router.get(
    "/",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getLoansSchema),
    loansController.getLoans,
);

// ── Loan detail ──────────────────────────────────────────
router.get(
    "/:loanId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getLoanDetailsSchema),
    loansController.getLoanDetails,
);

// ── Loan repayments ──────────────────────────────────────
router.get(
    "/:loanId/repayments",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getRepaymentSchema),
    loansController.getRepayments,
);

// ── Loan EMI schedule ────────────────────────────────────
router.get(
    "/:loanId/emi-schedule",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getEmiScheduleSchema),
    loansController.getEmiSchedule,
);

// ── Loan disbursements ───────────────────────────────────
router.get(
    "/:loanId/disbursements",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getDisbursementsSchema),
    loansController.getDisbursements,
);

module.exports = router;
