/**
 * Admin Communication Controller
 * ===============================
 * HTTP request handlers for admin communication endpoints
 *
 * Features:
 * - A-COM-005: Broadcast Notification
 * - A-COM-006: Targeted Notification
 * - A-COM-007: Email All Users
 * - A-COM-008: SMS Blast
 * - A-COM-011: View Message History
 * - A-COM-012: Create Announcement
 */

const communicationService = require("./communication.service");
const { asyncHandler } = require("../../../utils/asyncHandler");

/**
 * A-COM-005: Send broadcast notification
 * @route POST /api/v1/admin/communication/broadcast
 */
const sendBroadcast = asyncHandler(async (req, res) => {
  const result = await communicationService.sendBroadcastNotification(
    req.body,
    req.admin.id
  );

  res.status(201).json({
    success: true,
    ...result,
  });
});

/**
 * A-COM-006: Send targeted notification
 * @route POST /api/v1/admin/communication/targeted
 */
const sendTargeted = asyncHandler(async (req, res) => {
  const result = await communicationService.sendTargetedNotification(
    req.body,
    req.admin.id
  );

  res.status(201).json({
    success: true,
    ...result,
  });
});

/**
 * A-COM-007: Send mass email
 * @route POST /api/v1/admin/communication/email
 */
const sendMassEmail = asyncHandler(async (req, res) => {
  const result = await communicationService.sendMassEmail(req.body, req.admin.id);

  res.status(201).json({
    success: true,
    ...result,
  });
});

/**
 * A-COM-008: Send SMS blast
 * @route POST /api/v1/admin/communication/sms
 */
const sendSMSBlast = asyncHandler(async (req, res) => {
  const result = await communicationService.sendSMSBlast(req.body, req.admin.id);

  res.status(201).json({
    success: true,
    ...result,
  });
});

/**
 * A-COM-011: Get message history
 * @route GET /api/v1/admin/communication/messages
 */
const getMessageHistory = asyncHandler(async (req, res) => {
  const result = await communicationService.getMessageHistory(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Get all conversations (admin view)
 * @route GET /api/v1/admin/communication/conversations
 */
const getAllConversations = asyncHandler(async (req, res) => {
  const result = await communicationService.getAllConversations(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * A-COM-012: Create announcement
 * @route POST /api/v1/admin/communication/announcements
 */
const createAnnouncement = asyncHandler(async (req, res) => {
  const result = await communicationService.createAnnouncement(
    req.body,
    req.admin.id
  );

  res.status(201).json({
    success: true,
    ...result,
  });
});

/**
 * Get all announcements
 * @route GET /api/v1/admin/communication/announcements
 */
const getAnnouncements = asyncHandler(async (req, res) => {
  const result = await communicationService.getAnnouncements(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Update announcement
 * @route PUT /api/v1/admin/communication/announcements/:id
 */
const updateAnnouncement = asyncHandler(async (req, res) => {
  const result = await communicationService.updateAnnouncement(
    parseInt(req.params.id),
    req.body,
    req.admin.id
  );

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Delete announcement
 * @route DELETE /api/v1/admin/communication/announcements/:id
 */
const deleteAnnouncement = asyncHandler(async (req, res) => {
  const result = await communicationService.deleteAnnouncement(
    parseInt(req.params.id),
    req.admin.id
  );

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Get broadcast history
 * @route GET /api/v1/admin/communication/broadcast/history
 */
const getBroadcastHistory = asyncHandler(async (req, res) => {
  const result = await communicationService.getBroadcastHistory(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Get email campaigns
 * @route GET /api/v1/admin/communication/email/campaigns
 */
const getEmailCampaigns = asyncHandler(async (req, res) => {
  const result = await communicationService.getEmailCampaigns(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

/**
 * Get SMS campaigns
 * @route GET /api/v1/admin/communication/sms/campaigns
 */
const getSMSCampaigns = asyncHandler(async (req, res) => {
  const result = await communicationService.getSMSCampaigns(req.query);

  res.status(200).json({
    success: true,
    ...result,
  });
});

module.exports = {
  sendBroadcast,
  sendTargeted,
  sendMassEmail,
  sendSMSBlast,
  getMessageHistory,
  getAllConversations,
  createAnnouncement,
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
  getBroadcastHistory,
  getEmailCampaigns,
  getSMSCampaigns,
};
