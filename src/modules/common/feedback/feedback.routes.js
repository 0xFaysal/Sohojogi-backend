/**
 * Common Feedback Routes
 * ======================
 * Express routes for feedback functionality
 * 
 * User Types Access:
 * - USER, SHOP, BANK: Can submit and view own feedback
 * - ADMIN: Can view all feedback and respond
 * 
 * Base Path: /api/v1/feedback
 */

const express = require('express');
const router = express.Router();

const feedbackController = require('./feedback.controller');
const feedbackValidation = require('./feedback.validation');
const { authenticateAny, authenticateAdmin } = require('../../../middlewares/auth');
const validate = require('../../../middlewares/validate');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

/**
 * ==========================================
 * USER/SHOP/BANK ROUTES
 * ==========================================
 */

/**
 * @route   POST /
 * @desc    Submit feedback
 * @access  Private (USER, SHOP, BANK)
 */
router.post(
  '/',
  authenticateAny,
  strictLimiter,
  validate(feedbackValidation.submitFeedback, 'body'),
  feedbackController.submitFeedback
);

/**
 * @route   GET /my
 * @desc    Get own feedback history
 * @access  Private (USER, SHOP, BANK)
 */
router.get(
  '/my',
  authenticateAny,
  generalLimiter,
  validate(feedbackValidation.feedbackListQuery, 'query'),
  feedbackController.getOwnFeedback
);

/**
 * ==========================================
 * ADMIN ROUTES
 * ==========================================
 */

/**
 * @route   GET /admin/stats
 * @desc    Get feedback statistics
 * @access  Private (ADMIN only)
 */
router.get(
  '/admin/stats',
  authenticateAdmin,
  generalLimiter,
  feedbackController.getFeedbackStats
);

/**
 * @route   GET /admin
 * @desc    Get all feedback
 * @access  Private (ADMIN only)
 */
router.get(
  '/admin',
  authenticateAdmin,
  generalLimiter,
  validate(feedbackValidation.adminFeedbackQuery, 'query'),
  feedbackController.getAllFeedback
);

/**
 * @route   GET /admin/:feedbackId
 * @desc    Get feedback details
 * @access  Private (ADMIN only)
 */
router.get(
  '/admin/:feedbackId',
  authenticateAdmin,
  generalLimiter,
  validate(feedbackValidation.feedbackIdParam, 'params'),
  feedbackController.getFeedbackDetails
);

/**
 * @route   POST /admin/:feedbackId/respond
 * @desc    Respond to feedback
 * @access  Private (ADMIN only)
 */
router.post(
  '/admin/:feedbackId/respond',
  authenticateAdmin,
  generalLimiter,
  validate(feedbackValidation.feedbackIdParam, 'params'),
  validate(feedbackValidation.respondToFeedback, 'body'),
  feedbackController.respondToFeedback
);

/**
 * @route   DELETE /admin/:feedbackId
 * @desc    Delete feedback
 * @access  Private (ADMIN only)
 */
router.delete(
  '/admin/:feedbackId',
  authenticateAdmin,
  strictLimiter,
  validate(feedbackValidation.feedbackIdParam, 'params'),
  feedbackController.deleteFeedback
);

module.exports = router;
