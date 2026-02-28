/**
 * Bank Campaigns Routes
 * =====================
 * Endpoints for campaign management.
 * All routes require bank authentication.
 */

const express = require("express");
const router = express.Router();
const campaignsController = require("./campaigns.controller");
const campaignsValidation = require("./campaigns.validation");
const validate = require("../../../middlewares/validate");
const {generalLimiter} = require("../../../middlewares/rateLimiter");

/**
 * @route   GET /api/v1/bank/campaigns/stats
 * @desc    Get campaign statistics
 * @access  Bank (authenticated)
 */
router.get(
    "/stats",
    generalLimiter,
    campaignsController.getCampaignStats
);

/**
 * @route   GET /api/v1/bank/campaigns
 * @desc    Get all campaigns
 * @access  Bank (authenticated)
 */
router.get(
    "/",
    generalLimiter,
    validate(campaignsValidation.getCampaigns),
    campaignsController.getCampaigns
);

/**
 * @route   GET /api/v1/bank/campaigns/:id
 * @desc    Get single campaign
 * @access  Bank (authenticated)
 */
router.get(
    "/:id",
    generalLimiter,
    validate(campaignsValidation.campaignIdParam),
    campaignsController.getCampaignById
);

/**
 * @route   GET /api/v1/bank/campaigns/:id/recipients
 * @desc    Get campaign recipients
 * @access  Bank (authenticated)
 */
router.get(
    "/:id/recipients",
    generalLimiter,
    validate(campaignsValidation.getCampaignRecipients),
    campaignsController.getCampaignRecipients
);

/**
 * @route   POST /api/v1/bank/campaigns/audience-preview
 * @desc    Get audience count preview
 * @access  Bank (authenticated)
 */
router.post(
    "/audience-preview",
    generalLimiter,
    validate(campaignsValidation.audiencePreview),
    campaignsController.getAudiencePreview
);

/**
 * @route   POST /api/v1/bank/campaigns
 * @desc    Create new campaign
 * @access  Bank (authenticated)
 */
router.post(
    "/",
    generalLimiter,
    validate(campaignsValidation.createCampaign),
    campaignsController.createCampaign
);

/**
 * @route   PUT /api/v1/bank/campaigns/:id
 * @desc    Update campaign
 * @access  Bank (authenticated)
 */
router.put(
    "/:id",
    generalLimiter,
    validate(campaignsValidation.updateCampaign),
    campaignsController.updateCampaign
);

/**
 * @route   POST /api/v1/bank/campaigns/:id/send
 * @desc    Send campaign
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/send",
    generalLimiter,
    validate(campaignsValidation.campaignIdParam),
    campaignsController.sendCampaign
);

/**
 * @route   POST /api/v1/bank/campaigns/:id/relaunch
 * @desc    Relaunch a sent campaign as a fresh copy
 * @access  Bank (authenticated)
 */
router.post(
    "/:id/relaunch",
    generalLimiter,
    validate(campaignsValidation.campaignIdParam),
    campaignsController.relaunchCampaign
);

/**
 * @route   DELETE /api/v1/bank/campaigns/:id
 * @desc    Delete campaign
 * @access  Bank (authenticated)
 */
router.delete(
    "/:id",
    generalLimiter,
    validate(campaignsValidation.campaignIdParam),
    campaignsController.deleteCampaign
);

module.exports = router;
