/**
 * Tier Service
 * ============
 * Business logic for shop subscription tier management
 *
 * Features:
 * - S-TIER-001: Get available plans
 * - S-TIER-002: Get current subscription
 * - S-TIER-003: Upgrade/Downgrade plan
 * - S-TIER-004: Start trial
 * - S-TIER-005: Cancel subscription
 * - S-TIER-006: Check feature access
 * - S-TIER-007: Track feature usage
 * - S-TIER-008: Payment processing
 * - S-TIER-009: Billing history
 */

const {db, pool} = require("../../../../config/database");
const ApiError = require("../../../../utils/ApiError");

// Plan codes in order of tier level
const PLAN_ORDER = ["FREE", "PRO", "ENTERPRISE"];

// Feature keys that have usage limits
const USAGE_LIMITED_FEATURES = {
    sms: "sms_per_month",
    api_calls: "api_calls_per_month",
    exports: "exports_per_month",
    staff_accounts: "staff_accounts",
};

class TierService {
    /**
     * Get all available subscription plans
     * @returns {Array} List of plans with pricing and features
     */
    async getPlans() {
        const query = `
      SELECT 
        id,
        plan_name,
        plan_code,
        price_monthly,
        price_yearly,
        max_customers,
        max_products,
        max_staff_accounts,
        max_sms_per_month,
        has_advanced_analytics,
        has_api_access,
        has_export_feature,
        has_multi_branch,
        has_bulk_operations,
        has_custom_reports,
        has_dedicated_support,
        priority_level,
        description,
        popular,
        badge_color,
        badge_text,
        trial_days,
        features,
        CASE 
          WHEN price_yearly IS NOT NULL AND price_yearly > 0
          THEN ROUND((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100, 0)
          ELSE 0
        END as yearly_savings_percent
      FROM subscription_plans
      WHERE is_active = true
      ORDER BY price_monthly ASC
    `;

        const result = await db.result(query);
        return result.rows;
    }

    /**
     * Get a specific plan by code
     * @param {string} planCode - Plan code (FREE, PRO, ENTERPRISE)
     * @returns {Object} Plan details
     */
    async getPlanByCode(planCode) {
        const query = `
      SELECT * FROM subscription_plans
      WHERE plan_code = $1 AND is_active = true
    `;

        const result = await db.result(query, [planCode.toUpperCase()]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Plan not found");
        }

        return result.rows[0];
    }

    /**
     * Get shop's current subscription with full details
     * @param {string} shopId - Shop UUID
     * @returns {Object} Current subscription
     */
    async getCurrentSubscription(shopId) {
        const query = `
      SELECT 
        ss.id,
        ss.status,
        ss.start_date,
        ss.end_date,
        ss.trial_end_date,
        ss.billing_cycle,
        ss.auto_renew,
        ss.payment_method,
        ss.cancelled_at,
        ss.cancellation_reason,
        ss.last_payment_date,
        ss.next_billing_date,
        ss.grace_period_end,
        sp.id as plan_id,
        sp.plan_name,
        sp.plan_code,
        sp.price_monthly,
        sp.price_yearly,
        sp.max_customers,
        sp.max_products,
        sp.max_staff_accounts,
        sp.max_sms_per_month,
        sp.features,
        sp.has_advanced_analytics,
        sp.has_api_access,
        sp.has_export_feature,
        sp.has_multi_branch,
        sp.has_bulk_operations,
        sp.has_custom_reports,
        sp.has_dedicated_support,
        sp.badge_color,
        sp.badge_text,
        CASE 
          WHEN ss.status = 'TRIAL' THEN ss.trial_end_date
          ELSE ss.end_date
        END as current_period_end,
        ss.created_at,
        ss.updated_at
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE ss.shop_id = $1
      ORDER BY ss.created_at DESC
      LIMIT 1
    `;

        const result = await db.result(query, [shopId]);

        if (result.rows.length === 0) {
            // No subscription - return FREE plan info
            return this.createFreeSubscription(shopId);
        }

        const subscription = result.rows[0];

        // Calculate days remaining
        const endDate = new Date(subscription.current_period_end);
        const now = new Date();
        const daysRemaining = Math.ceil(
            (endDate - now) / (1000 * 60 * 60 * 24),
        );

        // Get usage stats
        const usage = await this.getFeatureUsage(shopId);

        return {
            ...subscription,
            days_remaining: Math.max(0, daysRemaining),
            is_expiring_soon: daysRemaining <= 7 && daysRemaining > 0,
            is_on_trial: subscription.status === "TRIAL",
            is_in_grace_period: subscription.status === "GRACE",
            usage,
        };
    }

