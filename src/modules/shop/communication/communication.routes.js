/**
 * Shop Communication Routes
 * ==========================
 * API routes for shop communication operations
 * 
 * Base path: /api/shop/communication
 * 
 * Note: Chat functionality is available via common /api/v1/chat routes
 */

const express = require('express');
const router = express.Router();
const communicationController = require('./communication.controller');
const communicationValidation = require('./communication.validation');
const validate = require('../../../middlewares/validate');
const { authenticateShop } = require('../../../middlewares/shopAuth');
const { generalLimiter, strictLimiter } = require('../../../middlewares/rateLimiter');
const {
    requireFeature,
    checkUsageLimit,
} = require("../../../middlewares/tierMiddleware");

// All routes require shop authentication
router.use(authenticateShop);

// ================================================
// Message Templates (S-COM-007)
// ================================================

/**
 * @route   GET /api/shop/communication/templates
 * @desc    Get all message templates (shop & system)
 * @access  Shop (authenticated)
 * @feature S-COM-007
 */
router.get(
    "/templates",
    generalLimiter,
    communicationController.getMessageTemplates
);

/**
 * @route   POST /api/shop/communication/templates
 * @desc    Create custom message template
 * @access  Shop (authenticated)
 * @feature S-COM-007
 */
router.post(
    "/templates",
    generalLimiter,
    validate(communicationValidation.createMessageTemplate),
    communicationController.createMessageTemplate
);

/**
 * @route   PUT /api/shop/communication/templates/:templateId
 * @desc    Update message template
 * @access  Shop (authenticated)
 * @feature S-COM-007
 */
router.put(
    "/templates/:templateId",
    generalLimiter,
    validate(communicationValidation.updateMessageTemplate),
    communicationController.updateMessageTemplate
);

/**
 * @route   DELETE /api/shop/communication/templates/:templateId
 * @desc    Delete message template
 * @access  Shop (authenticated)
 * @feature S-COM-007
 */
router.delete(
    "/templates/:templateId",
    generalLimiter,
    validate(communicationValidation.templateIdParam),
    communicationController.deleteMessageTemplate
);

// ================================================
// Auto Reminders (S-COM-005)
// ================================================

/**
 * @route   GET /api/shop/communication/reminders/settings
 * @desc    Get auto reminder settings
 * @access  Shop (authenticated)
 * @feature S-COM-005
 */
router.get(
    "/reminders/settings",
    generalLimiter,
    communicationController.getReminderSettings
);

/**
 * @route   PUT /api/shop/communication/reminders/settings
 * @desc    Update auto reminder settings
 * @access  Shop (authenticated) - PRO+ for auto reminders
 * @feature S-COM-005
 */
router.put(
    "/reminders/settings",
    generalLimiter,
    requireFeature("auto_reminders"), // PRO+ feature for auto reminders
    validate(communicationValidation.updateReminderSettings),
    communicationController.updateReminderSettings
);

/**
 * @route   POST /api/shop/communication/reminders/send
 * @desc    Send manual reminder to customer
 * @access  Shop (authenticated)
 * @feature S-COM-005
 */
router.post(
    "/reminders/send",
    strictLimiter,
    validate(communicationValidation.sendCustomerReminder),
    communicationController.sendCustomerReminder
);

// ================================================
// Bulk SMS (S-COM-004) - PRO+ Feature
// ================================================

/**
 * @route   POST /api/shop/communication/bulk-sms
 * @desc    Send bulk SMS to customers
 * @access  Shop (authenticated) - PRO/ENTERPRISE only
 * @feature S-COM-004
 */
router.post(
    "/bulk-sms",
    strictLimiter,
    requireFeature("bulk_sms"), // PRO+ feature
    checkUsageLimit("sms_per_month"), // Check SMS quota
    validate(communicationValidation.sendBulkSMS),
    communicationController.sendBulkSMS
);

/**
 * @route   GET /api/shop/communication/bulk-sms/history
 * @desc    Get bulk SMS send history
 * @access  Shop (authenticated) - PRO/ENTERPRISE only
 * @feature S-COM-004
 */
router.get(
    "/bulk-sms/history",
    generalLimiter,
    requireFeature("bulk_sms"), // PRO+ feature
    validate(communicationValidation.bulkSMSHistoryQuery),
    communicationController.getBulkSMSHistory
);

module.exports = router;
