/**
 * Admin Communication Routes
 * ==========================
 * Express routes for admin communication management
 *
 * Base Path: /api/v1/admin/communication
 *
 * Features (A-COM-005 to A-COM-012):
 * - A-COM-005: Broadcast Notification [Super Admin]
 * - A-COM-006: Targeted Notification [Super Admin, Admin]
 * - A-COM-007: Email All Users [Super Admin]
 * - A-COM-008: SMS Blast [Super Admin]
 * - A-COM-009: Chat with User [All roles - via common/chat]
 * - A-COM-010: Chat with Shop [All roles - via common/chat]
 * - A-COM-011: View Message History [All roles]
 * - A-COM-012: Create Announcement [Super Admin, Admin]
 *
 * Note: A-COM-001 to A-COM-004 (Support Tickets) excluded per requirements.
 * Note: Chat functionality (A-COM-009, A-COM-010) uses /api/v1/chat routes.
 */

const express = require("express");
const router = express.Router();

const communicationController = require("./communication.controller");
const communicationValidation = require("./communication.validation");
const validate = require("../../../middlewares/validate");
const {
  authenticateAdmin,
  requireRole,
  requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const { generalLimiter, strictLimiter } = require("../../../middlewares/rateLimiter");

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// MESSAGE HISTORY ROUTES (A-COM-011)
// All admin roles
// ============================

/**
 * @route   GET /api/v1/admin/communication/messages
 * @desc    View all message history across platform
 * @access  Private (All Admin Roles)
 * @feature A-COM-011
 */
router.get(
  "/messages",
  generalLimiter,
  validate(communicationValidation.messageHistoryQuery, "query"),
  communicationController.getMessageHistory
);

/**
 * @route   GET /api/v1/admin/communication/conversations
 * @desc    View all conversations across platform
 * @access  Private (All Admin Roles)
 * @feature A-COM-011
 */
router.get(
  "/conversations",
  generalLimiter,
  validate(communicationValidation.conversationsQuery, "query"),
  communicationController.getAllConversations
);

// ============================
// ANNOUNCEMENT ROUTES (A-COM-012)
// Super Admin & Admin
// ============================

/**
 * @route   GET /api/v1/admin/communication/announcements
 * @desc    Get all announcements
 * @access  Private (All Admin Roles)
 */
router.get(
  "/announcements",
  generalLimiter,
  validate(communicationValidation.announcementsQuery, "query"),
  communicationController.getAnnouncements
);

/**
 * @route   POST /api/v1/admin/communication/announcements
 * @desc    Create new announcement
 * @access  Private (Super Admin, Admin)
 * @feature A-COM-012
 */
router.post(
  "/announcements",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.createAnnouncement, "body"),
  communicationController.createAnnouncement
);

/**
 * @route   PUT /api/v1/admin/communication/announcements/:id
 * @desc    Update announcement
 * @access  Private (Super Admin, Admin)
 */
router.put(
  "/announcements/:id",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.announcementIdParam, "params"),
  validate(communicationValidation.updateAnnouncement, "body"),
  communicationController.updateAnnouncement
);

/**
 * @route   DELETE /api/v1/admin/communication/announcements/:id
 * @desc    Delete announcement
 * @access  Private (Super Admin, Admin)
 */
router.delete(
  "/announcements/:id",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.announcementIdParam, "params"),
  communicationController.deleteAnnouncement
);

// ============================
// TARGETED NOTIFICATION ROUTES (A-COM-006)
// Super Admin & Admin
// ============================

/**
 * @route   POST /api/v1/admin/communication/targeted
 * @desc    Send targeted notification to specific user segment
 * @access  Private (Super Admin, Admin)
 * @feature A-COM-006
 */
router.post(
  "/targeted",
  strictLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.sendTargeted, "body"),
  communicationController.sendTargeted
);

// ============================
// BROADCAST ROUTES (A-COM-005)
// Super Admin only
// ============================

/**
 * @route   POST /api/v1/admin/communication/broadcast
 * @desc    Send broadcast notification to all users
 * @access  Private (Super Admin only)
 * @feature A-COM-005
 */
router.post(
  "/broadcast",
  strictLimiter,
  requireSuperAdmin,
  validate(communicationValidation.sendBroadcast, "body"),
  communicationController.sendBroadcast
);

/**
 * @route   GET /api/v1/admin/communication/broadcast/history
 * @desc    Get broadcast notification history
 * @access  Private (Super Admin, Admin)
 */
router.get(
  "/broadcast/history",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.broadcastHistoryQuery, "query"),
  communicationController.getBroadcastHistory
);

// ============================
// MASS EMAIL ROUTES (A-COM-007)
// Super Admin only
// ============================

/**
 * @route   POST /api/v1/admin/communication/email
 * @desc    Send mass email to all/segment
 * @access  Private (Super Admin only)
 * @feature A-COM-007
 */
router.post(
  "/email",
  strictLimiter,
  requireSuperAdmin,
  validate(communicationValidation.sendMassEmail, "body"),
  communicationController.sendMassEmail
);

/**
 * @route   GET /api/v1/admin/communication/email/campaigns
 * @desc    Get email campaign history
 * @access  Private (Super Admin, Admin)
 */
router.get(
  "/email/campaigns",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.campaignHistoryQuery, "query"),
  communicationController.getEmailCampaigns
);

// ============================
// SMS BLAST ROUTES (A-COM-008)
// Super Admin only
// ============================

/**
 * @route   POST /api/v1/admin/communication/sms
 * @desc    Send SMS blast to all/segment
 * @access  Private (Super Admin only)
 * @feature A-COM-008
 */
router.post(
  "/sms",
  strictLimiter,
  requireSuperAdmin,
  validate(communicationValidation.sendSMSBlast, "body"),
  communicationController.sendSMSBlast
);

/**
 * @route   GET /api/v1/admin/communication/sms/campaigns
 * @desc    Get SMS campaign history
 * @access  Private (Super Admin, Admin)
 */
router.get(
  "/sms/campaigns",
  generalLimiter,
  requireRole("SUPER_ADMIN", "ADMIN"),
  validate(communicationValidation.campaignHistoryQuery, "query"),
  communicationController.getSMSCampaigns
);

module.exports = router;
