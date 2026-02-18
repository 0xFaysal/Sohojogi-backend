/**
 * Admin Bank Management Routes (Simplified)
 * ==========================================
 * Routes for admin management of the platform bank
 *
 * NOTE: Single bank system. No branches, contacts, documents.
 *
 * Features:
 * - A-BNK-001: View Bank [H]
 * - A-BNK-002: Create Bank Account [H] (only one allowed)
 * - A-BNK-003: View Bank Profile [H]
 * - A-BNK-004: Edit Bank Details [M]
 * - A-BNK-005: View Bank Loan Portfolio [H]
 * - A-BNK-006: View Bank Commission [H]
 * - A-BNK-009: Suspend Bank [H]
 * - A-BNK-010: Activate Bank [M]
 * - A-BNK-011: Delete Bank [H]
 * - A-BNK-012: View Bank Activity [M]
 *
 * Role Access:
 * - Super Admin: Full access
 * - Admin: View + Edit
 * - Moderator: View only
 */

const express = require("express");
const router = express.Router();
const banksController = require("./banks.controller");
const validate = require("../../../middlewares/validate");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const {
    getBanksSchema,
    createBankSchema,
    getBankDetailsSchema,
    updateBankSchema,
    getBankLoanPortfolioSchema,
    getBankCommissionSchema,
    suspendBankSchema,
    activateBankSchema,
    deleteBankSchema,
    getBankActivitySchema,
    forceLogoutBankSchema,
    getBankStatsSchema,
} = require("./banks.validation");

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// BANK STATISTICS (Dashboard)
// ============================

/**
 * @route   GET /api/v1/admin/banks/stats
 * @desc    Get bank statistics for admin dashboard
 * @access  Super Admin, Admin, Moderator
 */
router.get(
    "/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getBankStatsSchema.query, "query"),
    banksController.getBankStats,
);

// ============================
// BANK CRUD
// ============================

/**
 * @route   GET /api/v1/admin/banks
 * @desc    A-BNK-001: Get the platform bank
 * @access  Super Admin, Admin, Moderator
 */
router.get(
    "/",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getBanksSchema.query, "query"),
    banksController.getBank,
);

/**
 * @route   POST /api/v1/admin/banks
 * @desc    A-BNK-002: Create platform bank (only one allowed)
 * @access  Super Admin only
 */
router.post(
    "/",
    requireSuperAdmin,
    validate(createBankSchema.body, "body"),
    banksController.createBank,
);

// ============================
// BANK DETAILS & MANAGEMENT
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId
 * @desc    A-BNK-003: Get detailed bank information
 * @access  Super Admin, Admin, Moderator
 */
router.get(
    "/:bankId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getBankDetailsSchema.params, "params"),
    banksController.getBankDetails,
);

/**
 * @route   PUT /api/v1/admin/banks/:bankId
 * @desc    A-BNK-004: Update bank details
 * @access  Super Admin, Admin
 */
router.put(
    "/:bankId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(updateBankSchema.params, "params"),
    validate(updateBankSchema.body, "body"),
    banksController.updateBank,
);

/**
 * @route   DELETE /api/v1/admin/banks/:bankId
 * @desc    A-BNK-011: Delete/deactivate bank
 * @access  Super Admin only
 */
router.delete(
    "/:bankId",
    requireSuperAdmin,
    validate(deleteBankSchema.params, "params"),
    validate(deleteBankSchema.body, "body"),
    banksController.deleteBank,
);

// ============================
// BANK LOAN PORTFOLIO
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/loans
 * @desc    A-BNK-005: Get bank's loan portfolio
 * @access  Super Admin, Admin, Moderator
 */
router.get(
    "/:bankId/loans",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getBankLoanPortfolioSchema.params, "params"),
    validate(getBankLoanPortfolioSchema.query, "query"),
    banksController.getBankLoanPortfolio,
);

// ============================
// BANK COMMISSION
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/commission
 * @desc    A-BNK-006: Get bank commission details
 * @access  Super Admin, Admin
 */
router.get(
    "/:bankId/commission",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(getBankCommissionSchema.params, "params"),
    validate(getBankCommissionSchema.query, "query"),
    banksController.getBankCommission,
);

// ============================
// BANK STATUS MANAGEMENT
// ============================

/**
 * @route   POST /api/v1/admin/banks/:bankId/suspend
 * @desc    A-BNK-009: Suspend bank
 * @access  Super Admin only
 */
router.post(
    "/:bankId/suspend",
    requireSuperAdmin,
    validate(suspendBankSchema.params, "params"),
    validate(suspendBankSchema.body, "body"),
    banksController.suspendBank,
);

/**
 * @route   POST /api/v1/admin/banks/:bankId/activate
 * @desc    A-BNK-010: Activate bank
 * @access  Super Admin only
 */
router.post(
    "/:bankId/activate",
    requireSuperAdmin,
    validate(activateBankSchema.params, "params"),
    validate(activateBankSchema.body, "body"),
    banksController.activateBank,
);

// ============================
// BANK ACTIVITY & SESSION
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/activity
 * @desc    A-BNK-012: Get bank activity
 * @access  Super Admin, Admin, Moderator
 */
router.get(
    "/:bankId/activity",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getBankActivitySchema.params, "params"),
    validate(getBankActivitySchema.query, "query"),
    banksController.getBankActivity,
);

/**
 * @route   POST /api/v1/admin/banks/:bankId/force-logout
 * @desc    Force logout all bank sessions
 * @access  Super Admin only
 */
router.post(
    "/:bankId/force-logout",
    requireSuperAdmin,
    validate(forceLogoutBankSchema.params, "params"),
    banksController.forceLogoutBank,
);

module.exports = router;
