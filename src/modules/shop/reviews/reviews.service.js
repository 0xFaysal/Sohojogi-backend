/**
 * Shop Reviews Service
 * =====================
 * Business logic for shop review management
 *
 * Features:
 * - S-REV-001: View Ratings [H]
 * - S-REV-002: Read Reviews [H]
 * - S-REV-003: Reply Review [M]
 * - S-REV-004: Report Review [M]
 * - S-REV-005: Review Analytics [L]
 *
 * Related User Features:
 * - U-TXN-017: Receive Shop Review
 * - U-TXN-018: Give Shop Review
 * - U-SHP-007: Give Shop Review
 * - U-SHP-008: View Shop Reviews
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const socketService = require("../../../services/socket.service");
const logger = require("../../../utils/logger");

class ShopReviewsService {
    // ========================================
    // S-REV-001: View Ratings Summary
    // ========================================

    /**
     * Get shop ratings summary
     * @param {string} shopId - Shop UUID
     * @returns {Object} Ratings summary
     */
    async getRatingsSummary(shopId) {
        const result = await db.result(
            `SELECT 
        COUNT(*) as total_reviews,
        AVG(rating) as average_rating,
        COUNT(*) FILTER (WHERE rating >= 4.5) as five_star,
        COUNT(*) FILTER (WHERE rating >= 3.5 AND rating < 4.5) as four_star,
        COUNT(*) FILTER (WHERE rating >= 2.5 AND rating < 3.5) as three_star,
        COUNT(*) FILTER (WHERE rating >= 1.5 AND rating < 2.5) as two_star,
        COUNT(*) FILTER (WHERE rating < 1.5) as one_star
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 AND status = 'PUBLISHED'`,
            [shopId],
        );

        const stats = result.rows[0];
        const totalReviews = parseInt(stats.total_reviews) || 0;

        // Calculate distribution percentages
        const distribution = {
            5: {count: parseInt(stats.five_star), percentage: 0},
            4: {count: parseInt(stats.four_star), percentage: 0},
            3: {count: parseInt(stats.three_star), percentage: 0},
            2: {count: parseInt(stats.two_star), percentage: 0},
            1: {count: parseInt(stats.one_star), percentage: 0},
        };

        if (totalReviews > 0) {
            for (const key in distribution) {
                distribution[key].percentage = Math.round(
                    (distribution[key].count / totalReviews) * 100,
                );
            }
        }

        // Get recent trend (last 30 days vs previous 30 days)
        const trendResult = await db.result(
            `SELECT 
        AVG(rating) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as recent_avg,
        AVG(rating) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as previous_avg,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as recent_count,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days') as previous_count
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 AND status = 'PUBLISHED'`,
            [shopId],
        );

        const trend = trendResult.rows[0];
        const recentAvg = parseFloat(trend.recent_avg) || 0;
        const previousAvg = parseFloat(trend.previous_avg) || 0;
        const trendDirection =
            recentAvg > previousAvg
                ? "UP"
                : recentAvg < previousAvg
                  ? "DOWN"
                  : "STABLE";

        return {
            average_rating:
                parseFloat(stats.average_rating)?.toFixed(1) || "0.0",
            total_reviews: totalReviews,
            distribution,
            trend: {
                direction: trendDirection,
                recent_avg: recentAvg.toFixed(1),
                recent_count: parseInt(trend.recent_count) || 0,
                change: (recentAvg - previousAvg).toFixed(2),
            },
        };
    }

    // ========================================
    // S-REV-002: Read Reviews
    // ========================================

    /**
     * Get shop reviews
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} Paginated reviews
     */
    async getReviews(shopId, filters = {}) {
        const {
            page = 1,
            limit = 20,
            rating,
            has_response,
            sort_by = "created_at",
            sort_order = "DESC",
            search,
        } = filters;

        const offset = (page - 1) * limit;
        const conditions = [
            `r.reviewed_type = 'SHOP'`,
            `r.reviewed_id = $1`,
            `r.status = 'PUBLISHED'`,
        ];
        const params = [shopId];
        let paramIndex = 2;

        if (rating) {
            conditions.push(`FLOOR(r.rating) = $${paramIndex}`);
            params.push(rating);
            paramIndex++;
        }

        if (has_response === true) {
            conditions.push(`r.response_text IS NOT NULL`);
        } else if (has_response === false) {
            conditions.push(`r.response_text IS NULL`);
        }

        if (search) {
            conditions.push(`r.review_text ILIKE $${paramIndex}`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");
        const validSortColumns = ["created_at", "rating"];
        const orderBy = validSortColumns.includes(sort_by)
            ? sort_by
            : "created_at";
        const order = sort_order.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) FROM reviews r WHERE ${whereClause}`,
            params,
        );

        // Get reviews
        const reviewsResult = await db.result(
            `SELECT 
        r.id, r.reviewer_type, r.reviewer_id, r.due_id, r.rating,
        r.review_text, r.is_anonymous, r.response_text, r.responded_at,
        r.created_at,
        u.first_name, u.last_name, u.profile_photo,
        d.due_code
       FROM reviews r
       LEFT JOIN users u ON u.id = r.reviewer_id AND r.reviewer_type = 'USER'
       LEFT JOIN dues d ON d.id = r.due_id
       WHERE ${whereClause}
       ORDER BY r.${orderBy} ${order}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
            [...params, limit, offset],
        );

        const total = parseInt(countResult.rows[0].count);

        return {
            reviews: reviewsResult.rows.map((r) => ({
                id: r.id,
                rating: parseFloat(r.rating),
                review_text: r.review_text,
                is_anonymous: r.is_anonymous,
                created_at: r.created_at,
                reviewer: r.is_anonymous
                    ? {
                          name: "Anonymous",
                          avatar: null,
                      }
                    : {
                          id: r.reviewer_id,
                          type: r.reviewer_type,
                          name: r.first_name
                              ? `${r.first_name} ${r.last_name}`
                              : "Unknown",
                          avatar: r.profile_photo,
                      },
                due: r.due_id ? {id: r.due_id, code: r.due_code} : null,
                response: r.response_text
                    ? {
                          text: r.response_text,
                          responded_at: r.responded_at,
                      }
                    : null,
            })),
            pagination: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: limit,
                has_next: page * limit < total,
                has_prev: page > 1,
            },
        };
    }

    /**
     * Get single review details
     * @param {string} shopId - Shop UUID
     * @param {number} reviewId - Review ID
     * @returns {Object} Review details
     */
    async getReviewDetails(shopId, reviewId) {
        const result = await db.result(
            `SELECT 
        r.*,
        u.id as user_id, u.first_name, u.last_name, u.profile_photo, u.phone,
        d.due_code, d.original_amount, d.current_balance, d.status as due_status
       FROM reviews r
       LEFT JOIN users u ON u.id = r.reviewer_id AND r.reviewer_type = 'USER'
       LEFT JOIN dues d ON d.id = r.due_id
       WHERE r.id = $1 AND r.reviewed_type = 'SHOP' AND r.reviewed_id = $2`,
            [reviewId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Review not found");
        }

        const r = result.rows[0];

        return {
            id: r.id,
            rating: parseFloat(r.rating),
            review_text: r.review_text,
            is_anonymous: r.is_anonymous,
            status: r.status,
            created_at: r.created_at,
            reviewer: r.is_anonymous
                ? {
                      name: "Anonymous",
                      avatar: null,
                  }
                : {
                      id: r.user_id,
                      name: `${r.first_name} ${r.last_name}`,
                      avatar: r.profile_photo,
                      phone: r.phone,
                  },
            due: r.due_id
                ? {
                      id: r.due_id,
                      code: r.due_code,
                      original_amount: parseFloat(r.original_amount),
                      current_balance: parseFloat(r.current_balance),
                      status: r.due_status,
                  }
                : null,
            response: r.response_text
                ? {
                      text: r.response_text,
                      responded_at: r.responded_at,
                  }
                : null,
        };
    }

    // ========================================
    // S-REV-003: Reply to Review
    // ========================================

    /**
     * Respond to a review
     * @param {string} shopId - Shop UUID
     * @param {number} reviewId - Review ID
     * @param {string} responseText - Response text
     * @returns {Object} Updated review
     */
    async respondToReview(shopId, reviewId, responseText) {
        const existing = await db.result(
            `SELECT * FROM reviews 
       WHERE id = $1 AND reviewed_type = 'SHOP' AND reviewed_id = $2`,
            [reviewId, shopId],
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Review not found");
        }

        const result = await db.result(
            `UPDATE reviews SET
        response_text = $1,
        responded_at = NOW(),
        updated_at = NOW()
      WHERE id = $2
      RETURNING *`,
            [responseText, reviewId],
        );

        // Notify reviewer if not anonymous
        const review = existing.rows[0];
        if (!review.is_anonymous && review.reviewer_type === "USER") {
            const shopInfo = await db.result(
                `SELECT shop_name FROM shops WHERE id = $1`,
                [shopId],
            );

            const reviewTitle = `${shopInfo.rows[0].shop_name} responded to your review`;
            const reviewMsg = `The shop responded: "${responseText.substring(0, 100)}${responseText.length > 100 ? "..." : ""}"`;
            await db.result(
                `INSERT INTO notifications (
          recipient_type, recipient_id, notification_type, title, message,
          related_type, related_id, priority, channel
        ) VALUES ('USER', $1, 'REVIEW_RESPONSE', $2, $3, 'REVIEW', $4, 'NORMAL', 'PUSH')`,
                [review.reviewer_id, reviewTitle, reviewMsg, reviewId],
            );

            // Push real-time notification
            try {
                socketService.sendToEntity(
                    "USER",
                    review.reviewer_id,
                    "notification",
                    {
                        type: "REVIEW_RESPONSE",
                        title: reviewTitle,
                        message: reviewMsg,
                        data: {review_id: reviewId},
                        created_at: new Date().toISOString(),
                    },
                );
            } catch (e) {
                logger.warn("Socket emit failed:", e.message);
            }
        }

        return {
            id: result.rows[0].id,
            response_text: result.rows[0].response_text,
            responded_at: result.rows[0].responded_at,
        };
    }

    /**
     * Edit response to review
     * @param {string} shopId - Shop UUID
     * @param {number} reviewId - Review ID
     * @param {string} responseText - New response text
     * @returns {Object} Updated review
     */
    async editResponse(shopId, reviewId, responseText) {
        const existing = await db.result(
            `SELECT * FROM reviews 
       WHERE id = $1 AND reviewed_type = 'SHOP' AND reviewed_id = $2 AND response_text IS NOT NULL`,
            [reviewId, shopId],
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Review or response not found");
        }

        const result = await db.result(
            `UPDATE reviews SET
        response_text = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING *`,
            [responseText, reviewId],
        );

        return {
            id: result.rows[0].id,
            response_text: result.rows[0].response_text,
            updated_at: result.rows[0].updated_at,
        };
    }

    /**
     * Delete response to review
     * @param {string} shopId - Shop UUID
     * @param {number} reviewId - Review ID
     * @returns {Object} Result
     */
    async deleteResponse(shopId, reviewId) {
        const result = await db.result(
            `UPDATE reviews SET
        response_text = NULL,
        responded_at = NULL,
        updated_at = NOW()
      WHERE id = $1 AND reviewed_type = 'SHOP' AND reviewed_id = $2 AND response_text IS NOT NULL
      RETURNING id`,
            [reviewId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Review or response not found");
        }

        return {deleted: true, id: reviewId};
    }

    // ========================================
    // S-REV-004: Report Review
    // ========================================

    /**
     * Report a review
     * @param {string} shopId - Shop UUID
     * @param {number} reviewId - Review ID
     * @param {Object} reportData - Report data
     * @returns {Object} Report result
     */
    async reportReview(shopId, reviewId, reportData) {
        const {reason, description} = reportData;

        const existing = await db.result(
            `SELECT * FROM reviews 
       WHERE id = $1 AND reviewed_type = 'SHOP' AND reviewed_id = $2`,
            [reviewId, shopId],
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Review not found");
        }

        // Check if already reported by this shop
        const existingReport = await db.result(
            `SELECT id FROM review_reports 
       WHERE review_id = $1 AND reported_by_type = 'SHOP' AND reported_by_id = $2`,
            [reviewId, shopId],
        );

        if (existingReport.rows[0]) {
            throw new ApiError(400, "You have already reported this review");
        }

        const result = await db.result(
            `INSERT INTO review_reports (
        review_id, reported_by_type, reported_by_id, reason, description
      ) VALUES ($1, 'SHOP', $2, $3, $4)
      RETURNING *`,
            [reviewId, shopId, reason, description],
        );

        return {
            report_id: result.rows[0].id,
            review_id: reviewId,
            reason,
            status: "PENDING",
            created_at: result.rows[0].created_at,
        };
    }

    /**
     * Get reported reviews
     * @param {string} shopId - Shop UUID
     * @returns {Array} Reported reviews
     */
    async getReportedReviews(shopId) {
        const result = await db.result(
            `SELECT 
        rr.id as report_id, rr.reason, rr.description, rr.status, 
        rr.action_taken, rr.created_at as reported_at,
        r.id as review_id, r.rating, r.review_text, r.created_at as review_created
       FROM review_reports rr
       JOIN reviews r ON r.id = rr.review_id
       WHERE rr.reported_by_type = 'SHOP' AND rr.reported_by_id = $1
       ORDER BY rr.created_at DESC`,
            [shopId],
        );

        return result.rows.map((r) => ({
            report_id: r.report_id,
            reason: r.reason,
            description: r.description,
            status: r.status,
            action_taken: r.action_taken,
            reported_at: r.reported_at,
            review: {
                id: r.review_id,
                rating: parseFloat(r.rating),
                text: r.review_text,
                created_at: r.review_created,
            },
        }));
    }

    // ========================================
    // S-REV-005: Review Analytics
    // ========================================

    /**
     * Get review analytics
     * @param {string} shopId - Shop UUID
     * @param {Object} options - Options
     * @returns {Object} Analytics data
     */
    async getReviewAnalytics(shopId, options = {}) {
        const {period = "30"} = options;
        const days = parseInt(period);

        // Get rating trend over time
        const trendResult = await db.result(
            `SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        AVG(rating) as avg_rating
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 
         AND status = 'PUBLISHED'
         AND created_at >= NOW() - $2::interval
       GROUP BY DATE(created_at)
       ORDER BY date`,
            [shopId, `${days} days`],
        );

        // Get response rate
        const responseStats = await db.result(
            `SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE response_text IS NOT NULL) as responded
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 AND status = 'PUBLISHED'`,
            [shopId],
        );

        // Get sentiment breakdown (based on rating)
        const sentimentResult = await db.result(
            `SELECT 
        COUNT(*) FILTER (WHERE rating >= 4) as positive,
        COUNT(*) FILTER (WHERE rating >= 2.5 AND rating < 4) as neutral,
        COUNT(*) FILTER (WHERE rating < 2.5) as negative
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 
         AND status = 'PUBLISHED'
         AND created_at >= NOW() - $2::interval`,
            [shopId, `${days} days`],
        );

        // Get top keywords (simple word frequency from review text)
        const keywordsResult = await db.result(
            `SELECT 
        LOWER(word) as word,
        COUNT(*) as count
       FROM reviews r,
       LATERAL unnest(string_to_array(regexp_replace(r.review_text, '[^a-zA-Z\s]', '', 'g'), ' ')) AS word
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 
         AND status = 'PUBLISHED'
         AND LENGTH(word) > 3
         AND LOWER(word) NOT IN ('this', 'that', 'with', 'have', 'from', 'they', 'were', 'been', 'very', 'much', 'more', 'some')
       GROUP BY LOWER(word)
       HAVING COUNT(*) > 1
       ORDER BY count DESC
       LIMIT 10`,
            [shopId],
        );

        // Monthly comparison
        const monthlyComparison = await db.result(
            `SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as review_count,
        AVG(rating) as avg_rating
       FROM reviews
       WHERE reviewed_type = 'SHOP' AND reviewed_id = $1 
         AND status = 'PUBLISHED'
         AND created_at >= NOW() - INTERVAL '12 months'
       GROUP BY DATE_TRUNC('month', created_at)
       ORDER BY month DESC`,
            [shopId],
        );

        const totalReviews = parseInt(responseStats.rows[0].total) || 0;
        const respondedReviews = parseInt(responseStats.rows[0].responded) || 0;

        return {
            period_days: days,
            rating_trend: trendResult.rows.map((t) => ({
                date: t.date,
                count: parseInt(t.count),
                avg_rating: parseFloat(t.avg_rating).toFixed(1),
            })),
            response_rate: {
                total_reviews: totalReviews,
                responded: respondedReviews,
                rate_percentage:
                    totalReviews > 0
                        ? Math.round((respondedReviews / totalReviews) * 100)
                        : 0,
            },
            sentiment: {
                positive: parseInt(sentimentResult.rows[0].positive) || 0,
                neutral: parseInt(sentimentResult.rows[0].neutral) || 0,
                negative: parseInt(sentimentResult.rows[0].negative) || 0,
            },
            top_keywords: keywordsResult.rows.map((k) => ({
                word: k.word,
                count: parseInt(k.count),
            })),
            monthly_comparison: monthlyComparison.rows.map((m) => ({
                month: m.month,
                review_count: parseInt(m.review_count),
                avg_rating: parseFloat(m.avg_rating).toFixed(1),
            })),
        };
    }
}

module.exports = new ShopReviewsService();
