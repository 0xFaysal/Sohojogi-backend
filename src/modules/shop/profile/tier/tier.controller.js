/**
 * Tier Controller
 * ===============
 * Express controller for shop subscription tier management
 *
 * Features:
 * - S-TIER-001: Get available plans
 * - S-TIER-002: Get current subscription
 * - S-TIER-003: Upgrade/Downgrade plan
 * - S-TIER-004: Start trial
 * - S-TIER-005: Cancel subscription
 * - S-TIER-006: Payment history
 * - S-TIER-007: Plan history
 */

const tierService = require("./tier.service");
const {asyncHandler} = require("../../../../utils/asyncHandler");

/**
 * Get all available subscription plans
 * @route GET /api/v1/shop/subscription/plans
 */
const getPlans = asyncHandler(async (req, res) => {
    const plans = await tierService.getPlans();

    res.json({
        success: true,
        message: "Subscription plans retrieved successfully",
        data: {plans},
    });
});

/**
 * Get plan comparison matrix
 * @route GET /api/v1/shop/subscription/plans/compare
 */
const getPlanComparison = asyncHandler(async (req, res) => {
    const comparison = await tierService.getPlanComparison();

    res.json({
        success: true,
        message: "Plan comparison retrieved successfully",
        data: comparison,
    });
});

/**
 * Get current shop subscription
 * @route GET /api/v1/shop/subscription
 */
const getCurrentSubscription = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const subscription = await tierService.getCurrentSubscription(shopId);

    res.json({
        success: true,
        message: "Current subscription retrieved successfully",
        data: {subscription},
    });
});

/**
 * Start a trial for a plan
 * @route POST /api/v1/shop/subscription/trial
 */
const startTrial = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {plan_code} = req.body;

    const subscription = await tierService.startTrial(shopId, plan_code);

    res.status(201).json({
        success: true,
        message: `${subscription.trial_days} day trial started for ${subscription.plan_name} plan`,
        data: {subscription},
    });
});

/**
 * Upgrade to a higher plan
 * @route POST /api/v1/shop/subscription/upgrade
 */
const upgradePlan = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {plan_code, billing_cycle, payment_info} = req.body;

    const result = await tierService.changePlan(
        shopId,
        plan_code,
        billing_cycle || "MONTHLY",
        payment_info,
    );

    res.json({
        success: true,
        message: `Successfully upgraded to ${result.plan_name || result.new_plan}`,
        data: result,
    });
});

/**
 * Downgrade to a lower plan
 * @route POST /api/v1/shop/subscription/downgrade
 */
const downgradePlan = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {plan_code, billing_cycle} = req.body;

    const result = await tierService.changePlan(
        shopId,
        plan_code,
        billing_cycle || "MONTHLY",
    );

    res.json({
        success: true,
        message: result.message || "Downgrade scheduled",
        data: result,
    });
});

/**
 * Cancel subscription
 * @route POST /api/v1/shop/subscription/cancel
 */
const cancelSubscription = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {reason, immediate} = req.body;

    const result = await tierService.cancelSubscription(
        shopId,
        reason || "No reason provided",
        immediate === true,
    );

    res.json({
        success: true,
        message: result.message,
        data: result,
    });
});

/**
 * Resume cancelled subscription (before period end)
 * @route POST /api/v1/shop/subscription/resume
 */
const resumeSubscription = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;

    // Re-enable auto_renew to resume
    const { pool: db } = require("../../../../config/database");

    await db.query(
        `
    UPDATE shop_subscriptions
    SET auto_renew = true, cancellation_reason = NULL
    WHERE shop_id = $1 AND status = 'ACTIVE'
  `,
        [shopId],
    );

    res.json({
        success: true,
        message: "Subscription resumed. Auto-renewal has been re-enabled.",
    });
});

/**
 * Check feature access
 * @route GET /api/v1/shop/subscription/features/:featureKey
 */
const checkFeatureAccess = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {featureKey} = req.params;

    const access = await tierService.canAccessFeature(shopId, featureKey);

    res.json({
        success: true,
        message: access.allowed
            ? "Feature accessible"
            : "Feature not accessible",
        data: access,
    });
});

/**
 * Get feature usage stats
 * @route GET /api/v1/shop/subscription/usage
 */
const getFeatureUsage = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;

    const subscription = await tierService.getCurrentSubscription(shopId);
    const usage = await tierService.getFeatureUsage(shopId);

    // Build usage summary with limits
    const features = subscription.features || {};
    const usageSummary = {};

    for (const [key, limit] of Object.entries(features)) {
        if (typeof limit === "number" && limit !== -1) {
            const used = usage[key]?.count || 0;
            usageSummary[key] = {
                limit,
                used,
                remaining: Math.max(0, limit - used),
                percentage: Math.round((used / limit) * 100),
            };
        }
    }

    res.json({
        success: true,
        message: "Feature usage retrieved successfully",
        data: {
            plan: subscription.plan_name,
            plan_code: subscription.plan_code,
            usage: usageSummary,
        },
    });
});

/**
 * Get payment history
 * @route GET /api/v1/shop/subscription/payments
 */
const getPaymentHistory = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {page, limit} = req.query;

    const result = await tierService.getPaymentHistory(shopId, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
    });

    res.json({
        success: true,
        message: "Payment history retrieved successfully",
        data: result,
    });
});

/**
 * Get plan change history
 * @route GET /api/v1/shop/subscription/history
 */
const getPlanHistory = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;

    const history = await tierService.getPlanHistory(shopId);

    res.json({
        success: true,
        message: "Plan history retrieved successfully",
        data: {history},
    });
});

/**
 * Toggle auto-renewal
 * @route PATCH /api/v1/shop/subscription/auto-renew
 */
const toggleAutoRenew = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {auto_renew} = req.body;

    const { pool: db } = require("../../../../config/database");

    await db.query(
        `
    UPDATE shop_subscriptions
    SET auto_renew = $2, updated_at = NOW()
    WHERE shop_id = $1 AND status IN ('ACTIVE', 'TRIAL')
  `,
        [shopId, auto_renew === true],
    );

    res.json({
        success: true,
        message: `Auto-renewal has been ${auto_renew ? "enabled" : "disabled"}`,
    });
});

/**
 * Update billing cycle preference
 * @route PATCH /api/v1/shop/subscription/billing-cycle
 */
const updateBillingCycle = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {billing_cycle} = req.body;

    if (!["MONTHLY", "YEARLY"].includes(billing_cycle)) {
        return res.status(400).json({
            success: false,
            message: "Invalid billing cycle. Must be MONTHLY or YEARLY",
        });
    }

    const { pool: db } = require("../../../../config/database");

    // This will take effect on next renewal
    await db.query(
        `
    UPDATE shop_subscriptions
    SET billing_cycle = $2, updated_at = NOW()
    WHERE shop_id = $1 AND status IN ('ACTIVE', 'TRIAL')
  `,
        [shopId, billing_cycle],
    );

    res.json({
        success: true,
        message: `Billing cycle updated to ${billing_cycle}. Changes will apply on next renewal.`,
    });
});

module.exports = {
    getPlans,
    getPlanComparison,
    getCurrentSubscription,
    startTrial,
    upgradePlan,
    downgradePlan,
    cancelSubscription,
    resumeSubscription,
    checkFeatureAccess,
    getFeatureUsage,
    getPaymentHistory,
    getPlanHistory,
    toggleAutoRenew,
    updateBillingCycle,
};
