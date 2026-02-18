/**
 * Shop Reviews Controller
 * ========================
 * HTTP request handlers for shop review management
 */

const reviewsService = require('./reviews.service');
const { asyncHandler } = require('../../../utils/asyncHandler');
const { successResponse } = require('../../../utils/response');

/**
 * Get ratings summary
 * @route GET /api/shop/reviews/ratings
 */
const getRatingsSummary = asyncHandler(async (req, res) => {
  const result = await reviewsService.getRatingsSummary(req.shop.id);
  successResponse(res, result, 'Ratings summary retrieved successfully');
});

/**
 * Get reviews list
 * @route GET /api/shop/reviews
 */
const getReviews = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviews(req.shop.id, req.query);
  successResponse(res, result, 'Reviews retrieved successfully');
});

/**
 * Get review details
 * @route GET /api/shop/reviews/:reviewId
 */
const getReviewDetails = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviewDetails(req.shop.id, req.params.reviewId);
  successResponse(res, result, 'Review details retrieved successfully');
});

/**
 * Respond to review
 * @route POST /api/shop/reviews/:reviewId/respond
 */
const respondToReview = asyncHandler(async (req, res) => {
  const result = await reviewsService.respondToReview(
    req.shop.id,
    req.params.reviewId,
    req.body.response_text
  );
  successResponse(res, result, 'Response added successfully', 201);
});

/**
 * Edit response to review
 * @route PUT /api/shop/reviews/:reviewId/respond
 */
const editResponse = asyncHandler(async (req, res) => {
  const result = await reviewsService.editResponse(
    req.shop.id,
    req.params.reviewId,
    req.body.response_text
  );
  successResponse(res, result, 'Response updated successfully');
});

/**
 * Delete response to review
 * @route DELETE /api/shop/reviews/:reviewId/respond
 */
const deleteResponse = asyncHandler(async (req, res) => {
  const result = await reviewsService.deleteResponse(req.shop.id, req.params.reviewId);
  successResponse(res, result, 'Response deleted successfully');
});

/**
 * Report review
 * @route POST /api/shop/reviews/:reviewId/report
 */
const reportReview = asyncHandler(async (req, res) => {
  const result = await reviewsService.reportReview(
    req.shop.id,
    req.params.reviewId,
    req.body
  );
  successResponse(res, result, 'Review reported successfully', 201);
});

/**
 * Get reported reviews
 * @route GET /api/shop/reviews/reported
 */
const getReportedReviews = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReportedReviews(req.shop.id);
  successResponse(res, result, 'Reported reviews retrieved successfully');
});

/**
 * Get review analytics
 * @route GET /api/shop/reviews/analytics
 */
const getReviewAnalytics = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviewAnalytics(req.shop.id, req.query);
  successResponse(res, result, 'Review analytics retrieved successfully');
});

module.exports = {
  getRatingsSummary,
  getReviews,
  getReviewDetails,
  respondToReview,
  editResponse,
  deleteResponse,
  reportReview,
  getReportedReviews,
  getReviewAnalytics
};
