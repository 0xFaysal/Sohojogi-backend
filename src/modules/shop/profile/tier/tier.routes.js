/**
 * Tier/Subscription Routes
 * ========================
 * Express routes for shop subscription tier management
 * 
 * Base Path: /api/v1/shop/subscription
 * 
 * Features:
 * - S-TIER-001: Get available plans
 * - S-TIER-002: Get current subscription
 * - S-TIER-003: Upgrade/Downgrade plan
 * - S-TIER-004: Start trial
 * - S-TIER-005: Cancel subscription
 * - S-TIER-006: Payment history
 * - S-TIER-007: Plan history
 * - S-TIER-008: Feature access check
 */

const express = require('express');
const router = express.Router();

const tierController = require('./tier.controller');
const tierValidation = require('./tier.validation');
const { authenticateShop } = require('../../../../middlewares/shopAuth');
const validate = require('../../../../middlewares/validate');
const rateLimiter = require('../../../../middlewares/rateLimiter');

/**
 * ==========================================
 * PUBLIC ROUTES (No auth required for plans)
 * ==========================================
 */

/**
 * @route   GET /api/v1/shop/subscription/plans
 * @desc    S-TIER-001: Get all available subscription plans
 * @access  Public
 */
router.get(
  '/plans',
  rateLimiter.generalLimiter,
  tierController.getPlans
);

/**
 * @route   GET /api/v1/shop/subscription/plans/compare
 * @desc    S-TIER-001: Get plan comparison matrix
 * @access  Public
 */
router.get(
  '/plans/compare',
  rateLimiter.generalLimiter,
  tierController.getPlanComparison
);

/**
 * ==========================================
 * AUTHENTICATED ROUTES
 * ==========================================
 */

// All routes below require shop authentication
router.use(authenticateShop);

/**
 * @route   GET /api/v1/shop/subscription
 * @desc    S-TIER-002: Get current shop subscription
 * @access  Private (Shop)
 */
router.get(
  '/',
  rateLimiter.generalLimiter,
  tierController.getCurrentSubscription
);

/**
 * @route   POST /api/v1/shop/subscription/trial
 * @desc    S-TIER-004: Start a trial for PRO or ENTERPRISE
 * @access  Private (Shop)
 */
router.post(
  '/trial',
  rateLimiter.strictLimiter,
  validate(tierValidation.startTrial, 'body'),
  tierController.startTrial
);

/**
 * @route   POST /api/v1/shop/subscription/upgrade
 * @desc    S-TIER-003: Upgrade to a higher plan
 * @access  Private (Shop)
 */
router.post(
  '/upgrade',
  rateLimiter.strictLimiter,
  validate(tierValidation.upgradePlan, 'body'),
  tierController.upgradePlan
);

/**
 * @route   POST /api/v1/shop/subscription/downgrade
 * @desc    S-TIER-003: Downgrade to a lower plan
 * @access  Private (Shop)
 */
router.post(
  '/downgrade',
  rateLimiter.strictLimiter,
  validate(tierValidation.downgradePlan, 'body'),
  tierController.downgradePlan
);

/**
 * @route   POST /api/v1/shop/subscription/cancel
 * @desc    S-TIER-005: Cancel current subscription
 * @access  Private (Shop)
 */
router.post(
  '/cancel',
  rateLimiter.strictLimiter,
  validate(tierValidation.cancelSubscription, 'body'),
  tierController.cancelSubscription
);

/**
 * @route   POST /api/v1/shop/subscription/resume
 * @desc    Resume cancelled subscription (before period end)
 * @access  Private (Shop)
 */
router.post(
  '/resume',
  rateLimiter.generalLimiter,
  tierController.resumeSubscription
);

/**
 * @route   GET /api/v1/shop/subscription/usage
 * @desc    S-TIER-008: Get feature usage stats
 * @access  Private (Shop)
 */
router.get(
  '/usage',
  rateLimiter.generalLimiter,
  tierController.getFeatureUsage
);

/**
 * @route   GET /api/v1/shop/subscription/features/:featureKey
 * @desc    S-TIER-008: Check access to a specific feature
 * @access  Private (Shop)
 */
router.get(
  '/features/:featureKey',
  rateLimiter.generalLimiter,
  validate(tierValidation.featureKeyParam, 'params'),
  tierController.checkFeatureAccess
);

/**
 * @route   GET /api/v1/shop/subscription/payments
 * @desc    S-TIER-006: Get payment history
 * @access  Private (Shop)
 */
router.get(
  '/payments',
  rateLimiter.generalLimiter,
  validate(tierValidation.paginationQuery, 'query'),
  tierController.getPaymentHistory
);

/**
 * @route   GET /api/v1/shop/subscription/history
 * @desc    S-TIER-007: Get plan change history
 * @access  Private (Shop)
 */
router.get(
  '/history',
  rateLimiter.generalLimiter,
  tierController.getPlanHistory
);

/**
 * @route   PATCH /api/v1/shop/subscription/auto-renew
 * @desc    Toggle auto-renewal on/off
 * @access  Private (Shop)
 */
router.patch(
  '/auto-renew',
  rateLimiter.generalLimiter,
  validate(tierValidation.toggleAutoRenew, 'body'),
  tierController.toggleAutoRenew
);

/**
 * @route   PATCH /api/v1/shop/subscription/billing-cycle
 * @desc    Update billing cycle preference (takes effect on renewal)
 * @access  Private (Shop)
 */
router.patch(
  '/billing-cycle',
  rateLimiter.generalLimiter,
  validate(tierValidation.updateBillingCycle, 'body'),
  tierController.updateBillingCycle
);

module.exports = router;
