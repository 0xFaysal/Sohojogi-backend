/**
 * Shop Profile Service
 * ====================
 * Business logic for shop profile management
 *
 * Features:
 * - S-ACC-002: Profile Management
 * - S-ACC-003: Logo/Photos
 * - S-ACC-004: Business Hours
 * - S-ACC-007: Contact Info
 * - S-ACC-008: Bank Details
 * - S-ACC-009: Subscription Management
 */

const {db, pool} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");

class ShopProfileService {
    /**
     * Get complete shop profile with all related data
     * @param {string} shopId - Shop UUID
     * @returns {Object} Complete shop profile
     */
    async getProfile(shopId) {
        const client = await pool.connect();

        try {
            // Get basic shop info with address and type
            const shopQuery = `
        SELECT 
          s.id,
          s.shop_code,
          s.shop_name,
          s.shop_email,
          s.shop_phone,
          s.tin_number,
          s.trade_license_no,
          s.shop_logo,
          s.qr_code,
          s.status,
          s.email_verified,
          s.created_at,
          s.updated_at,
          st.id as shop_type_id,
          st.type_name as shop_type,
          st.icon as shop_type_icon,
          json_build_object(
            'detailed_address', s.address_details,
            'post_office', s.address_post_office,
            'thana', s.address_thana,
            'district', s.address_district,
            'division', s.address_division,
            'latitude', s.shop_latitude,
            'longitude', s.shop_longitude
          ) as address,
          json_build_object(
            'id', u.id,
            'username', u.username,
            'full_name', CONCAT(u.first_name, ' ', u.last_name),
            'phone', u.phone,
            'email', u.email
          ) as owner
        FROM shops s
        LEFT JOIN shop_types st ON s.shop_type_id = st.id
        LEFT JOIN users u ON s.owner_id = u.id
        WHERE s.id = $1
      `;

            const shopResult = await client.query(shopQuery, [shopId]);

            if (shopResult.rows.length === 0) {
                throw new ApiError(404, "Shop not found");
            }

            const shop = shopResult.rows[0];

            // Get shop settings
            const settingsQuery = `
        SELECT 
          default_due_days,
          max_due_amount,
          auto_reminder_enabled,
          reminder_days_before,
          allow_partial_payment,
          min_credit_score_required,
          notification_email,
          notification_push
        FROM shop_settings
        WHERE shop_id = $1
      `;
            const settingsResult = await client.query(settingsQuery, [shopId]);

            // Working hours table has been dropped - return empty array
            // Bank accounts table has been dropped - return empty array

            // Get subscription info
            const subscriptionQuery = `
        SELECT 
          ss.id,
          ss.status,
          ss.start_date,
          ss.end_date,
          ss.auto_renew,
          sp.plan_name,
          sp.plan_code,
          sp.price_monthly,
          sp.max_customers,
          sp.max_products,
          sp.features
        FROM shop_subscriptions ss
        JOIN subscription_plans sp ON ss.plan_id = sp.id
        WHERE ss.shop_id = $1 AND ss.status IN ('ACTIVE', 'TRIAL')
        ORDER BY ss.created_at DESC
        LIMIT 1
      `;
            const subscriptionResult = await client.query(subscriptionQuery, [
                shopId,
            ]);

            // Get shop statistics
            const statsQuery = `
        SELECT 
          (SELECT COUNT(*) FROM shop_customers WHERE shop_id = $1) as total_customers,
          (SELECT COUNT(*) FROM products WHERE shop_id = $1 AND is_active = true) as total_products,
          (SELECT COUNT(*) FROM dues WHERE shop_id = $1 AND status = 'ACTIVE') as active_dues,
          (SELECT COALESCE(SUM(current_balance), 0) FROM dues WHERE shop_id = $1 AND status = 'ACTIVE') as total_pending_amount,
          (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE reviewed_id = $1 AND reviewed_type = 'SHOP') as average_rating,
          (SELECT COUNT(*) FROM reviews WHERE reviewed_id = $1 AND reviewed_type = 'SHOP') as total_reviews
      `;
            const statsResult = await client.query(statsQuery, [shopId]);

            return {
                ...shop,
                settings: settingsResult.rows[0] || null,
                working_hours: [],
                bank_accounts: [],
                subscription: subscriptionResult.rows[0] || null,
                statistics: statsResult.rows[0],
            };
        } finally {
            client.release();
        }
    }

