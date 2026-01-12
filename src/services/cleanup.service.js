/**
 * Cleanup Service
 * Handles automatic cleanup of expired/old records
 */

const cron = require('node-cron');
const { db } = require('../config/database');
const logger = require('../utils/logger');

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
                 AND created_at < NOW() - INTERVAL '${hours} hours'`
            );
            
            if (result.rowCount > 0) {
                logger.info(`Cleanup: Deleted ${result.rowCount} expired/unverified OTPs`);
            }
            
            return result.rowCount;
        } catch (error) {
            logger.error('Cleanup: Failed to delete expired OTPs:', error.message);
            throw error;
        }
    }

    /**
     * Delete expired password reset tokens
     */
    static async cleanupExpiredPasswordResets() {
        try {
            const result = await db.result(
                `DELETE FROM password_resets 
                 WHERE expires_at < NOW() OR is_used = TRUE`
            );
            
            if (result.rowCount > 0) {
                logger.info(`Cleanup: Deleted ${result.rowCount} expired password reset tokens`);
            }
            
            return result.rowCount;
        } catch (error) {
            logger.error('Cleanup: Failed to delete expired password resets:', error.message);
            throw error;
        }
    }

    /**
     * Delete expired/inactive user sessions
     */
    static async cleanupExpiredSessions() {
        try {
            const result = await db.result(
                `DELETE FROM user_sessions 
                 WHERE expires_at < NOW() OR is_active = FALSE`
            );
            
            if (result.rowCount > 0) {
                logger.info(`Cleanup: Deleted ${result.rowCount} expired sessions`);
            }
            
            return result.rowCount;
        } catch (error) {
            logger.error('Cleanup: Failed to delete expired sessions:', error.message);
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
                 WHERE created_at < NOW() - INTERVAL '${days} days'`
            );
            
            if (result.rowCount > 0) {
                logger.info(`Cleanup: Deleted ${result.rowCount} old login attempts`);
            }
            
            return result.rowCount;
        } catch (error) {
            logger.error('Cleanup: Failed to delete old login attempts:', error.message);
            throw error;
        }
    }

    /**
     * Run all cleanup tasks
     */
    static async runAllCleanupTasks() {
        logger.info('Cleanup: Starting scheduled cleanup tasks...');
        
        try {
            const results = {
                otps: await this.cleanupExpiredOtps(24),
                passwordResets: await this.cleanupExpiredPasswordResets(),
                sessions: await this.cleanupExpiredSessions(),
                loginAttempts: await this.cleanupOldLoginAttempts(30)
            };
            
            logger.info('Cleanup: All tasks completed', results);
            return results;
        } catch (error) {
            logger.error('Cleanup: Error running cleanup tasks:', error.message);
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
        const schedule = process.env.CLEANUP_CRON_SCHEDULE || '0 3 * * *';
        
        cron.schedule(schedule, async () => {
            logger.info('Cleanup: Running scheduled cleanup...');
            try {
                await this.runAllCleanupTasks();
            } catch (error) {
                logger.error('Cleanup: Scheduled cleanup failed:', error.message);
            }
        });
        
        logger.info(`Cleanup: Scheduled cleanup job started (schedule: ${schedule})`);
    }
}

module.exports = CleanupService;
