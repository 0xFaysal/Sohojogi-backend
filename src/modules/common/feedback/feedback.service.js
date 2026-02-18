/**
 * Common Feedback Service
 * =======================
 * Business logic for feedback functionality
 * All user types (USER, SHOP, BANK) can submit feedback
 * ADMIN can view and manage all feedback
 */

const db = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class FeedbackService {
    /**
     * ==========================================
     * FEEDBACK SUBMISSION (USER, SHOP, BANK)
     * ==========================================
     */

    /**
     * Submit feedback
     * @param {string} submitterType - USER, SHOP, BANK
     * @param {string} submitterId - Submitter's UUID
     * @param {Object} feedbackData - Feedback details
     * @returns {Object} - Created feedback
     */
    async submitFeedback(submitterType, submitterId, feedbackData) {
        const {category, rating, title, description, app_version, device_info} =
            feedbackData;

        // Validate submitter exists
        await this._validateParticipant(submitterType, submitterId);

        // Get submitter info for feedback record
        const submitterInfo = await this._getParticipantInfo(
            submitterType,
            submitterId,
        );

        // Create feedback
        const feedback = await db.one(
            `
      INSERT INTO feedback (
        submitter_type,
        submitter_id,
        submitter_name,
        category,
        rating,
        title,
        description,
        app_version,
        device_info,
        status,
        created_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, 'PENDING', NOW()
      ) RETURNING *
    `,
            [
                submitterType,
                submitterId,
                submitterInfo.name,
                category,
                rating,
                title,
                description,
                app_version,
                device_info,
            ],
        );

        logger.info(
            `Feedback submitted: ${feedback.id} by ${submitterType}:${submitterId}`,
        );

        return {
            feedback: {
                id: feedback.id,
                category: feedback.category,
                rating: feedback.rating,
                title: feedback.title,
                description: feedback.description,
                status: feedback.status,
                created_at: feedback.created_at,
            },
        };
    }

    /**
     * Get own feedback history
     * @param {string} submitterType - USER, SHOP, BANK
     * @param {string} submitterId - Submitter's UUID
     * @param {number} limit - Results per page
     * @param {number} offset - Pagination offset
     * @returns {Object} - Feedback list with pagination
     */
    async getOwnFeedback(submitterType, submitterId, limit = 20, offset = 0) {
        // Get feedback
        const feedbacks = await db.manyOrNone(
            `
      SELECT 
        id, category, rating, title, description, 
        status, admin_response, responded_at, created_at
      FROM feedback
      WHERE submitter_type = $1 AND submitter_id = $2
      ORDER BY created_at DESC
      LIMIT $3 OFFSET $4
    `,
            [submitterType, submitterId, limit, offset],
        );

        // Get total
        const {count} = await db.one(
            `
      SELECT COUNT(*) as count FROM feedback
      WHERE submitter_type = $1 AND submitter_id = $2
    `,
            [submitterType, submitterId],
        );

        return {
            feedbacks,
            total: parseInt(count),
        };
    }

    /**
     * ==========================================
     * ADMIN FEEDBACK MANAGEMENT
     * ==========================================
     */

    /**
     * Get all feedback (ADMIN only)
     * @param {Object} filters - Filter options
     * @param {number} limit - Results per page
     * @param {number} offset - Pagination offset
     * @returns {Object} - All feedback with pagination
     */
    async getAllFeedback(filters, limit = 20, offset = 0) {
        const {category, status, rating, submitterType, sortBy, sortOrder} =
            filters;

        let whereConditions = [];
        let params = [];
        let paramIndex = 1;

        // Build dynamic filters
        if (category) {
            whereConditions.push(`category = $${paramIndex++}`);
            params.push(category);
        }

        if (status) {
            whereConditions.push(`status = $${paramIndex++}`);
            params.push(status);
        }

        if (rating) {
            whereConditions.push(`rating = $${paramIndex++}`);
            params.push(parseInt(rating));
        }

        if (submitterType) {
            whereConditions.push(`submitter_type = $${paramIndex++}`);
            params.push(submitterType);
        }

        const whereClause =
            whereConditions.length > 0
                ? "WHERE " + whereConditions.join(" AND ")
                : "";

        // Sorting
        const validSortBy = [
            "created_at",
            "rating",
            "status",
            "category",
        ].includes(sortBy)
            ? sortBy
            : "created_at";
        const validSortOrder =
            sortOrder?.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get feedback
        const feedbacks = await db.manyOrNone(
            `
      SELECT 
        id, submitter_type, submitter_id, submitter_name,
        category, rating, title, description, 
        status, admin_response, responded_by, responded_at,
        app_version, device_info, created_at
      FROM feedback
      ${whereClause}
      ORDER BY ${validSortBy} ${validSortOrder}
      LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `,
            [...params, limit, offset],
        );

        // Get total
        const {count} = await db.one(
            `
      SELECT COUNT(*) as count FROM feedback ${whereClause}
    `,
            params,
        );

        // Get stats
        const stats = await this._getFeedbackStats();

        return {
            feedbacks,
            stats,
            total: parseInt(count),
        };
    }

    /**
     * Get feedback details (ADMIN only)
     * @param {number} feedbackId - Feedback ID
     * @returns {Object} - Feedback details
     */
    async getFeedbackDetails(feedbackId) {
        const feedback = await db.oneOrNone(
            `
      SELECT * FROM feedback WHERE id = $1
    `,
            [feedbackId],
        );

        if (!feedback) {
            throw new ApiError("Feedback not found", 404);
        }

        return {feedback};
    }

    /**
     * Respond to feedback (ADMIN only)
     * @param {string} adminId - Admin's UUID
     * @param {number} feedbackId - Feedback ID
     * @param {Object} responseData - Response details
     * @returns {Object} - Updated feedback
     */
    async respondToFeedback(adminId, feedbackId, responseData) {
        const {response, status} = responseData;

        // Check feedback exists
        const existing = await db.oneOrNone(
            `
      SELECT id, status FROM feedback WHERE id = $1
    `,
            [feedbackId],
        );

        if (!existing) {
            throw new ApiError("Feedback not found", 404);
        }

        // Update feedback with response
        const feedback = await db.one(
            `
      UPDATE feedback
      SET 
        admin_response = $1,
        responded_by = $2,
        responded_at = NOW(),
        status = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `,
            [response, adminId, status || "RESPONDED", feedbackId],
        );

        logger.info(`Feedback ${feedbackId} responded by admin ${adminId}`);

        return {feedback};
    }

    /**
     * Delete feedback (ADMIN only)
     * @param {number} feedbackId - Feedback ID
     * @returns {Object} - Delete confirmation
     */
    async deleteFeedback(feedbackId) {
        const result = await db.result(
            `
      DELETE FROM feedback WHERE id = $1
    `,
            [feedbackId],
        );

        if (result.rowCount === 0) {
            throw new ApiError("Feedback not found", 404);
        }

        logger.info(`Feedback ${feedbackId} deleted`);

        return {deleted: true};
    }

    /**
     * Get feedback statistics (ADMIN only)
     * @returns {Object} - Feedback stats
     */
    async getFeedbackStats() {
        return this._getFeedbackStats();
    }

    /**
     * ==========================================
     * PRIVATE HELPER METHODS
     * ==========================================
     */

    /**
     * Validate participant exists
     * @private
     */
    async _validateParticipant(type, id) {
        let table;
        switch (type) {
            case "USER":
                table = "users";
                break;
            case "SHOP":
                table = "shops";
                break;
            case "BANK":
                table = "bank_users";
                break;
            default:
                throw new ApiError("Invalid participant type", 400);
        }

        const exists = await db.oneOrNone(
            `
      SELECT id FROM ${table} WHERE id = $1
    `,
            [id],
        );

        if (!exists) {
            throw new ApiError(`${type} not found`, 404);
        }

        return true;
    }

    /**
     * Get participant info
     * @private
     */
    async _getParticipantInfo(type, id) {
        let query;
        switch (type) {
            case "USER":
                query = `SELECT id, CONCAT(first_name, ' ', last_name) as name, phone FROM users WHERE id = $1`;
                break;
            case "SHOP":
                query = `SELECT id, shop_name as name, phone FROM shops WHERE id = $1`;
                break;
            case "BANK":
                query = `SELECT id, full_name as name, email FROM bank_users WHERE id = $1`;
                break;
            default:
                throw new ApiError("Invalid participant type", 400);
        }

        const info = await db.oneOrNone(query, [id]);
        if (!info) {
            throw new ApiError("Participant not found", 404);
        }

        return info;
    }

    /**
     * Get feedback statistics
     * @private
     */
    async _getFeedbackStats() {
        // Total counts by status
        const statusStats = await db.manyOrNone(`
      SELECT status, COUNT(*) as count
      FROM feedback
      GROUP BY status
    `);

        // Average rating
        const avgRating = await db.oneOrNone(`
      SELECT AVG(rating)::numeric(3,2) as avg_rating
      FROM feedback WHERE rating IS NOT NULL
    `);

        // Category breakdown
        const categoryStats = await db.manyOrNone(`
      SELECT category, COUNT(*) as count
      FROM feedback
      GROUP BY category
      ORDER BY count DESC
    `);

        // Submitter type breakdown
        const submitterStats = await db.manyOrNone(`
      SELECT submitter_type, COUNT(*) as count
      FROM feedback
      GROUP BY submitter_type
    `);

        // Recent feedback count (last 7 days)
        const recentCount = await db.one(`
      SELECT COUNT(*) as count
      FROM feedback
      WHERE created_at >= NOW() - INTERVAL '7 days'
    `);

        return {
            by_status: statusStats.reduce((acc, s) => {
                acc[s.status.toLowerCase()] = parseInt(s.count);
                return acc;
            }, {}),
            average_rating: avgRating?.avg_rating
                ? parseFloat(avgRating.avg_rating)
                : null,
            by_category: categoryStats.reduce((acc, c) => {
                acc[c.category.toLowerCase()] = parseInt(c.count);
                return acc;
            }, {}),
            by_submitter_type: submitterStats.reduce((acc, s) => {
                acc[s.submitter_type.toLowerCase()] = parseInt(s.count);
                return acc;
            }, {}),
            recent_7_days: parseInt(recentCount.count),
        };
    }
}

module.exports = new FeedbackService();
