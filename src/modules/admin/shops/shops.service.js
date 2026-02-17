/**
 * Admin Shop Management Service
 * =============================
 * Business logic for admin management of platform shops
 *
 * Features:
 * - A-SHP-001: View Shops [H]
 * - A-SHP-002: Shop Details [H]
 * - A-SHP-003: Edit Shop [M]
 * - A-SHP-004: Suspend Shop [H]
 * - A-SHP-005: Unsuspend Shop [M]
 * - A-SHP-006: Delete Shop [L]
 * - A-SHP-007: Shop Activity Log [M]
 * - A-SHP-008: Shop Statistics [H]
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const {buildPaginationMeta, sanitizeObject} = require("../../../utils/helpers");

class AdminShopService {
    /**
     * A-SHP-001: Get paginated list of shops with filters
     * @param {object} options - Query options
     * @returns {object} Shops list with pagination
     */
    async getShops(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            shopTypeId,
            tierType,
            isVerified,
            hasActiveDues,
            sortBy = "created_at",
            sortOrder = "DESC",
            dateFrom,
            dateTo,
            divisionId,
            districtId,
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        // Build WHERE conditions
        if (search) {
            conditions.push(`(
        s.shop_name ILIKE $${paramIndex} OR 
        s.shop_email ILIKE $${paramIndex} OR 
        s.shop_phone ILIKE $${paramIndex} OR 
        s.trade_license_no ILIKE $${paramIndex} OR
        u.first_name ILIKE $${paramIndex} OR
        u.last_name ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            conditions.push(`s.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (shopTypeId) {
            conditions.push(`s.shop_type_id = $${paramIndex}`);
            params.push(shopTypeId);
            paramIndex++;
        }

        if (tierType) {
            conditions.push(`s.tier_type = $${paramIndex}`);
            params.push(tierType);
            paramIndex++;
        }

        if (isVerified !== undefined) {
            conditions.push(`s.email_verified = $${paramIndex}`);
            params.push(isVerified);
            paramIndex++;
        }

        if (divisionId) {
            conditions.push(`a.division = $${paramIndex}`);
            params.push(divisionId);
            paramIndex++;
        }

        if (districtId) {
            conditions.push(`a.district = $${paramIndex}`);
            params.push(districtId);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`s.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`s.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort column
        const validSortColumns = {
            created_at: "s.created_at",
            shop_name: "s.shop_name",
            total_customers: "total_customers",
            total_dues: "total_dues",
            revenue: "revenue",
        };

        const sortColumn = validSortColumns[sortBy] || "s.created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get shops with aggregated data
        const shops = await db.manyOrNone(
            `
      SELECT 
        s.id,
        s.shop_name,
        s.shop_email,
        s.shop_phone,
        s.shop_logo,
        s.status,
        s.tier_type,
        s.trade_license_no,
        s.email_verified,
        s.is_open,
        s.created_at,
        s.approved_at,
        st.type_name as shop_type,
        st.id as shop_type_id,
        u.id as owner_id,
        u.first_name as owner_first_name,
        u.last_name as owner_last_name,
        u.phone as owner_phone,
        a.division as division_name,
        a.district as district_name,
        COALESCE(customer_count.total, 0) as total_customers,
        COALESCE(due_count.total, 0) as total_dues,
        COALESCE(due_count.total_amount, 0) as total_due_amount,
        COALESCE(payment_stats.total, 0) as total_payments,
        COALESCE(payment_stats.amount, 0) as revenue
      FROM shops s
      JOIN shop_types st ON st.id = s.shop_type_id
      JOIN users u ON u.id = s.owner_id
      LEFT JOIN addresses a ON a.id = s.address_id
      LEFT JOIN (
        SELECT shop_id, COUNT(*) as total
        FROM shop_customers
        WHERE deleted_at IS NULL
        GROUP BY shop_id
      ) customer_count ON customer_count.shop_id = s.id
      LEFT JOIN (
        SELECT shop_id, COUNT(*) as total, COALESCE(SUM(total_amount), 0) as total_amount
        FROM dues
        WHERE status IN ('PENDING', 'PARTIALLY_PAID', 'OVERDUE')
        GROUP BY shop_id
      ) due_count ON due_count.shop_id = s.id
      LEFT JOIN (
        SELECT shop_id, COUNT(*) as total, COALESCE(SUM(amount), 0) as amount
        FROM payments
        WHERE status = 'COMPLETED'
        GROUP BY shop_id
      ) payment_stats ON payment_stats.shop_id = s.id
      ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        // Get total count
        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM shops s
      JOIN shop_types st ON st.id = s.shop_type_id
      JOIN users u ON u.id = s.owner_id
      ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            shops: shops.map((shop) => ({
                id: shop.id,
                shopName: shop.shop_name,
                email: shop.shop_email,
                phone: shop.shop_phone,
                logo: shop.shop_logo,
                status: shop.status,
                tier: shop.tier_type,
                tradeLicense: shop.trade_license_no,
                emailVerified: shop.email_verified,
                isOpen: shop.is_open,
                shopType: {
                    id: shop.shop_type_id,
                    name: shop.shop_type,
                },
                owner: {
                    id: shop.owner_id,
                    name: `${shop.owner_first_name} ${shop.owner_last_name}`,
                    phone: shop.owner_phone,
                },
                location: {
                    division: shop.division_name,
                    district: shop.district_name,
                },
                stats: {
                    customers: shop.total_customers,
                    activeDues: shop.total_dues,
                    totalDueAmount: parseFloat(shop.total_due_amount),
                    totalPayments: shop.total_payments,
                    revenue: parseFloat(shop.revenue),
                },
                createdAt: shop.created_at,
                approvedAt: shop.approved_at,
            })),
            pagination: buildPaginationMeta(page, limit, total),
        };
    }

    /**
     * A-SHP-002: Get detailed shop information
     * @param {string} shopId - Shop UUID
     * @returns {object} Complete shop details
     */
    async getShopDetails(shopId) {
        // Get shop with owner details
        const shop = await db.oneOrNone(
            `
      SELECT 
        s.*,
        st.type_name as shop_type,
        st.id as shop_type_id,
        u.id as owner_id,
        u.first_name as owner_first_name,
        u.last_name as owner_last_name,
        u.email as owner_email,
        u.phone as owner_phone,
        u.nid_number as owner_nid,
        u.profile_photo as owner_photo,
        u.created_at as owner_since,
        a.division as division_name,
        a.district as district_name,
        a.thana as upazila_name,
        ap.first_name as approver_first_name,
        ap.last_name as approver_last_name
      FROM shops s
      JOIN shop_types st ON st.id = s.shop_type_id
      JOIN users u ON u.id = s.owner_id
      LEFT JOIN addresses a ON a.id = s.address_id
      LEFT JOIN admins ap ON ap.id = s.approved_by
      WHERE s.id = $1
    `,
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        // Get statistics
        const stats = await db.one(
            `
      SELECT
        COALESCE((SELECT COUNT(*) FROM shop_customers WHERE shop_id = $1 AND deleted_at IS NULL), 0) as total_customers,
        COALESCE((SELECT COUNT(*) FROM shop_customers WHERE shop_id = $1 AND deleted_at IS NULL AND created_at >= NOW() - INTERVAL '30 days'), 0) as new_customers_month,
        COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id = $1 AND status IN ('PENDING', 'PARTIALLY_PAID', 'OVERDUE')), 0) as active_dues,
        COALESCE((SELECT SUM(total_amount) FROM dues WHERE shop_id = $1 AND status IN ('PENDING', 'PARTIALLY_PAID', 'OVERDUE')), 0) as total_due_amount,
        COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id = $1 AND status = 'OVERDUE'), 0) as overdue_dues,
        COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id = $1 AND status = 'PAID'), 0) as completed_dues,
        COALESCE((SELECT COUNT(*) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED'), 0) as total_payments,
        COALESCE((SELECT SUM(amount) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED'), 0) as total_revenue,
        COALESCE((SELECT SUM(amount) FROM payments WHERE shop_id = $1 AND status = 'COMPLETED' AND created_at >= NOW() - INTERVAL '30 days'), 0) as revenue_this_month,
        COALESCE((SELECT COUNT(*) FROM products WHERE shop_id = $1 AND deleted_at IS NULL), 0) as total_products,
        COALESCE((SELECT AVG(rating) FROM shop_reviews WHERE shop_id = $1 AND deleted_at IS NULL), 0) as avg_rating,
        COALESCE((SELECT COUNT(*) FROM shop_reviews WHERE shop_id = $1 AND deleted_at IS NULL), 0) as total_reviews
    `,
            [shopId],
        );

        // Get recent activity
        const recentActivity = await db.manyOrNone(
            `
      SELECT action, entity_type, entity_id, metadata, created_at
      FROM audit_trails
      WHERE shop_id = $1
      ORDER BY created_at DESC
      LIMIT 10
    `,
            [shopId],
        );

        // Get active sessions
        const activeSessions = await db.manyOrNone(
            `
      SELECT id, device_info, ip_address, created_at, last_activity
      FROM shop_sessions
      WHERE shop_id = $1 AND is_active = true
      ORDER BY last_activity DESC
    `,
            [shopId],
        );

        // Get subscription history
        const subscriptions = await db.manyOrNone(
            `
      SELECT tier_type, start_date, end_date, amount_paid, payment_method, status
      FROM shop_subscriptions
      WHERE shop_id = $1
      ORDER BY created_at DESC
      LIMIT 5
    `,
            [shopId],
        );

        // Get tier features
        const tierFeatures = shop.features || {};

        return {
            id: shop.id,
            shopName: shop.shop_name,
            email: shop.shop_email,
            phone: shop.shop_phone,
            logo: shop.shop_logo,
            coverPhoto: shop.cover_photo,
            description: shop.description,
            status: shop.status,
            tier: shop.tier_type,
            tierFeatures,
            tradeLicense: shop.trade_license_no,
            emailVerified: shop.email_verified,
            isOpen: shop.is_open,
            operatingHours: shop.operating_hours,
            shopType: {
                id: shop.shop_type_id,
                name: shop.shop_type,
            },
            owner: {
                id: shop.owner_id,
                name: `${shop.owner_first_name} ${shop.owner_last_name}`,
                email: shop.owner_email,
                phone: shop.owner_phone,
                nid: shop.owner_nid,
                photo: shop.owner_photo,
                memberSince: shop.owner_since,
            },
            location: {
                division: shop.division_name,
                district: shop.district_name,
                upazila: shop.upazila_name,
                address: shop.address,
                latitude: shop.latitude,
                longitude: shop.longitude,
            },
            approval: {
                approvedBy: shop.approver_first_name
                    ? `${shop.approver_first_name} ${shop.approver_last_name}`
                    : null,
                approvedAt: shop.approved_at,
                rejectionReason: shop.rejection_reason,
            },
            suspension: {
                suspendedAt: shop.suspended_at,
                suspensionReason: shop.suspension_reason,
                suspendedUntil: shop.suspended_until,
            },
            statistics: {
                totalCustomers: parseInt(stats.total_customers),
                newCustomersThisMonth: parseInt(stats.new_customers_month),
                activeDues: parseInt(stats.active_dues),
                totalDueAmount: parseFloat(stats.total_due_amount),
                overdueDues: parseInt(stats.overdue_dues),
                completedDues: parseInt(stats.completed_dues),
                totalPayments: parseInt(stats.total_payments),
                totalRevenue: parseFloat(stats.total_revenue),
                revenueThisMonth: parseFloat(stats.revenue_this_month),
                totalProducts: parseInt(stats.total_products),
                avgRating: parseFloat(stats.avg_rating).toFixed(1),
                totalReviews: parseInt(stats.total_reviews),
            },
            recentActivity: recentActivity.map((activity) => ({
                action: activity.action,
                entityType: activity.entity_type,
                entityId: activity.entity_id,
                metadata: activity.metadata,
                timestamp: activity.created_at,
            })),
            activeSessions: activeSessions.map((session) => ({
                id: session.id,
                device: session.device_info,
                ip: session.ip_address,
                startedAt: session.created_at,
                lastActivity: session.last_activity,
            })),
            subscriptionHistory: subscriptions.map((sub) => ({
                tier: sub.tier_type,
                startDate: sub.start_date,
                endDate: sub.end_date,
                amount: sub.amount_paid,
                paymentMethod: sub.payment_method,
                status: sub.status,
            })),
            createdAt: shop.created_at,
            updatedAt: shop.updated_at,
        };
    }

    /**
     * A-SHP-003: Update shop information
     * @param {string} shopId - Shop UUID
     * @param {object} updateData - Data to update
     * @param {string} adminId - Admin performing the action
     * @returns {object} Updated shop
     */
    async updateShop(shopId, updateData, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, status FROM shops WHERE id = $1",
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        const allowedFields = [
            "shop_name",
            "shop_email",
            "shop_phone",
            "description",
            "address",
            "shop_type_id",
            "tier_type",
            "is_open",
            "operating_hours",
        ];

        const updates = [];
        const values = [];
        let paramIndex = 1;

        // Map camelCase to snake_case and build update query
        const fieldMapping = {
            shopName: "shop_name",
            shopEmail: "shop_email",
            shopPhone: "shop_phone",
            description: "description",
            address: "address",
            shopTypeId: "shop_type_id",
            tier: "tier_type",
            isOpen: "is_open",
            operatingHours: "operating_hours",
        };

        for (const [key, value] of Object.entries(updateData)) {
            const dbField = fieldMapping[key];
            if (
                dbField &&
                allowedFields.includes(dbField) &&
                value !== undefined
            ) {
                updates.push(`${dbField} = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }

        if (updates.length === 0) {
            throw ApiError.badRequest("No valid fields to update");
        }

        updates.push(`updated_at = NOW()`);
        values.push(shopId);

        const updatedShop = await db.one(
            `
      UPDATE shops 
      SET ${updates.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING id, shop_name, shop_email, shop_phone, status, tier_type, updated_at
    `,
            values,
        );

        // Log audit trail
        await db.none(
            `
      INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
      VALUES ($1, 'SHOP_UPDATED', 'SHOP', $2, $3)
    `,
            [
                adminId,
                shopId,
                JSON.stringify({
                    updates: sanitizeObject(updateData),
                    previousName: shop.shop_name,
                }),
            ],
        );

        logger.info(`Shop updated by admin: ${shopId} by ${adminId}`);

        return {
            id: updatedShop.id,
            shopName: updatedShop.shop_name,
            email: updatedShop.shop_email,
            phone: updatedShop.shop_phone,
            status: updatedShop.status,
            tier: updatedShop.tier_type,
            updatedAt: updatedShop.updated_at,
        };
    }

    /**
     * A-SHP-004: Suspend shop
     * @param {string} shopId - Shop UUID
     * @param {string} reason - Suspension reason
     * @param {number} durationDays - Suspension duration (0 = indefinite)
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async suspendShop(shopId, reason, durationDays, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, owner_id, status FROM shops WHERE id = $1",
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status === "SUSPENDED") {
            throw ApiError.badRequest("Shop is already suspended");
        }

        if (shop.status === "DELETED") {
            throw ApiError.badRequest("Cannot suspend a deleted shop");
        }

        const suspendedUntil =
            durationDays > 0
                ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000)
                : null;

        await db.tx(async (t) => {
            // Update shop status
            await t.none(
                `
        UPDATE shops 
        SET status = 'SUSPENDED',
            suspended_at = NOW(),
            suspension_reason = $1,
            suspended_until = $2,
            updated_at = NOW()
        WHERE id = $3
      `,
                [reason, suspendedUntil, shopId],
            );

            // Invalidate all shop sessions
            await t.none(
                "UPDATE shop_sessions SET is_active = false WHERE shop_id = $1",
                [shopId],
            );

            // Create notification for owner
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message, priority)
        VALUES ($1, 'SHOP_SUSPENDED', 'Shop Suspended', $2, 'HIGH')
      `,
                [
                    shop.owner_id,
                    `Your shop "${shop.shop_name}" has been suspended. Reason: ${reason}${
                        suspendedUntil
                            ? `. Suspension will be lifted on ${suspendedUntil.toISOString().split("T")[0]}`
                            : ""
                    }`,
                ],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'SHOP_SUSPENDED', 'SHOP', $2, $3)
      `,
                [
                    adminId,
                    shopId,
                    JSON.stringify({
                        reason,
                        durationDays,
                        suspendedUntil,
                    }),
                ],
            );
        });

        // Send email notification
        try {
            await emailService.sendShopSuspended(
                shop.shop_email,
                shop.shop_name,
                reason,
                suspendedUntil,
            );
        } catch (emailError) {
            logger.warn(
                `Failed to send suspension email: ${emailError.message}`,
            );
        }

        logger.info(`Shop suspended: ${shopId} by admin ${adminId}`);

        return {
            shopId,
            shopName: shop.shop_name,
            status: "SUSPENDED",
            suspendedUntil,
            reason,
        };
    }

    /**
     * A-SHP-005: Unsuspend shop
     * @param {string} shopId - Shop UUID
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async unsuspendShop(shopId, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, owner_id, status FROM shops WHERE id = $1",
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status !== "SUSPENDED") {
            throw ApiError.badRequest("Shop is not suspended");
        }

        await db.tx(async (t) => {
            // Restore shop to active status
            await t.none(
                `
        UPDATE shops 
        SET status = 'ACTIVE',
            suspended_at = NULL,
            suspension_reason = NULL,
            suspended_until = NULL,
            updated_at = NOW()
        WHERE id = $1
      `,
                [shopId],
            );

            // Create notification for owner
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message, priority)
        VALUES ($1, 'SHOP_UNSUSPENDED', 'Shop Reactivated', $2, 'HIGH')
      `,
                [
                    shop.owner_id,
                    `Good news! Your shop "${shop.shop_name}" has been reactivated. You can now login and continue operations.`,
                ],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'SHOP_UNSUSPENDED', 'SHOP', $2, $3)
      `,
                [
                    adminId,
                    shopId,
                    JSON.stringify({
                        previousStatus: "SUSPENDED",
                    }),
                ],
            );
        });

        // Send email notification
        try {
            await emailService.sendShopUnsuspended(
                shop.shop_email,
                shop.shop_name,
            );
        } catch (emailError) {
            logger.warn(
                `Failed to send unsuspension email: ${emailError.message}`,
            );
        }

        logger.info(`Shop unsuspended: ${shopId} by admin ${adminId}`);

        return {
            shopId,
            shopName: shop.shop_name,
            status: "ACTIVE",
        };
    }

    /**
     * A-SHP-006: Delete shop (soft delete)
     * @param {string} shopId - Shop UUID
     * @param {string} reason - Deletion reason
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async deleteShop(shopId, reason, adminId) {
        const shop = await db.oneOrNone(
            `
      SELECT s.id, s.shop_name, s.shop_email, s.owner_id, s.status,
             (SELECT COUNT(*) FROM dues WHERE shop_id = s.id AND status IN ('PENDING', 'PARTIALLY_PAID', 'OVERDUE')) as active_dues,
             (SELECT COUNT(*) FROM bank_loans WHERE shop_id = s.id AND status NOT IN ('PAID', 'REJECTED', 'CANCELLED')) as active_loans
      FROM shops s
      WHERE s.id = $1
    `,
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        if (shop.status === "DELETED") {
            throw ApiError.badRequest("Shop is already deleted");
        }

        // Check for active dues/loans
        if (parseInt(shop.active_dues) > 0) {
            throw ApiError.badRequest(
                `Cannot delete shop with ${shop.active_dues} active dues. Please resolve them first.`,
            );
        }

        if (parseInt(shop.active_loans) > 0) {
            throw ApiError.badRequest(
                `Cannot delete shop with ${shop.active_loans} active loans. Please resolve them first.`,
            );
        }

        await db.tx(async (t) => {
            // Soft delete the shop
            await t.none(
                `
        UPDATE shops 
        SET status = 'DELETED',
            deleted_at = NOW(),
            deletion_reason = $1,
            updated_at = NOW()
        WHERE id = $2
      `,
                [reason, shopId],
            );

            // Invalidate all sessions
            await t.none(
                "UPDATE shop_sessions SET is_active = false WHERE shop_id = $1",
                [shopId],
            );

            // Create notification for owner
            await t.none(
                `
        INSERT INTO notifications (user_id, type, title, message, priority)
        VALUES ($1, 'SHOP_DELETED', 'Shop Deleted', $2, 'CRITICAL')
      `,
                [
                    shop.owner_id,
                    `Your shop "${shop.shop_name}" has been deleted from the platform. Reason: ${reason}. If you believe this is an error, please contact support.`,
                ],
            );

            // Log audit trail
            await t.none(
                `
        INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
        VALUES ($1, 'SHOP_DELETED', 'SHOP', $2, $3)
      `,
                [
                    adminId,
                    shopId,
                    JSON.stringify({
                        reason,
                        previousStatus: shop.status,
                        shopName: shop.shop_name,
                    }),
                ],
            );
        });

        // Send email notification
        try {
            await emailService.sendShopDeleted(
                shop.shop_email,
                shop.shop_name,
                reason,
            );
        } catch (emailError) {
            logger.warn(`Failed to send deletion email: ${emailError.message}`);
        }

        logger.info(`Shop deleted: ${shopId} by admin ${adminId}`);

        return {
            shopId,
            shopName: shop.shop_name,
            status: "DELETED",
        };
    }

    /**
     * A-SHP-007: Get shop activity log
     * @param {string} shopId - Shop UUID
     * @param {object} options - Query options
     * @returns {object} Activity log
     */
    async getShopActivity(shopId, options = {}) {
        const {page = 1, limit = 20, action, dateFrom, dateTo} = options;
        const offset = (page - 1) * limit;

        // Verify shop exists
        const shop = await db.oneOrNone("SELECT id FROM shops WHERE id = $1", [
            shopId,
        ]);
        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        const conditions = ["shop_id = $1"];
        const params = [shopId];
        let paramIndex = 2;

        if (action) {
            conditions.push(`action = $${paramIndex}`);
            params.push(action);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause = conditions.join(" AND ");

        const activities = await db.manyOrNone(
            `
      SELECT 
        at.id,
        at.action,
        at.entity_type,
        at.entity_id,
        at.metadata,
        at.ip_address,
        at.user_agent,
        at.created_at,
        CASE 
          WHEN at.admin_id IS NOT NULL THEN CONCAT(a.first_name, ' ', a.last_name)
          ELSE 'Shop'
        END as performed_by,
        CASE 
          WHEN at.admin_id IS NOT NULL THEN 'ADMIN'
          ELSE 'SHOP'
        END as performer_type
      FROM audit_trails at
      LEFT JOIN admins a ON a.id = at.admin_id
      WHERE ${whereClause}
      ORDER BY at.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total
      FROM audit_trails
      WHERE ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            activities: activities.map((activity) => ({
                id: activity.id,
                action: activity.action,
                entityType: activity.entity_type,
                entityId: activity.entity_id,
                metadata: activity.metadata,
                ipAddress: activity.ip_address,
                userAgent: activity.user_agent,
                performedBy: activity.performed_by,
                performerType: activity.performer_type,
                timestamp: activity.created_at,
            })),
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * A-SHP-008: Get shop statistics for admin dashboard
     * @returns {object} Statistics
     */
    async getShopStats() {
        const stats = await db.one(`
      SELECT
        COUNT(*) as total_shops,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_shops,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED') as suspended_shops,
        COUNT(*) FILTER (WHERE status = 'EMAIL_VERIFIED') as pending_approval,
        COUNT(*) FILTER (WHERE status = 'REJECTED') as rejected_shops,
        COUNT(*) FILTER (WHERE status = 'DELETED') as deleted_shops,
        COUNT(*) FILTER (WHERE tier_type = 'FREE') as free_tier,
        COUNT(*) FILTER (WHERE tier_type = 'PRO') as pro_tier,
        COUNT(*) FILTER (WHERE tier_type = 'ENTERPRISE') as enterprise_tier,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as new_this_week,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_this_month
      FROM shops
    `);

        // Get shop distribution by type
        const shopsByType = await db.manyOrNone(`
      SELECT st.type_name, COUNT(s.id) as count
      FROM shop_types st
      LEFT JOIN shops s ON s.shop_type_id = st.id AND s.status != 'DELETED'
      GROUP BY st.id, st.type_name
      ORDER BY count DESC
      LIMIT 10
    `);

        // Get shops by division
        const shopsByDivision = await db.manyOrNone(`
      SELECT a.division as division, COUNT(s.id) as count
      FROM shops s
      LEFT JOIN addresses a ON a.id = s.address_id
      WHERE s.status != 'DELETED' AND a.division IS NOT NULL
      GROUP BY a.division
      ORDER BY count DESC
    `);

        // Get revenue stats
        const revenueStats = await db.one(`
      SELECT
        COALESCE(SUM(amount), 0) as total_revenue,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days'), 0) as revenue_this_month,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days'), 0) as revenue_this_week,
        COALESCE(SUM(amount) FILTER (WHERE created_at >= DATE_TRUNC('day', NOW())), 0) as revenue_today
      FROM payments
      WHERE status = 'COMPLETED'
    `);

        return {
            overview: {
                total: parseInt(stats.total_shops),
                active: parseInt(stats.active_shops),
                suspended: parseInt(stats.suspended_shops),
                pendingApproval: parseInt(stats.pending_approval),
                rejected: parseInt(stats.rejected_shops),
                deleted: parseInt(stats.deleted_shops),
            },
            tiers: {
                free: parseInt(stats.free_tier),
                pro: parseInt(stats.pro_tier),
                enterprise: parseInt(stats.enterprise_tier),
            },
            growth: {
                newThisWeek: parseInt(stats.new_this_week),
                newThisMonth: parseInt(stats.new_this_month),
            },
            byType: shopsByType.map((item) => ({
                type: item.type_name,
                count: parseInt(item.count),
            })),
            byDivision: shopsByDivision.map((item) => ({
                division: item.division,
                count: parseInt(item.count),
            })),
            revenue: {
                total: parseFloat(revenueStats.total_revenue),
                thisMonth: parseFloat(revenueStats.revenue_this_month),
                thisWeek: parseFloat(revenueStats.revenue_this_week),
                today: parseFloat(revenueStats.revenue_today),
            },
        };
    }

    /**
     * Force logout shop (terminate all sessions)
     * @param {string} shopId - Shop UUID
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async forceLogoutShop(shopId, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name FROM shops WHERE id = $1",
            [shopId],
        );

        if (!shop) {
            throw ApiError.notFound("Shop not found");
        }

        const result = await db.result(
            "UPDATE shop_sessions SET is_active = false WHERE shop_id = $1 AND is_active = true",
            [shopId],
        );

        // Log audit trail
        await db.none(
            `
      INSERT INTO audit_trails (admin_id, action, entity_type, entity_id, metadata)
      VALUES ($1, 'SHOP_FORCE_LOGOUT', 'SHOP', $2, $3)
    `,
            [
                adminId,
                shopId,
                JSON.stringify({
                    sessionsTerminated: result.rowCount,
                }),
            ],
        );

        logger.info(
            `Shop force logout: ${shopId} - ${result.rowCount} sessions terminated`,
        );

        return {
            shopId,
            shopName: shop.shop_name,
            sessionsTerminated: result.rowCount,
        };
    }
}

module.exports = new AdminShopService();
