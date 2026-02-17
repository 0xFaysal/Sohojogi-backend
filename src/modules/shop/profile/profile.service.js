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

const db = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");

class ShopProfileService {
    /**
     * Get complete shop profile with all related data
     * @param {string} shopId - Shop UUID
     * @returns {Object} Complete shop profile
     */
    async getProfile(shopId) {
        const client = await db.getClient();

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
          st.type_name_bn as shop_type_bn,
          st.icon as shop_type_icon,
          json_build_object(
            'id', a.id,
            'detailed_address', a.detailed_address,
            'post_office', a.post_office,
            'thana', a.thana,
            'district', a.district,
            'division', a.division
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
        LEFT JOIN addresses a ON s.address_id = a.id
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
          notification_sms,
          notification_push,
          language,
          timezone,
          currency
        FROM shop_settings
        WHERE shop_id = $1
      `;
            const settingsResult = await client.query(settingsQuery, [shopId]);

            // Get working hours
            const hoursQuery = `
        SELECT 
          day_of_week,
          is_open,
          open_time,
          close_time,
          break_start,
          break_end
        FROM shop_working_hours
        WHERE shop_id = $1
        ORDER BY day_of_week
      `;
            const hoursResult = await client.query(hoursQuery, [shopId]);

            // Get bank accounts
            const bankQuery = `
        SELECT 
          id,
          account_type,
          account_holder_name,
          CONCAT(LEFT(account_number, 4), '****', RIGHT(account_number, 4)) as account_number_masked,
          bank_name,
          branch_name,
          is_primary,
          is_verified,
          is_active
        FROM shop_bank_accounts
        WHERE shop_id = $1 AND is_active = true
        ORDER BY is_primary DESC, created_at DESC
      `;
            const bankResult = await client.query(bankQuery, [shopId]);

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
          (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE shop_id = $1) as average_rating,
          (SELECT COUNT(*) FROM reviews WHERE shop_id = $1) as total_reviews
      `;
            const statsResult = await client.query(statsQuery, [shopId]);

            return {
                ...shop,
                settings: settingsResult.rows[0] || null,
                working_hours: hoursResult.rows,
                bank_accounts: bankResult.rows,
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

        const result = await db.query(query, values);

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

        const result = await db.query(query, [logoPath, shopId]);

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

        const result = await db.query(query, [shopId]);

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
            "notification_sms",
            "notification_push",
            "language",
            "timezone",
            "currency",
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
        const checkResult = await db.query(checkQuery, [shopId]);

        let result;
        if (checkResult.rows.length > 0) {
            // Update existing
            const updateQuery = `
        UPDATE shop_settings
        SET ${updates.join(", ")}
        WHERE shop_id = $${paramCount}
        RETURNING *
      `;
            result = await db.query(updateQuery, values);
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
            result = await db.query(insertQuery, insertValues);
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
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Delete existing hours
            await client.query(
                "DELETE FROM shop_working_hours WHERE shop_id = $1",
                [shopId],
            );

            // Insert new hours
            const insertQuery = `
        INSERT INTO shop_working_hours 
        (shop_id, day_of_week, is_open, open_time, close_time, break_start, break_end)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

            const results = [];
            for (const hour of hours) {
                const result = await client.query(insertQuery, [
                    shopId,
                    hour.day_of_week,
                    hour.is_open !== false,
                    hour.open_time || null,
                    hour.close_time || null,
                    hour.break_start || null,
                    hour.break_end || null,
                ]);
                results.push(result.rows[0]);
            }

            await client.query("COMMIT");
            return results;
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get working hours
     * @param {string} shopId - Shop UUID
     * @returns {Array} Working hours
     */
    async getWorkingHours(shopId) {
        const query = `
      SELECT 
        day_of_week,
        is_open,
        open_time,
        close_time,
        break_start,
        break_end
      FROM shop_working_hours
      WHERE shop_id = $1
      ORDER BY day_of_week
    `;

        const result = await db.query(query, [shopId]);
        return result.rows;
    }

    /**
     * Add bank account
     * @param {string} shopId - Shop UUID
     * @param {Object} accountData - Bank account data
     * @returns {Object} Created bank account
     */
    async addBankAccount(shopId, accountData) {
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // If this is set as primary, unset other primaries
            if (accountData.is_primary) {
                await client.query(
                    "UPDATE shop_bank_accounts SET is_primary = false WHERE shop_id = $1",
                    [shopId],
                );
            }

            // Check if this is the first account
            const countResult = await client.query(
                "SELECT COUNT(*) as count FROM shop_bank_accounts WHERE shop_id = $1",
                [shopId],
            );
            const isPrimary =
                countResult.rows[0].count === "0" || accountData.is_primary;

            const insertQuery = `
        INSERT INTO shop_bank_accounts 
        (shop_id, account_type, account_holder_name, account_number, bank_name, branch_name, routing_number, is_primary)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, account_type, account_holder_name, 
          CONCAT(LEFT(account_number, 4), '****', RIGHT(account_number, 4)) as account_number_masked,
          bank_name, branch_name, is_primary, is_verified, created_at
      `;

            const result = await client.query(insertQuery, [
                shopId,
                accountData.account_type,
                accountData.account_holder_name,
                accountData.account_number,
                accountData.bank_name,
                accountData.branch_name || null,
                accountData.routing_number || null,
                isPrimary,
            ]);

            await client.query("COMMIT");
            return result.rows[0];
        } catch (error) {
            await client.query("ROLLBACK");
            if (error.code === "23505") {
                throw new ApiError(409, "This bank account already exists");
            }
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Update bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @param {Object} updateData - Update data
     * @returns {Object} Updated bank account
     */
    async updateBankAccount(shopId, accountId, updateData) {
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Verify account belongs to shop
            const checkQuery =
                "SELECT id FROM shop_bank_accounts WHERE id = $1 AND shop_id = $2";
            const checkResult = await client.query(checkQuery, [
                accountId,
                shopId,
            ]);

            if (checkResult.rows.length === 0) {
                throw new ApiError(404, "Bank account not found");
            }

            // If setting as primary, unset others
            if (updateData.is_primary) {
                await client.query(
                    "UPDATE shop_bank_accounts SET is_primary = false WHERE shop_id = $1 AND id != $2",
                    [shopId, accountId],
                );
            }

            const allowedFields = [
                "account_holder_name",
                "bank_name",
                "branch_name",
                "routing_number",
                "is_primary",
            ];
            const updates = [];
            const values = [];
            let paramCount = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    updates.push(`${field} = $${paramCount}`);
                    values.push(updateData[field]);
                    paramCount++;
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            updates.push(`updated_at = NOW()`);
            values.push(accountId);
            values.push(shopId);

            const updateQuery = `
        UPDATE shop_bank_accounts
        SET ${updates.join(", ")}
        WHERE id = $${paramCount} AND shop_id = $${paramCount + 1}
        RETURNING id, account_type, account_holder_name,
          CONCAT(LEFT(account_number, 4), '****', RIGHT(account_number, 4)) as account_number_masked,
          bank_name, branch_name, is_primary, is_verified
      `;

            const result = await client.query(updateQuery, values);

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
     * Delete bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @returns {Object} Success message
     */
    async deleteBankAccount(shopId, accountId) {
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Verify and check if primary
            const checkQuery =
                "SELECT id, is_primary FROM shop_bank_accounts WHERE id = $1 AND shop_id = $2";
            const checkResult = await client.query(checkQuery, [
                accountId,
                shopId,
            ]);

            if (checkResult.rows.length === 0) {
                throw new ApiError(404, "Bank account not found");
            }

            const wasPrimary = checkResult.rows[0].is_primary;

            // Soft delete (set inactive)
            await client.query(
                "UPDATE shop_bank_accounts SET is_active = false, updated_at = NOW() WHERE id = $1",
                [accountId],
            );

            // If was primary, set another as primary
            if (wasPrimary) {
                await client.query(
                    `
          UPDATE shop_bank_accounts 
          SET is_primary = true 
          WHERE shop_id = $1 AND is_active = true AND id != $2
          ORDER BY created_at ASC
          LIMIT 1
        `,
                    [shopId, accountId],
                );
            }

            await client.query("COMMIT");
            return {message: "Bank account deleted successfully"};
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get bank accounts
     * @param {string} shopId - Shop UUID
     * @returns {Array} Bank accounts
     */
    async getBankAccounts(shopId) {
        const query = `
      SELECT 
        id,
        account_type,
        account_holder_name,
        CONCAT(LEFT(account_number, 4), '****', RIGHT(account_number, 4)) as account_number_masked,
        bank_name,
        branch_name,
        is_primary,
        is_verified,
        verified_at,
        created_at
      FROM shop_bank_accounts
      WHERE shop_id = $1 AND is_active = true
      ORDER BY is_primary DESC, created_at DESC
    `;

        const result = await db.query(query, [shopId]);
        return result.rows;
    }

    /**
     * Set primary bank account
     * @param {string} shopId - Shop UUID
     * @param {number} accountId - Account ID
     * @returns {Object} Updated account
     */
    async setPrimaryBankAccount(shopId, accountId) {
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Verify account belongs to shop
            const checkQuery =
                "SELECT id FROM shop_bank_accounts WHERE id = $1 AND shop_id = $2 AND is_active = true";
            const checkResult = await client.query(checkQuery, [
                accountId,
                shopId,
            ]);

            if (checkResult.rows.length === 0) {
                throw new ApiError(404, "Bank account not found");
            }

            // Unset all primaries
            await client.query(
                "UPDATE shop_bank_accounts SET is_primary = false WHERE shop_id = $1",
                [shopId],
            );

            // Set new primary
            const updateQuery = `
        UPDATE shop_bank_accounts 
        SET is_primary = true, updated_at = NOW()
        WHERE id = $1
        RETURNING id, account_type, account_holder_name,
          CONCAT(LEFT(account_number, 4), '****', RIGHT(account_number, 4)) as account_number_masked,
          bank_name, is_primary
      `;

            const result = await client.query(updateQuery, [accountId]);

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

        const result = await db.query(query, [shopId]);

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

        const result = await db.query(query);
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
        type_name_bn,
        description,
        icon,
        is_active
      FROM shop_types
      WHERE is_active = true
      ORDER BY type_name ASC
    `;

        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Update shop address
     * @param {string} shopId - Shop UUID
     * @param {Object} addressData - Address data
     * @returns {Object} Updated address
     */
    async updateAddress(shopId, addressData) {
        const client = await db.getClient();

        try {
            await client.query("BEGIN");

            // Get current address ID
            const shopQuery = "SELECT address_id FROM shops WHERE id = $1";
            const shopResult = await client.query(shopQuery, [shopId]);

            if (shopResult.rows.length === 0) {
                throw new ApiError(404, "Shop not found");
            }

            const currentAddressId = shopResult.rows[0].address_id;

            let addressId;

            if (currentAddressId) {
                // Update existing address
                const updateQuery = `
          UPDATE addresses
          SET 
            division = $1,
            district = $2,
            thana = $3,
            post_office = $4,
            detailed_address = $5,
            updated_at = NOW()
          WHERE id = $6
          RETURNING id
        `;

                await client.query(updateQuery, [
                    addressData.division,
                    addressData.district,
                    addressData.thana,
                    addressData.post_office || null,
                    addressData.detailed_address,
                    currentAddressId,
                ]);

                addressId = currentAddressId;
            } else {
                // Create new address
                const insertQuery = `
          INSERT INTO addresses (division, district, thana, post_office, detailed_address)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
        `;

                const insertResult = await client.query(insertQuery, [
                    addressData.division,
                    addressData.district,
                    addressData.thana,
                    addressData.post_office || null,
                    addressData.detailed_address,
                ]);

                addressId = insertResult.rows[0].id;

                // Link to shop
                await client.query(
                    "UPDATE shops SET address_id = $1, updated_at = NOW() WHERE id = $2",
                    [addressId, shopId],
                );
            }

            // Fetch updated address
            const addressQuery = `
        SELECT 
          a.id,
          a.detailed_address,
          a.division,
          a.district,
          a.thana,
          a.post_office
        FROM addresses a
        WHERE a.id = $1
      `;

            const result = await client.query(addressQuery, [addressId]);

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
      FROM shop_documents
      WHERE shop_id = $1
      ORDER BY created_at DESC
    `;

        const result = await db.query(query, [shopId]);
        return result.rows;
    }
}

module.exports = new ShopProfileService();