    /**
     * Create free subscription for a shop
     * @param {string} shopId - Shop UUID
     * @returns {Object} Free subscription details
     */
    async createFreeSubscription(shopId) {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Get FREE plan
            const planQuery = `SELECT * FROM subscription_plans WHERE plan_code = 'FREE' LIMIT 1`;
            const planResult = await client.query(planQuery);

            if (planResult.rows.length === 0) {
                throw new ApiError(500, "Free plan not configured");
            }

            const freePlan = planResult.rows[0];

            // Create subscription
            const insertQuery = `
        INSERT INTO shop_subscriptions (
          shop_id, plan_id, billing_cycle, start_date, end_date, status, auto_renew
        ) VALUES (
          $1, $2, 'MONTHLY', CURRENT_DATE, '2099-12-31', 'ACTIVE', false
        )
        RETURNING *
      `;

            const subResult = await client.query(insertQuery, [
                shopId,
                freePlan.id,
            ]);

            // Log the initial subscription
            await client.query(
                `
        INSERT INTO tier_upgrade_history (shop_id, to_plan_id, change_type, effective_date, initiated_by)
        VALUES ($1, $2, 'INITIAL', CURRENT_DATE, 'SYSTEM')
      `,
                [shopId, freePlan.id],
            );

            await client.query("COMMIT");

            return {
                ...subResult.rows[0],
                plan_name: freePlan.plan_name,
                plan_code: freePlan.plan_code,
                features: freePlan.features,
                days_remaining: null,
                is_expiring_soon: false,
                is_on_trial: false,
                usage: {},
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Start a trial for a plan
     * @param {string} shopId - Shop UUID
     * @param {string} planCode - Plan to trial (PRO or ENTERPRISE)
     * @returns {Object} Trial subscription
     */
    async startTrial(shopId, planCode) {
        if (planCode === "FREE") {
            throw new ApiError(400, "Cannot start trial for FREE plan");
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Check if shop has used a trial before
            const trialCheckQuery = `
        SELECT COUNT(*) as trial_count
        FROM tier_upgrade_history
        WHERE shop_id = $1 AND change_type = 'TRIAL_START'
      `;
            const trialCheck = await client.query(trialCheckQuery, [shopId]);

            if (parseInt(trialCheck.rows[0].trial_count) > 0) {
                throw new ApiError(
                    400,
                    "Trial already used. You can only use one trial per shop.",
                );
            }

            // Get the plan
            const plan = await this.getPlanByCode(planCode);

            if (plan.trial_days === 0) {
                throw new ApiError(
                    400,
                    "This plan does not offer a trial period",
                );
            }

            // Cancel any existing active subscription
            await client.query(
                `
        UPDATE shop_subscriptions 
        SET status = 'CANCELLED', cancelled_at = NOW(), cancellation_reason = 'Upgraded to trial'
        WHERE shop_id = $1 AND status IN ('ACTIVE', 'TRIAL')
      `,
                [shopId],
            );

            // Create trial subscription
            const trialEndDate = new Date();
            trialEndDate.setDate(trialEndDate.getDate() + plan.trial_days);

            const insertQuery = `
        INSERT INTO shop_subscriptions (
          shop_id, plan_id, billing_cycle, start_date, end_date, trial_end_date, status, auto_renew
        ) VALUES (
          $1, $2, 'MONTHLY', CURRENT_DATE, $3, $3, 'TRIAL', true
        )
        RETURNING *
      `;

            const subResult = await client.query(insertQuery, [
                shopId,
                plan.id,
                trialEndDate.toISOString().split("T")[0],
            ]);

            // Log the trial start
            await client.query(
                `
        INSERT INTO tier_upgrade_history (
          shop_id, to_plan_id, change_type, effective_date, reason, initiated_by
        )
        VALUES ($1, $2, 'TRIAL_START', CURRENT_DATE, $3, 'SHOP')
      `,
                [shopId, plan.id, `Started ${plan.trial_days} day trial`],
            );

            await client.query("COMMIT");

            return {
                ...subResult.rows[0],
                plan_name: plan.plan_name,
                plan_code: plan.plan_code,
                features: plan.features,
                trial_days: plan.trial_days,
                trial_ends_at: trialEndDate,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Upgrade or downgrade subscription
     * @param {string} shopId - Shop UUID
     * @param {string} newPlanCode - New plan code
     * @param {string} billingCycle - MONTHLY or YEARLY
     * @param {Object} paymentInfo - Payment details (for upgrade)
     * @returns {Object} New subscription
     */
    async changePlan(
        shopId,
        newPlanCode,
        billingCycle = "MONTHLY",
        paymentInfo = null,
    ) {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Get current subscription
            const currentSub = await this.getCurrentSubscription(shopId);
            const newPlan = await this.getPlanByCode(newPlanCode);

            // Determine if upgrade or downgrade
            const currentPlanIndex = PLAN_ORDER.indexOf(
                currentSub.plan_code || "FREE",
            );
            const newPlanIndex = PLAN_ORDER.indexOf(newPlanCode);
            const changeType =
                newPlanIndex > currentPlanIndex ? "UPGRADE" : "DOWNGRADE";

            // Calculate prorate amount for upgrades
            let prorateAmount = 0;
            if (changeType === "UPGRADE" && currentSub.id) {
                prorateAmount = this.calculateProrate(
                    currentSub,
                    newPlan,
                    billingCycle,
                );
            }

            // For downgrades, change takes effect at end of current period
            const effectiveDate =
                changeType === "DOWNGRADE"
                    ? currentSub.current_period_end
                    : new Date();

            // Calculate end date
            const endDate = new Date(effectiveDate);
            if (billingCycle === "YEARLY") {
                endDate.setFullYear(endDate.getFullYear() + 1);
            } else {
                endDate.setMonth(endDate.getMonth() + 1);
            }

            // Update or cancel current subscription
            if (currentSub.id) {
                if (changeType === "UPGRADE") {
                    await client.query(
                        `
            UPDATE shop_subscriptions 
            SET status = 'CANCELLED', cancelled_at = NOW(), cancellation_reason = 'Upgraded to ${newPlanCode}'
            WHERE id = $1
          `,
                        [currentSub.id],
                    );
                } else {
                    // For downgrade, mark for scheduled change
                    await client.query(
                        `
            UPDATE shop_subscriptions 
            SET auto_renew = false, cancellation_reason = 'Scheduled downgrade to ${newPlanCode}'
            WHERE id = $1
          `,
                        [currentSub.id],
                    );
                }
            }

            // Create new subscription (for upgrades, or scheduled for downgrades)
            if (changeType === "UPGRADE") {
                const price =
                    billingCycle === "YEARLY"
                        ? newPlan.price_yearly
                        : newPlan.price_monthly;
                const totalAmount = price + prorateAmount;

                // Create subscription
                const insertQuery = `
          INSERT INTO shop_subscriptions (
            shop_id, plan_id, billing_cycle, start_date, end_date, 
            status, auto_renew, payment_method, next_billing_date
          ) VALUES (
            $1, $2, $3, CURRENT_DATE, $4, 'ACTIVE', true, $5, $4
          )
          RETURNING *
        `;

                const subResult = await client.query(insertQuery, [
                    shopId,
                    newPlan.id,
                    billingCycle,
                    endDate.toISOString().split("T")[0],
                    paymentInfo?.method || "PENDING",
                ]);

                // Record payment if provided
                if (paymentInfo) {
                    await client.query(
                        `
            INSERT INTO subscription_payments (
              subscription_id, shop_id, plan_id, amount, payment_method,
              payment_gateway, transaction_id, status, billing_cycle,
              period_start, period_end, paid_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7, 'COMPLETED', $8, CURRENT_DATE, $9, NOW()
            )
          `,
                        [
                            subResult.rows[0].id,
                            shopId,
                            newPlan.id,
                            totalAmount,
                            paymentInfo.method,
                            paymentInfo.gateway,
                            paymentInfo.transactionId,
                            billingCycle,
                            endDate.toISOString().split("T")[0],
                        ],
                    );
                }

                // Log the change
                await client.query(
                    `
          INSERT INTO tier_upgrade_history (
            shop_id, from_plan_id, to_plan_id, change_type, prorate_amount,
            effective_date, reason, initiated_by
          )
          VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, $6, 'SHOP')
        `,
                    [
                        shopId,
                        currentSub.plan_id || null,
                        newPlan.id,
                        changeType,
                        prorateAmount,
                        `Changed from ${currentSub.plan_code || "FREE"} to ${newPlanCode}`,
                    ],
                );

                await client.query("COMMIT");

                return {
                    ...subResult.rows[0],
                    plan_name: newPlan.plan_name,
                    plan_code: newPlan.plan_code,
                    features: newPlan.features,
                    prorate_amount: prorateAmount,
                    total_charged: totalAmount,
                    change_type: changeType,
                };
            } else {
                // Downgrade - create scheduled subscription
                const insertQuery = `
          INSERT INTO shop_subscriptions (
            shop_id, plan_id, billing_cycle, start_date, end_date,
            status, auto_renew
          ) VALUES (
            $1, $2, $3, $4, $5, 'SCHEDULED', true
          )
          RETURNING *
        `;

                const newEndDate = new Date(effectiveDate);
                if (billingCycle === "YEARLY") {
                    newEndDate.setFullYear(newEndDate.getFullYear() + 1);
                } else {
                    newEndDate.setMonth(newEndDate.getMonth() + 1);
                }

                await client.query(insertQuery, [
                    shopId,
                    newPlan.id,
                    billingCycle,
                    effectiveDate,
                    newEndDate.toISOString().split("T")[0],
                ]);

                // Log the scheduled change
                await client.query(
                    `
          INSERT INTO tier_upgrade_history (
            shop_id, from_plan_id, to_plan_id, change_type,
            effective_date, reason, initiated_by
          )
          VALUES ($1, $2, $3, $4, $5, $6, 'SHOP')
        `,
                    [
                        shopId,
                        currentSub.plan_id,
                        newPlan.id,
                        "DOWNGRADE",
                        effectiveDate,
                        `Scheduled downgrade from ${currentSub.plan_code} to ${newPlanCode}`,
                    ],
                );

                await client.query("COMMIT");

                return {
                    message: "Downgrade scheduled",
                    current_plan: currentSub.plan_code,
                    new_plan: newPlanCode,
                    effective_date: effectiveDate,
                    current_period_end: currentSub.current_period_end,
                };
            }
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Cancel subscription
     * @param {string} shopId - Shop UUID
     * @param {string} reason - Cancellation reason
     * @param {boolean} immediate - Cancel immediately or at period end
     * @returns {Object} Updated subscription
     */
    async cancelSubscription(shopId, reason, immediate = false) {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const currentSub = await this.getCurrentSubscription(shopId);

            if (!currentSub.id || currentSub.plan_code === "FREE") {
                throw new ApiError(
                    400,
                    "No active paid subscription to cancel",
                );
            }

            if (immediate) {
                // Cancel immediately and switch to FREE
                await client.query(
                    `
          UPDATE shop_subscriptions 
          SET status = 'CANCELLED', cancelled_at = NOW(), cancellation_reason = $2, auto_renew = false
          WHERE id = $1
        `,
                    [currentSub.id, reason],
                );

                // Create free subscription
                const freePlan = await this.getPlanByCode("FREE");
                await client.query(
                    `
          INSERT INTO shop_subscriptions (
            shop_id, plan_id, billing_cycle, start_date, end_date, status, auto_renew
          ) VALUES (
            $1, $2, 'MONTHLY', CURRENT_DATE, '2099-12-31', 'ACTIVE', false
          )
        `,
                    [shopId, freePlan.id],
                );
            } else {
                // Cancel at period end
                await client.query(
                    `
          UPDATE shop_subscriptions 
          SET auto_renew = false, cancellation_reason = $2
          WHERE id = $1
        `,
                    [currentSub.id, reason],
                );
            }

            // Log the cancellation
            await client.query(
                `
        INSERT INTO tier_upgrade_history (
          shop_id, from_plan_id, to_plan_id, change_type,
          effective_date, reason, initiated_by
        )
        SELECT 
          $1, 
          sp_from.id,
          sp_to.id,
          'DOWNGRADE',
          $3,
          $4,
          'SHOP'
        FROM subscription_plans sp_from, subscription_plans sp_to
        WHERE sp_from.id = $2 AND sp_to.plan_code = 'FREE'
      `,
                [
                    shopId,
                    currentSub.plan_id,
                    immediate ? new Date() : currentSub.current_period_end,
                    `Cancelled: ${reason}`,
                ],
            );

            await client.query("COMMIT");

            return {
                message: immediate
                    ? "Subscription cancelled immediately. Switched to FREE plan."
                    : "Subscription will be cancelled at the end of the current billing period.",
                effective_date: immediate
                    ? new Date()
                    : currentSub.current_period_end,
                days_remaining: immediate ? 0 : currentSub.days_remaining,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Check if shop can access a specific feature
     * @param {string} shopId - Shop UUID
     * @param {string} featureKey - Feature to check
     * @returns {Object} Access status with limit info
     */
    async canAccessFeature(shopId, featureKey) {
        const subscription = await this.getCurrentSubscription(shopId);
        const features = subscription.features || {};

        // Check if feature exists in plan
        if (features[featureKey] === undefined) {
            return {
                allowed: false,
                reason: "Feature not available in your plan",
            };
        }

        // Boolean features
        if (typeof features[featureKey] === "boolean") {
            return {
                allowed: features[featureKey],
                reason: features[featureKey]
                    ? null
                    : "Feature not included in your plan",
            };
        }

        // Numeric limits (check usage)
        if (typeof features[featureKey] === "number") {
            const limit = features[featureKey];

            // -1 means unlimited
            if (limit === -1) {
                return {allowed: true, limit: "unlimited", used: null};
            }

            // Check current usage
            const usage = await this.getFeatureUsageCount(shopId, featureKey);

            return {
                allowed: usage < limit,
                limit,
                used: usage,
                remaining: Math.max(0, limit - usage),
                reason:
                    usage >= limit ? `Monthly limit of ${limit} reached` : null,
            };
        }

        return {allowed: true};
    }

    /**
     * Increment feature usage count
     * @param {string} shopId - Shop UUID
     * @param {string} featureKey - Feature key
     * @param {number} amount - Amount to increment (default 1)
     * @returns {Object} Updated usage
     */
    async incrementFeatureUsage(shopId, featureKey, amount = 1) {
        const query = `
      INSERT INTO tier_feature_usage (shop_id, feature_key, usage_count, usage_limit)
      VALUES ($1, $2, $3, NULL)
      ON CONFLICT (shop_id, feature_key)
      DO UPDATE SET 
        usage_count = tier_feature_usage.usage_count + $3,
        updated_at = NOW()
      RETURNING *
    `;

        const result = await db.result(query, [shopId, featureKey, amount]);
        return result.rows[0];
    }

    /**
     * Get feature usage count
     * @param {string} shopId - Shop UUID
     * @param {string} featureKey - Feature key
     * @returns {number} Current usage count
     */
    async getFeatureUsageCount(shopId, featureKey) {
        // Check if reset is needed
        await this.resetUsageIfNeeded(shopId, featureKey);

        const query = `
      SELECT usage_count FROM tier_feature_usage
      WHERE shop_id = $1 AND feature_key = $2
    `;

        const result = await db.result(query, [shopId, featureKey]);
        return result.rows.length > 0 ? result.rows[0].usage_count : 0;
    }

    /**
     * Get all feature usage for a shop
     * @param {string} shopId - Shop UUID
     * @returns {Object} Usage by feature
     */
    async getFeatureUsage(shopId) {
        const query = `
      SELECT feature_key, usage_count, usage_limit, last_reset_at
      FROM tier_feature_usage
      WHERE shop_id = $1
    `;

        const result = await db.result(query, [shopId]);

        const usage = {};
        for (const row of result.rows) {
            usage[row.feature_key] = {
                count: row.usage_count,
                limit: row.usage_limit,
                last_reset: row.last_reset_at,
            };
        }

        return usage;
    }

    /**
     * Reset usage if period has passed
     * @param {string} shopId - Shop UUID
     * @param {string} featureKey - Feature key
     */
    async resetUsageIfNeeded(shopId, featureKey) {
        const query = `
      UPDATE tier_feature_usage
      SET usage_count = 0, last_reset_at = NOW()
      WHERE shop_id = $1 
        AND feature_key = $2
        AND reset_period = 'MONTHLY'
        AND last_reset_at < DATE_TRUNC('month', CURRENT_DATE)
    `;

        await db.result(query, [shopId, featureKey]);
    }

    /**
     * Get billing/payment history
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Pagination options
     * @returns {Array} Payment history
     */
    async getPaymentHistory(shopId, options = {}) {
        const {page = 1, limit = 20} = options;
        const offset = (page - 1) * limit;

        const query = `
      SELECT 
        sp.*,
        sub.plan_name,
        sub.plan_code
      FROM subscription_payments sp
      JOIN subscription_plans sub ON sp.plan_id = sub.id
      WHERE sp.shop_id = $1
      ORDER BY sp.created_at DESC
      LIMIT $2 OFFSET $3
    `;

        const countQuery = `
      SELECT COUNT(*) FROM subscription_payments WHERE shop_id = $1
    `;

        const [result, countResult] = await Promise.all([
            db.result(query, [shopId, limit, offset]),
            db.result(countQuery, [shopId]),
        ]);

        return {
            payments: result.rows,
            pagination: {
                page,
                limit,
                total: parseInt(countResult.rows[0].count),
                pages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
            },
        };
    }

    /**
     * Get upgrade/downgrade history
     * @param {string} shopId - Shop UUID
     * @returns {Array} Plan change history
     */
    async getPlanHistory(shopId) {
        const query = `
      SELECT 
        th.*,
        sp_from.plan_name as from_plan_name,
        sp_from.plan_code as from_plan_code,
        sp_to.plan_name as to_plan_name,
        sp_to.plan_code as to_plan_code
      FROM tier_upgrade_history th
      LEFT JOIN subscription_plans sp_from ON th.from_plan_id = sp_from.id
      JOIN subscription_plans sp_to ON th.to_plan_id = sp_to.id
      WHERE th.shop_id = $1
      ORDER BY th.created_at DESC
    `;

        const result = await db.result(query, [shopId]);
        return result.rows;
    }

    /**
     * Calculate prorate amount for upgrade
     * @param {Object} currentSub - Current subscription
     * @param {Object} newPlan - New plan
     * @param {string} billingCycle - Billing cycle
     * @returns {number} Prorate credit amount
     */
    calculateProrate(currentSub, newPlan, billingCycle) {
        if (!currentSub.current_period_end || currentSub.plan_code === "FREE") {
            return 0;
        }

        const now = new Date();
        const periodEnd = new Date(currentSub.current_period_end);
        const periodStart = new Date(currentSub.start_date);

        // Calculate days remaining
        const totalDays = Math.ceil(
            (periodEnd - periodStart) / (1000 * 60 * 60 * 24),
        );
        const daysRemaining = Math.ceil(
            (periodEnd - now) / (1000 * 60 * 60 * 24),
        );

        if (daysRemaining <= 0) return 0;

        // Calculate current plan daily rate
        const currentPrice =
            currentSub.billing_cycle === "YEARLY"
                ? currentSub.price_yearly
                : currentSub.price_monthly;
        const dailyRate = currentPrice / totalDays;

        // Credit for unused days
        const credit = dailyRate * daysRemaining;

        return Math.round(credit * 100) / 100; // Round to 2 decimal places
    }

    /**
     * Get plan comparison data
     * @returns {Object} Comparison matrix
     */
    async getPlanComparison() {
        const plans = await this.getPlans();

        const features = [
            {
                key: "digital_khata",
                name: "Digital Khata (Due Register)",
                category: "Core",
            },
            {
                key: "qr_verification",
                name: "QR Code Verification",
                category: "Core",
            },
            {
                key: "view_credit_scores",
                name: "View Customer Credit Scores",
                category: "Core",
            },
            {
                key: "basic_stats",
                name: "Basic Statistics",
                category: "Analytics",
            },
            {
                key: "advanced_analytics",
                name: "Advanced Analytics",
                category: "Analytics",
            },
            {
                key: "trending_products",
                name: "Trending Products Insights",
                category: "Analytics",
            },
            {
                key: "area_demand_insights",
                name: "Area Demand Insights",
                category: "Analytics",
            },
            {
                key: "sales_insights",
                name: "Sales Insights",
                category: "Analytics",
            },
            {
                key: "demand_forecasting",
                name: "Demand Forecasting",
                category: "Analytics",
            },
            {key: "export_pdf", name: "Export to PDF", category: "Export"},
            {key: "export_excel", name: "Export to Excel", category: "Export"},
            {key: "custom_reports", name: "Custom Reports", category: "Export"},
            {
                key: "auto_reminders",
                name: "Auto Payment Reminders",
                category: "Communication",
            },
            {key: "bulk_sms", name: "Bulk SMS", category: "Communication"},
            {
                key: "multi_branch",
                name: "Multi-Branch Management",
                category: "Business",
            },
            {key: "api_access", name: "API Access", category: "Business"},
            {
                key: "staff_accounts",
                name: "Staff Accounts",
                category: "Business",
                isLimit: true,
            },
            {
                key: "sms_per_month",
                name: "Free SMS/Month",
                category: "Communication",
                isLimit: true,
            },
            {
                key: "priority_support",
                name: "Priority Support",
                category: "Support",
            },
            {
                key: "dedicated_support",
                name: "Dedicated Account Manager",
                category: "Support",
            },
        ];

        const comparison = features.map((feature) => {
            const row = {...feature, plans: {}};

            for (const plan of plans) {
                const value = plan.features[feature.key];

                if (feature.isLimit) {
                    row.plans[plan.plan_code] =
                        value === -1 ? "Unlimited" : value;
                } else {
                    row.plans[plan.plan_code] =
                        value === true ? "✓" : value === false ? "✗" : value;
                }
            }

            return row;
        });

        return {plans, comparison};
    }

    /**
     * Check and handle expired subscriptions (for cron job)
     */
    async processExpiredSubscriptions() {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Find expired trials and convert to free
            const expiredTrialsQuery = `
        UPDATE shop_subscriptions
        SET status = 'EXPIRED'
        WHERE status = 'TRIAL' AND trial_end_date < CURRENT_DATE
        RETURNING shop_id, plan_id
      `;

            const expiredTrials = await client.query(expiredTrialsQuery);

            // Create free subscriptions for expired trials
            for (const row of expiredTrials.rows) {
                const freePlan = await this.getPlanByCode("FREE");

                await client.query(
                    `
          INSERT INTO shop_subscriptions (
            shop_id, plan_id, billing_cycle, start_date, end_date, status, auto_renew
          ) VALUES (
            $1, $2, 'MONTHLY', CURRENT_DATE, '2099-12-31', 'ACTIVE', false
          )
        `,
                    [row.shop_id, freePlan.id],
                );

                // Log the trial end
                await client.query(
                    `
          INSERT INTO tier_upgrade_history (
            shop_id, from_plan_id, to_plan_id, change_type, effective_date, reason, initiated_by
          )
          VALUES ($1, $2, $3, 'TRIAL_END', CURRENT_DATE, 'Trial period ended', 'SYSTEM')
        `,
                    [row.shop_id, row.plan_id, freePlan.id],
                );
            }

            // Find expired paid subscriptions and move to grace period
            await client.query(`
        UPDATE shop_subscriptions
        SET status = 'GRACE', grace_period_end = CURRENT_DATE + INTERVAL '7 days'
        WHERE status = 'ACTIVE' 
          AND end_date < CURRENT_DATE 
          AND auto_renew = true
      `);

            // Expire subscriptions past grace period
            const expiredGraceQuery = `
        UPDATE shop_subscriptions
        SET status = 'EXPIRED'
        WHERE status = 'GRACE' AND grace_period_end < CURRENT_DATE
        RETURNING shop_id, plan_id
      `;

            const expiredGrace = await client.query(expiredGraceQuery);

            // Create free subscriptions for expired grace periods
            for (const row of expiredGrace.rows) {
                const freePlan = await this.getPlanByCode("FREE");

                await client.query(
                    `
          INSERT INTO shop_subscriptions (
            shop_id, plan_id, billing_cycle, start_date, end_date, status, auto_renew
          ) VALUES (
            $1, $2, 'MONTHLY', CURRENT_DATE, '2099-12-31', 'ACTIVE', false
          )
        `,
                    [row.shop_id, freePlan.id],
                );
            }

            await client.query("COMMIT");

            return {
                expired_trials: expiredTrials.rowCount,
                expired_grace: expiredGrace.rowCount,
            };
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = new TierService();
