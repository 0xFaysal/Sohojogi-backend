/**
 * Cleanup Service
 * Handles automatic cleanup of expired/old records
 *
 * IMPORTANT: This service NEVER deletes users directly!
 * Users with PENDING_VERIFICATION status are preserved for 7 days.
 * After that, they must be manually reviewed or re-register.
 */

const cron = require("node-cron");
const {db} = require("../config/database");
const logger = require("../utils/logger");
const socketService = require("./socket.service");

class CleanupService {
    /**
     * Delete unverified OTPs older than specified hours
     * @param {number} hours - Delete OTPs older than this many hours (default: 24)
     */
    static async cleanupExpiredOtps(hours = 24) {
        try {
            const result = await db.result(
                `DELETE FROM otp_verifications 
                 WHERE is_verified = FALSE 
                 AND created_at < NOW() - INTERVAL '${hours} hours'`,
            );

            if (result.rowCount > 0) {
                logger.info(
                    `Cleanup: Deleted ${result.rowCount} expired/unverified OTPs`,
                );
            }

            return result.rowCount;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to delete expired OTPs:",
                error.message,
            );
            throw error;
        }
    }

    /**
     * Log unverified users (DOES NOT DELETE - for monitoring only)
     * This helps track if users are disappearing mysteriously
     * @param {number} hours - Check users older than this many hours (default: 24)
     */
    static async logUnverifiedUsers(hours = 24) {
        try {
            const unverifiedUsers = await db.manyOrNone(
                `SELECT id, email, phone, created_at 
                 FROM users 
                 WHERE status = 'PENDING_VERIFICATION' 
                 AND created_at < NOW() - INTERVAL '${hours} hours'`,
            );

            if (unverifiedUsers && unverifiedUsers.length > 0) {
                logger.warn(
                    `Cleanup Monitor: Found ${unverifiedUsers.length} unverified users older than ${hours} hours`,
                );
                // Log each user for debugging
                unverifiedUsers.forEach((user) => {
                    logger.warn(
                        `  - User ${user.id}: ${user.email}, created: ${user.created_at}`,
                    );
                });
            }

            return unverifiedUsers ? unverifiedUsers.length : 0;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to check unverified users:",
                error.message,
            );
            return 0;
        }
    }

    /**
     * Count total users for monitoring purposes
     * This helps detect if users are being deleted unexpectedly
     */
    static async countUsers() {
        try {
            const counts = await db.one(`
                SELECT 
                    COUNT(*) as total,
                    COUNT(*) FILTER (WHERE status = 'ACTIVE') as active,
                    COUNT(*) FILTER (WHERE status = 'PENDING_VERIFICATION') as pending_verification,
                    COUNT(*) FILTER (WHERE deleted_at IS NOT NULL) as deleted
                FROM users
            `);

            logger.info(
                `User Count Monitor: Total=${counts.total}, Active=${counts.active}, Pending=${counts.pending_verification}, Deleted=${counts.deleted}`,
            );

            return counts;
        } catch (error) {
            logger.error("Cleanup: Failed to count users:", error.message);
            return {total: 0, active: 0, pending_verification: 0, deleted: 0};
        }
    }

    /**
     * Delete expired password reset tokens (now stored in otp_verifications)
     */
    static async cleanupExpiredPasswordResets() {
        try {
            const result = await db.result(
                `DELETE FROM otp_verifications 
                 WHERE purpose = 'RESET_TOKEN' AND (expires_at < NOW() OR is_used = TRUE)`,
            );

            if (result.rowCount > 0) {
                logger.info(
                    `Cleanup: Deleted ${result.rowCount} expired password reset tokens`,
                );
            }

            return result.rowCount;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to delete expired password resets:",
                error.message,
            );
            throw error;
        }
    }

    /**
     * Delete expired/inactive user sessions
     */
    static async cleanupExpiredSessions() {
        try {
            const result = await db.result(
                `DELETE FROM sessions
                 WHERE expires_at < NOW() OR is_active = FALSE`,
            );

            if (result.rowCount > 0) {
                logger.info(
                    `Cleanup: Deleted ${result.rowCount} expired sessions`,
                );
            }

            return result.rowCount;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to delete expired sessions:",
                error.message,
            );
            throw error;
        }
    }

    /**
     * Delete old login attempts (older than 30 days)
     */
    static async cleanupOldLoginAttempts(days = 30) {
        try {
            const result = await db.result(
                `DELETE FROM login_attempts 
                 WHERE created_at < NOW() - INTERVAL '${days} days'`,
            );

            if (result.rowCount > 0) {
                logger.info(
                    `Cleanup: Deleted ${result.rowCount} old login attempts`,
                );
            }

            return result.rowCount;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to delete old login attempts:",
                error.message,
            );
            throw error;
        }
    }

    /**
     * Auto-cancel pending dues older than 24 hours
     * Dues stuck in PENDING_APPROVAL are cancelled, and both user + shop are notified
     * @param {number} hours - Cancel dues older than this many hours (default: 24)
     */
    static async autoCancelStalePendingDues(hours = 24) {
        try {
            // Find and cancel all stale PENDING_APPROVAL dues
            const staleDues = await db.manyOrNone(
                `UPDATE dues
                 SET status = 'CANCELLED',
                     user_rejection_reason = 'Auto-cancelled: no response within ${hours} hours',
                     updated_at = NOW()
                 WHERE status = 'PENDING_APPROVAL'
                   AND created_at < NOW() - INTERVAL '${hours} hours'
                 RETURNING id, due_code, shop_id, user_id, original_amount`,
            );

            if (!staleDues || staleDues.length === 0) {
                return 0;
            }

            logger.info(
                `Cleanup: Auto-cancelled ${staleDues.length} stale pending dues`,
            );

            // Log transaction + notify shop & user for each cancelled due
            for (const due of staleDues) {
                // Log to transaction_logs
                try {
                    await db.none(
                        `INSERT INTO transaction_logs (
                            entity_type, entity_id, action, old_status, new_status,
                            changed_by_type, shop_id, user_id, description
                         ) VALUES ('DUE', $1, 'AUTO_CANCELLED', 'PENDING_APPROVAL', 'CANCELLED', 'SYSTEM',
                            $2, $3, $4)`,
                        [
                            due.id,
                            due.shop_id,
                            due.user_id,
                            `No response within ${hours} hours. Due: ${due.due_code}, Amount: ৳${due.original_amount}`,
                        ],
                    );
                } catch (e) {
                    logger.warn("Failed to log auto-cancel:", e.message);
                }

                // Notify shop
                const shopMsg = `Due ${due.due_code} (৳${due.original_amount}) was auto-cancelled — user did not respond within ${hours}h.`;
                try {
                    await db.none(
                        `INSERT INTO notifications (
                            recipient_type, recipient_id, title, message, notification_type,
                            related_type, related_id, priority
                         ) VALUES ('SHOP', $1, 'Due Auto-Cancelled', $2, 'DUE', 'DUE', $3, 'MEDIUM')`,
                        [due.shop_id, shopMsg, due.id],
                    );
                    socketService.sendToEntity(
                        "SHOP",
                        due.shop_id,
                        "notification",
                        {
                            type: "DUE",
                            title: "Due Auto-Cancelled",
                            message: shopMsg,
                            data: {due_id: due.id, due_code: due.due_code},
                            created_at: new Date().toISOString(),
                        },
                    );
                } catch (e) {
                    logger.warn(
                        "Failed to notify shop for auto-cancel:",
                        e.message,
                    );
                }

                // Notify user
                const userMsg = `Your pending due ${due.due_code} (৳${due.original_amount}) was automatically cancelled because you did not respond within ${hours} hours.`;
                try {
                    await db.none(
                        `INSERT INTO notifications (
                            recipient_type, recipient_id, title, message, notification_type,
                            related_type, related_id, priority
                         ) VALUES ('USER', $1, 'Due Expired', $2, 'DUE', 'DUE', $3, 'MEDIUM')`,
                        [due.user_id, userMsg, due.id],
                    );
                    socketService.sendToEntity(
                        "USER",
                        due.user_id,
                        "notification",
                        {
                            type: "DUE",
                            title: "Due Expired",
                            message: userMsg,
                            data: {due_id: due.id, due_code: due.due_code},
                            created_at: new Date().toISOString(),
                        },
                    );
                } catch (e) {
                    logger.warn(
                        "Failed to notify user for auto-cancel:",
                        e.message,
                    );
                }
            }

            return staleDues.length;
        } catch (error) {
            logger.error(
                "Cleanup: Failed to auto-cancel stale pending dues:",
                error.message,
            );
            return 0;
        }
    }

    /**
     * Run all cleanup tasks
     */
    static async runAllCleanupTasks() {
        logger.info("Cleanup: Starting scheduled cleanup tasks...");

        try {
            // First, log user counts for monitoring (detect unexpected deletions)
            const userCounts = await this.countUsers();

            const results = {
                userCounts, // Track user counts to detect data loss
                unverifiedUsers: await this.logUnverifiedUsers(24), // Log (don't delete) unverified users
                otps: await this.cleanupExpiredOtps(24),
                passwordResets: await this.cleanupExpiredPasswordResets(),
                sessions: await this.cleanupExpiredSessions(),
                loginAttempts: await this.cleanupOldLoginAttempts(30),
                stalePendingDues: await this.autoCancelStalePendingDues(24),
            };

            logger.info("Cleanup: All tasks completed", results);
            return results;
        } catch (error) {
            logger.error(
                "Cleanup: Error running cleanup tasks:",
                error.message,
            );
            throw error;
        }
    }

    /**
     * Start the scheduled cleanup cron job
     * Runs every day at 3:00 AM
     */
    static startScheduledCleanup() {
        // Cron expression: minute hour day month weekday
        // '0 3 * * *' = Every day at 3:00 AM
        const schedule = process.env.CLEANUP_CRON_SCHEDULE || "0 3 * * *";

        cron.schedule(schedule, async () => {
            logger.info("Cleanup: Running scheduled cleanup...");
            try {
                await this.runAllCleanupTasks();
            } catch (error) {
                logger.error(
                    "Cleanup: Scheduled cleanup failed:",
                    error.message,
                );
            }
        });

        logger.info(
            `Cleanup: Scheduled cleanup job started (schedule: ${schedule})`,
        );
    }
}

module.exports = CleanupService;
