/**
 * Admin Dispute Management Controller
 * ====================================
 * HTTP handlers for admin dispute management endpoints
 */

const disputesService = require('./disputes.service');
const { successResponse, errorResponse } = require('../../../utils/response');

class AdminDisputeController {
  /**
   * A-DSP-001: Get paginated list of disputes
   * GET /api/v1/admin/disputes
   */
  async getDisputes(req, res) {
    try {
      const result = await disputesService.getDisputes(req.query);
      return successResponse(res, result, 'Disputes retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-009: Get dispute statistics
   * GET /api/v1/admin/disputes/stats
   */
  async getDisputeStats(req, res) {
    try {
      const result = await disputesService.getDisputeStats();
      return successResponse(res, result, 'Dispute statistics retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * Get available admins for assignment
   * GET /api/v1/admin/disputes/admins
   */
  async getAvailableAdmins(req, res) {
    try {
      const result = await disputesService.getAvailableAdmins();
      return successResponse(res, result, 'Available admins retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-002: Get detailed dispute information
   * GET /api/v1/admin/disputes/:disputeId
   */
  async getDisputeDetails(req, res) {
    try {
      const result = await disputesService.getDisputeDetails(req.params.disputeId);
      return successResponse(res, result, 'Dispute details retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-003: Assign dispute to admin
   * POST /api/v1/admin/disputes/:disputeId/assign
   */
  async assignDispute(req, res) {
    try {
      const { assignToAdminId } = req.body;
      const result = await disputesService.assignDispute(
        req.params.disputeId,
        assignToAdminId,
        req.admin.id
      );
      return successResponse(res, result, 'Dispute assigned successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-004: Update dispute priority
   * PATCH /api/v1/admin/disputes/:disputeId/priority
   */
  async updatePriority(req, res) {
    try {
      const { priority } = req.body;
      const result = await disputesService.updatePriority(
        req.params.disputeId,
        priority,
        req.admin.id
      );
      return successResponse(res, result, 'Priority updated successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-005: Add internal note
   * POST /api/v1/admin/disputes/:disputeId/notes
   */
  async addInternalNote(req, res) {
    try {
      const { message } = req.body;
      const result = await disputesService.addInternalNote(
        req.params.disputeId,
        message,
        req.admin.id
      );
      return successResponse(res, result, 'Internal note added successfully', 201);
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-006: Add message
   * POST /api/v1/admin/disputes/:disputeId/messages
   */
  async addMessage(req, res) {
    try {
      const { message, attachments } = req.body;
      const result = await disputesService.addMessage(
        req.params.disputeId,
        message,
        attachments,
        req.admin.id
      );
      return successResponse(res, result, 'Message added successfully', 201);
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-007: Resolve dispute
   * POST /api/v1/admin/disputes/:disputeId/resolve
   */
  async resolveDispute(req, res) {
    try {
      const { resolution, notes, adjustments } = req.body;
      const result = await disputesService.resolveDispute(
        req.params.disputeId,
        resolution,
        notes,
        adjustments,
        req.admin.id
      );
      return successResponse(res, result, 'Dispute resolved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-DSP-008: Escalate dispute
   * POST /api/v1/admin/disputes/:disputeId/escalate
   */
  async escalateDispute(req, res) {
    try {
      const { reason } = req.body;
      const result = await disputesService.escalateDispute(
        req.params.disputeId,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'Dispute escalated successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }
}

module.exports = new AdminDisputeController();
