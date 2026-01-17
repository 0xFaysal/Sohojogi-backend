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
  res.json(successResponse('Templates retrieved successfully', result));
});

/**
 * Create message template
 * @route POST /api/shop/communication/templates
 */
const createMessageTemplate = asyncHandler(async (req, res) => {
  const result = await communicationService.createMessageTemplate(req.shop.id, req.body);
  res.status(201).json(successResponse('Template created successfully', result));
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
  res.json(successResponse('Template updated successfully', result));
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
  res.json(successResponse('Template deleted successfully', result));
});

/**
 * Get reminder settings
 * @route GET /api/shop/communication/reminders/settings
 */
const getReminderSettings = asyncHandler(async (req, res) => {
  const result = await communicationService.getReminderSettings(req.shop.id);
  res.json(successResponse('Reminder settings retrieved successfully', result));
});

/**
 * Update reminder settings
 * @route PUT /api/shop/communication/reminders/settings
 */
const updateReminderSettings = asyncHandler(async (req, res) => {
  const result = await communicationService.updateReminderSettings(req.shop.id, req.body);
  res.json(successResponse('Reminder settings updated successfully', result));
});

/**
 * Send bulk SMS
 * @route POST /api/shop/communication/bulk-sms
 */
const sendBulkSMS = asyncHandler(async (req, res) => {
  const result = await communicationService.sendBulkSMS(req.shop.id, req.body);
  res.status(201).json(successResponse('Bulk SMS queued successfully', result));
});

/**
 * Get bulk SMS history
 * @route GET /api/shop/communication/bulk-sms/history
 */
const getBulkSMSHistory = asyncHandler(async (req, res) => {
  const result = await communicationService.getBulkSMSHistory(req.shop.id, req.query);
  res.json(successResponse('Bulk SMS history retrieved successfully', result));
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
  res.status(201).json(successResponse('Reminder sent successfully', result));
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
