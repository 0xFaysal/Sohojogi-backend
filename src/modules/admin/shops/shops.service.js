/**
 * Admin Shop Management Service
 * =============================
 * Business logic for admin management of platform shops
 *
 * Actual DB columns on `shops` table:
 *   id, shop_code, owner_id, shop_name, shop_email, password_hash, shop_phone,
 *   shop_type_id, tin_number, trade_license_no, shop_logo, qr_code,
 *   status, rejection_reason, approved_by, approved_at, email_verified,
 *   last_login, last_login_ip,
 *   address_division, address_district, address_thana, address_post_office,
 *   address_details, address_verified, address_verified_at,
 *   shop_latitude, shop_longitude, created_at, updated_at
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const emailService = require("../../../services/email.service");
const {buildPaginationMeta, sanitizeObject} = require("../../../utils/helpers");

class AdminShopService {
    // ────────────────────────────────
    // A-SHP-001  List shops
    // ────────────────────────────────
    async getShops(options = {}) {
        const {
            page = 1,
            limit = 20,
            search,
            status,
            shopTypeId,
            isVerified,
            sortBy = "created_at",
            sortOrder = "DESC",
            dateFrom,
            dateTo,
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let idx = 1;

        if (search) {
            conditions.push(`(
                s.shop_name ILIKE $${idx} OR
                s.shop_email ILIKE $${idx} OR
                s.shop_phone ILIKE $${idx} OR
                s.trade_license_no ILIKE $${idx} OR
                u.first_name ILIKE $${idx} OR
                u.last_name ILIKE $${idx}
            )`);
            params.push(`%${search}%`);
            idx++;
        }

        if (status) {
            conditions.push(`s.status = $${idx}`);
            params.push(status);
            idx++;
        }

        if (shopTypeId) {
            conditions.push(`s.shop_type_id = $${idx}`);
            params.push(shopTypeId);
            idx++;
        }

        if (isVerified !== undefined) {
            conditions.push(`s.email_verified = $${idx}`);
            params.push(isVerified);
            idx++;
        }

        if (dateFrom) {
            conditions.push(`s.created_at >= $${idx}`);
            params.push(dateFrom);
            idx++;
        }
        if (dateTo) {
            conditions.push(`s.created_at <= $${idx}`);
            params.push(dateTo);
            idx++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        const validSortColumns = {
            created_at: "s.created_at",
            shop_name: "s.shop_name",
            total_customers: "total_customers",
            total_dues: "total_dues",
            revenue: "revenue",
        };
        const sortColumn = validSortColumns[sortBy] || "s.created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const shops = await db.manyOrNone(
            `
            SELECT
                s.id, s.shop_code, s.shop_name, s.shop_email, s.shop_phone,
                s.shop_logo, s.status, s.trade_license_no, s.tin_number,
                s.email_verified, s.created_at, s.approved_at,
                st.type_name  AS shop_type,
                st.id         AS shop_type_id,
                u.id          AS owner_id,
                u.first_name  AS owner_first_name,
                u.last_name   AS owner_last_name,
                u.phone       AS owner_phone,
                s.address_division AS division,
                s.address_district AS district,
                s.address_thana    AS thana,
                s.address_details  AS detailed_address,
                COALESCE(cc.total, 0)         AS total_customers,
                COALESCE(dc.total, 0)         AS total_dues,
                COALESCE(dc.total_amount, 0)  AS total_due_amount,
                COALESCE(ps.total, 0)         AS total_payments,
                COALESCE(ps.amount, 0)        AS revenue
            FROM shops s
            JOIN shop_types st ON st.id = s.shop_type_id
            JOIN users u       ON u.id  = s.owner_id
            LEFT JOIN (
                SELECT shop_id, COUNT(*) AS total
                FROM shop_customers
                GROUP BY shop_id
            ) cc ON cc.shop_id = s.id
            LEFT JOIN (
                SELECT shop_id, COUNT(*) AS total,
                       COALESCE(SUM(total_amount), 0) AS total_amount
                FROM dues
                WHERE status IN ('PENDING_APPROVAL','ACTIVE','PARTIALLY_PAID','OVERDUE')
                GROUP BY shop_id
            ) dc ON dc.shop_id = s.id
            LEFT JOIN (
                SELECT shop_id, COUNT(*) AS total,
                       COALESCE(SUM(amount), 0) AS amount
                FROM payments WHERE status = 'COMPLETED'
                GROUP BY shop_id
            ) ps ON ps.shop_id = s.id
            ${whereClause}
            ORDER BY ${sortColumn} ${order}
            LIMIT $${idx} OFFSET $${idx + 1}
            `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
            SELECT COUNT(*) AS total
            FROM shops s
            JOIN shop_types st ON st.id = s.shop_type_id
            JOIN users u       ON u.id  = s.owner_id
            ${whereClause}
            `,
            params,
        );

        const total = parseInt(countResult.total);

        return {
            shops: shops.map((sh) => ({
                id: sh.id,
                shopCode: sh.shop_code,
                shopName: sh.shop_name,
                email: sh.shop_email,
                phone: sh.shop_phone,
                logo: sh.shop_logo,
                status: sh.status,
                tradeLicense: sh.trade_license_no,
                tinNumber: sh.tin_number,
                emailVerified: sh.email_verified,
                shopType: {id: sh.shop_type_id, name: sh.shop_type},
                owner: {
                    id: sh.owner_id,
                    name: `${sh.owner_first_name} ${sh.owner_last_name}`,
                    phone: sh.owner_phone,
                },
                location: {
                    division: sh.division,
                    district: sh.district,
                    thana: sh.thana,
                    address: sh.detailed_address,
                },
                stats: {
                    customers: parseInt(sh.total_customers),
                    activeDues: parseInt(sh.total_dues),
                    totalDueAmount: parseFloat(sh.total_due_amount),
                    totalPayments: parseInt(sh.total_payments),
                    revenue: parseFloat(sh.revenue),
                },
                createdAt: sh.created_at,
                approvedAt: sh.approved_at,
            })),
            pagination: buildPaginationMeta(page, limit, total),
        };
    }

    // ────────────────────────────────
    // A-SHP-002  Shop details
    // ────────────────────────────────
    async getShopDetails(shopId) {
        /* ── Main shop row ── */
        const shop = await db.oneOrNone(
            `
            SELECT
                s.*,
                st.type_name AS shop_type,
                st.id        AS shop_type_id,
                st.icon      AS shop_type_icon,
                u.id          AS owner_id,
                u.first_name  AS owner_first_name,
                u.last_name   AS owner_last_name,
                u.email       AS owner_email,
                u.phone       AS owner_phone,
                u.nid_number  AS owner_nid,
                u.profile_photo AS owner_photo,
                u.created_at  AS owner_since,
                s.address_division AS division,
                s.address_district AS district,
                s.address_thana    AS thana,
                s.address_post_office AS post_office,
                s.address_details  AS detailed_address,
                ap.full_name AS approver_name
            FROM shops s
            JOIN shop_types st ON st.id = s.shop_type_id
            JOIN users u       ON u.id  = s.owner_id
            LEFT JOIN admins   ap  ON ap.id = s.approved_by
            WHERE s.id = $1
            `,
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");

        /* ── Aggregated stats ── */
        const stats = await db.one(
            `
            SELECT
                COALESCE((SELECT COUNT(*) FROM shop_customers WHERE shop_id=$1::uuid), 0)                   AS total_customers,
                COALESCE((SELECT COUNT(*) FROM shop_customers WHERE shop_id=$1::uuid AND created_at >= NOW()-INTERVAL '30 days'), 0) AS new_customers_month,
                COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id=$1::uuid AND status IN ('PENDING_APPROVAL','ACTIVE','PARTIALLY_PAID','OVERDUE')), 0) AS active_dues,
                COALESCE((SELECT SUM(total_amount) FROM dues WHERE shop_id=$1::uuid AND status IN ('PENDING_APPROVAL','ACTIVE','PARTIALLY_PAID','OVERDUE')), 0) AS total_due_amount,
                COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id=$1::uuid AND status='OVERDUE'), 0) AS overdue_dues,
                COALESCE((SELECT COUNT(*) FROM dues WHERE shop_id=$1::uuid AND status='PAID'), 0)    AS completed_dues,
                COALESCE((SELECT COUNT(*) FROM payments WHERE shop_id=$1::uuid AND status='COMPLETED'), 0) AS total_payments,
                COALESCE((SELECT SUM(amount) FROM payments WHERE shop_id=$1::uuid AND status='COMPLETED'), 0) AS total_revenue,
                COALESCE((SELECT SUM(amount) FROM payments WHERE shop_id=$1::uuid AND status='COMPLETED' AND created_at >= NOW()-INTERVAL '30 days'), 0) AS revenue_this_month,
                COALESCE((SELECT COUNT(*) FROM products WHERE shop_id=$1::uuid), 0) AS total_products,
                COALESCE((SELECT AVG(rating) FROM reviews WHERE reviewed_type='SHOP' AND reviewed_id=$1::uuid AND status='ACTIVE'), 0) AS avg_rating,
                COALESCE((SELECT COUNT(*) FROM reviews WHERE reviewed_type='SHOP' AND reviewed_id=$1::uuid AND status='ACTIVE'), 0) AS total_reviews
            `,
            [shopId],
        );

        /* ── Documents ── */
        const documents = await db.manyOrNone(
            `SELECT * FROM documents WHERE entity_type = 'SHOP' AND entity_id = $1::uuid ORDER BY id`,
            [shopId],
        );

        // Normalise file paths (handle both Cloudinary URLs and legacy local paths)
        const normalizedDocuments = (documents || []).map((doc) => {
            let filePath = doc.file_path;
            if (filePath) {
                // If it's already a Cloudinary URL, use as-is
                if (filePath.startsWith("http")) {
                    return {
                        id: doc.id,
                        documentType: doc.document_type,
                        fileUrl: filePath,
                        fileSize: doc.file_size,
                        mimeType: doc.mime_type,
                        verificationStatus: doc.verification_status,
                        verifiedBy: doc.verified_by,
                        verifiedAt: doc.verified_at,
                        rejectionReason: doc.rejection_reason,
                        createdAt: doc.created_at,
                    };
                }
                // Legacy local path normalization
                const fp = filePath.replace(/\\/g, "/");
                const uploadsIdx = fp.indexOf("uploads/");
                if (uploadsIdx !== -1) {
                    filePath = fp.substring(uploadsIdx);
                }
                if (!filePath.startsWith("/uploads/")) {
                    filePath = filePath.startsWith("uploads/")
                        ? `/${filePath}`
                        : `/uploads/${filePath}`;
                }
            }
            return {
                id: doc.id,
                documentType: doc.document_type,
                fileUrl: filePath,
                fileSize: doc.file_size,
                mimeType: doc.mime_type,
                verificationStatus: doc.verification_status,
                verifiedBy: doc.verified_by,
                verifiedAt: doc.verified_at,
                rejectionReason: doc.rejection_reason,
                createdAt: doc.created_at,
            };
        });

        /* ── Recent activity ── */
        const recentActivity = await db.manyOrNone(
            `SELECT action, entity_type, entity_id, new_values, created_at
             FROM audit_trails WHERE entity_type = 'SHOP' AND entity_id = $1::uuid
             ORDER BY created_at DESC LIMIT 20`,
            [shopId],
        );

        /* ── Active sessions ── */
        const activeSessions = await db.manyOrNone(
            `SELECT id, device_info, ip_address, created_at, last_activity
             FROM sessions WHERE actor_type = 'SHOP' AND actor_id = $1::uuid AND is_active = true
             ORDER BY last_activity DESC`,
            [shopId],
        );

        /* ── Subscriptions ── */
        const subscriptions = await db.manyOrNone(
            `SELECT plan_id, billing_cycle, start_date, end_date, payment_method, status
             FROM shop_subscriptions WHERE shop_id=$1::uuid
             ORDER BY created_at DESC LIMIT 5`,
            [shopId],
        );

        /* ── Recent customers ── */
        const customers = await db.manyOrNone(
            `SELECT sc.id, sc.current_due_balance, sc.transaction_count, sc.created_at,
                    u.first_name, u.last_name, u.phone
             FROM shop_customers sc
             JOIN users u ON u.id = sc.user_id
             WHERE sc.shop_id=$1::uuid
             ORDER BY sc.created_at DESC LIMIT 10`,
            [shopId],
        );

        /* ── Recent dues ── */
        const recentDues = await db.manyOrNone(
            `SELECT d.id, d.due_code, d.original_amount, d.current_balance,
                    d.status, d.due_date, d.created_at,
                    u.first_name, u.last_name
             FROM dues d
             JOIN users u ON u.id = d.user_id
             WHERE d.shop_id=$1::uuid
             ORDER BY d.created_at DESC LIMIT 10`,
            [shopId],
        );

        /* ── Login attempts ── */
        const loginAttempts = await db.manyOrNone(
            `SELECT id, identifier, ip_address, user_agent, success, failure_reason, created_at
             FROM login_attempts
             WHERE entity_type='SHOP' AND entity_id=$1::uuid
             ORDER BY created_at DESC LIMIT 20`,
            [shopId],
        );

        // Normalise owner photo
        let ownerPhoto = shop.owner_photo;
        if (ownerPhoto && !ownerPhoto.startsWith("http")) {
            const fp = ownerPhoto.replace(/\\/g, "/");
            const ui = fp.indexOf("uploads/");
            ownerPhoto =
                ui !== -1
                    ? `/${fp.substring(ui)}`
                    : ownerPhoto.startsWith("/")
                      ? ownerPhoto
                      : `/uploads/${ownerPhoto}`;
        }

        // Normalise shop logo
        let shopLogo = shop.shop_logo;
        if (shopLogo && !shopLogo.startsWith("http")) {
            const fp = shopLogo.replace(/\\/g, "/");
            const ui = fp.indexOf("uploads/");
            shopLogo =
                ui !== -1
                    ? `/${fp.substring(ui)}`
                    : shopLogo.startsWith("/")
                      ? shopLogo
                      : `/uploads/${shopLogo}`;
        }

        return {
            id: shop.id,
            shopCode: shop.shop_code,
            shopName: shop.shop_name,
            email: shop.shop_email,
            phone: shop.shop_phone,
            logo: shopLogo,
            status: shop.status,
            tradeLicense: shop.trade_license_no,
            tinNumber: shop.tin_number,
            emailVerified: shop.email_verified,
            lastLogin: shop.last_login,
            shopType: {
                id: shop.shop_type_id,
                name: shop.shop_type,
                icon: shop.shop_type_icon,
            },
            owner: {
                id: shop.owner_id,
                name: `${shop.owner_first_name} ${shop.owner_last_name}`,
                email: shop.owner_email,
                phone: shop.owner_phone,
                nid: shop.owner_nid,
                photo: ownerPhoto,
                memberSince: shop.owner_since,
            },
            location: {
                division: shop.division,
                district: shop.district,
                thana: shop.thana,
                postOffice: shop.post_office,
                address: shop.detailed_address,
            },
            approval: {
                approvedBy: shop.approver_name || null,
                approvedAt: shop.approved_at,
                rejectionReason: shop.rejection_reason,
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
            documents: normalizedDocuments,
            recentCustomers: customers.map((c) => ({
                id: c.id,
                name: `${c.first_name} ${c.last_name}`,
                phone: c.phone,
                dueBalance: parseFloat(c.current_due_balance || 0),
                transactions: parseInt(c.transaction_count || 0),
                joinedAt: c.created_at,
            })),
            recentDues: recentDues.map((d) => ({
                id: d.id,
                dueCode: d.due_code,
                customerName: `${d.first_name} ${d.last_name}`,
                amount: parseFloat(d.original_amount),
                balance: parseFloat(d.current_balance),
                status: d.status,
                dueDate: d.due_date,
                createdAt: d.created_at,
            })),
            recentActivity: recentActivity.map((a) => ({
                action: a.action,
                entityType: a.entity_type,
                entityId: a.entity_id,
                metadata: a.new_values,
                timestamp: a.created_at,
            })),
            activeSessions: activeSessions.map((s) => ({
                id: s.id,
                device: s.device_info,
                ip: s.ip_address,
                startedAt: s.created_at,
                lastActivity: s.last_activity,
            })),
            loginAttempts: loginAttempts.map((la) => ({
                id: la.id,
                identifier: la.identifier,
                ip: la.ip_address,
                userAgent: la.user_agent,
                success: la.success,
                failureReason: la.failure_reason,
                timestamp: la.created_at,
            })),
            subscriptionHistory: subscriptions.map((sub) => ({
                planId: sub.plan_id,
                billingCycle: sub.billing_cycle,
                startDate: sub.start_date,
                endDate: sub.end_date,
                paymentMethod: sub.payment_method,
                status: sub.status,
            })),
            createdAt: shop.created_at,
            updatedAt: shop.updated_at,
        };
    }

    // ────────────────────────────────
    // A-SHP-003  Update shop
    // ────────────────────────────────
    async updateShop(shopId, updateData, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, status FROM shops WHERE id = $1",
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");

        const fieldMapping = {
            shopName: "shop_name",
            shopEmail: "shop_email",
            shopPhone: "shop_phone",
            shopTypeId: "shop_type_id",
        };

        const allowedFields = Object.values(fieldMapping);
        const updates = [];
        const values = [];
        let pi = 1;

        for (const [key, value] of Object.entries(updateData)) {
            const dbField = fieldMapping[key];
            if (
                dbField &&
                allowedFields.includes(dbField) &&
                value !== undefined
            ) {
                updates.push(`${dbField} = $${pi}`);
                values.push(value);
                pi++;
            }
        }

        if (updates.length === 0)
            throw ApiError.badRequest("No valid fields to update");

        updates.push("updated_at = NOW()");
        values.push(shopId);

        const updatedShop = await db.one(
            `UPDATE shops SET ${updates.join(", ")} WHERE id = $${pi}
             RETURNING id, shop_name, shop_email, shop_phone, status, updated_at`,
            values,
        );

        await db.none(
            `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
             VALUES ('ADMIN', $1, 'SHOP_UPDATED', 'SHOP', $2, $3)`,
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
            updatedAt: updatedShop.updated_at,
        };
    }

    // ────────────────────────────────
    // A-SHP-004  Suspend shop
    // ────────────────────────────────
    async suspendShop(shopId, reason, durationDays, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, owner_id, status FROM shops WHERE id = $1",
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");
        if (shop.status === "SUSPENDED")
            throw ApiError.badRequest("Shop is already suspended");
        if (shop.status === "DELETED")
            throw ApiError.badRequest("Cannot suspend a deleted shop");

        await db.tx(async (t) => {
            await t.none(
                `UPDATE shops SET status = 'SUSPENDED', rejection_reason = $1, updated_at = NOW() WHERE id = $2`,
                [reason, shopId],
            );
            await t.none(
                "UPDATE sessions SET is_active = false WHERE actor_type = 'SHOP' AND actor_id = $1",
                [shopId],
            );

            await t.none(
                `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
                 VALUES ('USER', $1, 'SHOP_SUSPENDED', 'Shop Suspended', $2, 'IN_APP')`,
                [
                    shop.owner_id,
                    `Your shop "${shop.shop_name}" has been suspended. Reason: ${reason}`,
                ],
            );

            await t.none(
                `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values, reason)
                 VALUES ('ADMIN', $1, 'SHOP_SUSPENDED', 'SHOP', $2, $3, $4)`,
                [adminId, shopId, JSON.stringify({durationDays}), reason],
            );
        });

        try {
            await emailService.sendShopSuspended(
                shop.shop_email,
                shop.shop_name,
                reason,
                null,
            );
        } catch (e) {
            logger.warn(`Failed to send suspension email: ${e.message}`);
        }

        logger.info(`Shop suspended: ${shopId} by admin ${adminId}`);
        return {shopId, shopName: shop.shop_name, status: "SUSPENDED", reason};
    }

    // ────────────────────────────────
    // A-SHP-005  Unsuspend shop
    // ────────────────────────────────
    async unsuspendShop(shopId, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name, shop_email, owner_id, status FROM shops WHERE id = $1",
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");
        if (shop.status !== "SUSPENDED")
            throw ApiError.badRequest("Shop is not suspended");

        await db.tx(async (t) => {
            await t.none(
                `UPDATE shops SET status = 'ACTIVE', rejection_reason = NULL, updated_at = NOW() WHERE id = $1`,
                [shopId],
            );
            await t.none(
                `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
                 VALUES ('USER', $1, 'SHOP_UNSUSPENDED', 'Shop Reactivated', $2, 'IN_APP')`,
                [
                    shop.owner_id,
                    `Good news! Your shop "${shop.shop_name}" has been reactivated.`,
                ],
            );
            await t.none(
                `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
                 VALUES ('ADMIN', $1, 'SHOP_UNSUSPENDED', 'SHOP', $2, $3)`,
                [
                    adminId,
                    shopId,
                    JSON.stringify({previousStatus: "SUSPENDED"}),
                ],
            );
        });

        try {
            await emailService.sendShopUnsuspended(
                shop.shop_email,
                shop.shop_name,
            );
        } catch (e) {
            logger.warn(`Failed to send unsuspension email: ${e.message}`);
        }

        logger.info(`Shop unsuspended: ${shopId} by admin ${adminId}`);
        return {shopId, shopName: shop.shop_name, status: "ACTIVE"};
    }

    // ────────────────────────────────
    // A-SHP-006  Delete shop (soft)
    // ────────────────────────────────
    async deleteShop(shopId, reason, adminId) {
        const shop = await db.oneOrNone(
            `SELECT s.id, s.shop_name, s.shop_email, s.owner_id, s.status,
                    (SELECT COUNT(*) FROM dues WHERE shop_id=s.id AND status IN ('PENDING_APPROVAL','ACTIVE','PARTIALLY_PAID','OVERDUE')) AS active_dues
             FROM shops s WHERE s.id = $1`,
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");
        if (shop.status === "DELETED")
            throw ApiError.badRequest("Shop is already deleted");
        if (parseInt(shop.active_dues) > 0) {
            throw ApiError.badRequest(
                `Cannot delete shop with ${shop.active_dues} active dues. Resolve them first.`,
            );
        }

        await db.tx(async (t) => {
            await t.none(
                `UPDATE shops SET status = 'DELETED', rejection_reason = $1, updated_at = NOW() WHERE id = $2`,
                [reason, shopId],
            );
            await t.none(
                "UPDATE sessions SET is_active = false WHERE actor_type = 'SHOP' AND actor_id = $1",
                [shopId],
            );
            await t.none(
                `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)
                 VALUES ('USER', $1, 'SHOP_DELETED', 'Shop Deleted', $2, 'IN_APP')`,
                [
                    shop.owner_id,
                    `Your shop "${shop.shop_name}" has been removed. Reason: ${reason}`,
                ],
            );
            await t.none(
                `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values, reason)
                 VALUES ('ADMIN', $1, 'SHOP_DELETED', 'SHOP', $2, $3, $4)`,
                [
                    adminId,
                    shopId,
                    JSON.stringify({
                        previousStatus: shop.status,
                        shopName: shop.shop_name,
                    }),
                    reason,
                ],
            );
        });

        try {
            await emailService.sendShopDeleted(
                shop.shop_email,
                shop.shop_name,
                reason,
            );
        } catch (e) {
            logger.warn(`Failed to send deletion email: ${e.message}`);
        }

        logger.info(`Shop deleted: ${shopId} by admin ${adminId}`);
        return {shopId, shopName: shop.shop_name, status: "DELETED"};
    }

    // ────────────────────────────────
    // A-SHP-007  Shop activity
    // ────────────────────────────────
    async getShopActivity(shopId, options = {}) {
        const {page = 1, limit = 20, action, dateFrom, dateTo} = options;
        const offset = (page - 1) * limit;

        const shop = await db.oneOrNone("SELECT id FROM shops WHERE id = $1", [
            shopId,
        ]);
        if (!shop) throw ApiError.notFound("Shop not found");

        const conditions = ["entity_type = 'SHOP' AND entity_id = $1::uuid"];
        const params = [shopId];
        let pi = 2;

        if (action) {
            conditions.push(`action = $${pi}`);
            params.push(action);
            pi++;
        }
        if (dateFrom) {
            conditions.push(`created_at >= $${pi}`);
            params.push(dateFrom);
            pi++;
        }
        if (dateTo) {
            conditions.push(`created_at <= $${pi}`);
            params.push(dateTo);
            pi++;
        }

        const wc = conditions.join(" AND ");

        const activities = await db.manyOrNone(
            `SELECT at.id, at.action, at.entity_type, at.entity_id, at.new_values,
                    at.ip_address, at.user_agent, at.created_at, at.reason,
                    CASE WHEN at.actor_type = 'ADMIN' THEN CONCAT(a.first_name,' ',a.last_name) ELSE 'Shop' END AS performed_by,
                    COALESCE(at.actor_type, 'SHOP') AS performer_type
             FROM audit_trails at
             LEFT JOIN admins a ON at.actor_type = 'ADMIN' AND a.id = at.actor_id
             WHERE ${wc}
             ORDER BY at.created_at DESC
             LIMIT $${pi} OFFSET $${pi + 1}`,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `SELECT COUNT(*) AS total FROM audit_trails WHERE ${wc}`,
            params,
        );

        return {
            activities: activities.map((a) => ({
                id: a.id,
                action: a.action,
                entityType: a.entity_type,
                entityId: a.entity_id,
                metadata: a.new_values,
                ipAddress: a.ip_address,
                userAgent: a.user_agent,
                performedBy: a.performed_by,
                performerType: a.performer_type,
                timestamp: a.created_at,
            })),
            pagination: buildPaginationMeta(
                page,
                limit,
                parseInt(countResult.total),
            ),
        };
    }

    // ────────────────────────────────
    // A-SHP-008  Dashboard stats
    // ────────────────────────────────
    async getShopStats() {
        const stats = await db.one(`
            SELECT
                COUNT(*)                                             AS total_shops,
                COUNT(*) FILTER (WHERE status = 'ACTIVE')            AS active_shops,
                COUNT(*) FILTER (WHERE status = 'SUSPENDED')         AS suspended_shops,
                COUNT(*) FILTER (WHERE status = 'EMAIL_VERIFIED')    AS pending_approval,
                COUNT(*) FILTER (WHERE status = 'REJECTED')          AS rejected_shops,
                COUNT(*) FILTER (WHERE status = 'DELETED')           AS deleted_shops,
                COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '7 days')  AS new_this_week,
                COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '30 days') AS new_this_month
            FROM shops
        `);

        const shopsByType = await db.manyOrNone(`
            SELECT st.type_name, COUNT(s.id) AS count
            FROM shop_types st
            LEFT JOIN shops s ON s.shop_type_id = st.id AND s.status != 'DELETED'
            GROUP BY st.id, st.type_name ORDER BY count DESC LIMIT 10
        `);

        const revenueStats = await db.one(`
            SELECT
                COALESCE(SUM(amount), 0) AS total_revenue,
                COALESCE(SUM(amount) FILTER (WHERE created_at >= NOW()-INTERVAL '30 days'), 0) AS revenue_this_month,
                COALESCE(SUM(amount) FILTER (WHERE created_at >= NOW()-INTERVAL '7 days'), 0)  AS revenue_this_week
            FROM payments WHERE status = 'COMPLETED'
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
            growth: {
                newThisWeek: parseInt(stats.new_this_week),
                newThisMonth: parseInt(stats.new_this_month),
            },
            byType: shopsByType.map((i) => ({
                type: i.type_name,
                count: parseInt(i.count),
            })),
            revenue: {
                total: parseFloat(revenueStats.total_revenue),
                thisMonth: parseFloat(revenueStats.revenue_this_month),
                thisWeek: parseFloat(revenueStats.revenue_this_week),
            },
        };
    }

    // ────────────────────────────────
    // Force logout
    // ────────────────────────────────
    async forceLogoutShop(shopId, adminId) {
        const shop = await db.oneOrNone(
            "SELECT id, shop_name FROM shops WHERE id = $1",
            [shopId],
        );
        if (!shop) throw ApiError.notFound("Shop not found");

        const result = await db.result(
            "UPDATE sessions SET is_active = false WHERE actor_type = 'SHOP' AND actor_id = $1 AND is_active = true",
            [shopId],
        );

        await db.none(
            `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values)
             VALUES ('ADMIN', $1, 'SHOP_FORCE_LOGOUT', 'SHOP', $2, $3)`,
            [
                adminId,
                shopId,
                JSON.stringify({sessionsTerminated: result.rowCount}),
            ],
        );

        logger.info(
            `Shop force logout: ${shopId} - ${result.rowCount} sessions`,
        );
        return {
            shopId,
            shopName: shop.shop_name,
            sessionsTerminated: result.rowCount,
        };
    }
}

module.exports = new AdminShopService();
