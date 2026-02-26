/**
 * Admin Audit & Security Service
 * ===============================
 * Business logic for admin audit logs, security alerts, and system security management
 *
 * Features:
 * - A-AUD-001: View Audit Logs [H]
 * - A-AUD-002: Filter Audit Logs [H]
 * - A-AUD-003: Export Audit Logs [M]
 * - A-AUD-004: Login Attempt Logs [H]
 * - A-AUD-005: Security Alerts [H]
 * - A-AUD-006: IP Whitelist/Blacklist [M]
 * - A-AUD-007: Session Management [M]
 * - A-AUD-008: Data Backup Status [M]
 * - A-AUD-009: Database Health [M]
 * - A-AUD-010: API Access Logs [M]
 *
 * Database Tables:
 * - audit_trails, login_attempts, security_alerts, blocked_entities
 * - audit_trails, sessions
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const {buildPaginationMeta, sanitizeObject} = require("../../../utils/helpers");

class AdminAuditService {
    // ============================================
    // A-AUD-001 & A-AUD-002: View & Filter Audit Logs
    // ============================================

    /**
     * Get paginated audit logs with filters
     * @param {object} options - Query options
     * @returns {object} Audit logs with pagination
     */
    async getAuditLogs(options = {}) {
        const {
            page = 1,
            limit = 50,
            search,
            adminId,
            actionType,
            targetType,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = ["at.actor_type = 'ADMIN'"];
        let paramIndex = 1;

        // Build WHERE conditions
        if (search) {
            conditions.push(`(
        at.reason ILIKE $${paramIndex} OR
        a.username ILIKE $${paramIndex} OR
        a.full_name ILIKE $${paramIndex} OR
        at.entity_id::text ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (adminId) {
            conditions.push(`at.actor_id = $${paramIndex}`);
            params.push(adminId);
            paramIndex++;
        }

        if (actionType) {
            conditions.push(`at.action = $${paramIndex}`);
            params.push(actionType);
            paramIndex++;
        }

        if (targetType) {
            conditions.push(`at.entity_type = $${paramIndex}`);
            params.push(targetType);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`at.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`at.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause = `WHERE ${conditions.join(" AND ")}`;

        // Validate sort columns
        const validSortColumns = ["created_at", "action", "entity_type"];
        const sortColumn = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countQuery = `
      SELECT COUNT(*) as count
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_id = a.id
      ${whereClause}
    `;
        const countResult = await db.result(countQuery, params);
        const total = parseInt(countResult.rows[0].count);

        // Get audit logs with admin details
        const query = `
      SELECT 
        at.id,
        at.actor_id as admin_id,
        a.username as admin_username,
        a.full_name as admin_name,
        a.role as admin_role,
        at.action as action_type,
        at.entity_type as target_type,
        at.entity_id as target_id,
        at.old_values as old_value,
        at.new_values as new_value,
        at.reason as description,
        at.ip_address,
        at.user_agent,
        at.created_at
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_id = a.id
      ${whereClause}
      ORDER BY at.${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        params.push(limit, offset);
        const result = await db.result(query, params);

        // Get summary stats
        const statsQuery = `
      SELECT 
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as logs_24h,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as logs_7d,
        COUNT(DISTINCT actor_id) as unique_admins,
        COUNT(*) FILTER (WHERE action IN ('DELETE', 'SUSPEND')) as critical_actions
      FROM audit_trails
      WHERE actor_type = 'ADMIN' AND created_at >= NOW() - INTERVAL '30 days'
    `;
        const statsResult = await db.result(statsQuery);

        return {
            auditLogs: result.rows,
            pagination: buildPaginationMeta(total, page, limit),
            stats: statsResult.rows[0],
        };
    }

    /**
     * Get single audit log details
     * @param {string} logId - Audit log ID
     * @returns {object} Audit log details
     */
    async getAuditLogDetails(logId) {
        const query = `
      SELECT 
        at.id,
        at.actor_id as admin_id,
        a.username as admin_username,
        a.full_name as admin_name,
        a.email as admin_email,
        a.role as admin_role,
        at.action as action_type,
        at.entity_type as target_type,
        at.entity_id as target_id,
        at.old_values as old_value,
        at.new_values as new_value,
        at.reason as description,
        at.ip_address,
        at.user_agent,
        at.created_at
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_id = a.id
      WHERE at.id = $1 AND at.actor_type = 'ADMIN'
    `;

        const result = await db.result(query, [logId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Audit log not found");
        }

        return result.rows[0];
    }

    // ============================================
    // A-AUD-003: Export Audit Logs
    // ============================================

    /**
     * Export audit logs for compliance
     * @param {object} options - Export options
     * @returns {object} Export data
     */
    async exportAuditLogs(options = {}) {
        const {
            adminId,
            actionType,
            targetType,
            dateFrom,
            dateTo,
            format = "json",
        } = options;

        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (adminId) {
            conditions.push(`at.actor_id = $${paramIndex}`);
            params.push(adminId);
            paramIndex++;
        }

        if (actionType) {
            conditions.push(`at.action = $${paramIndex}`);
            params.push(actionType);
            paramIndex++;
        }

        if (targetType) {
            conditions.push(`at.entity_type = $${paramIndex}`);
            params.push(targetType);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`at.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`at.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const baseCondition = "at.actor_type = 'ADMIN'";
        const whereClause =
            conditions.length > 0
                ? `WHERE ${baseCondition} AND ${conditions.join(" AND ")}`
                : `WHERE ${baseCondition}`;

        const query = `
      SELECT 
        at.id,
        at.actor_id as admin_id,
        a.username as admin_username,
        a.full_name as admin_name,
        a.role as admin_role,
        at.action as action_type,
        at.entity_type as target_type,
        at.entity_id as target_id,
        at.old_values as old_value,
        at.new_values as new_value,
        at.reason as description,
        at.ip_address,
        at.user_agent,
        at.created_at
      FROM audit_trails at
      LEFT JOIN admins a ON at.actor_id = a.id
      ${whereClause}
      ORDER BY at.created_at DESC
      LIMIT 10000
    `;

        const result = await db.result(query, params);

        // Convert to CSV if requested
        if (format === "csv") {
            const headers = [
                "ID",
                "Admin ID",
                "Admin Username",
                "Admin Name",
                "Admin Role",
                "Action Type",
                "Target Type",
                "Target ID",
                "Description",
                "IP Address",
                "User Agent",
                "Created At",
            ];

            const rows = result.rows.map((log) => [
                log.id,
                log.admin_id,
                log.admin_username,
                log.admin_name,
                log.admin_role,
                log.action_type,
                log.target_type,
                log.target_id,
                log.description?.replace(/,/g, ";"),
                log.ip_address,
                log.user_agent?.replace(/,/g, ";"),
                log.created_at,
            ]);

            const csvContent = [
                headers.join(","),
                ...rows.map((row) => row.join(",")),
            ].join("\n");

            return {
                data: csvContent,
                contentType: "text/csv",
                filename: `audit_logs_export_${new Date().toISOString().split("T")[0]}.csv`,
                totalRecords: result.rows.length,
            };
        }

        return {
            data: result.rows,
            contentType: "application/json",
            filename: `audit_logs_export_${new Date().toISOString().split("T")[0]}.json`,
            totalRecords: result.rows.length,
        };
    }

    // ============================================
    // A-AUD-004: Login Attempt Logs
    // ============================================

    /**
     * Get login attempt logs
     * @param {object} options - Query options
     * @returns {object} Login attempts with pagination
     */
    async getLoginAttempts(options = {}) {
        const {
            page = 1,
            limit = 50,
            search,
            entityType,
            success,
            ipAddress,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (search) {
            conditions.push(`(
        la.identifier ILIKE $${paramIndex} OR
        la.ip_address::text ILIKE $${paramIndex} OR
        la.failure_reason ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (entityType) {
            conditions.push(`la.entity_type = $${paramIndex}`);
            params.push(entityType);
            paramIndex++;
        }

        if (success !== undefined) {
            conditions.push(`la.success = $${paramIndex}`);
            params.push(success);
            paramIndex++;
        }

        if (ipAddress) {
            conditions.push(`la.ip_address::text = $${paramIndex}`);
            params.push(ipAddress);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`la.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`la.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort columns
        const validSortColumns = ["created_at", "entity_type", "success"];
        const sortColumn = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as count FROM login_attempts la ${whereClause}`,
            params,
        );
        const total = parseInt(countResult.rows[0].count);

        // Get login attempts
        const query = `
      SELECT 
        la.id,
        la.entity_type,
        la.entity_id,
        la.identifier,
        la.ip_address,
        la.user_agent,
        la.device_fingerprint,
        la.success,
        la.failure_reason,
        la.country_code,
        la.created_at,
        CASE 
          WHEN la.entity_type = 'USER' THEN u.username
          WHEN la.entity_type = 'SHOP' THEN s.shop_name
          WHEN la.entity_type = 'ADMIN' THEN a.username
          WHEN la.entity_type = 'BANK' THEN b.bank_name
        END as entity_name
      FROM login_attempts la
      LEFT JOIN users u ON la.entity_type = 'USER' AND la.entity_id = u.id
      LEFT JOIN shops s ON la.entity_type = 'SHOP' AND la.entity_id = s.id
      LEFT JOIN admins a ON la.entity_type = 'ADMIN' AND la.entity_id = a.id
      LEFT JOIN banks b ON la.entity_type = 'BANK' AND la.entity_id = b.id
      ${whereClause}
      ORDER BY la.${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        params.push(limit, offset);
        const result = await db.result(query, params);

        // Get statistics
        const statsQuery = `
      SELECT 
        COUNT(*) as total_attempts,
        COUNT(*) FILTER (WHERE success = true) as successful,
        COUNT(*) FILTER (WHERE success = false) as failed,
        COUNT(DISTINCT ip_address) as unique_ips,
        COUNT(*) FILTER (WHERE success = false AND created_at >= NOW() - INTERVAL '1 hour') as failed_last_hour,
        COUNT(*) FILTER (WHERE entity_type = 'ADMIN' AND success = false) as admin_failures
      FROM login_attempts
      WHERE created_at >= NOW() - INTERVAL '24 hours'
    `;
        const statsResult = await db.result(statsQuery);

        return {
            loginAttempts: result.rows,
            pagination: buildPaginationMeta(total, page, limit),
            stats: statsResult.rows[0],
        };
    }

    /**
     * Get login attempts by IP
     * @param {string} ipAddress - IP address to check
     * @returns {object} Login attempts for IP
     */
    async getLoginAttemptsByIP(ipAddress) {
        const query = `
      SELECT 
        la.id,
        la.entity_type,
        la.entity_id,
        la.identifier,
        la.success,
        la.failure_reason,
        la.user_agent,
        la.device_fingerprint,
        la.country_code,
        la.created_at
      FROM login_attempts la
      WHERE la.ip_address = $1
      ORDER BY la.created_at DESC
      LIMIT 100
    `;

        const result = await db.result(query, [ipAddress]);

        // Get summary
        const summaryQuery = `
      SELECT 
        COUNT(*) as total_attempts,
        COUNT(*) FILTER (WHERE success = true) as successful,
        COUNT(*) FILTER (WHERE success = false) as failed,
        MIN(created_at) as first_attempt,
        MAX(created_at) as last_attempt,
        COUNT(DISTINCT entity_id) as unique_entities
      FROM login_attempts
      WHERE ip_address = $1
    `;
        const summaryResult = await db.result(summaryQuery, [ipAddress]);

        return {
            attempts: result.rows,
            summary: summaryResult.rows[0],
            ipAddress,
        };
    }

    // ============================================
    // A-AUD-005: Security Alerts
    // ============================================

    /**
     * Get security alerts
     * @param {object} options - Query options
     * @returns {object} Security alerts with pagination
     */
    async getSecurityAlerts(options = {}) {
        const {
            page = 1,
            limit = 50,
            search,
            entityType,
            alertType,
            severity,
            isResolved,
            dateFrom,
            dateTo,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (search) {
            conditions.push(`(
        sa.description ILIKE $${paramIndex} OR
        sa.alert_type ILIKE $${paramIndex} OR
        sa.entity_id::text ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (entityType) {
            conditions.push(`sa.entity_type = $${paramIndex}`);
            params.push(entityType);
            paramIndex++;
        }

        if (alertType) {
            conditions.push(`sa.alert_type = $${paramIndex}`);
            params.push(alertType);
            paramIndex++;
        }

        if (severity) {
            conditions.push(`sa.severity = $${paramIndex}`);
            params.push(severity);
            paramIndex++;
        }

        if (isResolved !== undefined) {
            conditions.push(`sa.is_resolved = $${paramIndex}`);
            params.push(isResolved);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`sa.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`sa.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Validate sort columns
        const validSortColumns = [
            "created_at",
            "severity",
            "alert_type",
            "is_resolved",
        ];
        const sortColumn = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as count FROM security_alerts sa ${whereClause}`,
            params,
        );
        const total = parseInt(countResult.rows[0].count);

        // Get security alerts
        const query = `
      SELECT 
        sa.id,
        sa.entity_type,
        sa.entity_id,
        sa.alert_type,
        sa.severity,
        sa.description,
        sa.metadata,
        sa.ip_address,
        sa.device_info,
        sa.is_resolved,
        sa.resolved_by,
        a.username as resolved_by_username,
        sa.resolved_at,
        sa.resolution_notes,
        sa.notified_user,
        sa.notified_at,
        sa.created_at,
        CASE 
          WHEN sa.entity_type = 'USER' THEN u.username
          WHEN sa.entity_type = 'SHOP' THEN s.shop_name
          WHEN sa.entity_type = 'ADMIN' THEN adm.username
          WHEN sa.entity_type = 'BANK' THEN b.bank_name
        END as entity_name
      FROM security_alerts sa
      LEFT JOIN admins a ON sa.resolved_by = a.id
      LEFT JOIN users u ON sa.entity_type = 'USER' AND sa.entity_id = u.id
      LEFT JOIN shops s ON sa.entity_type = 'SHOP' AND sa.entity_id = s.id
      LEFT JOIN admins adm ON sa.entity_type = 'ADMIN' AND sa.entity_id = adm.id
      LEFT JOIN banks b ON sa.entity_type = 'BANK' AND sa.entity_id = b.id
      ${whereClause}
      ORDER BY 
        CASE WHEN sa.is_resolved = false AND sa.severity = 'CRITICAL' THEN 0
             WHEN sa.is_resolved = false AND sa.severity = 'HIGH' THEN 1
             WHEN sa.is_resolved = false AND sa.severity = 'MEDIUM' THEN 2
             WHEN sa.is_resolved = false AND sa.severity = 'LOW' THEN 3
             ELSE 4 END,
        sa.${sortColumn} ${order}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        params.push(limit, offset);
        const result = await db.result(query, params);

        // Get statistics
        const statsQuery = `
      SELECT 
        COUNT(*) FILTER (WHERE is_resolved = false) as unresolved,
        COUNT(*) FILTER (WHERE is_resolved = false AND severity = 'CRITICAL') as critical_unresolved,
        COUNT(*) FILTER (WHERE is_resolved = false AND severity = 'HIGH') as high_unresolved,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as alerts_24h,
        COUNT(DISTINCT entity_id) as affected_entities
      FROM security_alerts
      WHERE created_at >= NOW() - INTERVAL '30 days'
    `;
        const statsResult = await db.result(statsQuery);

        return {
            alerts: result.rows,
            pagination: buildPaginationMeta(total, page, limit),
            stats: statsResult.rows[0],
        };
    }

    /**
     * Get security alert details
     * @param {string} alertId - Alert ID
     * @returns {object} Alert details
     */
    async getSecurityAlertDetails(alertId) {
        const query = `
      SELECT 
        sa.id,
        sa.entity_type,
        sa.entity_id,
        sa.alert_type,
        sa.severity,
        sa.description,
        sa.metadata,
        sa.ip_address,
        sa.device_info,
        sa.is_resolved,
        sa.resolved_by,
        a.username as resolved_by_username,
        a.full_name as resolved_by_name,
        sa.resolved_at,
        sa.resolution_notes,
        sa.notified_user,
        sa.notified_at,
        sa.created_at,
        CASE 
          WHEN sa.entity_type = 'USER' THEN u.username
          WHEN sa.entity_type = 'SHOP' THEN s.shop_name
          WHEN sa.entity_type = 'ADMIN' THEN adm.username
          WHEN sa.entity_type = 'BANK' THEN b.bank_name
        END as entity_name
      FROM security_alerts sa
      LEFT JOIN admins a ON sa.resolved_by = a.id
      LEFT JOIN users u ON sa.entity_type = 'USER' AND sa.entity_id = u.id
      LEFT JOIN shops s ON sa.entity_type = 'SHOP' AND sa.entity_id = s.id
      LEFT JOIN admins adm ON sa.entity_type = 'ADMIN' AND sa.entity_id = adm.id
      LEFT JOIN banks b ON sa.entity_type = 'BANK' AND sa.entity_id = b.id
      WHERE sa.id = $1
    `;

        const result = await db.result(query, [alertId]);

        if (result.rows.length === 0) {
            throw new ApiError(404, "Security alert not found");
        }

        // Get related alerts
        const alert = result.rows[0];
        const relatedQuery = `
      SELECT id, alert_type, severity, description, created_at, is_resolved
      FROM security_alerts
      WHERE entity_id = $1 AND id != $2
      ORDER BY created_at DESC
      LIMIT 10
    `;
        const relatedResult = await db.result(relatedQuery, [
            alert.entity_id,
            alertId,
        ]);

        return {
            ...alert,
            relatedAlerts: relatedResult.rows,
        };
    }

    /**
     * Resolve a security alert
     * @param {string} alertId - Alert ID
     * @param {object} resolveData - Resolution data
     * @param {string} adminId - Admin ID
     * @returns {object} Updated alert
     */
    async resolveSecurityAlert(alertId, resolveData, adminId) {
        const {resolutionNotes, notifyUser = false} = resolveData;

        // Check if alert exists
        const checkResult = await db.result(
            "SELECT id, is_resolved, entity_type, entity_id FROM security_alerts WHERE id = $1",
            [alertId],
        );

        if (checkResult.rows.length === 0) {
            throw new ApiError(404, "Security alert not found");
        }

        if (checkResult.rows[0].is_resolved) {
            throw new ApiError(400, "Security alert is already resolved");
        }

        // Resolve the alert
        const updateQuery = `
      UPDATE security_alerts
      SET 
        is_resolved = true,
        resolved_by = $1,
        resolved_at = NOW(),
        resolution_notes = $2,
        notified_user = $3,
        notified_at = CASE WHEN $3 = true THEN NOW() ELSE NULL END
      WHERE id = $4
      RETURNING *
    `;

        const result = await db.result(updateQuery, [
            adminId,
            resolutionNotes,
            notifyUser,
            alertId,
        ]);

        // Log audit
        await db.result(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values, reason, ip_address)
      VALUES ('ADMIN', $1, 'RESOLVE', 'SETTING', $2, $3, $4, $5)
    `,
            [
                adminId,
                alertId,
                JSON.stringify({resolution_notes: resolutionNotes}),
                `Resolved security alert #${alertId}`,
                "0.0.0.0",
            ],
        );

        logger.info(`Security alert ${alertId} resolved by admin ${adminId}`);

        return result.rows[0];
    }

    // ============================================
    // A-AUD-006: IP Whitelist/Blacklist Management
    // ============================================

    /**
     * Get blacklist entries
     * @param {object} options - Query options
     * @returns {object} Blacklist entries with pagination
     */
    async getBlacklist(options = {}) {
        const {
            page = 1,
            limit = 50,
            search,
            entityType,
            reason,
            isActive,
            isPermanent,
            sortBy = "created_at",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        const params = [];
        const conditions = [];
        let paramIndex = 1;

        if (search) {
            conditions.push(`(
        bl.entity_value ILIKE $${paramIndex} OR
        bl.ip_address::text ILIKE $${paramIndex} OR
        bl.description ILIKE $${paramIndex}
      )`);
            params.push(`%${search}%`);
            paramIndex++;
        }

        if (entityType) {
            conditions.push(`bl.entity_type = $${paramIndex}`);
            params.push(entityType);
            paramIndex++;
        }

        if (reason) {
            conditions.push(`bl.reason = $${paramIndex}`);
            params.push(reason);
            paramIndex++;
        }

        if (isActive !== undefined) {
            conditions.push(`bl.is_active = $${paramIndex}`);
            params.push(isActive);
            paramIndex++;
        }

        if (isPermanent !== undefined) {
            conditions.push(`bl.is_permanent = $${paramIndex}`);
            params.push(isPermanent);
            paramIndex++;
        }

        const whereClause =
            conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        // Get total count
        const countResult = await db.result(
            `SELECT COUNT(*) as count FROM blocked_entities bl ${whereClause}`,
            params,
        );
        const total = parseInt(countResult.rows[0].count);

        // Get blacklist entries
        const query = `
      SELECT 
        bl.id,
        bl.entity_type,
        bl.entity_id,
        bl.entity_value,
        bl.ip_address,
        bl.reason,
        bl.description,
        bl.evidence,
        bl.blacklisted_by,
        a.username as blacklisted_by_username,
        a.full_name as blacklisted_by_name,
        bl.is_permanent,
        bl.expires_at,
        bl.is_active,
        bl.created_at,
        bl.updated_at
      FROM blocked_entities bl
      LEFT JOIN admins a ON bl.blacklisted_by = a.id
      ${whereClause}
      ORDER BY bl.${sortBy} ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        params.push(limit, offset);
        const result = await db.result(query, params);

        // Get stats
        const statsQuery = `
      SELECT 
        COUNT(*) FILTER (WHERE is_active = true) as active_entries,
        COUNT(*) FILTER (WHERE is_permanent = true) as permanent_entries,
        COUNT(*) FILTER (WHERE entity_type = 'IP') as ip_blocks,
        COUNT(*) FILTER (WHERE entity_type = 'USER') as user_blocks,
        COUNT(*) FILTER (WHERE entity_type = 'DEVICE') as device_blocks
      FROM blocked_entities
    `;
        const statsResult = await db.result(statsQuery);

        return {
            blacklist: result.rows,
            pagination: buildPaginationMeta(total, page, limit),
            stats: statsResult.rows[0],
        };
    }

    /**
     * Add entry to blacklist
     * @param {object} blacklistData - Blacklist data
     * @param {string} adminId - Admin ID
     * @returns {object} Created blacklist entry
     */
    async addToBlacklist(blacklistData, adminId) {
        const {
            entityType,
            entityId,
            entityValue,
            ipAddress,
            reason,
            description,
            evidence,
            isPermanent = false,
            expiresAt,
        } = blacklistData;

        // Check for duplicate
        let checkQuery = `
      SELECT id FROM blocked_entities 
      WHERE is_active = true AND (
    `;
        const checkParams = [];
        const checkConditions = [];

        if (entityId) {
            checkConditions.push(
                `(entity_type = $${checkParams.length + 1} AND entity_id = $${checkParams.length + 2})`,
            );
            checkParams.push(entityType, entityId);
        }

        if (ipAddress) {
            checkConditions.push(`ip_address = $${checkParams.length + 1}`);
            checkParams.push(ipAddress);
        }

        if (entityValue) {
            checkConditions.push(`entity_value = $${checkParams.length + 1}`);
            checkParams.push(entityValue);
        }

        if (checkConditions.length > 0) {
            checkQuery += checkConditions.join(" OR ") + ")";
            const checkResult = await db.result(checkQuery, checkParams);
            if (checkResult.rows.length > 0) {
                throw new ApiError(400, "Entry already exists in blacklist");
            }
        }

        // Insert blacklist entry
        const insertQuery = `
      INSERT INTO blocked_entities (
        entity_type, entity_id, entity_value, ip_address,
        reason, description, evidence, blacklisted_by,
        is_permanent, expires_at, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
      RETURNING *
    `;

        const result = await db.result(insertQuery, [
            entityType,
            entityId,
            entityValue,
            ipAddress,
            reason,
            description,
            evidence ? JSON.stringify(evidence) : null,
            adminId,
            isPermanent,
            isPermanent ? null : expiresAt,
        ]);

        // Log audit
        await db.result(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values, reason, ip_address)
      VALUES ('ADMIN', $1, 'CREATE', 'USER', $2, $3, $4, $5)
    `,
            [
                adminId,
                result.rows[0].id,
                JSON.stringify(
                    sanitizeObject({
                        entityType,
                        entityValue,
                        ipAddress,
                        reason,
                    }),
                ),
                `Added ${entityType} to blacklist: ${reason}`,
                "0.0.0.0",
            ],
        );

        logger.info(
            `Blacklist entry created by admin ${adminId}: ${entityType} - ${reason}`,
        );

        return result.rows[0];
    }

    /**
     * Remove entry from blacklist
     * @param {string} blacklistId - Blacklist entry ID
     * @param {string} adminId - Admin ID
     * @param {string} removalReason - Reason for removal
     * @returns {object} Removed entry
     */
    async removeFromBlacklist(blacklistId, adminId, removalReason) {
        // Check if exists
        const checkResult = await db.result(
            "SELECT * FROM blocked_entities WHERE id = $1",
            [blacklistId],
        );

        if (checkResult.rows.length === 0) {
            throw new ApiError(404, "Blacklist entry not found");
        }

        const entry = checkResult.rows[0];

        // Deactivate entry
        const updateQuery = `
      UPDATE blocked_entities
      SET is_active = false, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

        const result = await db.result(updateQuery, [blacklistId]);

        // Log audit
        await db.result(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, old_values, reason, ip_address)
      VALUES ('ADMIN', $1, 'DELETE', 'USER', $2, $3, $4, $5)
    `,
            [
                adminId,
                blacklistId,
                JSON.stringify(
                    sanitizeObject({
                        entityType: entry.entity_type,
                        entityValue: entry.entity_value,
                        ipAddress: entry.ip_address,
                    }),
                ),
                `Removed from blacklist: ${removalReason}`,
                "0.0.0.0",
            ],
        );

        logger.info(
            `Blacklist entry ${blacklistId} removed by admin ${adminId}`,
        );

        return result.rows[0];
    }

    /**
     * Check if IP or entity is blacklisted
     * @param {string} ipAddress - IP address
     * @param {string} entityType - Entity type
     * @param {string} entityId - Entity ID
     * @returns {object} Blacklist status
     */
    async checkBlacklistStatus(ipAddress, entityType, entityId) {
        const params = [];
        const conditions = [];

        if (ipAddress) {
            conditions.push(`ip_address = $${params.length + 1}`);
            params.push(ipAddress);
        }

        if (entityType && entityId) {
            conditions.push(
                `(entity_type = $${params.length + 1} AND entity_id = $${params.length + 2})`,
            );
            params.push(entityType, entityId);
        }

        if (conditions.length === 0) {
            return {isBlacklisted: false};
        }

        const query = `
      SELECT id, entity_type, reason, description, is_permanent, expires_at
      FROM blocked_entities
      WHERE is_active = true
        AND (${conditions.join(" OR ")})
        AND (is_permanent = true OR expires_at > NOW())
      LIMIT 1
    `;

        const result = await db.result(query, params);

        if (result.rows.length === 0) {
            return {isBlacklisted: false};
        }

        return {
            isBlacklisted: true,
            entry: result.rows[0],
        };
    }

    // ============================================
    // A-AUD-007: Session Management
    // ============================================

    /**
     * Get all active sessions across entities
     * @param {object} options - Query options
     * @returns {object} Sessions with pagination
     */
    async getAllSessions(options = {}) {
        const {
            page = 1,
            limit = 50,
            entityType,
            search,
            isActive = true,
            sortBy = "last_activity",
            sortOrder = "DESC",
        } = options;

        const offset = (page - 1) * limit;
        let results = [];
        let total = 0;

        // Admin sessions
        if (!entityType || entityType === "ADMIN") {
            const adminQuery = `
        SELECT 
          'ADMIN' as entity_type,
          asess.id as session_id,
          asess.actor_id as entity_id,
          a.username as entity_name,
          a.full_name as display_name,
          a.role,
          asess.device_info,
          asess.ip_address,
          asess.user_agent,
          asess.is_active,
          asess.expires_at,
          asess.created_at,
          asess.last_activity
        FROM sessions asess
        JOIN admins a ON asess.actor_id = a.id
        WHERE asess.actor_type = 'ADMIN' AND asess.is_active = $1
        ORDER BY asess.last_activity DESC
      `;
            const adminResult = await db.result(adminQuery, [isActive]);
            results = results.concat(adminResult.rows);
        }

        // User sessions
        if (!entityType || entityType === "USER") {
            const userQuery = `
        SELECT 
          'USER' as entity_type,
          usess.id as session_id,
          usess.actor_id as entity_id,
          u.username as entity_name,
          CONCAT(u.first_name, ' ', u.last_name) as display_name,
          'USER' as role,
          usess.device_info,
          usess.ip_address,
          usess.user_agent,
          usess.is_active,
          usess.expires_at,
          usess.created_at,
          usess.last_activity
        FROM sessions usess
        JOIN users u ON usess.actor_id = u.id
        WHERE usess.actor_type = 'USER' AND usess.is_active = $1
        ORDER BY usess.last_activity DESC
        LIMIT 500
      `;
            const userResult = await db.result(userQuery, [isActive]);
            results = results.concat(userResult.rows);
        }

        // Shop sessions
        if (!entityType || entityType === "SHOP") {
            const shopQuery = `
        SELECT 
          'SHOP' as entity_type,
          ssess.id as session_id,
          ssess.actor_id as entity_id,
          s.shop_code as entity_name,
          s.shop_name as display_name,
          'SHOP' as role,
          ssess.device_info,
          ssess.ip_address,
          ssess.user_agent,
          ssess.is_active,
          ssess.expires_at,
          ssess.created_at,
          ssess.last_activity
        FROM sessions ssess
        JOIN shops s ON ssess.actor_id = s.id
        WHERE ssess.actor_type = 'SHOP' AND ssess.is_active = $1
        ORDER BY ssess.last_activity DESC
        LIMIT 500
      `;
            const shopResult = await db.result(shopQuery, [isActive]);
            results = results.concat(shopResult.rows);
        }

        // Bank sessions
        if (!entityType || entityType === "BANK") {
            const bankQuery = `
        SELECT 
          'BANK' as entity_type,
          bsess.id as session_id,
          bsess.actor_id as entity_id,
          b.bank_name as entity_name,
          b.bank_name as display_name,
          'BANK' as role,
          bsess.device_info,
          bsess.ip_address,
          bsess.user_agent,
          bsess.is_active,
          bsess.expires_at,
          bsess.created_at,
          bsess.last_activity
        FROM sessions bsess
        JOIN banks b ON bsess.actor_id = b.id
        WHERE bsess.actor_type = 'BANK' AND bsess.is_active = $1
        ORDER BY bsess.last_activity DESC
        LIMIT 100
      `;
            const bankResult = await db.result(bankQuery, [isActive]);
            results = results.concat(bankResult.rows);
        }

        // Sort all results
        results.sort((a, b) => {
            const aVal = a[sortBy] || a.last_activity;
            const bVal = b[sortBy] || b.last_activity;
            return sortOrder === "DESC"
                ? new Date(bVal) - new Date(aVal)
                : new Date(aVal) - new Date(bVal);
        });

        // Filter by search
        if (search) {
            const searchLower = search.toLowerCase();
            results = results.filter(
                (r) =>
                    r.entity_name?.toLowerCase().includes(searchLower) ||
                    r.display_name?.toLowerCase().includes(searchLower) ||
                    r.ip_address?.includes(search),
            );
        }

        total = results.length;

        // Paginate
        const paginatedResults = results.slice(offset, offset + limit);

        // Get session stats
        const statsQuery = `
      SELECT
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'ADMIN' AND is_active = true) as admin_sessions,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'USER' AND is_active = true) as user_sessions,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'SHOP' AND is_active = true) as shop_sessions,
        (SELECT COUNT(*) FROM sessions WHERE actor_type = 'BANK' AND is_active = true) as bank_sessions
    `;
        const statsResult = await db.result(statsQuery);

        return {
            sessions: paginatedResults,
            pagination: buildPaginationMeta(total, page, limit),
            stats: {
                ...statsResult.rows[0],
                total_active: Object.values(statsResult.rows[0]).reduce(
                    (a, b) => parseInt(a) + parseInt(b),
                    0,
                ),
            },
        };
    }

    /**
     * Kill a specific session
     * @param {string} sessionId - Session ID
     * @param {string} entityType - Entity type
     * @param {string} adminId - Admin performing the action
     * @returns {object} Result
     */
    async killSession(sessionId, entityType, adminId) {
        const validTypes = ["ADMIN", "USER", "SHOP", "BANK"];
        const actorType = entityType.toUpperCase();
        if (!validTypes.includes(actorType)) {
            throw new ApiError(400, "Invalid entity type");
        }

        // Check session exists
        const checkResult = await db.result(
            `SELECT * FROM sessions WHERE id = $1 AND actor_type = $2`,
            [sessionId, actorType],
        );

        if (checkResult.rows.length === 0) {
            throw new ApiError(404, "Session not found");
        }

        const session = checkResult.rows[0];

        // Deactivate session
        await db.result(`UPDATE sessions SET is_active = false WHERE id = $1`, [
            sessionId,
        ]);

        // Log audit
        await db.result(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, old_values, reason, ip_address)
      VALUES ('ADMIN', $1, 'DELETE', $2, $3, $4, $5, $6)
    `,
            [
                adminId,
                entityType.toUpperCase(),
                sessionId,
                JSON.stringify({entityType, ip_address: session.ip_address}),
                `Killed ${entityType} session: ${sessionId}`,
                "0.0.0.0",
            ],
        );

        logger.info(`Session ${sessionId} killed by admin ${adminId}`);

        return {success: true, message: "Session terminated successfully"};
    }

    /**
     * Kill all sessions for an entity
     * @param {string} entityId - Entity ID
     * @param {string} entityType - Entity type
     * @param {string} adminId - Admin ID
     * @returns {object} Result
     */
    async killAllEntitySessions(entityId, entityType, adminId) {
        const validTypes = ["ADMIN", "USER", "SHOP", "BANK"];
        const actorType = entityType.toUpperCase();
        if (!validTypes.includes(actorType)) {
            throw new ApiError(400, "Invalid entity type");
        }

        // Count active sessions
        const countResult = await db.result(
            `SELECT COUNT(*) as count FROM sessions WHERE actor_type = $1 AND actor_id = $2 AND is_active = true`,
            [actorType, entityId],
        );
        const sessionCount = parseInt(countResult.rows[0].count);

        if (sessionCount === 0) {
            return {
                success: true,
                message: "No active sessions found",
                sessionsKilled: 0,
            };
        }

        // Kill all sessions
        await db.result(
            `UPDATE sessions SET is_active = false WHERE actor_type = $1 AND actor_id = $2 AND is_active = true`,
            [actorType, entityId],
        );

        // Log audit
        await db.result(
            `
      INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, new_values, reason, ip_address)
      VALUES ('ADMIN', $1, 'DELETE', $2, $3, $4, $5, $6)
    `,
            [
                adminId,
                entityType.toUpperCase(),
                entityId,
                JSON.stringify({entityType, sessionsKilled: sessionCount}),
                `Killed all ${sessionCount} ${entityType} sessions for entity ${entityId}`,
                "0.0.0.0",
            ],
        );

        logger.info(
            `All ${sessionCount} sessions for ${entityType} ${entityId} killed by admin ${adminId}`,
        );

        return {
            success: true,
            message: `Terminated ${sessionCount} sessions`,
            sessionsKilled: sessionCount,
        };
    }

    // ============================================
    // A-AUD-008: Data Backup Status
    // ============================================

    /**
     * Get backup status and logs
     * @returns {object} Backup information
     */
    async getBackupStatus() {
        // Get scheduled backup jobs
        const jobsQuery = `
      SELECT 
        id, job_name, job_type, cron_expression, description,
        is_active, last_run_at, last_run_status, last_run_duration_ms, next_run_at
      FROM scheduled_jobs
      WHERE job_type LIKE '%BACKUP%' OR job_name ILIKE '%backup%'
      ORDER BY next_run_at ASC
    `;
        const jobsResult = await db.result(jobsQuery);

        // scheduled_job_logs table removed
        const logsResult = {rows: []};

        // Get database size info
        const sizeQuery = `
      SELECT 
        pg_size_pretty(pg_database_size(current_database())) as database_size,
        (SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public') as table_count
    `;
        const sizeResult = await db.result(sizeQuery);

        return {
            scheduledJobs: jobsResult.rows,
            recentBackups: logsResult.rows,
            databaseInfo: sizeResult.rows[0],
            lastSuccessfulBackup:
                logsResult.rows.find((l) => l.status === "SUCCESS")
                    ?.started_at || null,
        };
    }

    // ============================================
    // A-AUD-009: Database Health
    // ============================================

    /**
     * Get database health metrics
     * @returns {object} Database health information
     */
    async getDatabaseHealth() {
        const metrics = {};

        // Connection stats
        const connQuery = `
      SELECT 
        numbackends as active_connections,
        xact_commit as transactions_committed,
        xact_rollback as transactions_rolled_back,
        blks_read as blocks_read,
        blks_hit as blocks_hit,
        tup_returned as rows_returned,
        tup_fetched as rows_fetched,
        tup_inserted as rows_inserted,
        tup_updated as rows_updated,
        tup_deleted as rows_deleted,
        deadlocks
      FROM pg_stat_database
      WHERE datname = current_database()
    `;
        const connResult = await db.result(connQuery);
        metrics.database = connResult.rows[0];

        // Calculate cache hit ratio
        if (metrics.database) {
            const hit = parseInt(metrics.database.blocks_hit);
            const read = parseInt(metrics.database.blocks_read);
            metrics.database.cache_hit_ratio =
                ((hit / (hit + read)) * 100).toFixed(2) + "%";
        }

        // Table sizes
        const tableSizeQuery = `
      SELECT 
        relname as table_name,
        pg_size_pretty(pg_total_relation_size(relid)) as total_size,
        pg_size_pretty(pg_relation_size(relid)) as data_size,
        n_live_tup as live_rows,
        n_dead_tup as dead_rows,
        last_vacuum,
        last_autovacuum,
        last_analyze
      FROM pg_stat_user_tables
      ORDER BY pg_total_relation_size(relid) DESC
      LIMIT 20
    `;
        const tableSizeResult = await db.result(tableSizeQuery);
        metrics.largestTables = tableSizeResult.rows;

        // Index usage
        const indexQuery = `
      SELECT 
        schemaname,
        relname as table_name,
        indexrelname as index_name,
        idx_scan as index_scans,
        idx_tup_read as rows_read,
        idx_tup_fetch as rows_fetched,
        pg_size_pretty(pg_relation_size(indexrelid)) as index_size
      FROM pg_stat_user_indexes
      ORDER BY idx_scan DESC
      LIMIT 20
    `;
        const indexResult = await db.result(indexQuery);
        metrics.indexUsage = indexResult.rows;

        // Long running queries
        const longQueriesQuery = `
      SELECT 
        pid,
        usename as username,
        application_name,
        client_addr,
        state,
        query_start,
        EXTRACT(EPOCH FROM (NOW() - query_start))::integer as duration_seconds,
        LEFT(query, 100) as query_preview
      FROM pg_stat_activity
      WHERE state != 'idle'
        AND query_start IS NOT NULL
        AND query NOT ILIKE '%pg_stat_activity%'
      ORDER BY query_start ASC
      LIMIT 10
    `;
        const longQueriesResult = await db.result(longQueriesQuery);
        metrics.activeQueries = longQueriesResult.rows;

        // Locks
        const locksQuery = `
      SELECT 
        count(*) as total_locks
      FROM pg_locks
      WHERE NOT granted
    `;
        const locksResult = await db.result(locksQuery);
        metrics.waitingLocks = parseInt(locksResult.rows[0].total_locks);

        // Database size
        const sizeQuery = `
      SELECT 
        pg_size_pretty(pg_database_size(current_database())) as total_size
    `;
        const sizeResult = await db.result(sizeQuery);
        metrics.totalSize = sizeResult.rows[0].total_size;

        // Uptime (approximate from first record)
        metrics.serverInfo = {
            version: (await db.result("SELECT version()")).rows[0].version,
            currentTime: new Date().toISOString(),
        };

        return metrics;
    }

    // ============================================
    // A-AUD-010: API Access Logs (REMOVED - tables dropped)
    // ============================================

    /**
     * Get API access logs
     * @param {object} options - Query options
     * @returns {object} Empty result - api_keys/api_request_logs tables removed
     */
    async getApiAccessLogs(options = {}) {
        return {
            apiLogs: [],
            pagination: {
                current_page: 1,
                per_page: 50,
                total_items: 0,
                total_pages: 0,
            },
            stats: {
                total_requests: 0,
                successful: 0,
                client_errors: 0,
                server_errors: 0,
                avg_response_time: 0,
                unique_api_keys: 0,
            },
        };
    }

    if(keyId) {
        conditions.push(`arl.key_id = $${paramIndex}`);
        params.push(keyId);
        paramIndex++;
    }

    /**
     * Get API keys overview
     * @returns {object} Empty result - api_keys table removed
     */
    async getApiKeysOverview() {
        return {
            apiKeys: [],
            summary: {
                active_keys: 0,
                inactive_keys: 0,
                expired_keys: 0,
                bank_keys: 0,
                shop_keys: 0,
            },
        };
    }

    // ============================================
    // Audit Log Helper
    // ============================================

    /**
     * Create an audit log entry
     * @param {object} logData - Log data
     */
    async createAuditLog(logData) {
        const {
            adminId,
            actionType,
            targetType,
            targetId,
            oldValue,
            newValue,
            description,
            ipAddress = "0.0.0.0",
            userAgent,
        } = logData;

        await db.result(
            `
      INSERT INTO audit_trails (
        actor_type, actor_id, action, entity_type, entity_id,
        old_values, new_values, reason, ip_address, user_agent
      ) VALUES ('ADMIN', $1, $2, $3, $4, $5, $6, $7, $8, $9)
    `,
            [
                adminId,
                actionType,
                targetType,
                targetId,
                oldValue ? JSON.stringify(oldValue) : null,
                newValue ? JSON.stringify(newValue) : null,
                description,
                ipAddress,
                userAgent,
            ],
        );
    }

    /**
     * Get action type stats
     * @returns {object} Action type distribution
     */
    async getActionTypeStats() {
        const query = `
      SELECT 
        action as action_type,
        COUNT(*) as count,
        COUNT(DISTINCT actor_id) as unique_admins
      FROM audit_trails
      WHERE actor_type = 'ADMIN' AND created_at >= NOW() - INTERVAL '30 days'
      GROUP BY action
      ORDER BY count DESC
    `;

        const result = await db.result(query);
        return result.rows;
    }
}

module.exports = new AdminAuditService();
