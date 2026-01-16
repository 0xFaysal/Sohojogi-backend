/**
 * Common Feedback Controller
 * ==========================
 * HTTP request handlers for feedback functionality
 * USER, SHOP, BANK - Can submit feedback
 * ADMIN - Can view and manage all feedback
 */

const feedbackService = require('./feedback.service');
const { successResponse, errorResponse, createdResponse } = require('../../../utils/response');
const logger = require('../../../utils/logger');

class FeedbackController {
  /**
   * ==========================================
   * USER/SHOP/BANK ENDPOINTS
   * ==========================================
   */

  /**
   * Submit feedback
   * POST /api/v1/feedback
   */
  async submitFeedback(req, res) {
    try {
      const { type: submitterType, id: submitterId } = req.user;
      const feedbackData = req.body;

      // Admin cannot submit feedback
      if (submitterType === 'ADMIN') {
        return errorResponse(res, { 
          message: 'Admins cannot submit feedback', 
          statusCode: 403 
        });
      }

      const result = await feedbackService.submitFeedback(
        submitterType, submitterId, feedbackData
      );

      return createdResponse(res, result, 'Feedback submitted successfully');
    } catch (error) {
      logger.error('Controller - submitFeedback error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get own feedback history
   * GET /api/v1/feedback/my
   */
  async getOwnFeedback(req, res) {
    try {
      const { type: submitterType, id: submitterId } = req.user;
      const { page = 1, limit = 20 } = req.query;

      if (submitterType === 'ADMIN') {
        return errorResponse(res, { 
          message: 'Use admin endpoint for feedback list', 
          statusCode: 400 
        });
      }

      const offset = (parseInt(page) - 1) * parseInt(limit);

      const result = await feedbackService.getOwnFeedback(
        submitterType, submitterId, parseInt(limit), offset
      );

      return successResponse(res, {
        feedbacks: result.feedbacks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / parseInt(limit))
        }
      }, 'Feedback history retrieved');
    } catch (error) {
      logger.error('Controller - getOwnFeedback error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * ADMIN ENDPOINTS
   * ==========================================
   */

  /**
   * Get all feedback (Admin only)
   * GET /api/v1/feedback/admin
   */
  async getAllFeedback(req, res) {
    try {
      const { 
        category, 
        status, 
        rating, 
        submitterType,
        sortBy, 
        sortOrder,
        page = 1, 
        limit = 20 
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);

      const result = await feedbackService.getAllFeedback(
        { category, status, rating, submitterType, sortBy, sortOrder },
        parseInt(limit),
        offset
      );

      return successResponse(res, {
        feedbacks: result.feedbacks,
        stats: result.stats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / parseInt(limit))
        }
      }, 'All feedback retrieved');
    } catch (error) {
      logger.error('Controller - getAllFeedback error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get feedback details (Admin only)
   * GET /api/v1/feedback/admin/:feedbackId
   */
  async getFeedbackDetails(req, res) {
    try {
      const { feedbackId } = req.params;

      const result = await feedbackService.getFeedbackDetails(parseInt(feedbackId));

      return successResponse(res, result, 'Feedback details retrieved');
    } catch (error) {
      logger.error('Controller - getFeedbackDetails error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Respond to feedback (Admin only)
   * POST /api/v1/feedback/admin/:feedbackId/respond
   */
  async respondToFeedback(req, res) {
    try {
      const { id: adminId } = req.user;
      const { feedbackId } = req.params;
      const responseData = req.body;

      const result = await feedbackService.respondToFeedback(
        adminId, parseInt(feedbackId), responseData
      );

      return successResponse(res, result, 'Feedback responded successfully');
    } catch (error) {
      logger.error('Controller - respondToFeedback error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Delete feedback (Admin only)
   * DELETE /api/v1/feedback/admin/:feedbackId
   */
  async deleteFeedback(req, res) {
    try {
      const { feedbackId } = req.params;

      const result = await feedbackService.deleteFeedback(parseInt(feedbackId));

      return successResponse(res, result, 'Feedback deleted successfully');
    } catch (error) {
      logger.error('Controller - deleteFeedback error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get feedback statistics (Admin only)
   * GET /api/v1/feedback/admin/stats
   */
  async getFeedbackStats(req, res) {
    try {
      const stats = await feedbackService.getFeedbackStats();

      return successResponse(res, { stats }, 'Feedback statistics retrieved');
    } catch (error) {
      logger.error('Controller - getFeedbackStats error:', error);
      return errorResponse(res, error);
    }
  }
}

module.exports = new FeedbackController();
