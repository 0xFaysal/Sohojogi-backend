/**
 * Admin System Settings Service
 * ==============================
 * Business logic for admin management of platform settings
 *
 * Features:
 * - A-SYS-001: View System Settings [H]
 * - A-SYS-002: Update System Settings [H]
 * - A-SYS-003: View Tier Configuration [H]
 * - A-SYS-004: Update Tier Configuration [H]
 * - A-SYS-005: View Payment Settings [H]
 * - A-SYS-006: Update Payment Settings [H]
 * - A-SYS-007: View Notification Settings [M]
 * - A-SYS-008: Update Notification Settings [M]
 * - A-SYS-009: View Audit Logs [H]
 * - A-SYS-010: System Health Check [H]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const {buildPaginationMeta} = require("../../../utils/helpers");

class AdminSettingsService {
    /**
     * A-SYS-001: Get all system settings
     * @returns {object} System settings
     */
    async getSystemSettings() {
        const settings = await db.manyOrNone(`
      SELECT config_key, config_value, value_type, description, is_public, last_modified_at
      FROM app_config
      ORDER BY config_key
    `);

        // Group settings by category
        const grouped = {};
        for (const setting of settings) {
            const category = setting.config_key.split(".")[0];
            if (!grouped[category]) {
                grouped[category] = [];
            }
            grouped[category].push({
                key: setting.config_key,
                value: this._parseSettingValue(
                    setting.config_value,
                    setting.value_type,
                ),
                type: setting.value_type,
                description: setting.description,
                isPublic: setting.is_public,
                updatedAt: setting.last_modified_at,
            });
        }

        return grouped;
    }

    /**
     * A-SYS-002: Update system settings
     * @param {array} settings - Array of settings to update
     * @param {string} adminId - Admin performing the action
     * @returns {object} Updated settings
     */
    async updateSystemSettings(settings, adminId) {
        const updatedSettings = [];

        await db.tx(async (t) => {
            for (const setting of settings) {
                const {key, value} = setting;

                // Get current setting
                const current = await t.oneOrNone(
                    "SELECT config_key, config_value, value_type FROM app_config WHERE config_key = $1",
                    [key],
                );

                if (!current) {
                    throw ApiError.notFound(`Setting '${key}' not found`);
                }

                const serializedValue = this._serializeSettingValue(
                    value,
                    current.value_type,
                );

                await t.none(
                    `
          UPDATE app_config 
          SET config_value = $1, last_modified_at = NOW()
          WHERE config_key = $2
        `,
                    [serializedValue, key],
                );

                // Log audit trail
                await t.none(
                    `
          INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
          VALUES ('ADMIN', $1, 'SETTING_UPDATED', 'SYSTEM_SETTING', $2, $3)
        `,
                    [
                        adminId,
                        key,
                        JSON.stringify({
                            previousValue: current.config_value,
                            newValue: serializedValue,
                        }),
                    ],
                );

                updatedSettings.push({
                    key,
                    value,
                    previousValue: this._parseSettingValue(
                        current.config_value,
                        current.value_type,
                    ),
                });
            }
        });

        logger.info(`System settings updated by admin ${adminId}`);

        return {updatedSettings};
    }

    /**
     * A-SYS-003: Get tier configuration
     * @returns {object} Tier configuration
     */
    async getTierConfiguration() {
        const tiers = await db.manyOrNone(`
      SELECT 
        plan_code,
        plan_name,
        price_monthly,
        price_yearly,
        features,
        max_customers,
        max_products,
        is_active,
        priority_level,
        description,
        created_at,
        updated_at
      FROM subscription_plans
      ORDER BY priority_level
    `);

        // Get tier usage statistics via shop_subscriptions
        const shopStats = await db.manyOrNone(`
      SELECT sp.plan_code, COUNT(*) as count
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE ss.status = 'ACTIVE'
      GROUP BY sp.plan_code
    `);

        const statsMap = {};
        for (const stat of shopStats) {
            statsMap[stat.plan_code] = parseInt(stat.count);
        }

        return {
            tiers: tiers.map((tier) => ({
                type: tier.plan_code,
                name: tier.plan_name,
                pricing: {
                    monthly: parseFloat(tier.price_monthly),
                    yearly: tier.price_yearly
                        ? parseFloat(tier.price_yearly)
                        : null,
                },
                features: tier.features,
                maxCustomers: tier.max_customers,
                maxProducts: tier.max_products,
                isActive: tier.is_active,
                sortOrder: tier.priority_level,
                description: tier.description,
                activeShops: statsMap[tier.plan_code] || 0,
                createdAt: tier.created_at,
                updatedAt: tier.updated_at,
            })),
        };
    }

    /**
     * A-SYS-004: Update tier configuration
     * @param {string} tierType - Tier type to update
     * @param {object} updateData - Data to update
     * @param {string} adminId - Admin performing the action
     * @returns {object} Updated tier
     */
    async updateTierConfiguration(tierType, updateData, adminId) {
        const tier = await db.oneOrNone(
            "SELECT plan_code, plan_name, price_monthly FROM subscription_plans WHERE plan_code = $1",
            [tierType],
        );

        if (!tier) {
            throw ApiError.notFound("Tier not found");
        }

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (updateData.name) {
            updates.push(`plan_name = $${paramIndex++}`);
            values.push(updateData.name);
        }

        if (updateData.priceMonthly !== undefined) {
            updates.push(`price_monthly = $${paramIndex++}`);
            values.push(updateData.priceMonthly);
        }

        if (updateData.priceYearly !== undefined) {
            updates.push(`price_yearly = $${paramIndex++}`);
            values.push(updateData.priceYearly);
        }

        if (updateData.features) {
            updates.push(`features = $${paramIndex++}`);
            values.push(JSON.stringify(updateData.features));
        }

        if (updateData.maxCustomers !== undefined) {
            updates.push(`max_customers = $${paramIndex++}`);
            values.push(updateData.maxCustomers);
        }

        if (updateData.maxProducts !== undefined) {
            updates.push(`max_products = $${paramIndex++}`);
            values.push(updateData.maxProducts);
        }

        if (updateData.isActive !== undefined) {
            updates.push(`is_active = $${paramIndex++}`);
            values.push(updateData.isActive);
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No valid fields to update");
        }

        updates.push(`updated_at = NOW()`);
        values.push(tierType);

        const updatedTier = await db.one(
            `
      UPDATE subscription_plans 
      SET ${updates.join(", ")}
      WHERE plan_code = $${paramIndex}
      RETURNING plan_code, plan_name, price_monthly, price_yearly, features, max_customers, max_products, is_active
    `,
            values,
        );

        // Log audit trail
        await db.none(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
      VALUES ('ADMIN', $1, 'TIER_UPDATED', 'SUBSCRIPTION_TIER', $2, $3)
    `,
            [
                adminId,
                tierType,
                JSON.stringify({
                    updates: updateData,
                    previousName: tier.plan_name,
                    previousPrice: tier.price_monthly,
                }),
            ],
        );

        logger.info(`Tier ${tierType} updated by admin ${adminId}`);

        return {
            type: updatedTier.plan_code,
            name: updatedTier.plan_name,
            pricing: {
                monthly: parseFloat(updatedTier.price_monthly),
                yearly: updatedTier.price_yearly
                    ? parseFloat(updatedTier.price_yearly)
                    : null,
            },
            features: updatedTier.features,
            maxCustomers: updatedTier.max_customers,
            maxProducts: updatedTier.max_products,
            isActive: updatedTier.is_active,
        };
    }

    /**
     * A-SYS-005: Get payment settings
     * @returns {object} Payment settings
     */
    async getPaymentSettings() {
        const settings = await db.manyOrNone(`
      SELECT config_key, config_value, value_type, description
      FROM app_config
      WHERE config_key LIKE 'payment.%'
      ORDER BY config_key
    `);

        return {
            settings: settings.map((s) => ({
                key: s.config_key,
                value: this._parseSettingValue(s.config_value, s.value_type),
                type: s.value_type,
                description: s.description,
            })),
        };
    }

    /**
     * A-SYS-006: Update payment settings
     * @param {object} settings - Payment settings to update
     * @param {string} adminId - Admin performing the action
     * @returns {object} Updated settings
     */
    async updatePaymentSettings(settings, adminId) {
        const {paymentSettings} = settings;

        await db.tx(async (t) => {
            // Update payment settings
            if (paymentSettings && Array.isArray(paymentSettings)) {
                for (const setting of paymentSettings) {
                    const current = await t.oneOrNone(
                        "SELECT config_key, config_value, value_type FROM app_config WHERE config_key = $1 AND config_key LIKE $2",
                        [setting.key, "payment.%"],
                    );

                    if (current) {
                        const serializedValue = this._serializeSettingValue(
                            setting.value,
                            current.value_type,
                        );
                        await t.none(
                            "UPDATE app_config SET config_value = $1, last_modified_at = NOW() WHERE config_key = $2",
                            [serializedValue, setting.key],
                        );
                    }
                }
            }

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
        VALUES ('ADMIN', $1, 'PAYMENT_SETTINGS_UPDATED', 'PAYMENT_SETTINGS', 'system', $2)
      `,
                [adminId, JSON.stringify(settings)],
            );
        });

        logger.info(`Payment settings updated by admin ${adminId}`);

        return await this.getPaymentSettings();
    }

    /**
     * A-SYS-009: Get audit logs
     * @param {object} options - Query options
     * @returns {object} Audit logs with pagination
     */
    async getAuditLogs(options = {}) {
        const {
            page = 1,
            limit = 50,
            adminId,
            action,
            entityType,
            dateFrom,
            dateTo,
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (adminId) {
            conditions.push(
                `at.actor_type = 'ADMIN' AND at.actor_id::text = $${paramIndex}`,
            );
            params.push(adminId);
            paramIndex++;
        }

        if (action) {
            conditions.push(`at.action ILIKE $${paramIndex}`);
            params.push(`%${action}%`);
            paramIndex++;
        }

        if (entityType) {
            conditions.push(`at.entity_type = $${paramIndex}`);
            params.push(entityType);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`at.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`at.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const logs = await db.manyOrNone(
            `
      SELECT 
        at.id,
        at.actor_type,
        at.actor_id,
        at.action,
        at.entity_type,
        at.entity_id,
        at.new_values as metadata,
        at.ip_address,
        at.user_agent,
        at.created_at,
        a.full_name as admin_name,
        a.email as admin_email
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_type = 'ADMIN' AND at.actor_id::text = a.id::text
      ${whereClause}
      ORDER BY at.created_at ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM audit_trails at
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            logs: logs.map((log) => ({
                id: log.id,
                admin: log.actor_id
                    ? {
                          id: log.actor_id,
                          name: log.admin_name,
                          email: log.admin_email,
                      }
                    : null,
                action: log.action,
                entityType: log.entity_type,
                entityId: log.entity_id,
                metadata: log.metadata,
                ipAddress: log.ip_address,
                userAgent: log.user_agent,
                timestamp: log.created_at,
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * A-SYS-010: System health check
     * @returns {object} System health status
     */
    async getSystemHealth() {
        const healthChecks = {};

        // Database check
        try {
            const dbStart = Date.now();
            await db.one("SELECT 1");
            healthChecks.database = {
                status: "healthy",
                responseTime: Date.now() - dbStart,
            };
        } catch (error) {
            healthChecks.database = {
                status: "unhealthy",
                error: error.message,
            };
        }

        // Get database statistics
        const dbStats = await db.one(`
      SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM shops) as total_shops,
        (SELECT COUNT(*) FROM dues) as total_dues,
        (SELECT COUNT(*) FROM payments) as total_payments,
        (SELECT COUNT(*) FROM disputes) as total_disputes,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'ADMIN' AND is_active = true) as active_admin_sessions,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'SHOP' AND is_active = true) as active_shop_sessions,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'USER' AND is_active = true) as active_user_sessions
    `);

        // Get recent activity
        const recentActivity = await db.one(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '24 hours') as new_users_24h,
        (SELECT COUNT(*) FROM shops WHERE created_at >= NOW() - INTERVAL '24 hours') as new_shops_24h,
        (SELECT COUNT(*) FROM dues WHERE created_at >= NOW() - INTERVAL '24 hours') as new_dues_24h,
        (SELECT COUNT(*) FROM payments WHERE created_at >= NOW() - INTERVAL '24 hours') as new_payments_24h,
        (SELECT COUNT(*) FROM disputes WHERE created_at >= NOW() - INTERVAL '24 hours') as new_disputes_24h
    `);

        // Get system alerts
        const alerts = [];

        // Check for high overdue dues
        const overdueDues = await db.one(`
      SELECT COUNT(*) as count FROM dues WHERE status = 'OVERDUE'
    `);
        if (parseInt(overdueDues.count) > 100) {
            alerts.push({
                type: "warning",
                message: `${overdueDues.count} overdue dues detected`,
                timestamp: new Date(),
            });
        }

        // Check for unassigned disputes
        const unassignedDisputes = await db.one(`
      SELECT COUNT(*) as count FROM disputes WHERE assigned_to IS NULL AND status NOT IN ('RESOLVED', 'CLOSED')
    `);
        if (parseInt(unassignedDisputes.count) > 10) {
            alerts.push({
                type: "warning",
                message: `${unassignedDisputes.count} unassigned disputes`,
                timestamp: new Date(),
            });
        }

        // Check for pending shop approvals
        const pendingShops = await db.one(`
      SELECT COUNT(*) as count FROM shops WHERE status = 'EMAIL_VERIFIED'
    `);
        if (parseInt(pendingShops.count) > 5) {
            alerts.push({
                type: "info",
                message: `${pendingShops.count} shops pending approval`,
                timestamp: new Date(),
            });
        }

        return {
            status:
                healthChecks.database.status === "healthy"
                    ? "healthy"
                    : "degraded",
            checks: healthChecks,
            statistics: {
                users: parseInt(dbStats.total_users),
                shops: parseInt(dbStats.total_shops),
                dues: parseInt(dbStats.total_dues),
                payments: parseInt(dbStats.total_payments),
                disputes: parseInt(dbStats.total_disputes),
            },
            activeSessions: {
                admins: parseInt(dbStats.active_admin_sessions),
                shops: parseInt(dbStats.active_shop_sessions),
                users: parseInt(dbStats.active_user_sessions),
            },
            last24Hours: {
                newUsers: parseInt(recentActivity.new_users_24h),
                newShops: parseInt(recentActivity.new_shops_24h),
                newDues: parseInt(recentActivity.new_dues_24h),
                newPayments: parseInt(recentActivity.new_payments_24h),
                newDisputes: parseInt(recentActivity.new_disputes_24h),
            },
            alerts,
            timestamp: new Date(),
        };
    }

    /**
     * Helper: Parse setting value based on type
     */
    _parseSettingValue(value, type) {
        switch (type) {
            case "boolean":
                return value === "true" || value === true;
            case "number":
                return parseFloat(value);
            case "integer":
                return parseInt(value);
            case "json":
                try {
                    return JSON.parse(value);
                } catch {
                    return value;
                }
            default:
                return value;
        }
    }

    /**
     * Helper: Serialize setting value for storage
     */
    _serializeSettingValue(value, type) {
        switch (type) {
            case "boolean":
                return String(value);
            case "number":
            case "integer":
                return String(value);
            case "json":
                return typeof value === "string"
                    ? value
                    : JSON.stringify(value);
            default:
                return String(value);
        }
    }
}

module.exports = new AdminSettingsService();
