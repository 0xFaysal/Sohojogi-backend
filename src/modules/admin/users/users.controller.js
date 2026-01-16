/**
 * Admin User Management Controller
 * =================================
 * HTTP handlers for admin user management endpoints
 * 
 * Features:
 * - A-USR-001: View Users [H]
 * - A-USR-002: User Details [H]
 * - A-USR-003: Create User [H]
 * - A-USR-004: Update User [M]
 * - A-USR-005: Reset Password [H]
 * - A-USR-006: Force Logout [M]
 * - A-USR-007: Delete User [L]
 * - A-USR-008: Verify NID [H]
 * - A-USR-009: Suspend User [H]
 * - A-USR-010: Unsuspend User [M]
 */

const usersService = require('./users.service');
const { successResponse, errorResponse } = require('../../../utils/response');

class AdminUserController {
  /**
   * A-USR-001: Get paginated list of users
   * GET /api/v1/admin/users
   */
  async getUsers(req, res) {
    try {
      const result = await usersService.getUsers(req.query);
      return successResponse(res, result, 'Users retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-002: Get detailed user information
   * GET /api/v1/admin/users/:userId
   */
  async getUserDetails(req, res) {
    try {
      const result = await usersService.getUserDetails(req.params.userId);
      return successResponse(res, result, 'User details retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-003: Create new user
   * POST /api/v1/admin/users
   */
  async createUser(req, res) {
    try {
      const result = await usersService.createUser(req.body, req.admin.id);
      return successResponse(res, result, 'User created successfully', 201);
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-004: Update user information
   * PUT /api/v1/admin/users/:userId
   */
  async updateUser(req, res) {
    try {
      const result = await usersService.updateUser(
        req.params.userId,
        req.body,
        req.admin.id
      );
      return successResponse(res, result, 'User updated successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-005: Reset user password
   * POST /api/v1/admin/users/:userId/reset-password
   */
  async resetUserPassword(req, res) {
    try {
      const { sendEmail = true } = req.body;
      const result = await usersService.resetUserPassword(
        req.params.userId,
        req.admin.id,
        sendEmail
      );
      return successResponse(res, result, 'Password reset successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-006: Force logout user
   * POST /api/v1/admin/users/:userId/force-logout
   */
  async forceLogout(req, res) {
    try {
      const result = await usersService.forceLogout(
        req.params.userId,
        req.admin.id
      );
      return successResponse(res, result, 'User logged out successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-007: Delete user (soft delete)
   * DELETE /api/v1/admin/users/:userId
   */
  async deleteUser(req, res) {
    try {
      const { reason } = req.body;
      const result = await usersService.deleteUser(
        req.params.userId,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'User deleted successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-008: Verify user NID
   * POST /api/v1/admin/users/:userId/verify-nid
   */
  async verifyNID(req, res) {
    try {
      const { verified, notes } = req.body;
      const result = await usersService.verifyNID(
        req.params.userId,
        verified,
        notes,
        req.admin.id
      );
      return successResponse(res, result, 'NID verification processed');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-009: Suspend user
   * POST /api/v1/admin/users/:userId/suspend
   */
  async suspendUser(req, res) {
    try {
      const { reason, durationDays = 0 } = req.body;
      const result = await usersService.suspendUser(
        req.params.userId,
        reason,
        durationDays,
        req.admin.id
      );
      return successResponse(res, result, 'User suspended successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-USR-010: Unsuspend user
   * POST /api/v1/admin/users/:userId/unsuspend
   */
  async unsuspendUser(req, res) {
    try {
      const result = await usersService.unsuspendUser(
        req.params.userId,
        req.admin.id
      );
      return successResponse(res, result, 'User unsuspended successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * Get user activity timeline
   * GET /api/v1/admin/users/:userId/activity
   */
  async getUserActivity(req, res) {
    try {
      const result = await usersService.getUserActivity(
        req.params.userId,
        req.query
      );
      return successResponse(res, result, 'User activity retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * Get user statistics for dashboard
   * GET /api/v1/admin/users/stats
   */
  async getUserStats(req, res) {
    try {
      const result = await usersService.getUserStats();
      return successResponse(res, result, 'User statistics retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }
}

module.exports = new AdminUserController();
