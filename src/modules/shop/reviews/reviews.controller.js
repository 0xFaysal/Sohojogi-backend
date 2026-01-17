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
  res.json(successResponse('Ratings summary retrieved successfully', result));
});

/**
 * Get reviews list
 * @route GET /api/shop/reviews
 */
const getReviews = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviews(req.shop.id, req.query);
  res.json(successResponse('Reviews retrieved successfully', result));
});

/**
 * Get review details
 * @route GET /api/shop/reviews/:reviewId
 */
const getReviewDetails = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviewDetails(req.shop.id, req.params.reviewId);
  res.json(successResponse('Review details retrieved successfully', result));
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
  res.status(201).json(successResponse('Response added successfully', result));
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
  res.json(successResponse('Response updated successfully', result));
});

/**
 * Delete response to review
 * @route DELETE /api/shop/reviews/:reviewId/respond
 */
const deleteResponse = asyncHandler(async (req, res) => {
  const result = await reviewsService.deleteResponse(req.shop.id, req.params.reviewId);
  res.json(successResponse('Response deleted successfully', result));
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
  res.status(201).json(successResponse('Review reported successfully', result));
});

/**
 * Get reported reviews
 * @route GET /api/shop/reviews/reported
 */
const getReportedReviews = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReportedReviews(req.shop.id);
  res.json(successResponse('Reported reviews retrieved successfully', result));
});

/**
 * Get review analytics
 * @route GET /api/shop/reviews/analytics
 */
const getReviewAnalytics = asyncHandler(async (req, res) => {
  const result = await reviewsService.getReviewAnalytics(req.shop.id, req.query);
  res.json(successResponse('Review analytics retrieved successfully', result));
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
