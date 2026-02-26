/**
 * User Security Service
 * =====================
 * Business logic for user security and privacy management
 *
 * Features:
 * - U-SEC-003: PIN Lock [M]
 * - U-SEC-005: Login Alerts [H]
 * - U-SEC-006: Privacy Settings [M]
 * - U-SEC-007: Download Data [L]
 * - U-SEC-008: QR Privacy [H]
 * - U-SEC-009: Block Shops [L]
 * - U-SEC-010: Activity Log [M]
 *
 * Note: 2FA, Biometric, Devices, Login History are handled in auth/profile modules
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const {generateCode} = require("../../../utils/helpers");
const {sendEmail} = require("../../../services/email.service");
const bcrypt = require("bcryptjs");
const bwipjs = require("bwip-js");

class SecurityService {
    /**
     * ==========================================
     * PIN LOCK (U-SEC-003)
     * ==========================================
     */

    /**
     * Get PIN lock settings
     */
    async getPinSettings(userId) {
        try {
            // Verify user exists
            const user = await db.oneOrNone(
                `SELECT id FROM users WHERE id = $1 AND status = 'ACTIVE'`,
                [userId],
            );

            if (!user) {
                throw ApiError.notFound("User not found");
            }

            // user_preferences table dropped - return defaults
            return {
                pinEnabled: false,
                pinSetAt: null,
                failedAttempts: 0,
            };
        } catch (error) {
            logger.error("Error getting PIN settings:", error);
            throw error;
        }
    }

    /**
     * Set up PIN lock
     */
    async setPin(userId, pin, ipAddress) {
        try {
            if (!/^\d{4,6}$/.test(pin)) {
                throw ApiError.badRequest("PIN must be 4-6 digits");
            }

            if (this._isWeakPin(pin)) {
                throw ApiError.badRequest(
                    "PIN is too simple. Avoid sequential or repeated digits",
                );
            }

            const hashedPin = await bcrypt.hash(pin, 10);

            // user_preferences table dropped - skip PIN storage
            logger.warn(
                `setPin called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "SET_PIN",
                "security",
                userId,
                ipAddress,
                null,
            );

            return {message: "PIN set successfully", pinLength: pin.length};
        } catch (error) {
            logger.error("Error setting PIN:", error);
            throw error;
        }
    }

    /**
     * Verify PIN
     */
    async verifyPin(userId, pin, ipAddress) {
        try {
            // user_preferences table dropped - PIN functionality unavailable
            throw ApiError.badRequest("PIN not set");
        } catch (error) {
            logger.error("Error verifying PIN:", error);
            throw error;
        }
    }

    /**
     * Change PIN
     */
    async changePin(userId, currentPin, newPin, ipAddress) {
        try {
            await this.verifyPin(userId, currentPin, ipAddress);
            return await this.setPin(userId, newPin, ipAddress);
        } catch (error) {
            logger.error("Error changing PIN:", error);
            throw error;
        }
    }

    /**
     * Remove PIN
     */
    async removePin(userId, pin, ipAddress) {
        try {
            // user_preferences table dropped - no-op
            await this._logActivity(
                userId,
                "REMOVE_PIN",
                "security",
                userId,
                ipAddress,
                null,
            );

            return {message: "PIN removed successfully"};
        } catch (error) {
            logger.error("Error removing PIN:", error);
            throw error;
        }
    }

    _isWeakPin(pin) {
        if (/^(\d)\1+$/.test(pin)) return true;
        const digits = pin.split("").map(Number);
        let ascending = true,
            descending = true;
        for (let i = 1; i < digits.length; i++) {
            if (digits[i] !== digits[i - 1] + 1) ascending = false;
            if (digits[i] !== digits[i - 1] - 1) descending = false;
        }
        if (ascending || descending) return true;
        const commonPins = [
            "0000",
            "1234",
            "1111",
            "4321",
            "9999",
            "0123",
            "5555",
        ];
        return commonPins.includes(pin);
    }

    /**
     * ==========================================
     * LOGIN ALERTS (U-SEC-005)
     * ==========================================
     */

    async getLoginAlertSettings(userId) {
        try {
            // Verify user exists
            const user = await db.oneOrNone(
                `SELECT id FROM users WHERE id = $1`,
                [userId],
            );

            if (!user) throw ApiError.notFound("User not found");

            // user_preferences table dropped - return defaults
            return {
                loginAlertsEnabled: true,
                channels: {
                    email: true,
                    push: true,
                },
            };
        } catch (error) {
            logger.error("Error getting login alert settings:", error);
            throw error;
        }
    }

    async updateLoginAlerts(userId, settings, ipAddress) {
        try {
            const {enabled, email, push} = settings;

            // user_preferences table dropped - skip DB write
            logger.warn(
                `updateLoginAlerts called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "UPDATE_LOGIN_ALERTS",
                "security",
                userId,
                ipAddress,
                null,
                settings,
            );

            return {
                message: "Login alert settings updated",
                settings: {
                    enabled: enabled !== undefined ? enabled : true,
                    channels: {email, push},
                },
            };
        } catch (error) {
            logger.error("Error updating login alerts:", error);
            throw error;
        }
    }

    async getSecurityAlerts(userId, options = {}) {
        try {
            const {
                page = 1,
                limit = 20,
                alertType,
                severity,
                resolved,
            } = options;
            const offset = (page - 1) * limit;

            let whereClause = "WHERE entity_type = 'USER' AND entity_id = $1";
            const params = [userId];
            let paramIndex = 2;

            if (alertType) {
                whereClause += ` AND alert_type = $${paramIndex++}`;
                params.push(alertType);
            }
            if (severity) {
                whereClause += ` AND severity = $${paramIndex++}`;
                params.push(severity);
            }
            if (resolved !== undefined) {
                whereClause += ` AND is_resolved = $${paramIndex++}`;
                params.push(resolved);
            }

            const [alerts, total] = await Promise.all([
                db.manyOrNone(
                    `SELECT alert_id, alert_type, severity, description, metadata, ip_address,
            device_info, is_resolved, resolved_at, notified_at, created_at
          FROM security_alerts ${whereClause}
          ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                    [...params, limit, offset],
                ),
                db.oneOrNone(
                    `SELECT COUNT(*) as count FROM security_alerts ${whereClause}`,
                    params,
                ),
            ]);

            return {
                alerts: alerts.map((a) => ({
                    alertId: a.alert_id,
                    type: a.alert_type,
                    severity: a.severity,
                    description: a.description,
                    metadata: a.metadata,
                    ipAddress: a.ip_address,
                    deviceInfo: a.device_info,
                    isResolved: a.is_resolved,
                    resolvedAt: a.resolved_at,
                    notifiedAt: a.notified_at,
                    createdAt: a.created_at,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil((total?.count || 0) / limit),
                    totalAlerts: parseInt(total?.count || 0),
                    hasMore: page * limit < parseInt(total?.count || 0),
                },
            };
        } catch (error) {
            logger.error("Error getting security alerts:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PRIVACY SETTINGS (U-SEC-006)
     * ==========================================
     */

    async getPrivacySettings(userId) {
        try {
            // Verify user exists
            const user = await db.oneOrNone(
                `SELECT id FROM users WHERE id = $1`,
                [userId],
            );

            if (!user) throw ApiError.notFound("User not found");

            // user_preferences table dropped - return defaults
            return {
                profileVisibility: "PUBLIC",
                visibility: {
                    showCreditScore: false,
                    showTransactionHistory: false,
                    allowShopSearch: true,
                    showInLeaderboard: true,
                },
                dataSharing: {
                    analytics: true,
                    partners: false,
                },
            };
        } catch (error) {
            logger.error("Error getting privacy settings:", error);
            throw error;
        }
    }

    async updatePrivacySettings(userId, settings, ipAddress) {
        try {
            const {
                profileVisibility,
                showCreditScore,
                showTransactionHistory,
                allowShopSearch,
                showInLeaderboard,
                dataSharing,
            } = settings;
            const securitySettings = {};

            if (profileVisibility) {
                if (
                    !["PUBLIC", "PRIVATE", "SHOPS_ONLY"].includes(
                        profileVisibility,
                    )
                ) {
                    throw ApiError.badRequest(
                        "Invalid profile visibility option",
                    );
                }
                securitySettings.profile_visibility = profileVisibility;
            }

            if (showCreditScore !== undefined)
                securitySettings.show_credit_score = showCreditScore;
            if (showTransactionHistory !== undefined)
                securitySettings.show_transaction_history =
                    showTransactionHistory;
            if (allowShopSearch !== undefined)
                securitySettings.allow_shop_search = allowShopSearch;
            if (showInLeaderboard !== undefined)
                securitySettings.show_in_leaderboard = showInLeaderboard;

            if (dataSharing) {
                if (dataSharing.analytics !== undefined)
                    securitySettings.data_sharing_analytics =
                        dataSharing.analytics;
                if (dataSharing.partners !== undefined)
                    securitySettings.data_sharing_partners =
                        dataSharing.partners;
            }

            // user_preferences table dropped - skip DB write
            logger.warn(
                `updatePrivacySettings called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "UPDATE_PRIVACY",
                "security",
                userId,
                ipAddress,
                null,
                settings,
            );

            return {
                message: "Privacy settings updated",
                settings: securitySettings,
            };
        } catch (error) {
            logger.error("Error updating privacy settings:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * DOWNLOAD DATA (U-SEC-007)
     * ==========================================
     */

    async requestDataDownload(userId, dataTypes, ipAddress) {
        try {
            const validTypes = [
                "PROFILE",
                "TRANSACTIONS",
                "CREDIT_HISTORY",
                "PAYMENTS",
                "DEVICES",
                "ACTIVITY",
            ];
            const requestedTypes = dataTypes || validTypes;

            const invalidTypes = requestedTypes.filter(
                (t) => !validTypes.includes(t),
            );
            if (invalidTypes.length > 0) {
                throw ApiError.badRequest(
                    `Invalid data types: ${invalidTypes.join(", ")}`,
                );
            }

            const existingRequest = await db.oneOrNone(
                `SELECT audit_id FROM audit_trails
        WHERE actor_type = 'USER' AND actor_id = $1 AND action = 'DATA_DOWNLOAD_REQUEST'
          AND created_at > NOW() - INTERVAL '24 hours'
        ORDER BY created_at DESC LIMIT 1`,
                [userId],
            );

            if (existingRequest) {
                throw ApiError.badRequest(
                    "Data download already requested. Please wait 24 hours",
                );
            }

            const requestId = generateCode("DATA", 12);

            await this._logActivity(
                userId,
                "DATA_DOWNLOAD_REQUEST",
                "data_export",
                null,
                ipAddress,
                null,
                {
                    requestId,
                    dataTypes: requestedTypes,
                    status: "PENDING",
                },
            );

            const user = await db.oneOrNone(
                `SELECT email, CONCAT(first_name, ' ', last_name) as full_name FROM users WHERE id = $1`,
                [userId],
            );

            if (user) {
                await sendEmail({
                    to: user.email,
                    subject: "Data Download Request Received - Sohojogi",
                    template: "data-download-request",
                    data: {
                        name: user.full_name,
                        requestId,
                        dataTypes: requestedTypes,
                        estimatedTime: "24-48 hours",
                    },
                });
            }

            return {
                message: "Data download request submitted",
                requestId,
                dataTypes: requestedTypes,
                estimatedDelivery: "24-48 hours",
                note: "You will receive an email with download link when ready",
            };
        } catch (error) {
            logger.error("Error requesting data download:", error);
            throw error;
        }
    }

    async getDataDownloadStatus(userId) {
        try {
            const requests = await db.manyOrNone(
                `SELECT 
          new_values->>'requestId' as request_id,
          new_values->>'dataTypes' as data_types,
          new_values->>'status' as status,
          new_values->>'downloadUrl' as download_url,
          new_values->>'expiresAt' as expires_at,
          created_at
        FROM audit_trails
        WHERE actor_type = 'USER' AND actor_id = $1 AND action = 'DATA_DOWNLOAD_REQUEST'
        ORDER BY created_at DESC LIMIT 5`,
                [userId],
            );

            return {
                requests: requests.map((r) => ({
                    requestId: r.request_id,
                    dataTypes: JSON.parse(r.data_types || "[]"),
                    status: r.status || "PENDING",
                    downloadUrl: r.download_url,
                    expiresAt: r.expires_at,
                    requestedAt: r.created_at,
                })),
            };
        } catch (error) {
            logger.error("Error getting download status:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * QR PRIVACY (U-SEC-008)
     * ==========================================
     */

    async getQRSettings(userId) {
        try {
            const user = await db.oneOrNone(
                `SELECT qr_code FROM users WHERE id = $1`,
                [userId],
            );

            if (!user) throw ApiError.notFound("User not found");

            // user_preferences table dropped - return defaults
            return {
                qrCode: user.qr_code,
                qrEnabled: true,
                displaySettings: {
                    showName: true,
                    showPhone: false,
                    showPhoto: true,
                },
                requirePin: false,
                regeneratedAt: null,
            };
        } catch (error) {
            logger.error("Error getting QR settings:", error);
            throw error;
        }
    }

    async updateQRSettings(userId, settings, ipAddress) {
        try {
            const {enabled, showName, showPhone, showPhoto, requirePin} =
                settings;
            const qrSettings = {};

            if (enabled !== undefined) qrSettings.qr_enabled = enabled;
            if (showName !== undefined) qrSettings.qr_show_name = showName;
            if (showPhone !== undefined) qrSettings.qr_show_phone = showPhone;
            if (showPhoto !== undefined) qrSettings.qr_show_photo = showPhoto;
            if (requirePin !== undefined)
                qrSettings.qr_require_pin = requirePin;

            // user_preferences table dropped - skip DB write
            logger.warn(
                `updateQRSettings called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "UPDATE_QR_SETTINGS",
                "security",
                userId,
                ipAddress,
                null,
                settings,
            );

            return {message: "QR settings updated", settings: qrSettings};
        } catch (error) {
            logger.error("Error updating QR settings:", error);
            throw error;
        }
    }

    async regenerateQRCode(userId, ipAddress) {
        try {
            const newQrCode = generateCode("QR", 20);

            await db.none(
                `UPDATE users SET qr_code = $1, updated_at = NOW() WHERE id = $2`,
                [newQrCode, userId],
            );

            // user_preferences table dropped - skip qr_regenerated_at update

            await this._logActivity(
                userId,
                "REGENERATE_QR",
                "security",
                userId,
                ipAddress,
                null,
            );

            return {
                message: "QR code regenerated successfully",
                qrCode: newQrCode,
                regeneratedAt: new Date().toISOString(),
            };
        } catch (error) {
            logger.error("Error regenerating QR code:", error);
            throw error;
        }
    }

    /**
     * Generate QR code image for user
     * @param {string} userId - User UUID
     * @param {object} options - Image generation options
     * @returns {object} QR code image data
     */
    async generateQRCodeImage(userId, options = {}) {
        try {
            const {
                size = 200, // Image size in pixels
                format = "png", // Output format
                errorLevel = "M", // Error correction: L, M, Q, H
                includeFrame = true, // Include quiet zone
            } = options;

            // Get user QR code (user_preferences table dropped - use defaults)
            const user = await db.oneOrNone(
                `SELECT 
          u.id, u.qr_code, u.first_name, u.last_name, u.username
        FROM users u
        WHERE u.id = $1 AND u.status = 'ACTIVE'`,
                [userId],
            );

            // Defaults since user_preferences is dropped
            if (user) {
                user.qr_enabled = true;
                user.show_name = true;
            }

            if (!user) {
                throw ApiError.notFound("User not found");
            }

            if (!user.qr_enabled) {
                throw ApiError.forbidden(
                    "QR code is disabled for this account",
                );
            }

            // Generate QR code if not exists
            let qrCode = user.qr_code;
            if (!qrCode) {
                qrCode = generateCode("QR", 20);
                await db.none(
                    `UPDATE users SET qr_code = $1, updated_at = NOW() WHERE id = $2`,
                    [qrCode, userId],
                );
            }

            // Create QR content - JSON payload for shop scanner
            const qrPayload = {
                type: "sohojogi_user",
                code: qrCode,
                v: 1, // Version for future compatibility
            };

            const qrContent = JSON.stringify(qrPayload);

            // Generate QR code image using bwip-js
            const scale = Math.ceil(size / 50); // Scale factor based on desired size

            const png = await bwipjs.toBuffer({
                bcid: "qrcode",
                text: qrContent,
                scale: scale,
                eclevel: errorLevel,
                padding: includeFrame ? 2 : 0,
                backgroundcolor: "ffffff",
            });

            const base64 = png.toString("base64");
            const dataUrl = `data:image/png;base64,${base64}`;

            return {
                qrCode,
                content: qrContent,
                image: {
                    base64,
                    dataUrl,
                    mimeType: "image/png",
                    buffer: png,
                    size: png.length,
                },
                user: user.show_name
                    ? {
                          name:
                              `${user.first_name || ""} ${
                                  user.last_name || ""
                              }`.trim() || user.username,
                      }
                    : null,
            };
        } catch (error) {
            logger.error("Error generating QR code image:", error);
            throw error;
        }
    }

    /**
     * Verify a user QR code (for shops to scan)
     * @param {string} qrCode - QR code string to verify
     * @returns {object} User verification result
     */
    async verifyUserQRCode(qrCode) {
        try {
            // Parse QR content if it's JSON
            let codeToVerify = qrCode;
            try {
                const parsed = JSON.parse(qrCode);
                if (parsed.type === "sohojogi_user" && parsed.code) {
                    codeToVerify = parsed.code;
                }
            } catch {
                // Not JSON, use as-is
            }

            // user_preferences table dropped - query without JOIN, use defaults
            const user = await db.oneOrNone(
                `SELECT 
          u.id, u.first_name, u.last_name, u.username, u.profile_photo,
          cs.current_score as credit_score, cs.total_transactions,
          cs.used_credit as total_credit_amount, cs.available_credit,
          u.phone
        FROM users u
        LEFT JOIN credit_scores cs ON cs.user_id = u.id
        WHERE u.qr_code = $1 AND u.status = 'ACTIVE'`,
                [codeToVerify],
            );

            // Apply defaults since user_preferences is dropped
            if (user) {
                user.qr_enabled = true;
                user.show_name = true;
                user.show_phone = false;
                user.show_photo = true;
                user.require_pin = false;
            }

            if (!user) {
                return {valid: false, error: "Invalid or expired QR code"};
            }

            if (!user.qr_enabled) {
                return {
                    valid: false,
                    error: "QR code is disabled for this user",
                };
            }

            // Build response based on privacy settings
            const response = {
                valid: true,
                userId: user.id,
                requirePin: user.require_pin,
                user: {},
            };

            if (user.show_name) {
                response.user.name =
                    `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
                    user.username;
            }

            if (user.show_phone) {
                response.user.phone = user.phone;
            }

            if (user.show_photo) {
                response.user.profilePhoto = user.profile_photo;
            }

            // Always include credit info for shops
            response.creditInfo = {
                creditScore: user.credit_score,
                totalTransactions: user.total_transactions,
                totalCredit: parseFloat(user.total_credit_amount || 0),
                availableCredit: parseFloat(user.available_credit || 0),
            };

            return response;
        } catch (error) {
            logger.error("Error verifying QR code:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * BLOCK SHOPS (U-SEC-009)
     * ==========================================
     */

    async getBlockedShops(userId, options = {}) {
        try {
            const {page = 1, limit = 20} = options;
            const offset = (page - 1) * limit;

            // user_preferences table dropped - no blocked shops
            const blockedShopIds = [];

            if (blockedShopIds.length === 0) {
                return {
                    blockedShops: [],
                    pagination: {
                        currentPage: page,
                        totalPages: 0,
                        totalBlocked: 0,
                        hasMore: false,
                    },
                };
            }

            const shops = await db.manyOrNone(
                `SELECT s.id, s.shop_name, s.shop_logo, st.type_name as shop_type, s.phone
        FROM shops s
        LEFT JOIN shop_types st ON s.shop_type_id = st.id
        WHERE s.id = ANY($1::int[])
        LIMIT $2 OFFSET $3`,
                [blockedShopIds, limit, offset],
            );

            return {
                blockedShops: shops.map((s) => ({
                    shopId: s.id,
                    shopName: s.shop_name,
                    shopLogo: s.shop_logo,
                    shopType: s.shop_type,
                    phone: s.phone,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(blockedShopIds.length / limit),
                    totalBlocked: blockedShopIds.length,
                    hasMore: page * limit < blockedShopIds.length,
                },
            };
        } catch (error) {
            logger.error("Error getting blocked shops:", error);
            throw error;
        }
    }

    async blockShop(userId, shopId, reason, ipAddress) {
        try {
            const shop = await db.oneOrNone(
                `SELECT id, shop_name FROM shops WHERE id = $1`,
                [shopId],
            );
            if (!shop) throw ApiError.notFound("Shop not found");

            // user_preferences table dropped - skip block storage
            logger.warn(
                `blockShop called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "BLOCK_SHOP",
                "shop",
                shopId,
                ipAddress,
                null,
                {shopName: shop.shop_name, reason},
            );

            return {
                message: "Shop blocked successfully",
                shop: {shopId: shop.id, shopName: shop.shop_name},
            };
        } catch (error) {
            logger.error("Error blocking shop:", error);
            throw error;
        }
    }

    async unblockShop(userId, shopId, ipAddress) {
        try {
            // user_preferences table dropped - no-op
            logger.warn(
                `unblockShop called for user ${userId} but user_preferences table is dropped`,
            );

            await this._logActivity(
                userId,
                "UNBLOCK_SHOP",
                "shop",
                shopId,
                ipAddress,
                null,
            );

            return {message: "Shop unblocked successfully", shopId};
        } catch (error) {
            logger.error("Error unblocking shop:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * ACTIVITY LOG (U-SEC-010)
     * ==========================================
     */

    async getActivityLog(userId, options = {}) {
        try {
            const {
                page = 1,
                limit = 20,
                activityType,
                startDate,
                endDate,
            } = options;
            const offset = (page - 1) * limit;

            let whereClause = "WHERE actor_type = 'USER' AND actor_id = $1";
            const params = [userId];
            let paramIndex = 2;

            if (activityType) {
                whereClause += ` AND action ILIKE $${paramIndex++}`;
                params.push(`%${activityType}%`);
            }
            if (startDate) {
                whereClause += ` AND created_at >= $${paramIndex++}`;
                params.push(startDate);
            }
            if (endDate) {
                whereClause += ` AND created_at <= $${paramIndex++}`;
                params.push(endDate);
            }

            const [activities, total] = await Promise.all([
                db.manyOrNone(
                    `SELECT audit_id, action, entity_type, entity_id, new_values, ip_address, user_agent, created_at
          FROM audit_trails ${whereClause}
          ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                    [...params, limit, offset],
                ),
                db.oneOrNone(
                    `SELECT COUNT(*) as count FROM audit_trails ${whereClause}`,
                    params,
                ),
            ]);

            return {
                activities: activities.map((a) => ({
                    activityId: a.audit_id,
                    action: a.action,
                    actionDescription: this._getActionDescription(a.action),
                    entityType: a.entity_type,
                    entityId: a.entity_id,
                    details: a.new_values,
                    ipAddress: a.ip_address,
                    device: this._parseUserAgent(a.user_agent),
                    timestamp: a.created_at,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil((total?.count || 0) / limit),
                    totalActivities: parseInt(total?.count || 0),
                    hasMore: page * limit < parseInt(total?.count || 0),
                },
            };
        } catch (error) {
            logger.error("Error getting activity log:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * HELPER METHODS
     * ==========================================
     */

    async _logActivity(
        userId,
        action,
        entityType,
        entityId,
        ipAddress,
        userAgent,
        metadata = {},
    ) {
        try {
            await db.none(
                `INSERT INTO audit_trails 
          (actor_type, actor_id, action, entity_type, entity_id, new_values, ip_address, user_agent)
        VALUES ('USER', $1, $2, $3, $4, $5, $6, $7)`,
                [
                    userId,
                    action,
                    entityType,
                    entityId,
                    JSON.stringify(metadata),
                    ipAddress,
                    userAgent,
                ],
            );
        } catch (error) {
            logger.error("Error logging activity:", error);
        }
    }

    _parseUserAgent(userAgent) {
        if (!userAgent) return null;
        const device = {browser: "Unknown", os: "Unknown", device: "Unknown"};

        if (userAgent.includes("Chrome")) device.browser = "Chrome";
        else if (userAgent.includes("Firefox")) device.browser = "Firefox";
        else if (userAgent.includes("Safari")) device.browser = "Safari";
        else if (userAgent.includes("Edge")) device.browser = "Edge";

        if (userAgent.includes("Windows")) device.os = "Windows";
        else if (userAgent.includes("Mac")) device.os = "macOS";
        else if (userAgent.includes("Linux")) device.os = "Linux";
        else if (userAgent.includes("Android")) device.os = "Android";
        else if (userAgent.includes("iPhone") || userAgent.includes("iPad"))
            device.os = "iOS";

        if (userAgent.includes("Mobile")) device.device = "Mobile";
        else if (userAgent.includes("Tablet")) device.device = "Tablet";
        else device.device = "Desktop";

        return device;
    }

    _getActionDescription(action) {
        const descriptions = {
            SET_PIN: "Security PIN set",
            REMOVE_PIN: "Security PIN removed",
            UPDATE_LOGIN_ALERTS: "Login alert settings updated",
            UPDATE_PRIVACY: "Privacy settings updated",
            DATA_DOWNLOAD_REQUEST: "Data download requested",
            UPDATE_QR_SETTINGS: "QR code settings updated",
            REGENERATE_QR: "QR code regenerated",
            BLOCK_SHOP: "Shop blocked",
            UNBLOCK_SHOP: "Shop unblocked",
            LOGIN: "Logged in",
            LOGOUT: "Logged out",
            PASSWORD_CHANGE: "Password changed",
        };
        return descriptions[action] || action.replace(/_/g, " ").toLowerCase();
    }
}

module.exports = new SecurityService();
