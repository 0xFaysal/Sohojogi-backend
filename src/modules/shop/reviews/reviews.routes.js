/**
 * Shop Reviews Routes
 * =====================
 * API routes for shop review management
 * 
 * Base path: /api/shop/reviews
 */

const express = require('express');
const router = express.Router();
const reviewsController = require('./reviews.controller');
const reviewsValidation = require('./reviews.validation');
const validate = require('../../../middlewares/validate');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');

// All routes require shop authentication
router.use(authenticateShop);

// ================================================
// Ratings Summary (S-REV-001)
// ================================================

/**
 * @route   GET /api/shop/reviews/ratings
 * @desc    Get ratings summary with distribution
 * @access  Shop (authenticated)
 * @feature S-REV-001
 */
router.get('/ratings', generalLimiter, reviewsController.getRatingsSummary);

// ================================================
// Reviews (S-REV-002)
// ================================================

/**
 * @route   GET /api/shop/reviews/reported
 * @desc    Get list of reviews reported by this shop
 * @access  Shop (authenticated)
 * @feature S-REV-004
 * @note    Must be before /:reviewId to avoid param conflict
 */
router.get('/reported', generalLimiter, reviewsController.getReportedReviews);

/**
 * @route   GET /api/shop/reviews/analytics
 * @desc    Get review analytics
 * @access  Shop (authenticated)
 * @feature S-REV-005
 */
router.get(
  '/analytics',
  generalLimiter,
  validate(reviewsValidation.analyticsQuery),
  reviewsController.getReviewAnalytics
);

/**
 * @route   GET /api/shop/reviews
 * @desc    Get all reviews for this shop
 * @access  Shop (authenticated)
 * @feature S-REV-002
 */
router.get(
  '/',
  generalLimiter,
  validate(reviewsValidation.getReviews),
  reviewsController.getReviews
);

/**
 * @route   GET /api/shop/reviews/:reviewId
 * @desc    Get single review details
 * @access  Shop (authenticated)
 * @feature S-REV-002
 */
router.get(
  '/:reviewId',
  generalLimiter,
  validate(reviewsValidation.reviewIdParam),
  reviewsController.getReviewDetails
);

// ================================================
// Review Responses (S-REV-003)
// ================================================

/**
 * @route   POST /api/shop/reviews/:reviewId/respond
 * @desc    Respond to a review
 * @access  Shop (authenticated)
 * @feature S-REV-003
 */
router.post(
  '/:reviewId/respond',
  generalLimiter,
  validate(reviewsValidation.respondToReview),
  reviewsController.respondToReview
);

/**
 * @route   PUT /api/shop/reviews/:reviewId/respond
 * @desc    Edit response to a review
 * @access  Shop (authenticated)
 * @feature S-REV-003
 */
router.put(
  '/:reviewId/respond',
  generalLimiter,
  validate(reviewsValidation.respondToReview),
  reviewsController.editResponse
);

/**
 * @route   DELETE /api/shop/reviews/:reviewId/respond
 * @desc    Delete response to a review
 * @access  Shop (authenticated)
 * @feature S-REV-003
 */
router.delete(
  '/:reviewId/respond',
  generalLimiter,
  validate(reviewsValidation.reviewIdParam),
  reviewsController.deleteResponse
);

// ================================================
// Report Reviews (S-REV-004)
// ================================================

/**
 * @route   POST /api/shop/reviews/:reviewId/report
 * @desc    Report an inappropriate review
 * @access  Shop (authenticated)
 * @feature S-REV-004
 */
router.post(
  '/:reviewId/report',
  strictLimiter,
  validate(reviewsValidation.reportReview),
  reviewsController.reportReview
);

module.exports = router;
