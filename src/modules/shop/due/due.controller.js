/**
 * Shop Due Management Controller
 * ==============================
 * HTTP handlers for shop due/credit management
 */

const dueService = require('./due.service');
const { successResponse } = require('../../../utils/responseHandler');
const { asyncHandler } = require('../../../utils/asyncHandler');

/**
 * Get due dashboard statistics
 * GET /api/v1/shop/dues/dashboard
 */
const getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dueService.getDashboard(req.shop.id);
  successResponse(res, 200, 'Dashboard retrieved successfully', dashboard);
});

/**
 * Get all dues with filters
 * GET /api/v1/shop/dues
 */
const getDues = asyncHandler(async (req, res) => {
  const result = await dueService.getDues(req.shop.id, req.query);
  successResponse(res, 200, 'Dues retrieved successfully', result);
});

/**
 * Create a new due
 * POST /api/v1/shop/dues
 */
const createDue = asyncHandler(async (req, res) => {
  const due = await dueService.createDue(req.shop.id, req.body);
  successResponse(res, 201, 'Due created successfully', due);
});

/**
 * Get due details
 * GET /api/v1/shop/dues/:dueId
 */
const getDueDetails = asyncHandler(async (req, res) => {
  const due = await dueService.getDueDetails(req.shop.id, req.params.dueId);
  successResponse(res, 200, 'Due details retrieved successfully', due);
});

/**
 * Edit due (only pending)
 * PATCH /api/v1/shop/dues/:dueId
 */
const editDue = asyncHandler(async (req, res) => {
  const due = await dueService.editDue(req.shop.id, req.params.dueId, req.body);
  successResponse(res, 200, 'Due updated successfully', due);
});

/**
 * Cancel due
 * DELETE /api/v1/shop/dues/:dueId
 */
const cancelDue = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const due = await dueService.cancelDue(req.shop.id, req.params.dueId, reason);
  successResponse(res, 200, 'Due cancelled successfully', due);
});

/**
 * Record payment for due
 * POST /api/v1/shop/dues/:dueId/payments
 */
const recordPayment = asyncHandler(async (req, res) => {
  const due = await dueService.recordPayment(req.shop.id, req.params.dueId, req.body);
  successResponse(res, 200, 'Payment recorded successfully', due);
});

/**
 * Extend due date
 * PUT /api/v1/shop/dues/:dueId/extend
 */
const extendDueDate = asyncHandler(async (req, res) => {
  const due = await dueService.extendDueDate(req.shop.id, req.params.dueId, req.body);
  successResponse(res, 200, 'Due date extended successfully', due);
});

/**
 * Send payment reminder
 * POST /api/v1/shop/dues/:dueId/reminder
 */
const sendReminder = asyncHandler(async (req, res) => {
  const result = await dueService.sendReminder(req.shop.id, req.params.dueId, req.body.message);
  successResponse(res, 200, 'Reminder sent successfully', result);
});

/**
 * Get overdue dues
 * GET /api/v1/shop/dues/overdue
 */
const getOverdueDues = asyncHandler(async (req, res) => {
  const result = await dueService.getOverdueDues(req.shop.id, req.query);
  successResponse(res, 200, 'Overdue dues retrieved successfully', result);
});

/**
 * Record bulk payment for multiple dues
 * POST /api/v1/shop/dues/bulk-payment
 */
const recordBulkPayment = asyncHandler(async (req, res) => {
  const result = await dueService.recordBulkPayment(req.shop.id, req.body);
  successResponse(res, 200, 'Bulk payment processed', result);
});

module.exports = {
  getDashboard,
  getDues,
  createDue,
  getDueDetails,
  editDue,
  cancelDue,
  recordPayment,
  extendDueDate,
  sendReminder,
  getOverdueDues,
  recordBulkPayment
};
