/**
 * Admin Content & App Management Service
 * =======================================
 * Business logic for admin content and app management
 *
 * Features (A-APP-001 to A-APP-009):
 * - A-APP-001: Manage FAQ [M] - Super Admin & Admin
 * - A-APP-002: Manage Help Articles [M] - Super Admin & Admin
 * - A-APP-003: Terms & Conditions [M] - Super Admin only
 * - A-APP-004: Privacy Policy [M] - Super Admin only
 * - A-APP-005: App Banner Management [L] - Super Admin & Admin
 * - A-APP-006: Shop Categories [M] - Super Admin & Admin
 * - A-APP-007: Area/Location Data [M] - Super Admin & Admin
 * - A-APP-008: Push Notification Config [M] - Super Admin only
 * - A-APP-009: Feature Flags [M] - Super Admin only
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

// Applicable to types for FAQ
const APPLICABLE_TO = ["USER", "SHOP", "BANK", "ALL"];

// Platform types for app versions
const PLATFORMS = ["ANDROID", "IOS", "WEB"];
const APP_TYPES = ["USER_APP", "SHOP_APP", "BANK_APP"];

class AdminAppService {
    /**
     * ==========================================
     * A-APP-001: MANAGE FAQ
     * Add/edit FAQ entries
     * Super Admin & Admin
     * ==========================================
     */

    /**
     * Get all FAQs with filtering and pagination
     */
    async getFAQs(options = {}) {
        const {
            category_id,
            applicable_to,
            is_active,
            search,
            page = 1,
            limit = 20,
            sort_by = "sort_order",
            sort_order = "ASC",
        } = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (category_id) {
                conditions.push(`f.category_id = $${paramIndex++}`);
                params.push(category_id);
            }

            if (applicable_to) {
                conditions.push(`f.applicable_to = $${paramIndex++}`);
                params.push(applicable_to);
            }

            if (typeof is_active === "boolean") {
                conditions.push(`f.is_active = $${paramIndex++}`);
                params.push(is_active);
            }

            if (search) {
                conditions.push(
                    `(f.question ILIKE $${paramIndex} OR f.answer ILIKE $${paramIndex})`,
                );
                params.push(`%${search}%`);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            const validSortColumns = {
                sort_order: "f.sort_order",
                created_at: "f.created_at",
                view_count: "f.view_count",
                helpful_count: "f.helpful_count",
                question: "f.question",
            };
            const sortColumn = validSortColumns[sort_by] || "f.sort_order";
            const order = sort_order.toUpperCase() === "DESC" ? "DESC" : "ASC";

            params.push(limit, offset);

            const query = `
        SELECT 
          f.id,
          f.category_id,
          stc.category_name,
          f.question,
          f.answer,
          f.applicable_to,
          f.sort_order,
          f.view_count,
          f.helpful_count,
          f.is_active,
          f.created_at,
          f.updated_at
        FROM faqs f
        LEFT JOIN support_ticket_categories stc ON stc.id = f.category_id
        ${whereClause}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM faqs f ${whereClause}
      `;

            const countParams = params.slice(0, -2);

            const [faqs, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                faqs: faqs.map((faq) => ({
                    id: faq.id,
                    category: faq.category_id
                        ? {id: faq.category_id, name: faq.category_name}
                        : null,
                    question: faq.question,
                    answer: faq.answer,
                    applicable_to: faq.applicable_to,
                    sort_order: faq.sort_order,
                    stats: {
                        view_count: faq.view_count,
                        helpful_count: faq.helpful_count,
                    },
                    is_active: faq.is_active,
                    created_at: faq.created_at,
                    updated_at: faq.updated_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching FAQs:", error);
            throw error;
        }
    }

    /**
     * Get single FAQ by ID
     */
    async getFAQById(faqId) {
        try {
            const faq = await db.oneOrNone(
                `SELECT 
          f.*,
          stc.category_name
         FROM faqs f
         LEFT JOIN support_ticket_categories stc ON stc.id = f.category_id
         WHERE f.id = $1`,
                [faqId],
            );

            if (!faq) {
                throw new ApiError(404, "FAQ not found");
            }

            return {
                faq: {
                    id: faq.id,
                    category: faq.category_id
                        ? {id: faq.category_id, name: faq.category_name}
                        : null,
                    question: faq.question,
                    answer: faq.answer,
                    applicable_to: faq.applicable_to,
                    sort_order: faq.sort_order,
                    stats: {
                        view_count: faq.view_count,
                        helpful_count: faq.helpful_count,
                    },
                    is_active: faq.is_active,
                    created_at: faq.created_at,
                    updated_at: faq.updated_at,
                },
            };
        } catch (error) {
            logger.error("Error fetching FAQ:", error);
            throw error;
        }
    }

    /**
     * Create new FAQ
     */
    async createFAQ(faqData, adminId) {
        const {
            category_id,
            question,
            answer,
            applicable_to = "ALL",
            sort_order = 0,
            is_active = true,
        } = faqData;

        try {
            // Validate category if provided
            if (category_id) {
                const category = await db.oneOrNone(
                    `SELECT id FROM support_ticket_categories WHERE id = $1`,
                    [category_id],
                );
                if (!category) {
                    throw new ApiError(400, "Invalid category ID");
                }
            }

            const faq = await db.one(
                `INSERT INTO faqs (
          category_id, question, answer, applicable_to, sort_order, is_active, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        RETURNING *`,
                [
                    category_id || null,
                    question,
                    answer,
                    applicable_to,
                    sort_order,
                    is_active,
                ],
            );

            // Audit log
            await this._createAuditLog(adminId, "CREATE_FAQ", {
                faq_id: faq.id,
                question: faq.question.substring(0, 100),
            });

            logger.info(`FAQ created: ${faq.id} by admin ${adminId}`);

            return {
                faq: {
                    id: faq.id,
                    question: faq.question,
                    answer: faq.answer,
                    applicable_to: faq.applicable_to,
                    sort_order: faq.sort_order,
                    is_active: faq.is_active,
                    created_at: faq.created_at,
                },
                message: "FAQ created successfully",
            };
        } catch (error) {
            logger.error("Error creating FAQ:", error);
            throw error;
        }
    }

    /**
     * Update FAQ
     */
    async updateFAQ(faqId, updateData, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM faqs WHERE id = $1`,
                [faqId],
            );

            if (!existing) {
                throw new ApiError(404, "FAQ not found");
            }

            const allowedFields = [
                "category_id",
                "question",
                "answer",
                "applicable_to",
                "sort_order",
                "is_active",
            ];

            const updates = [];
            const params = [];
            let paramIndex = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    updates.push(`${field} = $${paramIndex++}`);
                    params.push(updateData[field]);
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            updates.push(`updated_at = NOW()`);
            params.push(faqId);

            const faq = await db.one(
                `UPDATE faqs SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
                params,
            );

            // Audit log
            await this._createAuditLog(adminId, "UPDATE_FAQ", {
                faq_id: faqId,
                updated_fields: Object.keys(updateData),
            });

            logger.info(`FAQ updated: ${faqId} by admin ${adminId}`);

            return {
                faq: {
                    id: faq.id,
                    question: faq.question,
                    answer: faq.answer,
                    applicable_to: faq.applicable_to,
                    sort_order: faq.sort_order,
                    is_active: faq.is_active,
                    updated_at: faq.updated_at,
                },
                message: "FAQ updated successfully",
            };
        } catch (error) {
            logger.error("Error updating FAQ:", error);
            throw error;
        }
    }

    /**
     * Delete FAQ
     */
    async deleteFAQ(faqId, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM faqs WHERE id = $1`,
                [faqId],
            );

            if (!existing) {
                throw new ApiError(404, "FAQ not found");
            }

            await db.none(`DELETE FROM faqs WHERE id = $1`, [faqId]);

            // Audit log
            await this._createAuditLog(adminId, "DELETE_FAQ", {
                faq_id: faqId,
                question: existing.question.substring(0, 100),
            });

            logger.info(`FAQ deleted: ${faqId} by admin ${adminId}`);

            return {message: "FAQ deleted successfully"};
        } catch (error) {
            logger.error("Error deleting FAQ:", error);
            throw error;
        }
    }

    /**
     * Reorder FAQs
     */
    async reorderFAQs(faqOrders, adminId) {
        try {
            await db.tx(async (t) => {
                for (const item of faqOrders) {
                    await t.none(
                        `UPDATE faqs SET sort_order = $1, updated_at = NOW() WHERE id = $2`,
                        [item.sort_order, item.id],
                    );
                }
            });

            await this._createAuditLog(adminId, "REORDER_FAQS", {
                count: faqOrders.length,
            });

            logger.info(`FAQs reordered by admin ${adminId}`);

            return {message: "FAQs reordered successfully"};
        } catch (error) {
            logger.error("Error reordering FAQs:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-002: MANAGE HELP ARTICLES
     * Create help documentation
     * Super Admin & Admin
     * ==========================================
     */

    /**
     * Get all help articles
     * Note: Using system_settings with category 'help_articles'
     */
    async getHelpArticles(options = {}) {
        const {category, is_published, search, page = 1, limit = 20} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [`setting_key LIKE 'help_article.%'`];
            const params = [];
            let paramIndex = 1;

            if (category) {
                conditions.push(
                    `setting_value::jsonb->>'category' = $${paramIndex++}`,
                );
                params.push(category);
            }

            if (typeof is_published === "boolean") {
                conditions.push(
                    `(setting_value::jsonb->>'is_published')::boolean = $${paramIndex++}`,
                );
                params.push(is_published);
            }

            if (search) {
                conditions.push(
                    `(setting_value::jsonb->>'title' ILIKE $${paramIndex} OR setting_value::jsonb->>'content' ILIKE $${paramIndex})`,
                );
                params.push(`%${search}%`);
                paramIndex++;
            }

            const whereClause = `WHERE ${conditions.join(" AND ")}`;

            params.push(limit, offset);

            const query = `
        SELECT setting_key, setting_value, created_at, updated_at
        FROM system_settings
        ${whereClause}
        ORDER BY (setting_value::jsonb->>'sort_order')::int ASC, created_at DESC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `SELECT COUNT(*) as total FROM system_settings ${whereClause}`;
            const countParams = params.slice(0, -2);

            const [articles, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                articles: articles.map((article) => {
                    const data = JSON.parse(article.setting_value);
                    return {
                        id: article.setting_key.replace("help_article.", ""),
                        key: article.setting_key,
                        ...data,
                        created_at: article.created_at,
                        updated_at: article.updated_at,
                    };
                }),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching help articles:", error);
            throw error;
        }
    }

    /**
     * Create help article
     */
    async createHelpArticle(articleData, adminId) {
        const {
            slug,
            title,
            content,
            category,
            applicable_to = "ALL",
            sort_order = 0,
            is_published = true,
        } = articleData;

        try {
            const settingKey = `help_article.${slug}`;

            // Check if slug already exists
            const existing = await db.oneOrNone(
                `SELECT setting_key FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (existing) {
                throw new ApiError(
                    400,
                    "Article with this slug already exists",
                );
            }

            const articleValue = JSON.stringify({
                title,
                content,
                category,
                applicable_to,
                sort_order,
                is_published,
                view_count: 0,
            });

            await db.none(
                `INSERT INTO system_settings (
          setting_key, setting_value, setting_type, category, description, is_public, updated_by, created_at, updated_at
        ) VALUES ($1, $2, 'JSON', 'help_articles', $3, true, $4, NOW(), NOW())`,
                [settingKey, articleValue, `Help article: ${title}`, adminId],
            );

            await this._createAuditLog(adminId, "CREATE_HELP_ARTICLE", {
                article_key: settingKey,
                title,
            });

            logger.info(
                `Help article created: ${settingKey} by admin ${adminId}`,
            );

            return {
                article: {
                    id: slug,
                    key: settingKey,
                    title,
                    category,
                    is_published,
                },
                message: "Help article created successfully",
            };
        } catch (error) {
            logger.error("Error creating help article:", error);
            throw error;
        }
    }

    /**
     * Update help article
     */
    async updateHelpArticle(articleId, updateData, adminId) {
        try {
            const settingKey = `help_article.${articleId}`;

            const existing = await db.oneOrNone(
                `SELECT setting_value FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (!existing) {
                throw new ApiError(404, "Help article not found");
            }

            const currentData = JSON.parse(existing.setting_value);
            const updatedData = {...currentData, ...updateData};
            const articleValue = JSON.stringify(updatedData);

            await db.none(
                `UPDATE system_settings 
         SET setting_value = $1, updated_by = $2, updated_at = NOW()
         WHERE setting_key = $3`,
                [articleValue, adminId, settingKey],
            );

            await this._createAuditLog(adminId, "UPDATE_HELP_ARTICLE", {
                article_key: settingKey,
                updated_fields: Object.keys(updateData),
            });

            logger.info(
                `Help article updated: ${settingKey} by admin ${adminId}`,
            );

            return {
                article: {id: articleId, ...updatedData},
                message: "Help article updated successfully",
            };
        } catch (error) {
            logger.error("Error updating help article:", error);
            throw error;
        }
    }

    /**
     * Delete help article
     */
    async deleteHelpArticle(articleId, adminId) {
        try {
            const settingKey = `help_article.${articleId}`;

            const existing = await db.oneOrNone(
                `SELECT setting_key FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (!existing) {
                throw new ApiError(404, "Help article not found");
            }

            await db.none(
                `DELETE FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            await this._createAuditLog(adminId, "DELETE_HELP_ARTICLE", {
                article_key: settingKey,
            });

            logger.info(
                `Help article deleted: ${settingKey} by admin ${adminId}`,
            );

            return {message: "Help article deleted successfully"};
        } catch (error) {
            logger.error("Error deleting help article:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-003 & A-APP-004: LEGAL DOCUMENTS
     * Terms & Conditions / Privacy Policy
     * Super Admin only
     * ==========================================
     */

    /**
     * Get legal document (terms or privacy policy)
     */
    async getLegalDocument(documentType) {
        try {
            const validTypes = [
                "terms_conditions",
                "privacy_policy",
                "refund_policy",
                "about_us",
            ];
            if (!validTypes.includes(documentType)) {
                throw new ApiError(400, "Invalid document type");
            }

            const settingKey = `legal.${documentType}`;

            const document = await db.oneOrNone(
                `SELECT setting_value, updated_at FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (!document) {
                return {
                    document: {
                        type: documentType,
                        content: "",
                        version: "1.0",
                        updated_at: null,
                    },
                };
            }

            const data = JSON.parse(document.setting_value);

            return {
                document: {
                    type: documentType,
                    ...data,
                    updated_at: document.updated_at,
                },
            };
        } catch (error) {
            logger.error("Error fetching legal document:", error);
            throw error;
        }
    }

    /**
     * Update legal document
     */
    async updateLegalDocument(documentType, documentData, adminId) {
        const {content, version} = documentData;

        try {
            const validTypes = [
                "terms_conditions",
                "privacy_policy",
                "refund_policy",
                "about_us",
            ];
            if (!validTypes.includes(documentType)) {
                throw new ApiError(400, "Invalid document type");
            }

            const settingKey = `legal.${documentType}`;

            // Get current version for history
            const current = await db.oneOrNone(
                `SELECT setting_value FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            const documentValue = JSON.stringify({
                content,
                version: version || "1.0",
                last_updated_by: adminId,
            });

            if (current) {
                await db.none(
                    `UPDATE system_settings 
           SET setting_value = $1, updated_by = $2, updated_at = NOW()
           WHERE setting_key = $3`,
                    [documentValue, adminId, settingKey],
                );
            } else {
                await db.none(
                    `INSERT INTO system_settings (
            setting_key, setting_value, setting_type, category, description, is_public, updated_by, created_at, updated_at
          ) VALUES ($1, $2, 'JSON', 'legal', $3, true, $4, NOW(), NOW())`,
                    [
                        settingKey,
                        documentValue,
                        `Legal document: ${documentType}`,
                        adminId,
                    ],
                );
            }

            await this._createAuditLog(adminId, "UPDATE_LEGAL_DOCUMENT", {
                document_type: documentType,
                version,
                previous_version: current
                    ? JSON.parse(current.setting_value).version
                    : null,
            });

            logger.info(
                `Legal document updated: ${documentType} by admin ${adminId}`,
            );

            return {
                document: {
                    type: documentType,
                    version,
                    updated_at: new Date(),
                },
                message: `${documentType.replace("_", " ")} updated successfully`,
            };
        } catch (error) {
            logger.error("Error updating legal document:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-005: APP BANNER MANAGEMENT
     * Update promotional banners
     * Super Admin & Admin
     * ==========================================
     */

    /**
     * Get all banners
     */
    async getBanners(options = {}) {
        const {placement, is_active, page = 1, limit = 20} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [`setting_key LIKE 'banner.%'`];
            const params = [];
            let paramIndex = 1;

            if (placement) {
                conditions.push(
                    `setting_value::jsonb->>'placement' = $${paramIndex++}`,
                );
                params.push(placement);
            }

            if (typeof is_active === "boolean") {
                conditions.push(
                    `(setting_value::jsonb->>'is_active')::boolean = $${paramIndex++}`,
                );
                params.push(is_active);
            }

            const whereClause = `WHERE ${conditions.join(" AND ")}`;

            params.push(limit, offset);

            const query = `
        SELECT setting_key, setting_value, created_at, updated_at
        FROM system_settings
        ${whereClause}
        ORDER BY (setting_value::jsonb->>'sort_order')::int ASC, created_at DESC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `SELECT COUNT(*) as total FROM system_settings ${whereClause}`;
            const countParams = params.slice(0, -2);

            const [banners, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                banners: banners.map((banner) => {
                    const data = JSON.parse(banner.setting_value);
                    return {
                        id: banner.setting_key.replace("banner.", ""),
                        key: banner.setting_key,
                        ...data,
                        created_at: banner.created_at,
                        updated_at: banner.updated_at,
                    };
                }),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching banners:", error);
            throw error;
        }
    }

    /**
     * Create banner
     */
    async createBanner(bannerData, adminId) {
        const {
            name,
            image_url,
            link_url,
            placement = "HOME",
            target_audience = "ALL",
            start_date,
            end_date,
            sort_order = 0,
            is_active = true,
        } = bannerData;

        try {
            const bannerId = `${placement.toLowerCase()}_${Date.now()}`;
            const settingKey = `banner.${bannerId}`;

            const bannerValue = JSON.stringify({
                name,
                image_url,
                link_url,
                placement,
                target_audience,
                start_date,
                end_date,
                sort_order,
                is_active,
                click_count: 0,
                view_count: 0,
            });

            await db.none(
                `INSERT INTO system_settings (
          setting_key, setting_value, setting_type, category, description, is_public, updated_by, created_at, updated_at
        ) VALUES ($1, $2, 'JSON', 'banners', $3, true, $4, NOW(), NOW())`,
                [settingKey, bannerValue, `Banner: ${name}`, adminId],
            );

            await this._createAuditLog(adminId, "CREATE_BANNER", {
                banner_key: settingKey,
                name,
                placement,
            });

            logger.info(`Banner created: ${settingKey} by admin ${adminId}`);

            return {
                banner: {
                    id: bannerId,
                    key: settingKey,
                    name,
                    placement,
                    is_active,
                },
                message: "Banner created successfully",
            };
        } catch (error) {
            logger.error("Error creating banner:", error);
            throw error;
        }
    }

    /**
     * Update banner
     */
    async updateBanner(bannerId, updateData, adminId) {
        try {
            const settingKey = `banner.${bannerId}`;

            const existing = await db.oneOrNone(
                `SELECT setting_value FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (!existing) {
                throw new ApiError(404, "Banner not found");
            }

            const currentData = JSON.parse(existing.setting_value);
            const updatedData = {...currentData, ...updateData};
            const bannerValue = JSON.stringify(updatedData);

            await db.none(
                `UPDATE system_settings 
         SET setting_value = $1, updated_by = $2, updated_at = NOW()
         WHERE setting_key = $3`,
                [bannerValue, adminId, settingKey],
            );

            await this._createAuditLog(adminId, "UPDATE_BANNER", {
                banner_key: settingKey,
                updated_fields: Object.keys(updateData),
            });

            logger.info(`Banner updated: ${settingKey} by admin ${adminId}`);

            return {
                banner: {id: bannerId, ...updatedData},
                message: "Banner updated successfully",
            };
        } catch (error) {
            logger.error("Error updating banner:", error);
            throw error;
        }
    }

    /**
     * Delete banner
     */
    async deleteBanner(bannerId, adminId) {
        try {
            const settingKey = `banner.${bannerId}`;

            const existing = await db.oneOrNone(
                `SELECT setting_key FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            if (!existing) {
                throw new ApiError(404, "Banner not found");
            }

            await db.none(
                `DELETE FROM system_settings WHERE setting_key = $1`,
                [settingKey],
            );

            await this._createAuditLog(adminId, "DELETE_BANNER", {
                banner_key: settingKey,
            });

            logger.info(`Banner deleted: ${settingKey} by admin ${adminId}`);

            return {message: "Banner deleted successfully"};
        } catch (error) {
            logger.error("Error deleting banner:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-006: SHOP CATEGORIES
     * Manage shop types/categories
     * Super Admin & Admin
     * ==========================================
     */

    /**
     * Get all shop types
     */
    async getShopTypes(options = {}) {
        const {is_active, search, page = 1, limit = 50} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (typeof is_active === "boolean") {
                conditions.push(`st.is_active = $${paramIndex++}`);
                params.push(is_active);
            }

            if (search) {
                conditions.push(
                    `(st.type_name ILIKE $${paramIndex} OR st.description ILIKE $${paramIndex})`,
                );
                params.push(`%${search}%`);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            params.push(limit, offset);

            const query = `
        SELECT 
          st.id,
          st.type_name,
          st.description,
          st.icon,
          st.is_active,
          st.created_at,
          COUNT(s.id) as shop_count
        FROM shop_types st
        LEFT JOIN shops s ON s.shop_type_id = st.id AND s.status = 'APPROVED'
        ${whereClause}
        GROUP BY st.id
        ORDER BY st.type_name ASC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `SELECT COUNT(*) as total FROM shop_types st ${whereClause}`;
            const countParams = params.slice(0, -2);

            const [shopTypes, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                shop_types: shopTypes.map((st) => ({
                    id: st.id,
                    type_name: st.type_name,
                    description: st.description,
                    icon: st.icon,
                    is_active: st.is_active,
                    shop_count: parseInt(st.shop_count),
                    created_at: st.created_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching shop types:", error);
            throw error;
        }
    }

    /**
     * Create shop type
     */
    async createShopType(shopTypeData, adminId) {
        const {type_name, description, icon, is_active = true} = shopTypeData;

        try {
            // Check if type_name already exists
            const existing = await db.oneOrNone(
                `SELECT id FROM shop_types WHERE LOWER(type_name) = LOWER($1)`,
                [type_name],
            );

            if (existing) {
                throw new ApiError(
                    400,
                    "Shop type with this name already exists",
                );
            }

            const shopType = await db.one(
                `INSERT INTO shop_types (type_name, description, icon, is_active, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         RETURNING *`,
                [type_name, description || null, icon || null, is_active],
            );

            await this._createAuditLog(adminId, "CREATE_SHOP_TYPE", {
                shop_type_id: shopType.id,
                type_name,
            });

            logger.info(
                `Shop type created: ${shopType.id} by admin ${adminId}`,
            );

            return {
                shop_type: {
                    id: shopType.id,
                    type_name: shopType.type_name,
                    description: shopType.description,
                    icon: shopType.icon,
                    is_active: shopType.is_active,
                    created_at: shopType.created_at,
                },
                message: "Shop type created successfully",
            };
        } catch (error) {
            logger.error("Error creating shop type:", error);
            throw error;
        }
    }

    /**
     * Update shop type
     */
    async updateShopType(shopTypeId, updateData, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM shop_types WHERE id = $1`,
                [shopTypeId],
            );

            if (!existing) {
                throw new ApiError(404, "Shop type not found");
            }

            // Check for duplicate name if updating type_name
            if (
                updateData.type_name &&
                updateData.type_name !== existing.type_name
            ) {
                const duplicate = await db.oneOrNone(
                    `SELECT id FROM shop_types WHERE LOWER(type_name) = LOWER($1) AND id != $2`,
                    [updateData.type_name, shopTypeId],
                );
                if (duplicate) {
                    throw new ApiError(
                        400,
                        "Shop type with this name already exists",
                    );
                }
            }

            const allowedFields = [
                "type_name",
                "description",
                "icon",
                "is_active",
            ];
            const updates = [];
            const params = [];
            let paramIndex = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    updates.push(`${field} = $${paramIndex++}`);
                    params.push(updateData[field]);
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            params.push(shopTypeId);

            const shopType = await db.one(
                `UPDATE shop_types SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
                params,
            );

            await this._createAuditLog(adminId, "UPDATE_SHOP_TYPE", {
                shop_type_id: shopTypeId,
                updated_fields: Object.keys(updateData),
            });

            logger.info(`Shop type updated: ${shopTypeId} by admin ${adminId}`);

            return {
                shop_type: {
                    id: shopType.id,
                    type_name: shopType.type_name,
                    description: shopType.description,
                    icon: shopType.icon,
                    is_active: shopType.is_active,
                },
                message: "Shop type updated successfully",
            };
        } catch (error) {
            logger.error("Error updating shop type:", error);
            throw error;
        }
    }

    /**
     * Delete shop type
     */
    async deleteShopType(shopTypeId, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM shop_types WHERE id = $1`,
                [shopTypeId],
            );

            if (!existing) {
                throw new ApiError(404, "Shop type not found");
            }

            // Check if any shops are using this type
            const shopCount = await db.one(
                `SELECT COUNT(*) as count FROM shops WHERE shop_type_id = $1`,
                [shopTypeId],
            );

            if (parseInt(shopCount.count) > 0) {
                throw new ApiError(
                    400,
                    `Cannot delete: ${shopCount.count} shops are using this type`,
                );
            }

            await db.none(`DELETE FROM shop_types WHERE id = $1`, [shopTypeId]);

            await this._createAuditLog(adminId, "DELETE_SHOP_TYPE", {
                shop_type_id: shopTypeId,
                type_name: existing.type_name,
            });

            logger.info(`Shop type deleted: ${shopTypeId} by admin ${adminId}`);

            return {message: "Shop type deleted successfully"};
        } catch (error) {
            logger.error("Error deleting shop type:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-007: AREA/LOCATION DATA
     * DEPRECATED: Location data (divisions, districts, thanas, post offices)
     * is now managed as static frontend data (bangladeshGeo.js).
     * These methods are kept as stubs for backward compatibility.
     * ==========================================
     */

    async getDivisions() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async getDistricts() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async getThanas() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async createDivision() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async createDistrict() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async createThana() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    async updateLocation() {
        throw new ApiError(
            410,
            "Location data is now managed client-side. Use static geo data.",
        );
    }

    /**
     * ==========================================
     * A-APP-008: PUSH NOTIFICATION CONFIG
     * Configure push settings
     * Super Admin only
     * ==========================================
     */

    /**
     * Get push notification configuration
     */
    async getPushNotificationConfig() {
        try {
            const settings = await db.manyOrNone(
                `SELECT setting_key, setting_value, setting_type, description
         FROM system_settings
         WHERE setting_key LIKE 'push_notification.%'
         ORDER BY setting_key`,
            );

            const config = {};
            for (const setting of settings) {
                const key = setting.setting_key.replace(
                    "push_notification.",
                    "",
                );
                config[key] = this._parseSettingValue(
                    setting.setting_value,
                    setting.setting_type,
                );
            }

            return {config};
        } catch (error) {
            logger.error("Error fetching push notification config:", error);
            throw error;
        }
    }

    /**
     * Update push notification configuration
     */
    async updatePushNotificationConfig(configData, adminId) {
        try {
            const validKeys = [
                "enabled",
                "provider",
                "firebase_config",
                "apns_config",
                "default_priority",
                "quiet_hours_enabled",
                "quiet_hours_start",
                "quiet_hours_end",
                "max_retries",
                "retry_interval",
            ];

            await db.tx(async (t) => {
                for (const [key, value] of Object.entries(configData)) {
                    if (!validKeys.includes(key)) continue;

                    const settingKey = `push_notification.${key}`;
                    const settingType =
                        typeof value === "object"
                            ? "JSON"
                            : typeof value === "boolean"
                              ? "BOOLEAN"
                              : typeof value === "number"
                                ? "NUMBER"
                                : "STRING";
                    const settingValue =
                        settingType === "JSON"
                            ? JSON.stringify(value)
                            : String(value);

                    const exists = await t.oneOrNone(
                        `SELECT id FROM system_settings WHERE setting_key = $1`,
                        [settingKey],
                    );

                    if (exists) {
                        await t.none(
                            `UPDATE system_settings SET setting_value = $1, updated_by = $2, updated_at = NOW() WHERE setting_key = $3`,
                            [settingValue, adminId, settingKey],
                        );
                    } else {
                        await t.none(
                            `INSERT INTO system_settings (setting_key, setting_value, setting_type, category, description, is_public, updated_by, created_at, updated_at)
               VALUES ($1, $2, $3, 'push_notification', $4, false, $5, NOW(), NOW())`,
                            [
                                settingKey,
                                settingValue,
                                settingType,
                                `Push notification: ${key}`,
                                adminId,
                            ],
                        );
                    }
                }
            });

            await this._createAuditLog(adminId, "UPDATE_PUSH_CONFIG", {
                updated_keys: Object.keys(configData),
            });

            logger.info(`Push notification config updated by admin ${adminId}`);

            return {
                message: "Push notification configuration updated successfully",
                updated_keys: Object.keys(configData),
            };
        } catch (error) {
            logger.error("Error updating push notification config:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * A-APP-009: FEATURE FLAGS
     * Enable/disable features
     * Super Admin only
     * ==========================================
     */

    /**
     * Get all feature flags
     */
    async getFeatureFlags(options = {}) {
        const {is_enabled, search, page = 1, limit = 50} = options;

        try {
            const offset = (page - 1) * limit;
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (typeof is_enabled === "boolean") {
                conditions.push(`ff.is_enabled = $${paramIndex++}`);
                params.push(is_enabled);
            }

            if (search) {
                conditions.push(
                    `(ff.flag_name ILIKE $${paramIndex} OR ff.description ILIKE $${paramIndex})`,
                );
                params.push(`%${search}%`);
                paramIndex++;
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            params.push(limit, offset);

            const query = `
        SELECT 
          ff.*,
          a.full_name as created_by_name
        FROM feature_flags ff
        LEFT JOIN admins a ON a.id = ff.created_by
        ${whereClause}
        ORDER BY ff.flag_name ASC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `SELECT COUNT(*) as total FROM feature_flags ff ${whereClause}`;
            const countParams = params.slice(0, -2);

            const [flags, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const total = parseInt(countResult.total);

            return {
                feature_flags: flags.map((ff) => ({
                    id: ff.id,
                    flag_name: ff.flag_name,
                    description: ff.description,
                    is_enabled: ff.is_enabled,
                    rollout_percentage: ff.rollout_percentage,
                    target_audience: ff.target_audience,
                    conditions: ff.conditions,
                    expires_at: ff.expires_at,
                    created_by: ff.created_by
                        ? {id: ff.created_by, name: ff.created_by_name}
                        : null,
                    created_at: ff.created_at,
                    updated_at: ff.updated_at,
                })),
                pagination: {
                    current_page: page,
                    per_page: limit,
                    total_items: total,
                    total_pages: Math.ceil(total / limit),
                    has_next: page * limit < total,
                    has_prev: page > 1,
                },
            };
        } catch (error) {
            logger.error("Error fetching feature flags:", error);
            throw error;
        }
    }

    /**
     * Create feature flag
     */
    async createFeatureFlag(flagData, adminId) {
        const {
            flag_name,
            description,
            is_enabled = false,
            rollout_percentage = 100,
            target_audience,
            conditions,
            expires_at,
        } = flagData;

        try {
            // Check for duplicate
            const existing = await db.oneOrNone(
                `SELECT id FROM feature_flags WHERE flag_name = $1`,
                [flag_name],
            );

            if (existing) {
                throw new ApiError(
                    400,
                    "Feature flag with this name already exists",
                );
            }

            const flag = await db.one(
                `INSERT INTO feature_flags (
          flag_name, description, is_enabled, rollout_percentage,
          target_audience, conditions, expires_at, created_by, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING *`,
                [
                    flag_name,
                    description,
                    is_enabled,
                    rollout_percentage,
                    target_audience ? JSON.stringify(target_audience) : null,
                    conditions ? JSON.stringify(conditions) : null,
                    expires_at || null,
                    adminId,
                ],
            );

            await this._createAuditLog(adminId, "CREATE_FEATURE_FLAG", {
                flag_id: flag.id,
                flag_name,
                is_enabled,
            });

            logger.info(`Feature flag created: ${flag.id} by admin ${adminId}`);

            return {
                feature_flag: {
                    id: flag.id,
                    flag_name: flag.flag_name,
                    description: flag.description,
                    is_enabled: flag.is_enabled,
                    rollout_percentage: flag.rollout_percentage,
                    created_at: flag.created_at,
                },
                message: "Feature flag created successfully",
            };
        } catch (error) {
            logger.error("Error creating feature flag:", error);
            throw error;
        }
    }

    /**
     * Update feature flag
     */
    async updateFeatureFlag(flagId, updateData, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM feature_flags WHERE id = $1`,
                [flagId],
            );

            if (!existing) {
                throw new ApiError(404, "Feature flag not found");
            }

            const allowedFields = [
                "flag_name",
                "description",
                "is_enabled",
                "rollout_percentage",
                "target_audience",
                "conditions",
                "expires_at",
            ];

            const updates = [];
            const params = [];
            let paramIndex = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    if (field === "target_audience" || field === "conditions") {
                        updates.push(`${field} = $${paramIndex++}`);
                        params.push(JSON.stringify(updateData[field]));
                    } else {
                        updates.push(`${field} = $${paramIndex++}`);
                        params.push(updateData[field]);
                    }
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            updates.push(`updated_at = NOW()`);
            params.push(flagId);

            const flag = await db.one(
                `UPDATE feature_flags SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
                params,
            );

            await this._createAuditLog(adminId, "UPDATE_FEATURE_FLAG", {
                flag_id: flagId,
                flag_name: flag.flag_name,
                updated_fields: Object.keys(updateData),
                previous_enabled: existing.is_enabled,
                new_enabled: flag.is_enabled,
            });

            logger.info(`Feature flag updated: ${flagId} by admin ${adminId}`);

            return {
                feature_flag: {
                    id: flag.id,
                    flag_name: flag.flag_name,
                    description: flag.description,
                    is_enabled: flag.is_enabled,
                    rollout_percentage: flag.rollout_percentage,
                    updated_at: flag.updated_at,
                },
                message: "Feature flag updated successfully",
            };
        } catch (error) {
            logger.error("Error updating feature flag:", error);
            throw error;
        }
    }

    /**
     * Toggle feature flag
     */
    async toggleFeatureFlag(flagId, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM feature_flags WHERE id = $1`,
                [flagId],
            );

            if (!existing) {
                throw new ApiError(404, "Feature flag not found");
            }

            const newStatus = !existing.is_enabled;

            const flag = await db.one(
                `UPDATE feature_flags SET is_enabled = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
                [newStatus, flagId],
            );

            await this._createAuditLog(adminId, "TOGGLE_FEATURE_FLAG", {
                flag_id: flagId,
                flag_name: flag.flag_name,
                previous_enabled: existing.is_enabled,
                new_enabled: newStatus,
            });

            logger.info(
                `Feature flag toggled: ${flagId} to ${newStatus} by admin ${adminId}`,
            );

            return {
                feature_flag: {
                    id: flag.id,
                    flag_name: flag.flag_name,
                    is_enabled: flag.is_enabled,
                },
                message: `Feature flag ${newStatus ? "enabled" : "disabled"} successfully`,
            };
        } catch (error) {
            logger.error("Error toggling feature flag:", error);
            throw error;
        }
    }

    /**
     * Delete feature flag
     */
    async deleteFeatureFlag(flagId, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM feature_flags WHERE id = $1`,
                [flagId],
            );

            if (!existing) {
                throw new ApiError(404, "Feature flag not found");
            }

            await db.none(`DELETE FROM feature_flags WHERE id = $1`, [flagId]);

            await this._createAuditLog(adminId, "DELETE_FEATURE_FLAG", {
                flag_id: flagId,
                flag_name: existing.flag_name,
            });

            logger.info(`Feature flag deleted: ${flagId} by admin ${adminId}`);

            return {message: "Feature flag deleted successfully"};
        } catch (error) {
            logger.error("Error deleting feature flag:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * APP VERSION MANAGEMENT
     * ==========================================
     */

    /**
     * Get app versions
     */
    async getAppVersions(options = {}) {
        const {platform, app_type, is_active} = options;

        try {
            const conditions = [];
            const params = [];
            let paramIndex = 1;

            if (platform) {
                conditions.push(`platform = $${paramIndex++}`);
                params.push(platform);
            }

            if (app_type) {
                conditions.push(`app_type = $${paramIndex++}`);
                params.push(app_type);
            }

            if (typeof is_active === "boolean") {
                conditions.push(`is_active = $${paramIndex++}`);
                params.push(is_active);
            }

            const whereClause =
                conditions.length > 0
                    ? `WHERE ${conditions.join(" AND ")}`
                    : "";

            const versions = await db.manyOrNone(
                `SELECT * FROM app_versions ${whereClause} ORDER BY platform, app_type, version_code DESC`,
                params,
            );

            return {
                app_versions: versions.map((v) => ({
                    id: v.id,
                    platform: v.platform,
                    app_type: v.app_type,
                    version_number: v.version_number,
                    version_code: v.version_code,
                    release_notes: v.release_notes,
                    download_url: v.download_url,
                    min_os_version: v.min_os_version,
                    is_mandatory: v.is_mandatory,
                    is_active: v.is_active,
                    release_date: v.release_date,
                    created_at: v.created_at,
                })),
                total: versions.length,
            };
        } catch (error) {
            logger.error("Error fetching app versions:", error);
            throw error;
        }
    }

    /**
     * Create app version
     */
    async createAppVersion(versionData, adminId) {
        const {
            platform,
            app_type,
            version_number,
            version_code,
            release_notes,
            download_url,
            min_os_version,
            is_mandatory = false,
            is_active = true,
            release_date,
        } = versionData;

        try {
            const version = await db.one(
                `INSERT INTO app_versions (
          platform, app_type, version_number, version_code, release_notes,
          download_url, min_os_version, is_mandatory, is_active, release_date, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        RETURNING *`,
                [
                    platform,
                    app_type,
                    version_number,
                    version_code,
                    release_notes,
                    download_url,
                    min_os_version,
                    is_mandatory,
                    is_active,
                    release_date || new Date(),
                ],
            );

            await this._createAuditLog(adminId, "CREATE_APP_VERSION", {
                version_id: version.id,
                platform,
                app_type,
                version_number,
            });

            logger.info(
                `App version created: ${version.id} by admin ${adminId}`,
            );

            return {
                app_version: version,
                message: "App version created successfully",
            };
        } catch (error) {
            logger.error("Error creating app version:", error);
            throw error;
        }
    }

    /**
     * Update app version
     */
    async updateAppVersion(versionId, updateData, adminId) {
        try {
            const existing = await db.oneOrNone(
                `SELECT * FROM app_versions WHERE id = $1`,
                [versionId],
            );

            if (!existing) {
                throw new ApiError(404, "App version not found");
            }

            const allowedFields = [
                "version_number",
                "version_code",
                "release_notes",
                "download_url",
                "min_os_version",
                "is_mandatory",
                "is_active",
                "release_date",
            ];

            const updates = [];
            const params = [];
            let paramIndex = 1;

            for (const field of allowedFields) {
                if (updateData[field] !== undefined) {
                    updates.push(`${field} = $${paramIndex++}`);
                    params.push(updateData[field]);
                }
            }

            if (updates.length === 0) {
                throw new ApiError(400, "No valid fields to update");
            }

            params.push(versionId);

            const version = await db.one(
                `UPDATE app_versions SET ${updates.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
                params,
            );

            await this._createAuditLog(adminId, "UPDATE_APP_VERSION", {
                version_id: versionId,
                updated_fields: Object.keys(updateData),
            });

            return {
                app_version: version,
                message: "App version updated successfully",
            };
        } catch (error) {
            logger.error("Error updating app version:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PRIVATE HELPER METHODS
     * ==========================================
     */

    /**
     * Parse setting value based on type
     */
    _parseSettingValue(value, type) {
        switch (type) {
            case "NUMBER":
                return parseFloat(value);
            case "BOOLEAN":
                return value === "true";
            case "JSON":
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
     * Create audit log
     */
    async _createAuditLog(adminId, action, details) {
        try {
            // Map composite action names to valid action_type CHECK values
            const baseAction = action.startsWith("CREATE")
                ? "CREATE"
                : action.startsWith("DELETE")
                  ? "DELETE"
                  : "UPDATE"; // UPDATE, TOGGLE, REORDER all map to UPDATE

            await db.none(
                `INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, new_value, description, ip_address
        ) VALUES ($1, $2, 'SETTING', $3, $4, '0.0.0.0'::inet)`,
                [adminId, baseAction, JSON.stringify(details), action],
            );
        } catch (error) {
            logger.warn("Failed to create audit log:", error.message);
        }
    }
}

module.exports = new AdminAppService();