    /**
     * Update basic shop profile information
     * @param {string} shopId - Shop UUID
     * @param {Object} data - Update data
     * @returns {Object} Updated shop profile
     */
    async updateProfile(shopId, data) {
        const allowedFields = ["shop_name", "shop_phone", "shop_type_id"];

        const updates = [];
        const values = [];
        let paramCount = 1;

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = $${paramCount}`);
                values.push(data[field]);
                paramCount++;
            }
        }

        if (updates.length === 0) {
            throw new ApiError(400, "No valid fields to update");
        }

        updates.push(`updated_at = NOW()`);
        values.push(shopId);

        const query = `
      UPDATE shops
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
      RETURNING id, shop_name, shop_phone, shop_type_id, updated_at
    `;

        const result = await db.result(query, values);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Shop not found");
        }

        return result.rows[0];
    }

    /**
     * Update shop logo
     * @param {string} shopId - Shop UUID
     * @param {string} logoPath - Path to uploaded logo
     * @returns {Object} Updated shop
     */
    async updateLogo(shopId, logoPath) {
        const query = `
      UPDATE shops
      SET shop_logo = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, shop_logo
    `;

        const result = await db.result(query, [logoPath, shopId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Shop not found");
        }

        return result.rows[0];
    }

    /**
     * Remove shop logo
     * @param {string} shopId - Shop UUID
     * @returns {Object} Updated shop
     */
    async removeLogo(shopId) {
        const query = `
      UPDATE shops
      SET shop_logo = NULL, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;

        const result = await db.result(query, [shopId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Shop not found");
        }

        return {message: "Logo removed successfully"};
    }

    /**
     * Update shop settings
     * @param {string} shopId - Shop UUID
     * @param {Object} settings - Settings data
     * @returns {Object} Updated settings
     */
    async updateSettings(shopId, settings) {
        const allowedFields = [
            "default_due_days",
            "max_due_amount",
            "auto_reminder_enabled",
            "reminder_days_before",
            "allow_partial_payment",
            "min_credit_score_required",
            "notification_email",
            "notification_push",
        ];

        const updates = [];
        const values = [];
        let paramCount = 1;

        for (const field of allowedFields) {
            if (settings[field] !== undefined) {
                updates.push(`${field} = $${paramCount}`);
                values.push(settings[field]);
                paramCount++;
            }
        }

        if (updates.length === 0) {
            throw new ApiError(400, "No valid settings to update");
        }

        updates.push(`updated_at = NOW()`);
        values.push(shopId);

        // Upsert settings
        const query = `
      INSERT INTO shop_settings (shop_id, ${allowedFields.filter((f) => settings[f] !== undefined).join(", ")})
      VALUES ($${paramCount}, ${values
          .slice(0, -1)
          .map((_, i) => `$${i + 1}`)
          .join(", ")})
      ON CONFLICT (shop_id) 
      DO UPDATE SET ${updates.join(", ")}
      RETURNING *
    `;

        // Simpler approach - check if exists first
        const checkQuery = `SELECT id FROM shop_settings WHERE shop_id = $1`;
        const checkResult = await db.result(checkQuery, [shopId]);

        let result;
        if (checkResult.rows.length > 0) {
            // Update existing
            const updateQuery = `
        UPDATE shop_settings
        SET ${updates.join(", ")}
        WHERE shop_id = $${paramCount}
        RETURNING *
      `;
            result = await db.result(updateQuery, values);
        } else {
            // Insert new
            const insertFields = allowedFields.filter(
                (f) => settings[f] !== undefined,
            );
            const insertValues = insertFields.map((f) => settings[f]);
            insertValues.push(shopId);

            const insertQuery = `
        INSERT INTO shop_settings (${insertFields.join(", ")}, shop_id)
        VALUES (${insertValues
            .slice(0, -1)
            .map((_, i) => `$${i + 1}`)
            .join(", ")}, $${insertValues.length})
        RETURNING *
      `;
            result = await db.result(insertQuery, insertValues);
        }

        return result.rows[0];
    }

    /**
     * Update working hours
     * @param {string} shopId - Shop UUID
     * @param {Array} hours - Array of working hours
     * @returns {Array} Updated working hours
     */
    async updateWorkingHours(shopId, hours) {
        // shop_working_hours table has been dropped
        throw new ApiError(
            410,
            "Shop working hours functionality has been removed",
        );
    }

    /**
     * Get working hours
     * @param {string} shopId - Shop UUID
     * @returns {Array} Working hours
     */
    async getWorkingHours(shopId) {
        // shop_working_hours table has been dropped
        return [];
    }

    /**
     * Add bank account
     * @param {string} shopId - Shop UUID
     * @param {Object} accountData - Bank account data
     * @returns {Object} Created bank account
     */
    async addBankAccount(shopId, accountData) {
        // shop_bank_accounts table has been dropped
        throw new ApiError(
            410,
            "Shop bank accounts functionality has been removed",
        );
    }

    /**
     * Update bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @param {Object} updateData - Update data
     * @returns {Object} Updated bank account
     */
    async updateBankAccount(shopId, accountId, updateData) {
        // shop_bank_accounts table has been dropped
        throw new ApiError(
            410,
            "Shop bank accounts functionality has been removed",
        );
    }

    /**
     * Delete bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @returns {Object} Success message
     */
    async deleteBankAccount(shopId, accountId) {
        // shop_bank_accounts table has been dropped
        throw new ApiError(
            410,
            "Shop bank accounts functionality has been removed",
        );
    }

    /**
     * Get bank accounts
     * @param {string} shopId - Shop UUID
     * @returns {Array} Bank accounts
     */
    async getBankAccounts(shopId) {
        // shop_bank_accounts table has been dropped
        return [];
    }

    /**
     * Set primary bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @returns {Object} Updated account
     */
    async setPrimaryBankAccount(shopId, accountId) {
        // shop_bank_accounts table has been dropped
        throw new ApiError(
            410,
            "Shop bank accounts functionality has been removed",
        );
    }

    /**
     * Get subscription details
     * @param {string} shopId - Shop UUID
     * @returns {Object} Subscription info
     */
    async getSubscription(shopId) {
        const query = `
      SELECT 
        ss.id,
        ss.status,
        ss.start_date,
        ss.end_date,
        ss.trial_end_date,
        ss.auto_renew,
        ss.payment_method,
        ss.cancelled_at,
        ss.cancellation_reason,
        sp.id as plan_id,
        sp.plan_name,
        sp.plan_code,
        sp.price_monthly,
        sp.price_yearly,
        sp.max_customers,
        sp.max_products,
        sp.features,
        CASE 
          WHEN ss.status = 'TRIAL' THEN ss.trial_end_date
          ELSE ss.end_date
        END as current_period_end
      FROM shop_subscriptions ss
      JOIN subscription_plans sp ON ss.plan_id = sp.id
      WHERE ss.shop_id = $1
      ORDER BY ss.created_at DESC
      LIMIT 1
    `;

        const result = await db.result(query, [shopId]);

        if (result.rows.length === 0) {
            return null;
        }

        const subscription = result.rows[0];

        // Calculate days remaining
        const endDate = new Date(subscription.current_period_end);
        const now = new Date();
        const daysRemaining = Math.ceil(
            (endDate - now) / (1000 * 60 * 60 * 24),
        );

        return {
            ...subscription,
            days_remaining: Math.max(0, daysRemaining),
            is_expiring_soon: daysRemaining <= 7 && daysRemaining > 0,
        };
    }

    /**
     * Get available subscription plans
     * @returns {Array} Available plans
     */
    async getSubscriptionPlans() {
        const query = `
      SELECT 
        id,
        plan_name,
        plan_code,
        price_monthly,
        price_yearly,
        max_customers,
        max_products,
        features,
        CASE 
          WHEN price_yearly IS NOT NULL 
          THEN ROUND((price_monthly * 12 - price_yearly) / (price_monthly * 12) * 100, 0)
          ELSE 0
        END as yearly_discount_percent
      FROM subscription_plans
      WHERE is_active = true
      ORDER BY price_monthly ASC
    `;

        const result = await db.result(query);
        return result.rows;
    }

    /**
     * Get shop types/categories
     * @returns {Array} Shop types
     */
    async getShopTypes() {
        const query = `
      SELECT 
        id,
        type_name,
        description,
        icon,
        is_active
      FROM shop_types
      WHERE is_active = true
      ORDER BY type_name ASC
    `;

        const result = await db.result(query);
        return result.rows;
    }

    /**
     * Update shop address
     * @param {string} shopId - Shop UUID
     * @param {Object} addressData - Address data
     * @returns {Object} Updated address
     */
    async updateAddress(shopId, addressData) {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Verify shop exists
            const shopCheck = await client.query(
                "SELECT id FROM shops WHERE id = $1",
                [shopId],
            );
            if (shopCheck.rows.length === 0) {
                throw new ApiError(404, "Shop not found");
            }

            // Update address fields directly on the shop row
            const result = await client.query(
                `UPDATE shops
           SET address_division    = $1,
               address_district    = $2,
               address_thana       = $3,
               address_post_office = $4,
               address_details     = $5,
               shop_latitude       = COALESCE($6, shop_latitude),
               shop_longitude      = COALESCE($7, shop_longitude),
               updated_at          = NOW()
           WHERE id = $8
           RETURNING
             address_division    AS division,
             address_district    AS district,
             address_thana       AS thana,
             address_post_office AS post_office,
             address_details     AS detailed_address,
             shop_latitude       AS latitude,
             shop_longitude      AS longitude`,
                [
                    addressData.division,
                    addressData.district,
                    addressData.thana,
                    addressData.post_office || null,
                    addressData.detailed_address,
                    addressData.latitude || null,
                    addressData.longitude || null,
                    shopId,
                ],
            );

            await client.query("COMMIT");
            return result.rows[0];
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get shop documents
     * @param {string} shopId - Shop UUID
     * @returns {Array} Shop documents
     */
    async getDocuments(shopId) {
        const query = `
      SELECT 
        id,
        document_type,
        file_path,
        verification_status,
        rejection_reason,
        verified_at,
        created_at
      FROM documents
      WHERE entity_type = 'SHOP' AND entity_id = $1
      ORDER BY created_at DESC
    `;

        const result = await db.result(query, [shopId]);
        return result.rows;
    }
}

module.exports = new ShopProfileService();
