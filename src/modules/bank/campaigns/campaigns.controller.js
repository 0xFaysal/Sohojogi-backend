/**
 * Bank Campaigns Controller
 * =========================
 * Handles HTTP requests for campaign management.
 */

const campaignsService = require("./campaigns.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

/**
 * Get all campaigns
 * GET /api/v1/bank/campaigns
 */
const getCampaigns = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const filters = {
        status: req.query.status,
        campaign_type: req.query.campaign_type,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
    };

    const result = await campaignsService.getCampaigns(bankId, filters);

    res.status(200).json(
        ApiResponse.success(result, "Campaigns retrieved successfully")
    );
});

/**
 * Get single campaign
 * GET /api/v1/bank/campaigns/:id
 */
const getCampaignById = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;

    const campaign = await campaignsService.getCampaignById(campaignId, bankId);

    res.status(200).json(
        ApiResponse.success({ campaign }, "Campaign retrieved successfully")
    );
});

/**
 * Get campaign recipients
 * GET /api/v1/bank/campaigns/:id/recipients
 */
const getCampaignRecipients = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;
    const filters = {
        delivery_status: req.query.delivery_status,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 50,
    };

    const result = await campaignsService.getCampaignRecipients(campaignId, bankId, filters);

    res.status(200).json(
        ApiResponse.success(result, "Campaign recipients retrieved successfully")
    );
});

/**
 * Create new campaign
 * POST /api/v1/bank/campaigns
 */
const createCampaign = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignData = req.body;

    const campaign = await campaignsService.createCampaign(bankId, campaignData);

    res.status(201).json(
        ApiResponse.created({ campaign }, "Campaign created successfully")
    );
});

/**
 * Update campaign
 * PUT /api/v1/bank/campaigns/:id
 */
const updateCampaign = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;
    const updateData = req.body;

    const campaign = await campaignsService.updateCampaign(campaignId, bankId, updateData);

    res.status(200).json(
        ApiResponse.success({ campaign }, "Campaign updated successfully")
    );
});

/**
 * Send campaign
 * POST /api/v1/bank/campaigns/:id/send
 */
const sendCampaign = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;

    const result = await campaignsService.sendCampaign(campaignId, bankId);

    res.status(200).json(
        ApiResponse.success(result, "Campaign sent successfully")
    );
});

/**
 * Delete campaign
 * DELETE /api/v1/bank/campaigns/:id
 */
const deleteCampaign = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;

    await campaignsService.deleteCampaign(campaignId, bankId);

    res.status(200).json(
        ApiResponse.success(null, "Campaign deleted successfully")
    );
});

/**
 * Relaunch a sent campaign (creates fresh copy and sends immediately)
 * POST /api/v1/bank/campaigns/:id/relaunch
 */
const relaunchCampaign = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const campaignId = req.params.id;

    const campaign = await campaignsService.relaunchCampaign(campaignId, bankId);

    res.status(201).json(
        ApiResponse.created({ campaign }, "Campaign relaunched and sent successfully")
    );
});

/**
 * Get campaign statistics
 * GET /api/v1/bank/campaigns/stats
 */
const getCampaignStats = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;

    const stats = await campaignsService.getCampaignStats(bankId);

    res.status(200).json(
        ApiResponse.success({ stats }, "Campaign statistics retrieved successfully")
    );
});

/**
 * Get audience preview based on filters
 * POST /api/v1/bank/campaigns/audience-preview
 */
const getAudiencePreview = asyncHandler(async (req, res) => {
    const bankId = req.bank.id;
    const targetAudience = req.body;

    const result = await campaignsService.getAudiencePreview(bankId, targetAudience);

    res.status(200).json(
        ApiResponse.success(result, "Audience preview retrieved successfully")
    );
});

module.exports = {
    getCampaigns,
    getCampaignById,
    getCampaignRecipients,
    createCampaign,
    updateCampaign,
    sendCampaign,
    relaunchCampaign,
    deleteCampaign,
    getCampaignStats,
    getAudiencePreview,
};
