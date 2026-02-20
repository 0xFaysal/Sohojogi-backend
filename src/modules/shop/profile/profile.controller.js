/**
 * Shop Profile Controller
 * =======================
 * HTTP request handlers for shop profile management
 *
 * Features:
 * - S-ACC-002: Profile Management
 * - S-ACC-003: Logo/Photos
 * - S-ACC-004: Business Hours
 * - S-ACC-007: Contact Info
 * - S-ACC-008: Bank Details
 * - S-ACC-009: Subscription Management
 */

const profileService = require("./profile.service");
const {successResponse} = require("../../../utils/response");
const {asyncHandler} = require("../../../utils/asyncHandler");

/**
 * Get shop profile
 * GET /api/v1/shop/profile
 */
const getProfile = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const profile = await profileService.getProfile(shopId);

    return successResponse(res, profile, "Shop profile retrieved successfully");
});

/**
 * Update shop profile
 * PATCH /api/v1/shop/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.updateProfile(shopId, req.body);

    return successResponse(res, result, "Profile updated successfully");
});

/**
 * Update shop logo
 * POST /api/v1/shop/profile/logo
 */
const updateLogo = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;

    // Accept direct Cloudinary URL from JSON body OR file from multer
    const logoPath =
        req.body?.shop_logo_url ||
        (req.file && (req.file.cloudinaryUrl || req.file.path));

    if (!logoPath) {
        return res.status(400).json({
            success: false,
            message: "Logo file is required",
        });
    }

    const result = await profileService.updateLogo(shopId, logoPath);

    return successResponse(res, result, "Logo updated successfully");
};);

/**
 * Remove shop logo
 * DELETE /api/v1/shop/profile/logo
 */
const removeLogo = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.removeLogo(shopId);

    return successResponse(res, result, "Logo removed successfully");
});

/**
 * Get shop settings
 * GET /api/v1/shop/profile/settings
 */
const getSettings = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const profile = await profileService.getProfile(shopId);

    return successResponse(
        res,
        profile.settings,
        "Settings retrieved successfully",
    );
});

/**
 * Update shop settings
 * PUT /api/v1/shop/profile/settings
 */
const updateSettings = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.updateSettings(shopId, req.body);

    return successResponse(res, result, "Settings updated successfully");
});

/**
 * Get working hours
 * GET /api/v1/shop/profile/hours
 */
const getWorkingHours = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const hours = await profileService.getWorkingHours(shopId);

    return successResponse(res, hours, "Working hours retrieved successfully");
});

/**
 * Update working hours
 * PUT /api/v1/shop/profile/hours
 */
const updateWorkingHours = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.updateWorkingHours(
        shopId,
        req.body.hours,
    );

    return successResponse(res, result, "Working hours updated successfully");
});

/**
 * Get bank accounts
 * GET /api/v1/shop/profile/bank-accounts
 */
const getBankAccounts = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const accounts = await profileService.getBankAccounts(shopId);

    return successResponse(
        res,
        accounts,
        "Bank accounts retrieved successfully",
    );
});

/**
 * Add bank account
 * POST /api/v1/shop/profile/bank-accounts
 */
const addBankAccount = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.addBankAccount(shopId, req.body);

    return successResponse(res, result, "Bank account added successfully", 201);
});

/**
 * Update bank account
 * PUT /api/v1/shop/profile/bank-accounts/:accountId
 */
const updateBankAccount = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {accountId} = req.params;
    const result = await profileService.updateBankAccount(
        shopId,
        accountId,
        req.body,
    );

    return successResponse(res, result, "Bank account updated successfully");
});

/**
 * Delete bank account
 * DELETE /api/v1/shop/profile/bank-accounts/:accountId
 */
const deleteBankAccount = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {accountId} = req.params;
    const result = await profileService.deleteBankAccount(shopId, accountId);

    return successResponse(res, result, "Bank account deleted successfully");
});

/**
 * Set primary bank account
 * PATCH /api/v1/shop/profile/bank-accounts/:accountId/primary
 */
const setPrimaryBankAccount = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const {accountId} = req.params;
    const result = await profileService.setPrimaryBankAccount(
        shopId,
        accountId,
    );

    return successResponse(
        res,
        result,
        "Primary bank account set successfully",
    );
});

/**
 * Get subscription
 * GET /api/v1/shop/profile/subscription
 */
const getSubscription = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const subscription = await profileService.getSubscription(shopId);

    return successResponse(
        res,
        subscription,
        "Subscription retrieved successfully",
    );
});

/**
 * Get subscription plans
 * GET /api/v1/shop/profile/subscription/plans
 */
const getSubscriptionPlans = asyncHandler(async (req, res) => {
    const plans = await profileService.getSubscriptionPlans();

    return successResponse(
        res,
        plans,
        "Subscription plans retrieved successfully",
    );
});

/**
 * Get shop types/categories
 * GET /api/v1/shop/profile/types
 */
const getShopTypes = asyncHandler(async (req, res) => {
    const types = await profileService.getShopTypes();

    return successResponse(res, types, "Shop types retrieved successfully");
});

/**
 * Update shop address
 * PUT /api/v1/shop/profile/address
 */
const updateAddress = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const result = await profileService.updateAddress(shopId, req.body);

    return successResponse(res, result, "Address updated successfully");
});

/**
 * Get shop documents
 * GET /api/v1/shop/profile/documents
 */
const getDocuments = asyncHandler(async (req, res) => {
    const shopId = req.shop.id;
    const documents = await profileService.getDocuments(shopId);

    return successResponse(res, documents, "Documents retrieved successfully");
});

module.exports = {
    getProfile,
    updateProfile,
    updateLogo,
    removeLogo,
    getSettings,
    updateSettings,
    getWorkingHours,
    updateWorkingHours,
    getBankAccounts,
    addBankAccount,
    updateBankAccount,
    deleteBankAccount,
    setPrimaryBankAccount,
    getSubscription,
    getSubscriptionPlans,
    getShopTypes,
    updateAddress,
    getDocuments,
};
