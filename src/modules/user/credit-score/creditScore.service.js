/**
 * Credit Score Service Layer
 * ==========================
 * Core business logic for credit score calculations, queries, and management
 *
 * Features:
 * - 7 weighted factor-based score calculation (from database config)
 * - Score range 0-1000 (configurable from database)
 * - Dynamic tiers from credit_tiers table
 * - Historical tracking and trend analysis
 * - Dispute management with audit trail
 * - Admin controls for manual adjustments
 *
 * 7 Factors (weights configurable via database):
 * 1. Payment History (35%) - On-time vs late/default payments
 * 2. Credit Utilization (20%) - Used credit vs available credit
 * 3. Account Age (15%) - Older accounts = more trustworthy
 * 4. Total Transactions (10%) - Activity level
 * 5. Credit Mix (10%) - Variety of credit types (dues, loans)
 * 6. Recent Activity (5%) - Last 30 days activity
 * 7. Shop Diversity (5%) - Transactions across multiple shops
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");

// Default score configuration (fallback if not in database)
const DEFAULT_SCORE_CONFIG = {
    MIN_SCORE: 0,
    MAX_SCORE: 1000,
    NEW_USER_SCORE: 300,
};

// Default factor weights (fallback if not in database)
const DEFAULT_FACTOR_WEIGHTS = {
    payment_history: 35,
    credit_utilization: 20,
    account_age: 15,
    total_transactions: 10,
    credit_mix: 10,
    recent_activity: 5,
    shop_diversity: 5,
};

class CreditScoreService {
    /**
     * ==========================================
     * CONFIGURATION LOADERS
     * ==========================================
     */

    /**
     * Get score range configuration from credit_score_config table
     * Falls back to credit_tiers min/max, then to hardcoded defaults
     */
    async getScoreConfig() {
        try {
            // Primary: Read from credit_score_config table
            const configResult = await db.manyOrNone(
                `SELECT config_key, config_value 
         FROM app_config 
         WHERE config_key IN ('score_min', 'score_max', 'score_new_user', 'score_significant_change_threshold', 'admin_max_adjustment_points')`,
            );

            if (configResult.length > 0) {
                const config = {};
                configResult.forEach((row) => {
                    config[row.config_key] = row.config_value;
                });

                return {
                    MIN_SCORE:
                        parseInt(config.score_min) ||
                        DEFAULT_SCORE_CONFIG.MIN_SCORE,
                    MAX_SCORE:
                        parseInt(config.score_max) ||
                        DEFAULT_SCORE_CONFIG.MAX_SCORE,
                    NEW_USER_SCORE:
                        parseInt(config.score_new_user) ||
                        DEFAULT_SCORE_CONFIG.NEW_USER_SCORE,
                    SIGNIFICANT_CHANGE_THRESHOLD:
                        parseInt(config.score_significant_change_threshold) ||
                        10,
                    MAX_ADMIN_ADJUSTMENT:
                        parseInt(config.admin_max_adjustment_points) || 100,
                };
            }

            // Fallback: Read from credit_tiers min/max
            const tierResult = await db.oneOrNone(
                `SELECT MIN(min_score) as min_score, MAX(max_score) as max_score 
         FROM credit_tiers WHERE tier_name IS NOT NULL`,
            );

            if (tierResult && tierResult.min_score !== null) {
                return {
                    MIN_SCORE: parseInt(tierResult.min_score),
                    MAX_SCORE: parseInt(tierResult.max_score),
                    NEW_USER_SCORE: DEFAULT_SCORE_CONFIG.NEW_USER_SCORE,
                    SIGNIFICANT_CHANGE_THRESHOLD: 10,
                    MAX_ADMIN_ADJUSTMENT: 100,
                };
            }

            return {
                ...DEFAULT_SCORE_CONFIG,
                SIGNIFICANT_CHANGE_THRESHOLD: 10,
                MAX_ADMIN_ADJUSTMENT: 100,
            };
        } catch (error) {
            logger.warn(
                "Could not load score config from database, using defaults:",
                error.message,
            );
            return {
                ...DEFAULT_SCORE_CONFIG,
                SIGNIFICANT_CHANGE_THRESHOLD: 10,
                MAX_ADMIN_ADJUSTMENT: 100,
            };
        }
    }

    /**
     * Get all score configuration values (for admin display)
     */
    async getAllScoreConfig() {
        try {
            const result = await db.manyOrNone(
                `SELECT 
           id, config_key, config_value, value_type, description,
           min_allowed, max_allowed, is_editable, requires_recalculation,
           last_modified_by, last_modified_at
         FROM app_config
         ORDER BY config_key`,
            );
            return result;
        } catch (error) {
            logger.error("Error fetching all score config:", error);
            throw error;
        }
    }

    /**
     * Update a score configuration value (admin only with audit)
     */
    async updateScoreConfig(
        configKey,
        newValue,
        adminId,
        reason,
        ipAddress = null,
        userAgent = null,
    ) {
        return await db
            .tx(async (t) => {
                // Get current config
                const config = await t.oneOrNone(
                    `SELECT id, config_value, is_editable, min_allowed, max_allowed, value_type, requires_recalculation
         FROM app_config WHERE config_key = $1`,
                    [configKey],
                );

                if (!config) {
                    throw new Error(
                        `Configuration key '${configKey}' not found`,
                    );
                }

                if (!config.is_editable) {
                    throw new Error(
                        `Configuration '${configKey}' is not editable`,
                    );
                }

                // Validate numeric values
                if (config.value_type === "number") {
                    const numValue = parseFloat(newValue);
                    if (isNaN(numValue)) {
                        throw new Error(`Invalid number value: ${newValue}`);
                    }
                    if (
                        config.min_allowed &&
                        numValue < parseFloat(config.min_allowed)
                    ) {
                        throw new Error(
                            `Value ${newValue} is below minimum allowed ${config.min_allowed}`,
                        );
                    }
                    if (
                        config.max_allowed &&
                        numValue > parseFloat(config.max_allowed)
                    ) {
                        throw new Error(
                            `Value ${newValue} is above maximum allowed ${config.max_allowed}`,
                        );
                    }
                }

                // Validate boolean values
                if (
                    config.value_type === "boolean" &&
                    !["true", "false"].includes(newValue.toLowerCase())
                ) {
                    throw new Error(
                        `Boolean config must be 'true' or 'false', got: ${newValue}`,
                    );
                }

                // Log to audit_trails
                await t.none(
                    `INSERT INTO audit_trails
         (actor_type, actor_id, action, entity_type, old_values, new_values, reason, ip_address, user_agent)
         VALUES ('ADMIN', $1, 'UPDATE', 'CREDIT_CONFIG', $2, $3, $4, $5, $6)`,
                    [
                        adminId,
                        JSON.stringify({
                            config_id: config.id,
                            config_key: configKey,
                            value: config.config_value,
                        }),
                        JSON.stringify({
                            config_id: config.id,
                            config_key: configKey,
                            value: newValue,
                        }),
                        reason,
                        ipAddress,
                        userAgent,
                    ],
                );

                // Update config
                await t.none(
                    `UPDATE app_config 
         SET config_value = $1, last_modified_by = $2, last_modified_at = NOW()
         WHERE config_key = $3`,
                    [newValue, adminId, configKey],
                );

                logger.info(
                    `Score config '${configKey}' updated by admin ${adminId}: ${config.config_value} -> ${newValue}`,
                );

                return {
                    configKey,
                    oldValue: config.config_value,
                    newValue,
                    requiresRecalculation: config.requires_recalculation,
                    updatedAt: new Date(),
                };
            })
            .catch((error) => {
                logger.error(
                    `Error updating score config '${configKey}':`,
                    error,
                );
                throw error;
            });
    }

    /**
     * Get configuration change history (for admin audit)
     */
    async getConfigHistory(filters = {}, limit = 50, offset = 0) {
        let query = `
      SELECT 
        at.id,
        at.new_values->>'config_key' as config_key,
        at.old_values->>'value' as old_value,
        at.new_values->>'value' as new_value,
        at.reason as change_reason,
        at.actor_id as changed_by,
        a.username as admin_username,
        a.email as admin_email,
        at.ip_address,
        at.created_at as changed_at
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_id = a.id
      WHERE at.actor_type = 'ADMIN' AND at.entity_type = 'CREDIT_CONFIG'
    `;

        const params = [];

        if (filters.config_key) {
            query += ` AND at.new_values->>'config_key' = $${params.length + 1}`;
            params.push(filters.config_key);
        }

        if (filters.changed_by) {
            query += ` AND at.actor_id = $${params.length + 1}`;
            params.push(filters.changed_by);
        }

        if (filters.date_from) {
            query += ` AND at.created_at >= $${params.length + 1}`;
            params.push(filters.date_from);
        }

        if (filters.date_to) {
            query += ` AND at.created_at <= $${params.length + 1}`;
            params.push(filters.date_to);
        }

        query += ` ORDER BY at.created_at DESC`;
        query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        return await db.manyOrNone(query, params);
    }

    /**
     * Check if system is in maintenance mode
     */
    async isMaintenanceMode() {
        try {
            const result = await db.oneOrNone(
                `SELECT config_value FROM app_config WHERE config_key = 'system_maintenance_mode'`,
            );
            return result?.config_value === "true";
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if score calculation is enabled
     */
    async isScoreCalculationEnabled() {
        try {
            const result = await db.oneOrNone(
                `SELECT config_value FROM app_config WHERE config_key = 'system_score_calculation_enabled'`,
            );
            return result?.config_value !== "false";
        } catch (error) {
            return true; // Default to enabled
        }
    }

    /**
     * Get factor weights from database
     * Returns: { factor_code: weight_percentage, ... }
     */
    async getFactorWeights() {
        try {
            const result = await db.manyOrNone(
                `SELECT factor_code, weight_percentage 
         FROM credit_score_factors 
         WHERE is_active = true
         ORDER BY weight_percentage DESC`,
            );

            if (result.length === 0) {
                return DEFAULT_FACTOR_WEIGHTS;
            }

            const weights = {};
            result.forEach((row) => {
                weights[row.factor_code] = parseFloat(row.weight_percentage);
            });

            return weights;
        } catch (error) {
            logger.warn(
                "Could not load factor weights from database, using defaults",
            );
            return DEFAULT_FACTOR_WEIGHTS;
        }
    }

    /**
     * Get all tiers from database ordered by score
     */
    async getAllTiers() {
        try {
            const result = await db.manyOrNone(
                `SELECT 
           tier_name,
           min_score,
           max_score,
           credit_limit_multiplier,
           interest_rate_discount,
           max_due_amount,
           max_loan_amount,
           benefits
         FROM credit_tiers
         ORDER BY min_score ASC`,
            );

            return result;
        } catch (error) {
            logger.error("Error loading tiers from database:", error);
            // Return default tiers as fallback
            return [
                {tier_name: "VERY_POOR", min_score: 0, max_score: 199},
                {tier_name: "POOR", min_score: 200, max_score: 399},
                {tier_name: "FAIR", min_score: 400, max_score: 549},
                {tier_name: "GOOD", min_score: 550, max_score: 699},
                {tier_name: "VERY_GOOD", min_score: 700, max_score: 849},
                {tier_name: "EXCELLENT", min_score: 850, max_score: 1000},
            ];
        }
    }

    /**
     * ==========================================
     * SCORE CALCULATION ENGINE
     * ==========================================
     */

    /**
     * Calculate user's credit score based on 7 factors
     * Algorithm: Weighted sum of normalized factors (0-100 each)
     * Final score scaled to configured range (default 0-1000)
     */
    async calculateUserScore(userId) {
        return await db
            .tx(async (t) => {
                // 1. Load configuration from database
                const scoreConfig = await this.getScoreConfig();
                const factorWeights = await this.getFactorWeights();

                // 2. Get user's payment history metrics
                const paymentHistory = await this.getPaymentHistory(userId);

                // 3. Calculate all 7 factors (each returns 0-100)
                const factors = {
                    payment_history: await this.calculatePaymentHistoryFactor(
                        userId,
                        paymentHistory,
                    ),
                    credit_utilization:
                        await this.calculateCreditUtilizationFactor(userId),
                    account_age: await this.calculateAccountAgeFactor(userId),
                    total_transactions:
                        await this.calculateTotalTransactionsFactor(
                            userId,
                            paymentHistory,
                        ),
                    credit_mix: await this.calculateCreditMixFactor(userId),
                    recent_activity:
                        await this.calculateRecentActivityFactor(userId),
                    shop_diversity:
                        await this.calculateShopDiversityFactor(userId),
                };

                // 4. Calculate weighted score (0-100 base)
                let weightedSum = 0;
                let totalWeight = 0;

                Object.keys(factors).forEach((factorCode) => {
                    const weight = factorWeights[factorCode] || 0;
                    weightedSum += factors[factorCode] * (weight / 100);
                    totalWeight += weight;
                });

                // Normalize if weights don't add to 100
                if (totalWeight > 0 && totalWeight !== 100) {
                    weightedSum = (weightedSum / totalWeight) * 100;
                }

                // 5. Scale to configured range (0-1000)
                const scoreRange =
                    scoreConfig.MAX_SCORE - scoreConfig.MIN_SCORE;
                const finalScore = Math.round(
                    scoreConfig.MIN_SCORE + (weightedSum / 100) * scoreRange,
                );

                // Clamp to valid range
                const clampedScore = Math.max(
                    scoreConfig.MIN_SCORE,
                    Math.min(scoreConfig.MAX_SCORE, finalScore),
                );

                // 6. Determine tier from database
                const tier = await this.determineTierFromScore(clampedScore);
                const tierBenefits = await this.getTierBenefits(tier);

                // 7. Get old score for comparison
                const oldScoreData = await this.getCurrentScoreData(userId);
                const oldScore = oldScoreData?.current_score || null;

                // 8. Calculate credit limit based on tier
                const creditLimit = tierBenefits?.max_due_amount || 0;

                // 9. Update or insert score record
                await t.none(
                    `INSERT INTO credit_scores (
           user_id, current_score, previous_score, score_tier, 
           credit_limit, total_transactions,
           on_time_payments, late_payments, defaults,
           last_calculated_at, next_calculation_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW() + INTERVAL '24 hours')
         ON CONFLICT (user_id) DO UPDATE SET
           previous_score = credit_scores.current_score,
           current_score = $2,
           score_tier = $4,
           credit_limit = $5,
           total_transactions = $6,
           on_time_payments = $7,
           late_payments = $8,
           defaults = $9,
           last_calculated_at = NOW(),
           next_calculation_at = NOW() + INTERVAL '24 hours',
           updated_at = NOW()`,
                    [
                        userId,
                        clampedScore,
                        oldScore,
                        tier,
                        creditLimit,
                        paymentHistory.total,
                        paymentHistory.onTime,
                        paymentHistory.late,
                        paymentHistory.default,
                    ],
                );

                // 10. Log score change if significant (>= 10 points)
                if (
                    oldScore !== null &&
                    Math.abs(clampedScore - oldScore) >= 10
                ) {
                    await this.logScoreChange(
                        t,
                        userId,
                        oldScore,
                        clampedScore,
                        "AUTOMATIC",
                        "SCHEDULED",
                        null,
                        factors,
                    );
                }

                // 11. Store factor breakdown
                await this.storeFactorBreakdown(
                    t,
                    userId,
                    factors,
                    factorWeights,
                );

                logger.info(
                    `Credit score calculated for user ${userId}: ${clampedScore} (${tier})`,
                );

                return {
                    userId,
                    score: clampedScore,
                    previousScore: oldScore,
                    tier,
                    tierBenefits,
                    factors,
                    factorWeights,
                    scoreRange: {
                        min: scoreConfig.MIN_SCORE,
                        max: scoreConfig.MAX_SCORE,
                    },
                    calculatedAt: new Date(),
                    nextCalculationAt: new Date(
                        Date.now() + 24 * 60 * 60 * 1000,
                    ),
                };
            })
            .catch((error) => {
                logger.error(
                    `Error calculating credit score for ${userId}:`,
                    error,
                );
                throw error;
            });
    }

    /**
     * ==========================================
     * 7 FACTOR CALCULATION METHODS
     * ==========================================
     */

    /**
     * Factor 1: Payment History (35% default weight)
     * Formula: (On-time / Total) * 100, with penalties for late/defaults
     * Most important factor - payment behavior
     */
    async calculatePaymentHistoryFactor(userId, history) {
        if (!history || history.total === 0) {
            return 50; // New users get neutral score
        }

        const onTimeRatio = history.onTime / history.total;
        const lateRatio = history.late / history.total;
        const defaultRatio = history.default / history.total;

        // Base score from on-time payments
        let score = onTimeRatio * 100;

        // Penalties
        score -= lateRatio * 30; // -30% for late payments
        score -= defaultRatio * 60; // -60% for defaults (harsh)

        return Math.max(0, Math.min(100, score));
    }

    /**
     * Factor 2: Credit Utilization (20% default weight)
     * Formula: (Available Credit / Total Credit Limit) * 100
     * Lower utilization = better score
     */
    async calculateCreditUtilizationFactor(userId) {
        const result = await db.oneOrNone(
            `SELECT 
         credit_limit,
         used_credit,
         available_credit
       FROM credit_scores 
       WHERE user_id = $1`,
            [userId],
        );

        if (!result || !result.credit_limit) {
            return 70; // New user with no credit history
        }

        const {credit_limit, used_credit} = result;

        if (credit_limit <= 0) return 70;

        const utilizationRatio = (used_credit || 0) / credit_limit;

        // Lower utilization = higher score
        // 0-10% = 100, 10-30% = 90, 30-50% = 70, 50-70% = 50, 70-90% = 30, 90-100% = 10
        if (utilizationRatio <= 0.1) return 100;
        if (utilizationRatio <= 0.3) return 90;
        if (utilizationRatio <= 0.5) return 70;
        if (utilizationRatio <= 0.7) return 50;
        if (utilizationRatio <= 0.9) return 30;
        return 10;
    }

    /**
     * Factor 3: Account Age (15% default weight)
     * Older accounts demonstrate longer trust relationship
     */
    async calculateAccountAgeFactor(userId) {
        const result = await db.oneOrNone(
            `SELECT 
         EXTRACT(DAY FROM (NOW() - created_at)) as days_old,
         created_at
       FROM users 
       WHERE id = $1`,
            [userId],
        );

        if (!result) return 30;

        const daysOld = parseInt(result.days_old) || 0;

        // Score based on account age
        // < 30 days: 20
        // 30-90 days: 40
        // 90-180 days: 60
        // 180-365 days: 80
        // > 365 days: 100
        if (daysOld < 30) return 20;
        if (daysOld < 90) return 40;
        if (daysOld < 180) return 60;
        if (daysOld < 365) return 80;
        return 100;
    }

    /**
     * Factor 4: Total Transactions (10% default weight)
     * More transactions = more data = more reliable score
     */
    async calculateTotalTransactionsFactor(userId, history) {
        const totalTransactions = history?.total || 0;

        // Score based on total transaction count (last 24 months)
        // 0-5: 30
        // 5-20: 50
        // 20-50: 70
        // 50-100: 85
        // > 100: 100
        if (totalTransactions < 5) return 30;
        if (totalTransactions < 20) return 50;
        if (totalTransactions < 50) return 70;
        if (totalTransactions < 100) return 85;
        return 100;
    }

    /**
     * Factor 5: Credit Mix (10% default weight)
     * Variety of credit types (dues, loans, different shops)
     */
    async calculateCreditMixFactor(userId) {
        // Check for different types of credit activity
        const result = await db.one(
            `SELECT 
         (SELECT COUNT(DISTINCT shop_id) FROM dues WHERE user_id = $1) as shop_count,
         (SELECT COUNT(*) FROM loan_applications WHERE user_id = $1 AND status = 'APPROVED') as loan_count,
         (SELECT COUNT(*) FROM dues WHERE user_id = $1) as due_count
      `,
            [userId],
        );

        const {shop_count, loan_count, due_count} = result;
        const shops = parseInt(shop_count) || 0;
        const loans = parseInt(loan_count) || 0;
        const dues = parseInt(due_count) || 0;

        let score = 30; // Base score

        // Multiple shops = better mix
        if (shops >= 1) score += 20;
        if (shops >= 3) score += 15;
        if (shops >= 5) score += 10;

        // Has loan history
        if (loans >= 1) score += 15;

        // Has due history
        if (dues >= 5) score += 10;

        return Math.min(100, score);
    }

    /**
     * Factor 6: Recent Activity (5% default weight)
     * Activity in the last 30 days shows engagement
     */
    async calculateRecentActivityFactor(userId) {
        const result = await db.one(
            `SELECT 
         (SELECT COUNT(*) FROM payments 
          WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days') as recent_payments,
         (SELECT COUNT(*) FROM dues 
          WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days') as recent_dues
      `,
            [userId],
        );

        const recentPayments = parseInt(result.recent_payments) || 0;
        const recentDues = parseInt(result.recent_dues) || 0;
        const totalRecent = recentPayments + recentDues;

        // Score based on recent activity
        // 0: 40 (inactive)
        // 1-2: 60
        // 3-5: 80
        // > 5: 100
        if (totalRecent === 0) return 40;
        if (totalRecent <= 2) return 60;
        if (totalRecent <= 5) return 80;
        return 100;
    }

    /**
     * Factor 7: Shop Diversity (5% default weight)
     * Transactions across multiple shops shows broader trust
     */
    async calculateShopDiversityFactor(userId) {
        const result = await db.one(
            `SELECT COUNT(DISTINCT shop_id) as unique_shops
       FROM dues
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '12 months'`,
            [userId],
        );

        const uniqueShops = parseInt(result.unique_shops) || 0;

        // Score based on shop diversity
        // 0: 30
        // 1: 50
        // 2-3: 70
        // 4-5: 85
        // > 5: 100
        if (uniqueShops === 0) return 30;
        if (uniqueShops === 1) return 50;
        if (uniqueShops <= 3) return 70;
        if (uniqueShops <= 5) return 85;
        return 100;
    }

    /**
     * ==========================================
     * TIER MANAGEMENT
     * ==========================================
     */

    /**
     * Determine tier from score using database configuration
     */
    async determineTierFromScore(score) {
        const tiers = await this.getAllTiers();

        for (const tier of tiers) {
            if (score >= tier.min_score && score <= tier.max_score) {
                return tier.tier_name;
            }
        }

        // Fallback based on score ranges if no tier found
        if (score < 200) return "VERY_POOR";
        if (score < 400) return "POOR";
        if (score < 550) return "FAIR";
        if (score < 700) return "GOOD";
        if (score < 850) return "VERY_GOOD";
        return "EXCELLENT";
    }

    /**
     * Get tier benefits from database
     */
    async getTierBenefits(tierName) {
        return await db.oneOrNone(
            `SELECT 
         tier_name,
         min_score,
         max_score,
         credit_limit_multiplier,
         interest_rate_discount,
         max_due_amount,
         max_loan_amount,
         benefits
       FROM credit_tiers 
       WHERE tier_name = $1`,
            [tierName],
        );
    }

    /**
     * Get all tiers with their benefits (for display)
     */
    async getAllTiersWithBenefits() {
        return await this.getAllTiers();
    }

    /**
     * ==========================================
     * QUERY METHODS
     * ==========================================
     */

    /**
     * Get current score data for user
     */
    async getCurrentScoreData(userId) {
        const result = await db.oneOrNone(
            `SELECT 
         cs.id,
         cs.user_id,
         cs.current_score,
         cs.previous_score,
         cs.score_tier,
         cs.credit_limit,
         cs.used_credit,
         cs.available_credit,
         cs.total_transactions,
         cs.on_time_payments,
         cs.late_payments,
         cs.defaults,
         cs.oldest_account_date,
         cs.last_calculated_at,
         cs.next_calculation_at,
         ctb.min_score as tier_min,
         ctb.max_score as tier_max,
         ctb.max_due_amount,
         ctb.max_loan_amount,
         ctb.interest_rate_discount,
         ctb.benefits
       FROM credit_scores cs
       LEFT JOIN credit_tiers ctb ON cs.score_tier = ctb.tier_name
       WHERE cs.user_id = $1`,
            [userId],
        );

        return result || null;
    }

    /**
     * Get current score value only
     */
    async getCurrentScore(userId) {
        const data = await this.getCurrentScoreData(userId);
        return data?.current_score || null;
    }

    /**
     * Get score with full details (for API response)
     */
    async getScoreWithDetails(userId) {
        const scoreData = await this.getCurrentScoreData(userId);

        if (!scoreData) {
            // Initialize score for new user
            await this.initializeScoreForUser(userId);
            return await this.getCurrentScoreData(userId);
        }

        const scoreConfig = await this.getScoreConfig();

        return {
            ...scoreData,
            scoreRange: {
                min: scoreConfig.MIN_SCORE,
                max: scoreConfig.MAX_SCORE,
            },
            scorePercentage: Math.round(
                ((scoreData.current_score - scoreConfig.MIN_SCORE) /
                    (scoreConfig.MAX_SCORE - scoreConfig.MIN_SCORE)) *
                    100,
            ),
        };
    }

    /**
     * Get score history with pagination
     */
    async getScoreHistory(userId, limit = 20, offset = 0) {
        return await db.manyOrNone(
            `SELECT 
         csh.id,
         csh.user_id,
         csh.old_score,
         csh.new_score,
         csh.score_change,
         csh.change_reason,
         csh.trigger_type,
         csh.factor_breakdown,
         csh.created_at
       FROM credit_score_history csh
       WHERE csh.user_id = $1
       ORDER BY csh.created_at DESC
       LIMIT $2 OFFSET $3`,
            [userId, limit, offset],
        );
    }

    /**
     * Get factor breakdown for user
     */
    async getFactorBreakdown(userId) {
        return await db.manyOrNone(
            `SELECT 
         csf.factor_name,
         csf.factor_code,
         csf.weight_percentage,
         csf.description,
         ucf.factor_score as current_value,
         ucf.weighted_score as contribution_to_score,
         ucf.calculated_at as updated_at
       FROM credit_score_factors csf
       LEFT JOIN user_credit_factors ucf ON csf.id = ucf.factor_id AND ucf.user_id = $1
       WHERE csf.is_active = true
       ORDER BY csf.weight_percentage DESC`,
            [userId],
        );
    }

    /**
     * Get payment history metrics
     */
    async getPaymentHistory(userId) {
        const row = await db.one(
            `SELECT 
         COUNT(*) as total,
         COUNT(CASE WHEN status = 'COMPLETED' OR status = 'PAID' THEN 1 END) as on_time,
         COUNT(CASE WHEN status = 'LATE' THEN 1 END) as late,
         COUNT(CASE WHEN status = 'DEFAULT' OR status = 'DEFAULTED' THEN 1 END) as defaulted
       FROM payments
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '24 months'`,
            [userId],
        );

        return {
            total: parseInt(row.total) || 0,
            onTime: parseInt(row.on_time) || 0,
            late: parseInt(row.late) || 0,
            default: parseInt(row.defaulted) || 0,
        };
    }

    /**
     * ==========================================
     * ADMIN FUNCTIONS
     * ==========================================
     */

    /**
     * List users filtered by score/tier
     */
    async listUsersByScore(filters, limit, offset) {
        let query = `
      SELECT 
        u.id,
        u.username,
        u.email,
        u.phone,
        cs.current_score as score,
        cs.score_tier as tier,
        cs.on_time_payments,
        cs.late_payments,
        cs.defaults,
        cs.total_transactions,
        cs.credit_limit,
        cs.used_credit,
        cs.last_calculated_at,
        u.created_at
      FROM users u
      LEFT JOIN credit_scores cs ON u.id = cs.user_id
      WHERE 1=1
    `;

        const params = [];

        if (filters.tier) {
            query += ` AND cs.score_tier = $${params.length + 1}`;
            params.push(filters.tier);
        }

        if (filters.min_score) {
            query += ` AND cs.current_score >= $${params.length + 1}`;
            params.push(filters.min_score);
        }

        if (filters.max_score) {
            query += ` AND cs.current_score <= $${params.length + 1}`;
            params.push(filters.max_score);
        }

        // Sorting
        if (filters.sort === "score_asc") {
            query += ` ORDER BY cs.current_score ASC NULLS LAST`;
        } else if (filters.sort === "score_desc") {
            query += ` ORDER BY cs.current_score DESC NULLS LAST`;
        } else {
            query += ` ORDER BY cs.last_calculated_at DESC NULLS LAST`;
        }

        query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        return await db.manyOrNone(query, params);
    }

    /**
     * Manually adjust user score (admin only)
     */
    async adjustScore(userId, adjustment, reason, adminId, notes = null) {
        return await db
            .tx(async (t) => {
                const scoreConfig = await this.getScoreConfig();

                // Get current score
                const scoreRecord = await t.oneOrNone(
                    `SELECT current_score, score_tier FROM credit_scores WHERE user_id = $1`,
                    [userId],
                );

                if (!scoreRecord) {
                    throw new Error("User has no credit score record");
                }

                const oldScore = scoreRecord.current_score;
                const newScore = Math.max(
                    scoreConfig.MIN_SCORE,
                    Math.min(scoreConfig.MAX_SCORE, oldScore + adjustment),
                );

                // Determine new tier
                const newTier = await this.determineTierFromScore(newScore);
                const tierBenefits = await this.getTierBenefits(newTier);

                // Update score
                await t.none(
                    `UPDATE credit_scores 
         SET previous_score = current_score,
             current_score = $1, 
             score_tier = $2,
             credit_limit = $3,
             updated_at = NOW()
         WHERE user_id = $4`,
                    [
                        newScore,
                        newTier,
                        tierBenefits?.max_due_amount || 0,
                        userId,
                    ],
                );

                // Log adjustment
                await this.logScoreChange(
                    t,
                    userId,
                    oldScore,
                    newScore,
                    reason,
                    "ADMIN_ADJUSTMENT",
                    adminId,
                    null,
                    notes,
                );

                logger.info(
                    `Score adjusted for user ${userId} by admin ${adminId}: ${oldScore} -> ${newScore} (${adjustment})`,
                );

                return {
                    userId,
                    oldScore,
                    newScore,
                    adjustment,
                    newTier,
                    scoreRange: {
                        min: scoreConfig.MIN_SCORE,
                        max: scoreConfig.MAX_SCORE,
                    },
                };
            })
            .catch((error) => {
                logger.error(`Error adjusting score for ${userId}:`, error);
                throw error;
            });
    }

    /**
     * Get audit log of score changes
     */
    async getAuditLog(filters, limit, offset) {
        let query = `
      SELECT 
        csh.id,
        csh.user_id,
        u.username,
        u.email,
        csh.old_score,
        csh.new_score,
        csh.score_change,
        csh.change_reason,
        csh.trigger_type,
        csh.trigger_id,
        csh.factor_breakdown,
        csh.created_at
      FROM credit_score_history csh
      LEFT JOIN users u ON csh.user_id = u.id
      WHERE 1=1
    `;

        const params = [];

        if (filters.user_id) {
            query += ` AND csh.user_id = $${params.length + 1}`;
            params.push(filters.user_id);
        }

        if (filters.action_type) {
            query += ` AND csh.trigger_type = $${params.length + 1}`;
            params.push(filters.action_type);
        }

        if (filters.date_from) {
            query += ` AND csh.created_at >= $${params.length + 1}`;
            params.push(filters.date_from);
        }

        if (filters.date_to) {
            query += ` AND csh.created_at <= $${params.length + 1}`;
            params.push(filters.date_to);
        }

        query += ` ORDER BY csh.created_at DESC`;
        query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limit, offset);

        return await db.manyOrNone(query, params);
    }

    /**
     * ==========================================
     * INTERNAL HELPERS
     * ==========================================
     */

    /**
     * Log score change to history table
     */
    async logScoreChange(
        client,
        userId,
        oldScore,
        newScore,
        reason,
        triggerType,
        triggerId = null,
        factorBreakdown = null,
        notes = null,
    ) {
        // client is now the transaction object 't' from db.tx()
        await client.none(
            `INSERT INTO credit_score_history 
       (user_id, old_score, new_score, score_change, change_reason, trigger_type, trigger_id, factor_breakdown)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                userId,
                oldScore,
                newScore,
                newScore - oldScore,
                reason,
                triggerType,
                triggerId,
                factorBreakdown ? JSON.stringify(factorBreakdown) : null,
            ],
        );
    }

    /**
     * Store factor breakdown for user
     */
    async storeFactorBreakdown(client, userId, factors, weights) {
        // client is the transaction object 't' from db.tx()
        for (const [factorCode, value] of Object.entries(factors)) {
            const weight = weights[factorCode] || 0;
            const weightedScore = (value * weight) / 100;

            // Get factor_id from credit_score_factors using factor_code
            const factorRow = await client.oneOrNone(
                `SELECT id FROM credit_score_factors WHERE factor_code = $1`,
                [factorCode],
            );

            if (!factorRow) {
                logger.warn(
                    `Factor code ${factorCode} not found in credit_score_factors`,
                );
                continue;
            }

            await client.none(
                `INSERT INTO user_credit_factors 
         (user_id, factor_id, factor_score, weighted_score, calculated_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (user_id, factor_id) 
         DO UPDATE SET 
           factor_score = $3,
           weighted_score = $4,
           calculated_at = NOW()`,
                [userId, factorRow.id, value, weightedScore],
            );
        }
    }

    /**
     * Initialize score for new user
     */
    async initializeScoreForUser(userId) {
        return await db
            .tx(async (t) => {
                const scoreConfig = await this.getScoreConfig();
                const newUserScore = scoreConfig.NEW_USER_SCORE;
                const tier = await this.determineTierFromScore(newUserScore);
                const tierBenefits = await this.getTierBenefits(tier);

                await t.none(
                    `INSERT INTO credit_scores (
           user_id, current_score, score_tier, credit_limit, 
           available_credit, last_calculated_at, next_calculation_at
         ) VALUES ($1, $2, $3, $4, $4, NOW(), NOW() + INTERVAL '24 hours')
         ON CONFLICT (user_id) DO NOTHING`,
                    [
                        userId,
                        newUserScore,
                        tier,
                        tierBenefits?.max_due_amount || 0,
                    ],
                );

                logger.info(
                    `Initialized credit score for user ${userId}: ${newUserScore}`,
                );
            })
            .catch((error) => {
                logger.error(`Error initializing score for ${userId}:`, error);
                throw error;
            });
    }

    /**
     * Recalculate score for user (admin trigger)
     */
    async recalculateScoreAdmin(userId, reason, adminId) {
        try {
            const oldData = await this.getCurrentScoreData(userId);
            const result = await this.calculateUserScore(userId);

            // Log as admin-triggered recalculation
            if (oldData) {
                await this.logScoreChange(
                    null,
                    userId,
                    oldData.current_score,
                    result.score,
                    reason || "Admin-triggered recalculation",
                    "ADMIN_RECALCULATE",
                    adminId,
                    result.factors,
                );
            }

            return result;
        } catch (error) {
            logger.error(
                `Error recalculating score for ${userId} by admin ${adminId}:`,
                error,
            );
            throw error;
        }
    }

    /**
     * Get factor configuration for admin
     */
    async getFactorConfig() {
        return await db.manyOrNone(
            `SELECT 
         id,
         factor_name,
         factor_code,
         weight_percentage,
         description,
         calculation_formula,
         is_active,
         created_at,
         updated_at
       FROM credit_score_factors
       ORDER BY weight_percentage DESC`,
        );
    }

    /**
     * Update factor configuration (admin)
     */
    async updateFactorConfig(factorId, updates, adminId) {
        const {weight_percentage, description, is_active} = updates;

        const result = await db.oneOrNone(
            `UPDATE credit_score_factors 
       SET 
         weight_percentage = COALESCE($1, weight_percentage),
         description = COALESCE($2, description),
         is_active = COALESCE($3, is_active),
         updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
            [weight_percentage, description, is_active, factorId],
        );

        if (!result) {
            throw new Error("Factor not found");
        }

        logger.info(`Factor ${factorId} updated by admin ${adminId}`);
        return result;
    }
}

module.exports = new CreditScoreService();
