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
  successResponse(res, dashboard, 'Dashboard retrieved successfully');
});

/**
 * Get all dues with filters
 * GET /api/v1/shop/dues
 */
const getDues = asyncHandler(async (req, res) => {
  const result = await dueService.getDues(req.shop.id, req.query);
  successResponse(res, result, 'Dues retrieved successfully');
});

/**
 * Create a new due
 * POST /api/v1/shop/dues
 */
const createDue = asyncHandler(async (req, res) => {
  const due = await dueService.createDue(req.shop.id, req.body);
  successResponse(res, due, 'Due created successfully', 201);
});

/**
 * Get due details
 * GET /api/v1/shop/dues/:dueId
 */
const getDueDetails = asyncHandler(async (req, res) => {
  const due = await dueService.getDueDetails(req.shop.id, req.params.dueId);
  successResponse(res, due, 'Due details retrieved successfully');
});

/**
 * Edit due (only pending)
 * PATCH /api/v1/shop/dues/:dueId
 */
const editDue = asyncHandler(async (req, res) => {
  const due = await dueService.editDue(req.shop.id, req.params.dueId, req.body);
  successResponse(res, due, 'Due updated successfully');
});

/**
 * Cancel due
 * DELETE /api/v1/shop/dues/:dueId
 */
const cancelDue = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const due = await dueService.cancelDue(req.shop.id, req.params.dueId, reason);
  successResponse(res, due, 'Due cancelled successfully');
});

/**
 * Record payment for due
 * POST /api/v1/shop/dues/:dueId/payments
 */
const recordPayment = asyncHandler(async (req, res) => {
  const due = await dueService.recordPayment(req.shop.id, req.params.dueId, req.body);
  successResponse(res, due, 'Payment recorded successfully');
});

/**
 * Extend due date
 * PUT /api/v1/shop/dues/:dueId/extend
 */
const extendDueDate = asyncHandler(async (req, res) => {
  const due = await dueService.extendDueDate(req.shop.id, req.params.dueId, req.body);
  successResponse(res, due, 'Due date extended successfully');
});

/**
 * Send payment reminder
 * POST /api/v1/shop/dues/:dueId/reminder
 */
const sendReminder = asyncHandler(async (req, res) => {
  const result = await dueService.sendReminder(req.shop.id, req.params.dueId, req.body.message);
  successResponse(res, result, 'Reminder sent successfully');
});

/**
 * Get overdue dues
 * GET /api/v1/shop/dues/overdue
 */
const getOverdueDues = asyncHandler(async (req, res) => {
  const result = await dueService.getOverdueDues(req.shop.id, req.query);
  successResponse(res, result, 'Overdue dues retrieved successfully');
});

/**
 * Record bulk payment for multiple dues
 * POST /api/v1/shop/dues/bulk-payment
 */
const recordBulkPayment = asyncHandler(async (req, res) => {
  const result = await dueService.recordBulkPayment(req.shop.id, req.body);
  successResponse(res, result, 'Bulk payment processed');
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
