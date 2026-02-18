/**
 * Shop Communication Controller
 * ==============================
 * HTTP request handlers for shop communication features
 */

const communicationService = require('./communication.service');
const { asyncHandler } = require('../../../utils/asyncHandler');
const { successResponse } = require('../../../utils/response');

/**
 * Get message templates
 * @route GET /api/shop/communication/templates
 */
const getMessageTemplates = asyncHandler(async (req, res) => {
  const result = await communicationService.getMessageTemplates(req.shop.id);
  successResponse(res, result, 'Templates retrieved successfully');
});

/**
 * Create message template
 * @route POST /api/shop/communication/templates
 */
const createMessageTemplate = asyncHandler(async (req, res) => {
  const result = await communicationService.createMessageTemplate(req.shop.id, req.body);
  successResponse(res, result, 'Template created successfully', 201);
});

/**
 * Update message template
 * @route PUT /api/shop/communication/templates/:templateId
 */
const updateMessageTemplate = asyncHandler(async (req, res) => {
  const result = await communicationService.updateMessageTemplate(
    req.shop.id,
    req.params.templateId,
    req.body
  );
  successResponse(res, result, 'Template updated successfully');
});

/**
 * Delete message template
 * @route DELETE /api/shop/communication/templates/:templateId
 */
const deleteMessageTemplate = asyncHandler(async (req, res) => {
  const result = await communicationService.deleteMessageTemplate(
    req.shop.id,
    req.params.templateId
  );
  successResponse(res, result, 'Template deleted successfully');
});

/**
 * Get reminder settings
 * @route GET /api/shop/communication/reminders/settings
 */
const getReminderSettings = asyncHandler(async (req, res) => {
  const result = await communicationService.getReminderSettings(req.shop.id);
  successResponse(res, result, 'Reminder settings retrieved successfully');
});

/**
 * Update reminder settings
 * @route PUT /api/shop/communication/reminders/settings
 */
const updateReminderSettings = asyncHandler(async (req, res) => {
  const result = await communicationService.updateReminderSettings(req.shop.id, req.body);
  successResponse(res, result, 'Reminder settings updated successfully');
});

/**
 * Send bulk SMS
 * @route POST /api/shop/communication/bulk-sms
 */
const sendBulkSMS = asyncHandler(async (req, res) => {
  const result = await communicationService.sendBulkSMS(req.shop.id, req.body);
  successResponse(res, result, 'Bulk SMS queued successfully', 201);
});

/**
 * Get bulk SMS history
 * @route GET /api/shop/communication/bulk-sms/history
 */
const getBulkSMSHistory = asyncHandler(async (req, res) => {
  const result = await communicationService.getBulkSMSHistory(req.shop.id, req.query);
  successResponse(res, result, 'Bulk SMS history retrieved successfully');
});

/**
 * Send reminder to customer
 * @route POST /api/shop/communication/reminders/send
 */
const sendCustomerReminder = asyncHandler(async (req, res) => {
  const { customer_id, ...reminderData } = req.body;
  const result = await communicationService.sendCustomerReminder(
    req.shop.id,
    customer_id,
    reminderData
  );
  successResponse(res, result, 'Reminder sent successfully', 201);
});

module.exports = {
  getMessageTemplates,
  createMessageTemplate,
  updateMessageTemplate,
  deleteMessageTemplate,
  getReminderSettings,
  updateReminderSettings,
  sendBulkSMS,
  getBulkSMSHistory,
  sendCustomerReminder
};
