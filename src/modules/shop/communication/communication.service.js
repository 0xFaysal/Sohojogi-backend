/**
 * Shop Communication Service
 * ===========================
 * Business logic for shop communication features
 *
 * Features:
 * - S-COM-001: Chat w/ User [H] - via common/chat
 * - S-COM-002: Chat w/ Bank [M] - via common/chat
 * - S-COM-003: Chat w/ Admin [H] - via common/chat
 * - S-COM-004: Bulk SMS [M]
 * - S-COM-005: Auto Reminders [H]
 * - S-COM-006: Chat History [M] - via common/chat
 * - S-COM-007: Msg Templates [L]
 * - S-COM-008: Block Chat [L] - via common/chat
 *
 * Related User Features:
 * - U-NTF-002: SMS Notifications
 * - U-NTF-006: Payment Reminders
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");

class ShopCommunicationService {
    // ========================================
    // S-COM-007: Message Templates
    // ========================================

    /**
     * Get all message templates for shop
     * @param {string} shopId - Shop UUID
     * @returns {Array} Templates list
     */
    async getMessageTemplates(shopId) {
        // Get shop-specific templates
        const shopTemplates = await db.result(
            `SELECT * FROM shop_message_templates 
       WHERE shop_id = $1 AND is_active = true
       ORDER BY template_type, template_name`,
            [shopId],
        );

        // Get system templates (for reference/cloning)
        const systemTemplates = await db.result(
            `SELECT id, template_code, template_name, notification_type, channel,
              subject, body_template, variables
       FROM notification_templates
       WHERE is_active = true AND notification_type IN (
         'DUE_REMINDER', 'PAYMENT_RECEIVED', 'OVERDUE_ALERT', 'DUE_CREATED'
       )
       ORDER BY template_name`,
        );

        return {
            shop_templates: shopTemplates.rows.map((t) => ({
                id: t.id,
                template_name: t.template_name,
                template_type: t.template_type,
                channel: t.channel,
                subject: t.subject,
                body: t.body_template,
                variables: t.variables,
                is_default: t.is_default,
                created_at: t.created_at,
            })),
            system_templates: systemTemplates.rows.map((t) => ({
                id: t.id,
                template_code: t.template_code,
                template_name: t.template_name,
                notification_type: t.notification_type,
                channel: t.channel,
                subject: t.subject,
                body: t.body_template,
                variables: t.variables,
            })),
        };
    }

    /**
     * Create custom message template
     * @param {string} shopId - Shop UUID
     * @param {Object} templateData - Template data
     * @returns {Object} Created template
     */
    async createMessageTemplate(shopId, templateData) {
        const {
            template_name,
            template_type,
            channel = "SMS",
            subject,
            body_template,
            variables = [],
        } = templateData;

        // Check for duplicate name
        const existing = await db.result(
            `SELECT id FROM shop_message_templates 
       WHERE shop_id = $1 AND template_name = $2 AND is_active = true`,
            [shopId, template_name],
        );

        if (existing.rows[0]) {
            throw new ApiError(400, "Template with this name already exists");
        }

        const result = await db.result(
            `INSERT INTO shop_message_templates (
        shop_id, template_name, template_type, channel, subject, 
        body_template, variables
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
            [
                shopId,
                template_name,
                template_type,
                channel,
                subject,
                body_template,
                JSON.stringify(variables),
            ],
        );

        return {
            id: result.rows[0].id,
            template_name: result.rows[0].template_name,
            template_type: result.rows[0].template_type,
            channel: result.rows[0].channel,
            subject: result.rows[0].subject,
            body: result.rows[0].body_template,
            variables: result.rows[0].variables,
            created_at: result.rows[0].created_at,
        };
    }

    /**
     * Update message template
     * @param {string} shopId - Shop UUID
     * @param {number} templateId - Template ID
     * @param {Object} updateData - Update data
     * @returns {Object} Updated template
     */
    async updateMessageTemplate(shopId, templateId, updateData) {
        const existing = await db.result(
            `SELECT * FROM shop_message_templates WHERE id = $1 AND shop_id = $2`,
            [templateId, shopId],
        );

        if (!existing.rows[0]) {
            throw new ApiError(404, "Template not found");
        }

        const {template_name, subject, body_template, variables} = updateData;

        const result = await db.result(
            `UPDATE shop_message_templates SET
        template_name = COALESCE($1, template_name),
        subject = COALESCE($2, subject),
        body_template = COALESCE($3, body_template),
        variables = COALESCE($4, variables),
        updated_at = NOW()
      WHERE id = $5 AND shop_id = $6
      RETURNING *`,
            [
                template_name,
                subject,
                body_template,
                variables ? JSON.stringify(variables) : null,
                templateId,
                shopId,
            ],
        );

        return {
            id: result.rows[0].id,
            template_name: result.rows[0].template_name,
            template_type: result.rows[0].template_type,
            channel: result.rows[0].channel,
            subject: result.rows[0].subject,
            body: result.rows[0].body_template,
            variables: result.rows[0].variables,
            updated_at: result.rows[0].updated_at,
        };
    }

    /**
     * Delete message template
     * @param {string} shopId - Shop UUID
     * @param {number} templateId - Template ID
     * @returns {Object} Deletion result
     */
    async deleteMessageTemplate(shopId, templateId) {
        const result = await db.result(
            `UPDATE shop_message_templates SET is_active = false WHERE id = $1 AND shop_id = $2 RETURNING id`,
            [templateId, shopId],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Template not found");
        }

        return {deleted: true, id: templateId};
    }

    // ========================================
    // S-COM-005: Auto Reminder Settings
    // ========================================

    /**
     * Get auto reminder settings
     * @param {string} shopId - Shop UUID
     * @returns {Object} Reminder settings
     */
    async getReminderSettings(shopId) {
        const settings = await db.result(
            `SELECT 
        auto_reminder_enabled, reminder_days_before,
        notification_email, notification_sms, notification_push
       FROM shop_settings WHERE shop_id = $1`,
            [shopId],
        );

        if (!settings.rows[0]) {
            // Return defaults
            return {
                auto_reminder_enabled: true,
                reminder_days_before: 3,
                notification_email: true,
                notification_sms: true,
                notification_push: true,
                reminder_schedule: [
                    {days_before: 3, enabled: true},
                    {days_before: 1, enabled: true},
                    {days_before: 0, enabled: true},
                ],
            };
        }

        const s = settings.rows[0];

        return {
            auto_reminder_enabled: s.auto_reminder_enabled,
            reminder_days_before: s.reminder_days_before,
            notification_email: s.notification_email,
            notification_sms: s.notification_sms,
            notification_push: s.notification_push,
            reminder_schedule: [
                {
                    days_before: s.reminder_days_before || 3,
                    enabled: s.auto_reminder_enabled,
                },
                {days_before: 1, enabled: s.auto_reminder_enabled},
                {days_before: 0, enabled: s.auto_reminder_enabled},
            ],
        };
    }

    /**
     * Update auto reminder settings
     * @param {string} shopId - Shop UUID
     * @param {Object} settingsData - Settings data
     * @returns {Object} Updated settings
     */
    async updateReminderSettings(shopId, settingsData) {
        const {
            auto_reminder_enabled,
            reminder_days_before,
            notification_email,
            notification_sms,
            notification_push,
        } = settingsData;

        const result = await db.result(
            `UPDATE shop_settings SET
        auto_reminder_enabled = COALESCE($1, auto_reminder_enabled),
        reminder_days_before = COALESCE($2, reminder_days_before),
        notification_email = COALESCE($3, notification_email),
        notification_sms = COALESCE($4, notification_sms),
        notification_push = COALESCE($5, notification_push),
        updated_at = NOW()
      WHERE shop_id = $6
      RETURNING *`,
            [
                auto_reminder_enabled,
                reminder_days_before,
                notification_email,
                notification_sms,
                notification_push,
                shopId,
            ],
        );

        if (!result.rows[0]) {
            throw new ApiError(404, "Shop settings not found");
        }

        return this.getReminderSettings(shopId);
    }

    // ========================================
    // S-COM-004: Bulk SMS
    // ========================================

    /**
     * Send bulk SMS to customers
     * @param {string} shopId - Shop UUID
     * @param {Object} bulkData - Bulk SMS data
     * @returns {Object} Send result
     */
    async sendBulkSMS(shopId, bulkData) {
        const {
            customer_ids = [],
            filter_type,
            template_id,
            custom_message,
            schedule_at = null,
        } = bulkData;

        // Get message template or use custom message
        let messageBody = custom_message;
        let templateInfo = null;

        if (template_id && !custom_message) {
            const template = await db.result(
                `SELECT * FROM shop_message_templates WHERE id = $1 AND shop_id = $2`,
                [template_id, shopId],
            );
            if (!template.rows[0]) {
                throw new ApiError(404, "Template not found");
            }
            templateInfo = template.rows[0];
            messageBody = template.rows[0].body_template;
        }

        if (!messageBody) {
            throw new ApiError(400, "Message content is required");
        }

        // Get recipients based on filter or explicit IDs
        let recipients = [];

        if (customer_ids.length > 0) {
            // Specific customers
            const customersResult = await db.result(
                `SELECT u.id, u.first_name, u.last_name, u.phone, sc.current_due_balance
         FROM users u
         JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
         WHERE u.id = ANY($2) AND u.phone IS NOT NULL`,
                [shopId, customer_ids],
            );
            recipients = customersResult.rows;
        } else if (filter_type) {
            // Filter-based selection
            let filterCondition = "";
            switch (filter_type) {
                case "ALL":
                    filterCondition = "AND sc.is_blocked = false";
                    break;
                case "WITH_DUE":
                    filterCondition = "AND sc.current_due_balance > 0";
                    break;
                case "OVERDUE":
                    filterCondition = `AND EXISTS (
            SELECT 1 FROM dues d 
            WHERE d.user_id = u.id AND d.shop_id = $1 
              AND d.status = 'OVERDUE'
          )`;
                    break;
                case "NO_DUE":
                    filterCondition = "AND sc.current_due_balance = 0";
                    break;
                case "NEW_CUSTOMERS":
                    filterCondition = `AND sc.created_at >= NOW() - INTERVAL '30 days'`;
                    break;
                default:
                    throw new ApiError(400, "Invalid filter type");
            }

            const customersResult = await db.result(
                `SELECT u.id, u.first_name, u.last_name, u.phone, sc.current_due_balance
         FROM users u
         JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
         WHERE u.phone IS NOT NULL ${filterCondition}`,
                [shopId],
            );
            recipients = customersResult.rows;
        }

        if (recipients.length === 0) {
            throw new ApiError(400, "No recipients found matching criteria");
        }

        // Get shop info for message personalization
        const shopInfo = await db.result(
            `SELECT shop_name, shop_phone FROM shops WHERE id = $1`,
            [shopId],
        );
        const shop = shopInfo.rows[0];

        // Queue notifications
        const queuedNotifications = [];
        const sendAt = schedule_at ? new Date(schedule_at) : new Date();

        for (const recipient of recipients) {
            // Replace variables in message
            const personalizedMessage = this._replaceVariables(messageBody, {
                customer_name: `${recipient.first_name} ${recipient.last_name}`,
                first_name: recipient.first_name,
                due_amount: recipient.current_due_balance || 0,
                shop_name: shop.shop_name,
                shop_phone: shop.shop_phone,
            });

            // Queue notification
            const queueResult = await db.result(
                `INSERT INTO notification_queue (
          recipient_type, recipient_id, notification_type, title, message,
          channel, priority, scheduled_for
        ) VALUES ('USER', $1, 'BULK_SMS', $2, $3, 'SMS', 'NORMAL', $4)
        RETURNING id`,
                [
                    recipient.id,
                    `Message from ${shop.shop_name}`,
                    personalizedMessage,
                    sendAt,
                ],
            );

            queuedNotifications.push({
                recipient_id: recipient.id,
                recipient_name: `${recipient.first_name} ${recipient.last_name}`,
                notification_id: queueResult.rows[0].id,
            });
        }

        // Log bulk SMS action
        await db.result(
            `INSERT INTO audit_trails (
        entity_type, entity_id, action, description, metadata
      ) VALUES ('SHOP', $1, 'BULK_SMS', $2, $3)`,
            [
                shopId,
                `Sent bulk SMS to ${recipients.length} customers`,
                JSON.stringify({
                    recipient_count: recipients.length,
                    template_id,
                    filter_type,
                    scheduled_at: schedule_at,
                }),
            ],
        );

        return {
            success: true,
            total_recipients: recipients.length,
            scheduled_at: sendAt,
            queued_notifications: queuedNotifications.length,
            template_used: templateInfo?.template_name || null,
        };
    }

    /**
     * Get bulk SMS history
     * @param {string} shopId - Shop UUID
     * @param {Object} filters - Filter options
     * @returns {Object} SMS history
     */
    async getBulkSMSHistory(shopId, filters = {}) {
        const {page = 1, limit = 20} = filters;
        const offset = (page - 1) * limit;

        const result = await db.result(
            `SELECT 
        at.id, at.action, at.description, at.metadata, at.created_at
       FROM audit_trails at
       WHERE at.entity_type = 'SHOP' AND at.entity_id = $1 AND at.action = 'BULK_SMS'
       ORDER BY at.created_at DESC
       LIMIT $2 OFFSET $3`,
            [shopId, limit, offset],
        );

        const countResult = await db.result(
            `SELECT COUNT(*) FROM audit_trails WHERE entity_type = 'SHOP' AND entity_id = $1 AND action = 'BULK_SMS'`,
            [shopId],
        );

        return {
            history: result.rows.map((h) => ({
                id: h.id,
                description: h.description,
                metadata: h.metadata,
                created_at: h.created_at,
            })),
            pagination: {
                current_page: page,
                total_pages: Math.ceil(
                    parseInt(countResult.rows[0].count) / limit,
                ),
                total_items: parseInt(countResult.rows[0].count),
                items_per_page: limit,
            },
        };
    }

    /**
     * Send reminder to specific customer
     * @param {string} shopId - Shop UUID
     * @param {string} customerId - Customer UUID
     * @param {Object} reminderData - Reminder data
     * @returns {Object} Send result
     */
    async sendCustomerReminder(shopId, customerId, reminderData) {
        const {
            due_id,
            custom_message,
            channels = ["SMS", "PUSH"],
        } = reminderData;

        // Get customer and due info
        const customerResult = await db.result(
            `SELECT u.id, u.first_name, u.last_name, u.phone,
              d.id as due_id, d.due_code, d.current_balance, d.due_date
       FROM users u
       JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
       LEFT JOIN dues d ON d.id = $3 AND d.user_id = u.id AND d.shop_id = $1
       WHERE u.id = $2`,
            [shopId, customerId, due_id],
        );

        if (!customerResult.rows[0]) {
            throw new ApiError(404, "Customer not found");
        }

        const customer = customerResult.rows[0];

        // Get shop info
        const shopInfo = await db.result(
            `SELECT shop_name, shop_phone FROM shops WHERE id = $1`,
            [shopId],
        );
        const shop = shopInfo.rows[0];

        // Get reminder template or use custom message
        let message = custom_message;
        if (!message) {
            if (due_id && customer.due_id) {
                message = `Hi ${customer.first_name}, this is a reminder about your due of ৳${customer.current_balance} at ${shop.shop_name}. Due date: ${new Date(customer.due_date).toLocaleDateString()}. Please pay soon.`;
            } else {
                message = `Hi ${customer.first_name}, you have outstanding dues at ${shop.shop_name}. Please visit or contact us at ${shop.shop_phone}.`;
            }
        }

        // Queue notifications
        const queuedNotifications = [];
        for (const channel of channels) {
            const queueResult = await db.result(
                `INSERT INTO notification_queue (
          recipient_type, recipient_id, notification_type, title, message,
          channel, priority, data
        ) VALUES ('USER', $1, 'DUE_REMINDER', $2, $3, $4, 'HIGH', $5)
        RETURNING id`,
                [
                    customerId,
                    `Payment Reminder from ${shop.shop_name}`,
                    message,
                    channel,
                    JSON.stringify({shop_id: shopId, due_id}),
                ],
            );
            queuedNotifications.push({
                channel,
                notification_id: queueResult.rows[0].id,
            });
        }

        return {
            success: true,
            customer: {
                id: customer.id,
                name: `${customer.first_name} ${customer.last_name}`,
            },
            channels_notified: channels,
            queued_count: queuedNotifications.length,
        };
    }

    // ========================================
    // Helper Methods
    // ========================================

    /**
     * Replace template variables
     * @param {string} template - Template string
     * @param {Object} variables - Variable values
     * @returns {string} Replaced string
     */
    _replaceVariables(template, variables) {
        let result = template;
        for (const [key, value] of Object.entries(variables)) {
            const regex = new RegExp(`{{\\s*${key}\\s*}}`, "gi");
            result = result.replace(regex, value || "");
        }
        return result;
    }
}

module.exports = new ShopCommunicationService();
