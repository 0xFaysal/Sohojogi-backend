/**
 * Admin Bank Management Routes
 * =============================
 * Routes for admin management of partner banks
 * 
 * Features:
 * - A-BNK-001: View All Banks [H]
 * - A-BNK-002: Create Bank Account [H]
 * - A-BNK-003: View Bank Profile [H]
 * - A-BNK-004: Edit Bank Details [M]
 * - A-BNK-005: View Bank Loan Portfolio [H]
 * - A-BNK-006: View Bank Commission [H]
 * - A-BNK-007: Generate API Keys [M]
 * - A-BNK-008: Revoke API Keys [M]
 * - A-BNK-009: Suspend Bank [H]
 * - A-BNK-010: Activate Bank [M]
 * - A-BNK-011: Delete Bank [H]
 * - A-BNK-012: View Bank Activity [M]
 * 
 * Role Access:
 * - Super Admin: Full access (all features)
 * - Admin: View + Edit (A-BNK-001, 003, 004, 005, 006, 012)
 * - Moderator: View only (A-BNK-001, 003, 005, 012)
 */

const express = require('express');
const router = express.Router();
const banksController = require('./banks.controller');
const validate = require('../../../middlewares/validate');
const { authenticateAdmin, requireRole, requireSuperAdmin } = require('../../../middlewares/adminAuth');
const {
  getBanksSchema,
  createBankSchema,
  getBankDetailsSchema,
  updateBankSchema,
  getBankLoanPortfolioSchema,
  getBankCommissionSchema,
  generateApiKeySchema,
  revokeApiKeySchema,
  suspendBankSchema,
  activateBankSchema,
  deleteBankSchema,
  getBankActivitySchema,
  addBankBranchSchema,
  forceLogoutBankSchema,
  getBankStatsSchema,
  getBankApiKeysSchema
} = require('./banks.validation');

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
  '/stats',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getBankStatsSchema),
  banksController.getBankStats
);

// ============================
// BANK LISTING
// ============================

/**
 * @route   GET /api/v1/admin/banks
 * @desc    A-BNK-001: Get paginated list of all partner banks
 * @access  Super Admin, Admin, Moderator
 */
router.get(
  '/',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getBanksSchema),
  banksController.getBanks
);

/**
 * @route   POST /api/v1/admin/banks
 * @desc    A-BNK-002: Create/onboard new partner bank
 * @access  Super Admin only
 */
router.post(
  '/',
  requireSuperAdmin,
  validate(createBankSchema),
  banksController.createBank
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
  '/:bankId',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getBankDetailsSchema),
  banksController.getBankDetails
);

/**
 * @route   PUT /api/v1/admin/banks/:bankId
 * @desc    A-BNK-004: Update bank details
 * @access  Super Admin, Admin
 */
router.put(
  '/:bankId',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(updateBankSchema),
  banksController.updateBank
);

/**
 * @route   DELETE /api/v1/admin/banks/:bankId
 * @desc    A-BNK-011: Delete/terminate bank partnership
 * @access  Super Admin only
 */
router.delete(
  '/:bankId',
  requireSuperAdmin,
  validate(deleteBankSchema),
  banksController.deleteBank
);

// ============================
// BANK LOAN PORTFOLIO
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/loans
 * @desc    A-BNK-005: Get bank's loan portfolio on platform
 * @access  Super Admin, Admin, Moderator
 */
router.get(
  '/:bankId/loans',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getBankLoanPortfolioSchema),
  banksController.getBankLoanPortfolio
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
  '/:bankId/commission',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(getBankCommissionSchema),
  banksController.getBankCommission
);

// ============================
// BANK API KEYS
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/api-keys
 * @desc    Get bank's API keys list
 * @access  Super Admin only
 */
router.get(
  '/:bankId/api-keys',
  requireSuperAdmin,
  validate(getBankApiKeysSchema),
  banksController.getBankApiKeys
);

/**
 * @route   POST /api/v1/admin/banks/:bankId/api-keys
 * @desc    A-BNK-007: Generate new API key for bank
 * @access  Super Admin only
 */
router.post(
  '/:bankId/api-keys',
  requireSuperAdmin,
  validate(generateApiKeySchema),
  banksController.generateApiKey
);

/**
 * @route   DELETE /api/v1/admin/banks/:bankId/api-keys/:keyId
 * @desc    A-BNK-008: Revoke bank API key
 * @access  Super Admin only
 */
router.delete(
  '/:bankId/api-keys/:keyId',
  requireSuperAdmin,
  validate(revokeApiKeySchema),
  banksController.revokeApiKey
);

// ============================
// BANK STATUS MANAGEMENT
// ============================

/**
 * @route   POST /api/v1/admin/banks/:bankId/suspend
 * @desc    A-BNK-009: Suspend bank access
 * @access  Super Admin only
 */
router.post(
  '/:bankId/suspend',
  requireSuperAdmin,
  validate(suspendBankSchema),
  banksController.suspendBank
);

/**
 * @route   POST /api/v1/admin/banks/:bankId/activate
 * @desc    A-BNK-010: Activate/reactivate bank
 * @access  Super Admin only
 */
router.post(
  '/:bankId/activate',
  requireSuperAdmin,
  validate(activateBankSchema),
  banksController.activateBank
);

// ============================
// BANK ACTIVITY & SESSION
// ============================

/**
 * @route   GET /api/v1/admin/banks/:bankId/activity
 * @desc    A-BNK-012: Get bank's platform activity
 * @access  Super Admin, Admin, Moderator
 */
router.get(
  '/:bankId/activity',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getBankActivitySchema),
  banksController.getBankActivity
);

/**
 * @route   POST /api/v1/admin/banks/:bankId/force-logout
 * @desc    Force logout all bank sessions
 * @access  Super Admin only
 */
router.post(
  '/:bankId/force-logout',
  requireSuperAdmin,
  validate(forceLogoutBankSchema),
  banksController.forceLogoutBank
);

// ============================
// BANK BRANCHES
// ============================

/**
 * @route   POST /api/v1/admin/banks/:bankId/branches
 * @desc    Add new branch to bank
 * @access  Super Admin, Admin
 */
router.post(
  '/:bankId/branches',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(addBankBranchSchema),
  banksController.addBankBranch
);

module.exports = router;
