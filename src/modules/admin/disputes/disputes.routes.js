/**
 * Admin Dispute Management Routes
 * ================================
 * Routes for platform dispute management by admins
 */

const express = require('express');
const router = express.Router();
const disputesController = require('./disputes.controller');
const validate = require('../../../middlewares/validate');
const { authenticateAdmin, requireRole, requireSuperAdmin } = require('../../../middlewares/adminAuth');
const {
  getDisputesSchema,
  getDisputeDetailsSchema,
  assignDisputeSchema,
  updatePrioritySchema,
  addInternalNoteSchema,
  addMessageSchema,
  resolveDisputeSchema,
  escalateDisputeSchema,
  getDisputeStatsSchema
} = require('./disputes.validation');

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// DISPUTE STATISTICS & LISTS
// ============================

/**
 * @route   GET /api/v1/admin/disputes/stats
 * @desc    Get dispute statistics for dashboard
 * @access  Admin, Moderator
 */
router.get(
  '/stats',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getDisputeStatsSchema),
  disputesController.getDisputeStats
);

/**
 * @route   GET /api/v1/admin/disputes/admins
 * @desc    Get available admins for assignment
 * @access  Admin, Moderator
 */
router.get(
  '/admins',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  disputesController.getAvailableAdmins
);

/**
 * @route   GET /api/v1/admin/disputes
 * @desc    Get paginated list of disputes with filters
 * @access  Admin, Moderator
 */
router.get(
  '/',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getDisputesSchema),
  disputesController.getDisputes
);

// ============================
// DISPUTE DETAILS & ACTIONS
// ============================

/**
 * @route   GET /api/v1/admin/disputes/:disputeId
 * @desc    Get detailed dispute information
 * @access  Admin, Moderator
 */
router.get(
  '/:disputeId',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(getDisputeDetailsSchema),
  disputesController.getDisputeDetails
);

/**
 * @route   POST /api/v1/admin/disputes/:disputeId/assign
 * @desc    Assign dispute to admin
 * @access  Super Admin, Admin
 */
router.post(
  '/:disputeId/assign',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(assignDisputeSchema),
  disputesController.assignDispute
);

/**
 * @route   PATCH /api/v1/admin/disputes/:disputeId/priority
 * @desc    Update dispute priority
 * @access  Super Admin, Admin
 */
router.patch(
  '/:disputeId/priority',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(updatePrioritySchema),
  disputesController.updatePriority
);

/**
 * @route   POST /api/v1/admin/disputes/:disputeId/notes
 * @desc    Add internal note (visible only to admins)
 * @access  Super Admin, Admin, Moderator
 */
router.post(
  '/:disputeId/notes',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(addInternalNoteSchema),
  disputesController.addInternalNote
);

/**
 * @route   POST /api/v1/admin/disputes/:disputeId/messages
 * @desc    Add message (visible to all parties)
 * @access  Super Admin, Admin, Moderator
 */
router.post(
  '/:disputeId/messages',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(addMessageSchema),
  disputesController.addMessage
);

/**
 * @route   POST /api/v1/admin/disputes/:disputeId/resolve
 * @desc    Resolve dispute
 * @access  Super Admin, Admin
 */
router.post(
  '/:disputeId/resolve',
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validate(resolveDisputeSchema),
  disputesController.resolveDispute
);

/**
 * @route   POST /api/v1/admin/disputes/:disputeId/escalate
 * @desc    Escalate dispute
 * @access  Super Admin, Admin, Moderator
 */
router.post(
  '/:disputeId/escalate',
  requireRole('SUPER_ADMIN', 'ADMIN', 'MODERATOR'),
  validate(escalateDisputeSchema),
  disputesController.escalateDispute
);

module.exports = router;
