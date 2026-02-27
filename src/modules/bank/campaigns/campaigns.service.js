/**
 * Bank Campaigns Service
 * ======================
 * Business logic for targeted campaigns via notifications and emails.
 * Banks can create campaigns targeting specific user segments.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class BankCampaignsService {
    /**
     * Get all campaigns for a bank
     */
    async getCampaigns(bankId, filters = {}) {
        const { status, campaign_type, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let conditions = ["bc.bank_id = $1"];
        const params = [bankId];
        let paramIndex = 2;

        if (status) {
            conditions.push(`bc.status = $${paramIndex++}`);
            params.push(status);
        }

        if (campaign_type) {
            conditions.push(`bc.campaign_type = $${paramIndex++}`);
            params.push(campaign_type);
        }

        params.push(limit, offset);

        const whereClause = conditions.join(" AND ");

        const [campaigns, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    bc.*,
                    (SELECT COUNT(*) FROM campaign_recipients cr WHERE cr.campaign_id = bc.id) as recipient_count,
                    (SELECT COUNT(*) FROM campaign_recipients cr 
                        WHERE cr.campaign_id = bc.id AND cr.delivery_status = 'SENT') as sent_count,
                    (SELECT COUNT(*) FROM campaign_recipients cr 
                        WHERE cr.campaign_id = bc.id AND cr.delivery_status = 'FAILED') as failed_count
                FROM bank_campaigns bc
                WHERE ${whereClause}
                ORDER BY bc.created_at DESC
                LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                params
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM bank_campaigns bc
                WHERE ${whereClause}`,
                params.slice(0, -2)
            ),
        ]);

        return {
            campaigns: campaigns || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get single campaign by ID
     */
    async getCampaignById(campaignId, bankId) {
        const campaign = await db.oneOrNone(
            `SELECT 
                bc.*,
                (SELECT COUNT(*) FROM campaign_recipients cr WHERE cr.campaign_id = bc.id) as recipient_count,
                (SELECT COUNT(*) FROM campaign_recipients cr 
                    WHERE cr.campaign_id = bc.id AND cr.delivery_status = 'SENT') as sent_count,
                (SELECT COUNT(*) FROM campaign_recipients cr 
                    WHERE cr.campaign_id = bc.id AND cr.delivery_status = 'FAILED') as failed_count,
                (SELECT COUNT(*) FROM campaign_recipients cr 
                    WHERE cr.campaign_id = bc.id AND cr.delivery_status = 'READ') as read_count
            FROM bank_campaigns bc
            WHERE bc.id = $1 AND bc.bank_id = $2`,
            [campaignId, bankId]
        );

        if (!campaign) {
            throw ApiError.notFound("Campaign not found");
        }

        return campaign;
    }

    /**
     * Get campaign recipients with delivery status
     */
    async getCampaignRecipients(campaignId, bankId, filters = {}) {
        // Verify campaign belongs to bank
        await this.getCampaignById(campaignId, bankId);

        const { delivery_status, page = 1, limit = 50 } = filters;
        const offset = (page - 1) * limit;

        let conditions = ["cr.campaign_id = $1"];
        const params = [campaignId];
        let paramIndex = 2;

        if (delivery_status) {
            conditions.push(`cr.delivery_status = $${paramIndex++}`);
            params.push(delivery_status);
        }

        params.push(limit, offset);

        const whereClause = conditions.join(" AND ");

        const [recipients, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    cr.*,
                    u.name as user_name, u.email as user_email, u.phone as user_phone
                FROM campaign_recipients cr
                JOIN users u ON u.id = cr.user_id
                WHERE ${whereClause}
                ORDER BY cr.created_at DESC
                LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                params
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM campaign_recipients cr
                WHERE ${whereClause}`,
                params.slice(0, -2)
            ),
        ]);

        return {
            recipients: recipients || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Create a new campaign
     */
    async createCampaign(bankId, campaignData) {
        const {
            title,
            message,
            campaign_type = "NOTIFICATION", // NOTIFICATION, EMAIL, BOTH
            target_audience = {}, // filters for selecting users
            scheduled_at,
            is_active = true,
        } = campaignData;

        const campaign = await db.one(
            `INSERT INTO bank_campaigns (
                bank_id, title, message, campaign_type,
                target_audience, scheduled_at, status, is_active
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                bankId,
                title,
                message,
                campaign_type,
                JSON.stringify(target_audience),
                scheduled_at || null,
                scheduled_at ? "SCHEDULED" : "DRAFT",
                is_active,
            ]
        );

        // If immediate send is requested (no scheduled_at), prepare recipients
        if (!scheduled_at) {
            await this.prepareRecipients(campaign.id, bankId, target_audience);
        }

        return campaign;
    }

    /**
     * Prepare recipients based on target audience filters
     */
    async prepareRecipients(campaignId, bankId, targetAudience) {
        const { 
            min_credit_score, 
            max_credit_score, 
            has_active_loan, 
            has_pending_application,
            user_ids = [] // Direct user targeting
        } = targetAudience;

        let conditions = ["u.status = 'ACTIVE'"];
        const params = [campaignId, bankId];
        let paramIndex = 3;

        // If specific user IDs provided
        if (user_ids && user_ids.length > 0) {
            conditions.push(`u.id = ANY($${paramIndex++})`);
            params.push(user_ids);
        }

        // Filter by credit score
        if (min_credit_score) {
            conditions.push(`cs.score >= $${paramIndex++}`);
            params.push(min_credit_score);
        }
        if (max_credit_score) {
            conditions.push(`cs.score <= $${paramIndex++}`);
            params.push(max_credit_score);
        }

        // Filter by active loan status
        if (has_active_loan !== undefined) {
            const loanCondition = has_active_loan 
                ? "EXISTS (SELECT 1 FROM loans l JOIN loan_applications la ON la.id = l.application_id WHERE la.user_id = u.id AND la.bank_id = $2 AND l.status = 'ACTIVE')"
                : "NOT EXISTS (SELECT 1 FROM loans l JOIN loan_applications la ON la.id = l.application_id WHERE la.user_id = u.id AND la.bank_id = $2 AND l.status = 'ACTIVE')";
            conditions.push(loanCondition);
        }

        // Filter by pending applications
        if (has_pending_application !== undefined) {
            const appCondition = has_pending_application
                ? "EXISTS (SELECT 1 FROM loan_applications la WHERE la.user_id = u.id AND la.bank_id = $2 AND la.status = 'PENDING')"
                : "NOT EXISTS (SELECT 1 FROM loan_applications la WHERE la.user_id = u.id AND la.bank_id = $2 AND la.status = 'PENDING')";
            conditions.push(appCondition);
        }

        const whereClause = conditions.join(" AND ");

        // Insert recipients
        await db.none(
            `INSERT INTO campaign_recipients (campaign_id, user_id, delivery_status)
            SELECT $1, u.id, 'PENDING'
            FROM users u
            LEFT JOIN credit_scores cs ON cs.user_id = u.id
            WHERE ${whereClause}
            ON CONFLICT (campaign_id, user_id) DO NOTHING`,
            params
        );

        // Update recipient count on campaign
        const recipientCount = await db.one(
            `SELECT COUNT(*) as count FROM campaign_recipients WHERE campaign_id = $1`,
            [campaignId]
        );

        return parseInt(recipientCount.count);
    }

    /**
     * Update campaign
     */
    async updateCampaign(campaignId, bankId, updateData) {
        const campaign = await this.getCampaignById(campaignId, bankId);

        if (campaign.status === "SENT" || campaign.status === "IN_PROGRESS") {
            throw ApiError.badRequest("Cannot update campaign that is in progress or already sent");
        }

        const {
            title,
            message,
            campaign_type,
            target_audience,
            scheduled_at,
            is_active,
        } = updateData;

        const updated = await db.one(
            `UPDATE bank_campaigns SET
                title = COALESCE($3, title),
                message = COALESCE($4, message),
                campaign_type = COALESCE($5, campaign_type),
                target_audience = COALESCE($6, target_audience),
                scheduled_at = COALESCE($7, scheduled_at),
                is_active = COALESCE($8, is_active),
                status = CASE WHEN $7 IS NOT NULL THEN 'SCHEDULED' ELSE status END,
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2
            RETURNING *`,
            [
                campaignId,
                bankId,
                title,
                message,
                campaign_type,
                target_audience ? JSON.stringify(target_audience) : null,
                scheduled_at,
                is_active,
            ]
        );

        // If target audience changed, refresh recipients
        if (target_audience) {
            await db.none(
                `DELETE FROM campaign_recipients WHERE campaign_id = $1 AND delivery_status = 'PENDING'`,
                [campaignId]
            );
            await this.prepareRecipients(campaignId, bankId, target_audience);
        }

        return updated;
    }

    /**
     * Send campaign immediately
     */
    async sendCampaign(campaignId, bankId) {
        const campaign = await this.getCampaignById(campaignId, bankId);

        if (campaign.status === "SENT" || campaign.status === "IN_PROGRESS") {
            throw ApiError.badRequest("Campaign is already sent or in progress");
        }

        // Update status to in progress
        await db.none(
            `UPDATE bank_campaigns SET status = 'IN_PROGRESS', started_at = NOW()
            WHERE id = $1`,
            [campaignId]
        );

        // Get recipients
        const recipients = await db.manyOrNone(
            `SELECT cr.*, u.email, u.phone, u.name
            FROM campaign_recipients cr
            JOIN users u ON u.id = cr.user_id
            WHERE cr.campaign_id = $1 AND cr.delivery_status = 'PENDING'`,
            [campaignId]
        );

        let sentCount = 0;
        let failedCount = 0;

        for (const recipient of recipients) {
            try {
                // Send notification based on campaign type
                if (campaign.campaign_type === "NOTIFICATION" || campaign.campaign_type === "BOTH") {
                    await this.sendNotification(recipient.user_id, campaign.title, campaign.message, bankId);
                }

                if (campaign.campaign_type === "EMAIL" || campaign.campaign_type === "BOTH") {
                    // Email sending would be handled by email service
                    // This is a placeholder - integrate with your email service
                    logger.info(`Email campaign sent to ${recipient.email}`);
                }

                // Mark as sent
                await db.none(
                    `UPDATE campaign_recipients SET delivery_status = 'SENT', sent_at = NOW()
                    WHERE id = $1`,
                    [recipient.id]
                );
                sentCount++;
            } catch (error) {
                logger.error(`Failed to send campaign to user ${recipient.user_id}:`, error);
                await db.none(
                    `UPDATE campaign_recipients SET delivery_status = 'FAILED', error_message = $2
                    WHERE id = $1`,
                    [recipient.id, error.message]
                );
                failedCount++;
            }
        }

        // Update campaign status
        await db.none(
            `UPDATE bank_campaigns SET 
                status = 'SENT',
                completed_at = NOW()
            WHERE id = $1`,
            [campaignId]
        );

        return {
            sent: sentCount,
            failed: failedCount,
            total: recipients.length,
        };
    }

    /**
     * Send notification to a user
     */
    async sendNotification(userId, title, message, bankId) {
        // Insert into targeted_notifications table
        await db.none(
            `INSERT INTO targeted_notifications (user_id, title, message, sender_type, sender_id)
            VALUES ($1, $2, $3, 'BANK', $4)`,
            [userId, title, message, bankId]
        );
    }

    /**
     * Delete campaign (only if draft or scheduled)
     */
    async deleteCampaign(campaignId, bankId) {
        const campaign = await this.getCampaignById(campaignId, bankId);

        if (campaign.status === "SENT" || campaign.status === "IN_PROGRESS") {
            throw ApiError.badRequest("Cannot delete campaign that is sent or in progress");
        }

        await db.tx(async (t) => {
            await t.none(`DELETE FROM campaign_recipients WHERE campaign_id = $1`, [campaignId]);
            await t.none(`DELETE FROM bank_campaigns WHERE id = $1`, [campaignId]);
        });

        return { deleted: true };
    }

    /**
     * Get campaign statistics for overview
     */
    async getCampaignStats(bankId) {
        const stats = await db.oneOrNone(
            `SELECT 
                (SELECT COUNT(*) FROM bank_campaigns WHERE bank_id = $1) as total_campaigns,
                (SELECT COUNT(*) FROM bank_campaigns WHERE bank_id = $1 AND status = 'SENT') as sent_campaigns,
                (SELECT COUNT(*) FROM bank_campaigns WHERE bank_id = $1 AND status = 'SCHEDULED') as scheduled_campaigns,
                (SELECT COUNT(*) FROM bank_campaigns WHERE bank_id = $1 AND status = 'DRAFT') as draft_campaigns,
                (SELECT COUNT(*) FROM campaign_recipients cr 
                    JOIN bank_campaigns bc ON bc.id = cr.campaign_id 
                    WHERE bc.bank_id = $1 AND cr.delivery_status = 'SENT') as total_messages_sent,
                (SELECT COUNT(*) FROM campaign_recipients cr 
                    JOIN bank_campaigns bc ON bc.id = cr.campaign_id 
                    WHERE bc.bank_id = $1 AND cr.delivery_status = 'READ') as total_messages_read`,
            [bankId]
        );

        return {
            total_campaigns: parseInt(stats?.total_campaigns || 0),
            sent_campaigns: parseInt(stats?.sent_campaigns || 0),
            scheduled_campaigns: parseInt(stats?.scheduled_campaigns || 0),
            draft_campaigns: parseInt(stats?.draft_campaigns || 0),
            total_messages_sent: parseInt(stats?.total_messages_sent || 0),
            total_messages_read: parseInt(stats?.total_messages_read || 0),
        };
    }

    /**
     * Get potential audience count based on filters
     */
    async getAudiencePreview(bankId, targetAudience) {
        const { 
            min_credit_score, 
            max_credit_score, 
            has_active_loan, 
            has_pending_application,
            user_ids = []
        } = targetAudience;

        let conditions = ["u.status = 'ACTIVE'"];
        const params = [bankId];
        let paramIndex = 2;

        if (user_ids && user_ids.length > 0) {
            conditions.push(`u.id = ANY($${paramIndex++})`);
            params.push(user_ids);
        }

        if (min_credit_score) {
            conditions.push(`cs.score >= $${paramIndex++}`);
            params.push(min_credit_score);
        }
        if (max_credit_score) {
            conditions.push(`cs.score <= $${paramIndex++}`);
            params.push(max_credit_score);
        }

        if (has_active_loan !== undefined) {
            const loanCondition = has_active_loan 
                ? "EXISTS (SELECT 1 FROM loans l JOIN loan_applications la ON la.id = l.application_id WHERE la.user_id = u.id AND la.bank_id = $1 AND l.status = 'ACTIVE')"
                : "NOT EXISTS (SELECT 1 FROM loans l JOIN loan_applications la ON la.id = l.application_id WHERE la.user_id = u.id AND la.bank_id = $1 AND l.status = 'ACTIVE')";
            conditions.push(loanCondition);
        }

        if (has_pending_application !== undefined) {
            const appCondition = has_pending_application
                ? "EXISTS (SELECT 1 FROM loan_applications la WHERE la.user_id = u.id AND la.bank_id = $1 AND la.status = 'PENDING')"
                : "NOT EXISTS (SELECT 1 FROM loan_applications la WHERE la.user_id = u.id AND la.bank_id = $1 AND la.status = 'PENDING')";
            conditions.push(appCondition);
        }

        const whereClause = conditions.join(" AND ");

        const result = await db.one(
            `SELECT COUNT(DISTINCT u.id) as count
            FROM users u
            LEFT JOIN credit_scores cs ON cs.user_id = u.id
            WHERE ${whereClause}`,
            params
        );

        return {
            estimated_recipients: parseInt(result.count),
        };
    }
}

module.exports = new BankCampaignsService();
