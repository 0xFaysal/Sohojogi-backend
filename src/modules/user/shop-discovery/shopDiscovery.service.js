/**
 * Shop Discovery Service
 * ======================
 * Business logic for users discovering and interacting with partner shops
 *
 * Features (U-SHP-*):
 * - U-SHP-001: Browse Partner Shops [H]
 * - U-SHP-002: Shop Search [H]
 * - U-SHP-004: Shop Details [H]
 * - U-SHP-005: Shop Categories [M]
 * - U-SHP-006: Favorite Shops [M]
 * - U-SHP-007: Give Shop Review [H]
 * - U-SHP-008: View Shop Reviews [M]
 * - U-SHP-009: Shop Contact Info [M]
 * - U-SHP-010: Shop Credit Policy [H]
 * - U-SHP-011: Nearby Shops [H]
 *
 * Note: The reviews table uses INT for reviewed_id,
 * but shops table uses UUID for id. We cast appropriately.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class ShopDiscoveryService {
    /**
     * ==========================================
     * SHOP LISTING & SEARCH
     * ==========================================
     */

    /**
     * U-SHP-001: Browse Partner Shops
     * Get paginated list of approved shops with filters
     * @param {Object} filters - Filter options
     * @param {number} limit - Items per page
     * @param {number} offset - Pagination offset
     * @param {string} userId - Optional: current user ID for favorites status
     */
    async getShops(filters = {}, limit = 20, offset = 0, userId = null) {
        try {
            const {
                shopTypeId,
                divisionId,
                districtId,
                thanaId,
                minRating,
                sortBy = "created_at",
                sortOrder = "DESC",
                searchQuery,
            } = filters;

            // Build dynamic WHERE clauses
            const conditions = [
                `s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')`,
            ];
            const params = [];
            let paramIndex = 1;

            if (shopTypeId) {
                conditions.push(`s.shop_type_id = $${paramIndex++}`);
                params.push(shopTypeId);
            }

            if (divisionId) {
                conditions.push(`a.division = $${paramIndex++}`);
                params.push(divisionId);
            }

            if (districtId) {
                conditions.push(`a.district = $${paramIndex++}`);
                params.push(districtId);
            }

            if (thanaId) {
                conditions.push(`a.thana = $${paramIndex++}`);
                params.push(thanaId);
            }

            if (minRating) {
                // Use subquery for rating filter since reviews table may have different ID format
                conditions.push(`COALESCE((
          SELECT AVG(r.rating) 
          FROM reviews r 
          WHERE r.reviewed_type = 'SHOP' 
            AND r.reviewed_id::text = s.id::text 
            AND r.status = 'PUBLISHED'
        ), 0) >= $${paramIndex++}`);
                params.push(minRating);
            }

            if (searchQuery) {
                conditions.push(`(
          s.shop_name ILIKE $${paramIndex} OR
          s.shop_code ILIKE $${paramIndex} OR
          st.type_name ILIKE $${paramIndex}
        )`);
                params.push(`%${searchQuery}%`);
                paramIndex++;
            }

            // Valid sort columns (use the inline subquery aliases from the SELECT)
            const validSortColumns = {
                created_at: "s.created_at",
                shop_name: "s.shop_name",
                rating: "avg_rating",
                review_count: "review_count",
            };

            const sortColumn = validSortColumns[sortBy] || "s.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            // Build favorite join if user is authenticated
            const favoriteJoin = userId
                ? `LEFT JOIN saved_shops ss ON s.id = ss.shop_id AND ss.user_id = $${paramIndex++}`
                : "";
            if (userId) {
                params.push(userId);
            }

            const favoriteSelect = userId
                ? `, CASE WHEN ss.id IS NOT NULL THEN true ELSE false END as is_favorited`
                : "";

            // Add pagination params
            const limitParam = paramIndex++;
            const offsetParam = paramIndex++;
            params.push(limit, offset);

            // Note: Reviews table has reviewed_id as INT, but shops.id is UUID
            // We use inline subquery for rating calculation to handle this properly
            const query = `
        SELECT 
          s.id,
          s.shop_code,
          s.shop_name,
          s.shop_phone,
          s.shop_email,
          s.shop_logo,
          s.qr_code,
          st.id as shop_type_id,
          st.type_name as shop_type,
          st.icon as shop_type_icon,
          a.detailed_address,
          a.division as division_name,
          a.district as district_name,
          a.thana as thana_name,
          a.latitude,
          a.longitude,
          COALESCE((
            SELECT AVG(r.rating) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as avg_rating,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as review_count,
          s.created_at
          ${favoriteSelect}
        FROM shops s
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        INNER JOIN addresses a ON s.address_id = a.id
        ${favoriteJoin}
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

            // Get total count for pagination
            const countQuery = `
        SELECT COUNT(*) as total
        FROM shops s
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        INNER JOIN addresses a ON s.address_id = a.id
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2); // Remove limit and offset

            const [shops, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                shops,
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching shops:", error);
            throw error;
        }
    }

    /**
     * U-SHP-002: Shop Search
     * Advanced search with multiple criteria
     */
    async searchShops(
        searchQuery,
        filters = {},
        limit = 20,
        offset = 0,
        userId = null,
    ) {
        // Delegate to getShops with searchQuery filter
        return this.getShops({...filters, searchQuery}, limit, offset, userId);
    }

    /**
     * U-SHP-004: Get Shop Details
     * Get complete details of a single shop
     */
    async getShopDetails(shopId, userId = null) {
        try {
            // Build favorite status if user is authenticated
            const favoriteJoin = userId
                ? `LEFT JOIN saved_shops ss ON s.id = ss.shop_id AND ss.user_id = $2`
                : "";
            const favoriteSelect = userId
                ? `, CASE WHEN ss.id IS NOT NULL THEN true ELSE false END as is_favorited,
           ss.nickname as user_nickname,
           ss.notes as user_notes`
                : "";

            const params = userId ? [shopId, userId] : [shopId];

            // Note: Reviews table has reviewed_id stored as text representation of UUID
            const query = `
        WITH customer_stats AS (
          SELECT 
            shop_id,
            COUNT(*) as total_customers,
            SUM(transaction_count) as total_transactions
          FROM shop_customers
          GROUP BY shop_id
        )
        SELECT 
          s.id,
          s.shop_code,
          s.shop_name,
          s.shop_phone,
          s.shop_email,
          s.shop_logo,
          s.qr_code,
          s.tin_number,
          s.trade_license_no,
          s.created_at as member_since,
          st.id as shop_type_id,
          st.type_name as shop_type,
          st.description as shop_type_description,
          st.icon as shop_type_icon,
          a.detailed_address,
          a.latitude,
          a.longitude,
          a.division as division_name,
          a.district as district_name,
          a.thana as thana_name,
          a.post_office as post_office_name,
          COALESCE((
            SELECT AVG(r.rating) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as avg_rating,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0)::int as review_count,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
              AND r.rating >= 4
          ), 0)::int as positive_reviews,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
              AND r.rating <= 2
          ), 0)::int as negative_reviews,
          COALESCE(customer_stats.total_customers, 0)::int as total_customers,
          COALESCE(customer_stats.total_transactions, 0)::int as total_transactions
          ${favoriteSelect}
        FROM shops s
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        INNER JOIN addresses a ON s.address_id = a.id
        LEFT JOIN customer_stats ON s.id = customer_stats.shop_id
        ${favoriteJoin}
        WHERE s.id = $1 AND s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')
      `;

            const shop = await db.oneOrNone(query, params);

            if (!shop) {
                throw ApiError.notFound("Shop not found");
            }

            // Fetch working hours
            const workingHours = await db.manyOrNone(
                `SELECT 
          day_of_week,
          is_open,
          open_time,
          close_time,
          break_start,
          break_end
        FROM shop_working_hours
        WHERE shop_id = $1
        ORDER BY CASE day_of_week
          WHEN 'SUNDAY' THEN 1
          WHEN 'MONDAY' THEN 2
          WHEN 'TUESDAY' THEN 3
          WHEN 'WEDNESDAY' THEN 4
          WHEN 'THURSDAY' THEN 5
          WHEN 'FRIDAY' THEN 6
          WHEN 'SATURDAY' THEN 7
        END`,
                [shopId],
            );

            return {
                ...shop,
                working_hours: workingHours,
            };
        } catch (error) {
            logger.error("Error fetching shop details:", error);
            throw error;
        }
    }

    /**
     * U-SHP-010: Get Shop Credit Policy
     * Get shop's credit/due policy settings
     */
    async getShopCreditPolicy(shopId) {
        try {
            const query = `
        SELECT 
          ss.default_due_days,
          ss.max_due_amount,
          ss.min_credit_score_required,
          ss.allow_partial_payment,
          ss.auto_reminder_enabled,
          ss.reminder_days_before,
          lfr.rule_name as late_fee_rule_name,
          lfr.fee_type as late_fee_type,
          lfr.fee_value as late_fee_value,
          lfr.grace_period_days,
          lfr.max_fee_amount as late_fee_max,
          lfr.apply_after_days as late_fee_apply_after
        FROM shops s
        LEFT JOIN shop_settings ss ON s.id = ss.shop_id
        LEFT JOIN late_fee_rules lfr ON s.id = lfr.shop_id AND lfr.is_active = true
        WHERE s.id = $1 AND s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')
      `;

            const policy = await db.oneOrNone(query, [shopId]);

            if (!policy) {
                throw ApiError.notFound("Shop not found");
            }

            return {
                due_days: policy.default_due_days || 7,
                max_due_amount: parseFloat(policy.max_due_amount) || 5000.0,
                min_credit_score: policy.min_credit_score_required || 400,
                partial_payment_allowed: policy.allow_partial_payment ?? true,
                auto_reminder: policy.auto_reminder_enabled ?? true,
                reminder_days_before: policy.reminder_days_before || 1,
                late_fee: policy.late_fee_rule_name
                    ? {
                          name: policy.late_fee_rule_name,
                          type: policy.late_fee_type,
                          value: parseFloat(policy.late_fee_value),
                          grace_period_days: policy.grace_period_days,
                          max_amount: policy.late_fee_max
                              ? parseFloat(policy.late_fee_max)
                              : null,
                          apply_after_days: policy.late_fee_apply_after,
                      }
                    : null,
            };
        } catch (error) {
            logger.error("Error fetching shop credit policy:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * SHOP CATEGORIES
     * ==========================================
     */

    /**
     * U-SHP-005: Get Shop Categories
     * Get all active shop types/categories
     */
    async getShopCategories() {
        try {
            const query = `
        SELECT 
          st.id,
          st.type_name,
          st.description,
          st.icon,
          COUNT(s.id) as shop_count
        FROM shop_types st
        LEFT JOIN shops s ON st.id = s.shop_type_id AND s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')
        WHERE st.is_active = true
        GROUP BY st.id, st.type_name, st.description, st.icon
        ORDER BY st.type_name
      `;

            return await db.manyOrNone(query);
        } catch (error) {
            logger.error("Error fetching shop categories:", error);
            throw error;
        }
    }

    /**
     * Get shops by category
     */
    async getShopsByCategory(typeId, limit = 20, offset = 0, userId = null) {
        return this.getShops({shopTypeId: typeId}, limit, offset, userId);
    }

    /**
     * ==========================================
     * FAVORITES MANAGEMENT
     * ==========================================
     */

    /**
     * U-SHP-006: Add shop to favorites
     */
    async addToFavorites(userId, shopId, nickname = null, notes = null) {
        try {
            // Verify shop exists and is approved
            const shop = await db.oneOrNone(
                `SELECT id, shop_name FROM shops WHERE id = $1 AND status IN ('APPROVED', 'ACTIVE')`,
                [shopId],
            );

            if (!shop) {
                throw ApiError.notFound("Shop not found");
            }

            // Check if already favorited
            const existing = await db.oneOrNone(
                `SELECT saved_id FROM saved_shops WHERE user_id = $1 AND shop_id = $2`,
                [userId, shopId],
            );

            if (existing) {
                throw ApiError.conflict("Shop already in favorites");
            }

            const result = await db.one(
                `INSERT INTO saved_shops (user_id, shop_id, nickname, notes, is_favorite)
         VALUES ($1, $2, $3, $4, true)
         RETURNING saved_id, created_at`,
                [userId, shopId, nickname, notes],
            );

            return {
                saved_id: result.saved_id,
                shop_id: shopId,
                shop_name: shop.shop_name,
                nickname,
                notes,
                created_at: result.created_at,
            };
        } catch (error) {
            logger.error("Error adding to favorites:", error);
            throw error;
        }
    }

    /**
     * Remove shop from favorites
     */
    async removeFromFavorites(userId, shopId) {
        try {
            const result = await db.result(
                `DELETE FROM saved_shops WHERE user_id = $1 AND shop_id = $2`,
                [userId, shopId],
            );

            if (result.rowCount === 0) {
                throw ApiError.notFound("Shop not in favorites");
            }

            return {message: "Shop removed from favorites"};
        } catch (error) {
            logger.error("Error removing from favorites:", error);
            throw error;
        }
    }

    /**
     * Get user's favorite shops
     */
    async getFavoriteShops(userId, limit = 50, offset = 0) {
        try {
            const query = `
        SELECT 
          ss.id as saved_id,
          ss.nickname,
          ss.notes,
          ss.is_favorite,
          ss.created_at as saved_at,
          s.id as shop_id,
          s.shop_code,
          s.shop_name,
          s.shop_phone,
          s.shop_logo,
          st.type_name as shop_type,
          a.detailed_address,
          a.district as district_name,
          a.thana as thana_name,
          COALESCE((
            SELECT AVG(r.rating) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as avg_rating,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as review_count
        FROM saved_shops ss
        INNER JOIN shops s ON ss.shop_id = s.id
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        INNER JOIN addresses a ON s.address_id = a.id
        WHERE ss.user_id = $1 AND s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')
        ORDER BY ss.created_at DESC
        LIMIT $2 OFFSET $3
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM saved_shops ss
        INNER JOIN shops s ON ss.shop_id = s.id
        WHERE ss.user_id = $1 AND s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')
      `;

            const [favorites, countResult] = await Promise.all([
                db.manyOrNone(query, [userId, limit, offset]),
                db.one(countQuery, [userId]),
            ]);

            return {
                favorites,
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching favorite shops:", error);
            throw error;
        }
    }

    /**
     * Update favorite shop details (nickname, notes)
     */
    async updateFavorite(userId, shopId, updates) {
        try {
            const {nickname, notes} = updates;

            const result = await db.oneOrNone(
                `UPDATE saved_shops 
         SET nickname = COALESCE($3, nickname),
             notes = COALESCE($4, notes)
         WHERE user_id = $1 AND shop_id = $2
         RETURNING saved_id, nickname, notes`,
                [userId, shopId, nickname, notes],
            );

            if (!result) {
                throw ApiError.notFound("Shop not in favorites");
            }

            return result;
        } catch (error) {
            logger.error("Error updating favorite:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * REVIEWS
     * ==========================================
     */

    /**
     * U-SHP-007: Give Shop Review
     */
    async createReview(userId, shopId, reviewData) {
        try {
            const {
                rating,
                review_text,
                is_anonymous = false,
                due_id = null,
            } = reviewData;

            // Verify shop exists
            const shop = await db.oneOrNone(
                `SELECT id FROM shops WHERE id = $1 AND status IN ('APPROVED', 'ACTIVE')`,
                [shopId],
            );

            if (!shop) {
                throw ApiError.notFound("Shop not found");
            }

            // Check if user has any transaction history with this shop (optional validation)
            const hasTransaction = await db.oneOrNone(
                `SELECT 1 FROM shop_customers WHERE shop_id = $1 AND user_id = $2`,
                [shopId, userId],
            );

            // If due_id provided, verify it belongs to this user and shop
            if (due_id) {
                const validDue = await db.oneOrNone(
                    `SELECT id FROM dues WHERE id = $1 AND user_id = $2 AND shop_id = $3`,
                    [due_id, userId, shopId],
                );

                if (!validDue) {
                    throw ApiError.badRequest("Invalid due reference");
                }
            }

            // Check if user already reviewed this shop (allow one review per shop, or one per due)
            const existingReview = due_id
                ? await db.oneOrNone(
                      `SELECT id FROM reviews 
             WHERE reviewer_type = 'USER' AND reviewer_id::uuid = $1 
             AND reviewed_type = 'SHOP' AND reviewed_id::uuid = $2 
             AND due_id = $3`,
                      [userId, shopId, due_id],
                  )
                : await db.oneOrNone(
                      `SELECT id FROM reviews 
             WHERE reviewer_type = 'USER' AND reviewer_id::uuid = $1 
             AND reviewed_type = 'SHOP' AND reviewed_id::uuid = $2 
             AND due_id IS NULL`,
                      [userId, shopId],
                  );

            if (existingReview) {
                throw ApiError.conflict("You have already reviewed this shop");
            }

            const review = await db.one(
                `INSERT INTO reviews (
          reviewer_type, reviewer_id, reviewed_type, reviewed_id,
          due_id, rating, review_text, is_anonymous, status
        ) VALUES ('USER', $1, 'SHOP', $2, $3, $4, $5, $6, 'PUBLISHED')
        RETURNING id, rating, review_text, is_anonymous, status, created_at`,
                [userId, shopId, due_id, rating, review_text, is_anonymous],
            );

            return {
                ...review,
                shop_id: shopId,
                has_transaction_history: !!hasTransaction,
            };
        } catch (error) {
            logger.error("Error creating review:", error);
            throw error;
        }
    }

    /**
     * U-SHP-008: View Shop Reviews
     */
    async getShopReviews(shopId, filters = {}, limit = 20, offset = 0) {
        try {
            const {
                minRating,
                maxRating,
                sortBy = "created_at",
                sortOrder = "DESC",
            } = filters;

            const conditions = [
                `r.reviewed_type = 'SHOP'`,
                `r.reviewed_id::uuid = $1`,
                `r.status = 'PUBLISHED'`,
            ];
            const params = [shopId];
            let paramIndex = 2;

            if (minRating) {
                conditions.push(`r.rating >= $${paramIndex++}`);
                params.push(minRating);
            }

            if (maxRating) {
                conditions.push(`r.rating <= $${paramIndex++}`);
                params.push(maxRating);
            }

            const validSortColumns = {
                created_at: "r.created_at",
                rating: "r.rating",
            };
            const sortColumn = validSortColumns[sortBy] || "r.created_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          r.id as review_id,
          r.rating,
          r.review_text,
          r.is_anonymous,
          r.response_text,
          r.responded_at,
          r.created_at,
          CASE 
            WHEN r.is_anonymous THEN NULL 
            ELSE u.first_name || ' ' || LEFT(u.last_name, 1) || '.'
          END as reviewer_name,
          CASE 
            WHEN r.is_anonymous THEN NULL 
            ELSE u.profile_photo
          END as reviewer_photo
        FROM reviews r
        LEFT JOIN users u ON r.reviewer_id::uuid = u.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM reviews r
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [reviews, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            // Get rating distribution
            const ratingDistribution = await db.manyOrNone(
                `SELECT 
          rating,
          COUNT(*) as count
        FROM reviews
        WHERE reviewed_type = 'SHOP' 
          AND reviewed_id::uuid = $1 
          AND status = 'PUBLISHED'
        GROUP BY rating
        ORDER BY rating DESC`,
                [shopId],
            );

            return {
                reviews,
                total: parseInt(countResult.total),
                rating_distribution: ratingDistribution,
            };
        } catch (error) {
            logger.error("Error fetching shop reviews:", error);
            throw error;
        }
    }

    /**
     * Update user's review
     */
    async updateReview(userId, reviewId, updates) {
        try {
            const {rating, review_text} = updates;

            const review = await db.oneOrNone(
                `UPDATE reviews 
         SET rating = COALESCE($3, rating),
             review_text = COALESCE($4, review_text),
             updated_at = NOW()
         WHERE id = $1 
           AND reviewer_type = 'USER' 
           AND reviewer_id::uuid = $2
           AND status != 'HIDDEN'
         RETURNING id, rating, review_text, updated_at`,
                [reviewId, userId, rating, review_text],
            );

            if (!review) {
                throw ApiError.notFound(
                    "Review not found or cannot be updated",
                );
            }

            return review;
        } catch (error) {
            logger.error("Error updating review:", error);
            throw error;
        }
    }

    /**
     * Delete user's review
     */
    async deleteReview(userId, reviewId) {
        try {
            const result = await db.result(
                `DELETE FROM reviews 
         WHERE id = $1 
           AND reviewer_type = 'USER' 
           AND reviewer_id::uuid = $2`,
                [reviewId, userId],
            );

            if (result.rowCount === 0) {
                throw ApiError.notFound("Review not found");
            }

            return {message: "Review deleted successfully"};
        } catch (error) {
            logger.error("Error deleting review:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * NEARBY SHOPS (Location-based)
     * ==========================================
     */

    /**
     * U-SHP-011: Get Nearby Shops
     * Uses Haversine formula for distance calculation
     */
    async getNearbyShops(
        latitude,
        longitude,
        radiusKm = 5,
        filters = {},
        limit = 20,
        offset = 0,
        userId = null,
    ) {
        try {
            const {shopTypeId, minRating} = filters;

            // Build conditions
            const conditions = [
                `s.status IN ('APPROVED', 'ACTIVE', 'EMAIL_VERIFIED')`,
                `a.latitude IS NOT NULL`,
                `a.longitude IS NOT NULL`,
            ];
            const params = [latitude, longitude];
            let paramIndex = 3;

            if (shopTypeId) {
                conditions.push(`s.shop_type_id = $${paramIndex++}`);
                params.push(shopTypeId);
            }

            if (minRating) {
                // Use subquery for rating filter since reviews table has different ID type
                conditions.push(`COALESCE((
          SELECT AVG(r.rating) 
          FROM reviews r 
          WHERE r.reviewed_type = 'SHOP' 
            AND r.reviewed_id::text = s.id::text 
            AND r.status = 'PUBLISHED'
        ), 0) >= $${paramIndex++}`);
                params.push(minRating);
            }

            // Favorite join
            const favoriteJoin = userId
                ? `LEFT JOIN saved_shops ss ON s.id = ss.shop_id AND ss.user_id = $${paramIndex++}`
                : "";
            if (userId) {
                params.push(userId);
            }

            const favoriteSelect = userId
                ? `, CASE WHEN ss.id IS NOT NULL THEN true ELSE false END as is_favorited`
                : "";

            params.push(radiusKm, limit, offset);
            const radiusParam = paramIndex++;
            const limitParam = paramIndex++;
            const offsetParam = paramIndex;

            // Haversine formula for distance calculation
            // Note: Reviews table has reviewed_id stored differently, using inline subquery
            const query = `
        SELECT 
          s.id,
          s.shop_code,
          s.shop_name,
          s.shop_phone,
          s.shop_logo,
          st.type_name as shop_type,
          st.icon as shop_type_icon,
          a.detailed_address,
          a.latitude,
          a.longitude,
          a.district as district_name,
          a.thana as thana_name,
          COALESCE((
            SELECT AVG(r.rating) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as avg_rating,
          COALESCE((
            SELECT COUNT(*) 
            FROM reviews r 
            WHERE r.reviewed_type = 'SHOP' 
              AND r.reviewed_id::text = s.id::text 
              AND r.status = 'PUBLISHED'
          ), 0) as review_count,
          (
            6371 * acos(
              cos(radians($1)) * cos(radians(a.latitude)) *
              cos(radians(a.longitude) - radians($2)) +
              sin(radians($1)) * sin(radians(a.latitude))
            )
          ) AS distance_km
          ${favoriteSelect}
        FROM shops s
        INNER JOIN shop_types st ON s.shop_type_id = st.id
        INNER JOIN addresses a ON s.address_id = a.id
        ${favoriteJoin}
        WHERE ${conditions.join(" AND ")}
        AND (
          6371 * acos(
            cos(radians($1)) * cos(radians(a.latitude)) *
            cos(radians(a.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(a.latitude))
          )
        ) <= $${radiusParam}
        ORDER BY distance_km ASC
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

            const shops = await db.manyOrNone(query, params);

            return {
                shops,
                center: {latitude, longitude},
                radius_km: radiusKm,
            };
        } catch (error) {
            logger.error("Error fetching nearby shops:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * USER-SHOP RELATIONSHIP
     * ==========================================
     */

    /**
     * Get user's relationship with a shop (customer status)
     */
    async getUserShopRelationship(userId, shopId) {
        try {
            const query = `
        SELECT 
          sc.relation_id,
          sc.custom_credit_limit,
          sc.total_due_given,
          sc.total_due_paid,
          sc.current_due_balance,
          sc.transaction_count,
          sc.average_payment_days,
          sc.last_transaction_date,
          sc.shop_rating_for_user,
          sc.is_blocked,
          sc.blocked_reason,
          sc.created_at as customer_since
        FROM shop_customers sc
        WHERE sc.shop_id = $1 AND sc.user_id = $2
      `;

            const relationship = await db.oneOrNone(query, [shopId, userId]);

            return (
                relationship || {
                    is_customer: false,
                    message: "No transaction history with this shop",
                }
            );
        } catch (error) {
            logger.error("Error fetching user-shop relationship:", error);
            throw error;
        }
    }
}

module.exports = new ShopDiscoveryService();
