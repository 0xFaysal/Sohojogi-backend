/**
 * Admin Shop Management Controller
 * =================================
 * HTTP handlers for admin shop management endpoints
 * 
 * Features:
 * - A-SHP-001: View Shops [H]
 * - A-SHP-002: Shop Details [H]
 * - A-SHP-003: Edit Shop [M]
 * - A-SHP-004: Suspend Shop [H]
 * - A-SHP-005: Unsuspend Shop [M]
 * - A-SHP-006: Delete Shop [L]
 * - A-SHP-007: Shop Activity Log [M]
 * - A-SHP-008: Shop Statistics [H]
 */

const shopsService = require('./shops.service');
const { successResponse, errorResponse } = require('../../../utils/response');

class AdminShopController {
  /**
   * A-SHP-001: Get paginated list of shops
   * GET /api/v1/admin/shops/list
   */
  async getShops(req, res) {
    try {
      const result = await shopsService.getShops(req.query);
      return successResponse(res, result, 'Shops retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-008: Get shop statistics
   * GET /api/v1/admin/shops/stats
   */
  async getShopStats(req, res) {
    try {
      const result = await shopsService.getShopStats();
      return successResponse(res, result, 'Shop statistics retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-002: Get detailed shop information
   * GET /api/v1/admin/shops/:shopId/details
   */
  async getShopDetails(req, res) {
    try {
      const result = await shopsService.getShopDetails(req.params.shopId);
      return successResponse(res, result, 'Shop details retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-003: Update shop information
   * PUT /api/v1/admin/shops/:shopId
   */
  async updateShop(req, res) {
    try {
      const result = await shopsService.updateShop(
        req.params.shopId,
        req.body,
        req.admin.id
      );
      return successResponse(res, result, 'Shop updated successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-004: Suspend shop
   * POST /api/v1/admin/shops/:shopId/suspend
   */
  async suspendShop(req, res) {
    try {
      const { reason, durationDays = 0 } = req.body;
      const result = await shopsService.suspendShop(
        req.params.shopId,
        reason,
        durationDays,
        req.admin.id
      );
      return successResponse(res, result, 'Shop suspended successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-005: Unsuspend shop
   * POST /api/v1/admin/shops/:shopId/unsuspend
   */
  async unsuspendShop(req, res) {
    try {
      const result = await shopsService.unsuspendShop(
        req.params.shopId,
        req.admin.id
      );
      return successResponse(res, result, 'Shop unsuspended successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-006: Delete shop
   * DELETE /api/v1/admin/shops/:shopId
   */
  async deleteShop(req, res) {
    try {
      const { reason } = req.body;
      const result = await shopsService.deleteShop(
        req.params.shopId,
        reason,
        req.admin.id
      );
      return successResponse(res, result, 'Shop deleted successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * A-SHP-007: Get shop activity log
   * GET /api/v1/admin/shops/:shopId/activity
   */
  async getShopActivity(req, res) {
    try {
      const result = await shopsService.getShopActivity(
        req.params.shopId,
        req.query
      );
      return successResponse(res, result, 'Shop activity retrieved successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }

  /**
   * Force logout shop
   * POST /api/v1/admin/shops/:shopId/force-logout
   */
  async forceLogoutShop(req, res) {
    try {
      const result = await shopsService.forceLogoutShop(
        req.params.shopId,
        req.admin.id
      );
      return successResponse(res, result, 'Shop logged out successfully');
    } catch (error) {
      return errorResponse(res, error);
    }
  }
}

module.exports = new AdminShopController();
