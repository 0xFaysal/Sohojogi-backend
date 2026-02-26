/**
 * Tier Middleware
 * ===============
 * Middleware for checking shop subscription tier and feature access
 *
 * Usage:
 * - requireTier('PRO') - Requires PRO or higher plan
 * - requireFeature('advanced_analytics') - Requires specific feature
 * - checkUsageLimit('sms_per_month') - Checks and increments usage
 */

const tierService = require("../modules/shop/profile/tier/tier.service");
const ApiError = require("../utils/ApiError");

// Plan hierarchy (lower index = lower tier)
const PLAN_HIERARCHY = {
    FREE: 0,
    PRO: 1,
};

/**
 * Require minimum tier level
 * @param {string} minTier - Minimum tier required (FREE, PRO)
 * @returns {Function} Express middleware
 */
const requireTier = (minTier) => {
    return async (req, res, next) => {
        try {
            const shopId = req.shop?.id;

            if (!shopId) {
                return next(new ApiError(401, "Shop authentication required"));
            }

            const subscription =
                await tierService.getCurrentSubscription(shopId);
            const currentTier = subscription.plan_code || "FREE";

            const currentLevel = PLAN_HIERARCHY[currentTier];
            const requiredLevel = PLAN_HIERARCHY[minTier];

            if (currentLevel < requiredLevel) {
                return next(
                    new ApiError(
                        403,
                        `This feature requires ${minTier} plan or higher. Your current plan: ${currentTier}`,
                        {
                            code: "UPGRADE_REQUIRED",
                            current_plan: currentTier,
                            required_plan: minTier,
                            upgrade_url: "/api/v1/shop/subscription/plans",
                        },
                    ),
                );
            }

            // Attach subscription info to request
            req.subscription = subscription;
            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Require specific feature access
 * @param {string} featureKey - Feature key to check
 * @returns {Function} Express middleware
 */
const requireFeature = (featureKey) => {
    return async (req, res, next) => {
        try {
            const shopId = req.shop?.id;

            if (!shopId) {
                return next(new ApiError(401, "Shop authentication required"));
            }

            const access = await tierService.canAccessFeature(
                shopId,
                featureKey,
            );

            if (!access.allowed) {
                return next(
                    new ApiError(
                        403,
                        access.reason ||
                            `Feature '${featureKey}' is not available in your plan`,
                        {
                            code: "FEATURE_NOT_AVAILABLE",
                            feature: featureKey,
                            upgrade_url: "/api/v1/shop/subscription/plans",
                        },
                    ),
                );
            }

            // Attach feature access info to request
            req.featureAccess = access;
            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Check and increment usage for limited features
 * @param {string} featureKey - Feature key with usage limit
 * @param {number} amount - Amount to increment (default 1)
 * @returns {Function} Express middleware
 */
const checkUsageLimit = (featureKey, amount = 1) => {
    return async (req, res, next) => {
        try {
            const shopId = req.shop?.id;

            if (!shopId) {
                return next(new ApiError(401, "Shop authentication required"));
            }

            const access = await tierService.canAccessFeature(
                shopId,
                featureKey,
            );

            if (!access.allowed) {
                return next(
                    new ApiError(
                        403,
                        access.reason ||
                            `Usage limit reached for '${featureKey}'`,
                        {
                            code: "USAGE_LIMIT_REACHED",
                            feature: featureKey,
                            limit: access.limit,
                            used: access.used,
                            remaining: access.remaining,
                            upgrade_url: "/api/v1/shop/subscription/plans",
                        },
                    ),
                );
            }

            // Increment usage count (will be committed after request succeeds)
            req.usageToIncrement = {feature: featureKey, amount};

            // Attach usage info to request
            req.usageInfo = access;
            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Commit usage increment after successful response
 * Use this as response middleware when using checkUsageLimit
 */
const commitUsageIncrement = () => {
    return async (req, res, next) => {
        // Only increment if request was successful and we have usage to track
        if (
            req.usageToIncrement &&
            res.statusCode >= 200 &&
            res.statusCode < 300
        ) {
            try {
                const shopId = req.shop?.id;
                if (shopId) {
                    await tierService.incrementFeatureUsage(
                        shopId,
                        req.usageToIncrement.feature,
                        req.usageToIncrement.amount,
                    );
                }
            } catch (error) {
                // Log but don't fail the request
                console.error("Failed to increment usage:", error);
            }
        }
        next();
    };
};

/**
 * Check if shop is on trial
 * Attaches trial info to request
 */
const checkTrialStatus = async (req, res, next) => {
    try {
        const shopId = req.shop?.id;

        if (!shopId) {
            return next();
        }

        const subscription = await tierService.getCurrentSubscription(shopId);

        req.isOnTrial = subscription.is_on_trial;
        req.trialDaysRemaining = subscription.is_on_trial
            ? subscription.days_remaining
            : 0;
        req.subscription = subscription;

        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Warn about expiring subscription
 * Adds warning header if subscription expires soon
 */
const warnExpiringSubscription = async (req, res, next) => {
    try {
        const shopId = req.shop?.id;

        if (!shopId) {
            return next();
        }

        const subscription = await tierService.getCurrentSubscription(shopId);

        if (subscription.is_expiring_soon) {
            res.set("X-Subscription-Warning", "Your subscription expires soon");
            res.set(
                "X-Subscription-Days-Remaining",
                subscription.days_remaining.toString(),
            );
        }

        if (subscription.is_on_trial) {
            res.set("X-Trial-Active", "true");
            res.set(
                "X-Trial-Days-Remaining",
                subscription.days_remaining.toString(),
            );
        }

        if (subscription.is_in_grace_period) {
            res.set("X-Grace-Period-Active", "true");
            res.set(
                "X-Grace-Period-Warning",
                "Please renew to continue using premium features",
            );
        }

        next();
    } catch (error) {
        // Don't fail request for subscription warnings
        next();
    }
};

/**
 * Get plan-specific limits for a feature
 * Attaches limits to request for use in controllers
 */
const attachPlanLimits = async (req, res, next) => {
    try {
        const shopId = req.shop?.id;

        if (!shopId) {
            return next();
        }

        const subscription = await tierService.getCurrentSubscription(shopId);

        req.planLimits = {
            plan_code: subscription.plan_code,
            max_customers: subscription.max_customers,
            max_products: subscription.max_products,
            max_staff_accounts: subscription.max_staff_accounts,
            max_sms_per_month: subscription.max_sms_per_month,
            features: subscription.features,
        };

        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Require specific plans (exact match)
 * @param {Array<string>} allowedPlans - Array of allowed plan codes
 */
const requirePlan = (...allowedPlans) => {
    return async (req, res, next) => {
        try {
            const shopId = req.shop?.id;

            if (!shopId) {
                return next(new ApiError(401, "Shop authentication required"));
            }

            const subscription =
                await tierService.getCurrentSubscription(shopId);
            const currentPlan = subscription.plan_code || "FREE";

            if (!allowedPlans.includes(currentPlan)) {
                return next(
                    new ApiError(
                        403,
                        `This feature is only available for ${allowedPlans.join(" or ")} plans`,
                        {
                            code: "PLAN_NOT_ALLOWED",
                            current_plan: currentPlan,
                            allowed_plans: allowedPlans,
                        },
                    ),
                );
            }

            req.subscription = subscription;
            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Feature gate decorator for controllers
 * Use this to wrap controller functions with feature checks
 * @param {string} featureKey - Feature to require
 * @returns {Function} Decorator function
 */
const withFeature = (featureKey) => {
    return (controllerFn) => {
        return async (req, res, next) => {
            const shopId = req.shop?.id;

            if (!shopId) {
                return next(new ApiError(401, "Shop authentication required"));
            }

            const access = await tierService.canAccessFeature(
                shopId,
                featureKey,
            );

            if (!access.allowed) {
                return res.status(403).json({
                    success: false,
                    error: {
                        code: "FEATURE_NOT_AVAILABLE",
                        message:
                            access.reason ||
                            `Feature '${featureKey}' requires a higher plan`,
                        feature: featureKey,
                        upgrade_url: "/api/v1/shop/subscription/plans",
                    },
                });
            }

            return controllerFn(req, res, next);
        };
    };
};

module.exports = {
    requireTier,
    requireFeature,
    checkUsageLimit,
    commitUsageIncrement,
    checkTrialStatus,
    warnExpiringSubscription,
    attachPlanLimits,
    requirePlan,
    withFeature,
    PLAN_HIERARCHY,
};
