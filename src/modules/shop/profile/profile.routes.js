/**
 * Shop Profile Routes
 * ===================
 * Express routes for shop profile management
 * 
 * Base Path: /api/v1/shop/profile
 * 
 * Features:
 * - S-ACC-002: Profile Management [H]
 * - S-ACC-003: Logo/Photos [M]
 * - S-ACC-004: Business Hours [M]
 * - S-ACC-007: Contact Info [M]
 * - S-ACC-008: Bank Details [H]
 * - S-ACC-009: Subscription Management [H]
 */

const express = require('express');
const router = express.Router();

const profileController = require('./profile.controller');
const profileValidation = require('./profile.validation');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const validate = require('../../../middlewares/validate');
const rateLimiter = require('../../../middlewares/rateLimiter');

// All routes require shop authentication
router.use(authenticateShop);

/**
 * ==========================================
 * BASIC PROFILE ROUTES
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile
 * @desc    S-ACC-002: Get complete shop profile
 * @access  Private (Shop)
 */
router.get(
  '/',
  rateLimiter.generalLimiter,
  profileController.getProfile
);

/**
 * @route   PATCH /api/v1/shop/profile
 * @desc    S-ACC-002: Update basic profile info
 * @access  Private (Shop)
 */
router.patch(
  '/',
  rateLimiter.generalLimiter,
  validate(profileValidation.updateProfile, 'body'),
  profileController.updateProfile
);

/**
 * @route   GET /api/v1/shop/profile/types
 * @desc    S-ACC-005: Get available shop types/categories
 * @access  Private (Shop)
 */
router.get(
  '/types',
  rateLimiter.generalLimiter,
  profileController.getShopTypes
);

/**
 * ==========================================
 * LOGO ROUTES (S-ACC-003)
 * ==========================================
 */

/**
 * @route   POST /api/v1/shop/profile/logo
 * @desc    S-ACC-003: Upload/Update shop logo
 * @access  Private (Shop)
 */
router.post(
  '/logo',
  rateLimiter.generalLimiter,
  // Note: Add multer upload middleware here
  profileController.updateLogo
);

/**
 * @route   DELETE /api/v1/shop/profile/logo
 * @desc    S-ACC-003: Remove shop logo
 * @access  Private (Shop)
 */
router.delete(
  '/logo',
  rateLimiter.generalLimiter,
  profileController.removeLogo
);

/**
 * ==========================================
 * ADDRESS ROUTES (S-ACC-007)
 * ==========================================
 */

/**
 * @route   PUT /api/v1/shop/profile/address
 * @desc    S-ACC-007: Update shop address
 * @access  Private (Shop)
 */
router.put(
  '/address',
  rateLimiter.generalLimiter,
  validate(profileValidation.updateAddress, 'body'),
  profileController.updateAddress
);

/**
 * ==========================================
 * SETTINGS ROUTES
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile/settings
 * @desc    Get shop settings
 * @access  Private (Shop)
 */
router.get(
  '/settings',
  rateLimiter.generalLimiter,
  profileController.getSettings
);

/**
 * @route   PUT /api/v1/shop/profile/settings
 * @desc    Update shop settings
 * @access  Private (Shop)
 */
router.put(
  '/settings',
  rateLimiter.generalLimiter,
  validate(profileValidation.updateSettings, 'body'),
  profileController.updateSettings
);

/**
 * ==========================================
 * WORKING HOURS ROUTES (S-ACC-004)
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile/hours
 * @desc    S-ACC-004: Get working hours
 * @access  Private (Shop)
 */
router.get(
  '/hours',
  rateLimiter.generalLimiter,
  profileController.getWorkingHours
);

/**
 * @route   PUT /api/v1/shop/profile/hours
 * @desc    S-ACC-004: Update working hours
 * @access  Private (Shop)
 */
router.put(
  '/hours',
  rateLimiter.generalLimiter,
  validate(profileValidation.updateWorkingHours, 'body'),
  profileController.updateWorkingHours
);

/**
 * ==========================================
 * BANK ACCOUNT ROUTES (S-ACC-008)
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile/bank-accounts
 * @desc    S-ACC-008: Get all bank accounts
 * @access  Private (Shop)
 */
router.get(
  '/bank-accounts',
  rateLimiter.generalLimiter,
  profileController.getBankAccounts
);

/**
 * @route   POST /api/v1/shop/profile/bank-accounts
 * @desc    S-ACC-008: Add new bank account
 * @access  Private (Shop)
 */
router.post(
  '/bank-accounts',
  rateLimiter.strictLimiter,
  validate(profileValidation.addBankAccount, 'body'),
  profileController.addBankAccount
);

/**
 * @route   PUT /api/v1/shop/profile/bank-accounts/:accountId
 * @desc    S-ACC-008: Update bank account
 * @access  Private (Shop)
 */
router.put(
  '/bank-accounts/:accountId',
  rateLimiter.generalLimiter,
  validate(profileValidation.accountIdParam, 'params'),
  validate(profileValidation.updateBankAccount, 'body'),
  profileController.updateBankAccount
);

/**
 * @route   DELETE /api/v1/shop/profile/bank-accounts/:accountId
 * @desc    S-ACC-008: Delete bank account
 * @access  Private (Shop)
 */
router.delete(
  '/bank-accounts/:accountId',
  rateLimiter.strictLimiter,
  validate(profileValidation.accountIdParam, 'params'),
  profileController.deleteBankAccount
);

/**
 * @route   PATCH /api/v1/shop/profile/bank-accounts/:accountId/primary
 * @desc    S-ACC-008: Set bank account as primary
 * @access  Private (Shop)
 */
router.patch(
  '/bank-accounts/:accountId/primary',
  rateLimiter.generalLimiter,
  validate(profileValidation.accountIdParam, 'params'),
  profileController.setPrimaryBankAccount
);

/**
 * ==========================================
 * SUBSCRIPTION ROUTES (S-ACC-009)
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile/subscription
 * @desc    S-ACC-009: Get current subscription
 * @access  Private (Shop)
 */
router.get(
  '/subscription',
  rateLimiter.generalLimiter,
  profileController.getSubscription
);

/**
 * @route   GET /api/v1/shop/profile/subscription/plans
 * @desc    S-ACC-009: Get available subscription plans
 * @access  Private (Shop)
 */
router.get(
  '/subscription/plans',
  rateLimiter.generalLimiter,
  profileController.getSubscriptionPlans
);

/**
 * ==========================================
 * DOCUMENTS ROUTES
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/profile/documents
 * @desc    Get shop documents
 * @access  Private (Shop)
 */
router.get(
  '/documents',
  rateLimiter.generalLimiter,
  profileController.getDocuments
);

module.exports = router;
