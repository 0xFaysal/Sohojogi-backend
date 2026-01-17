/**
 * Admin Content & App Management Controller
 * ==========================================
 * HTTP handlers for content and app management
 *
 * Features:
 * - A-APP-001: Manage FAQ
 * - A-APP-002: Manage Help Articles
 * - A-APP-003: Terms & Conditions
 * - A-APP-004: Privacy Policy
 * - A-APP-005: App Banner Management
 * - A-APP-006: Shop Categories
 * - A-APP-007: Area/Location Data
 * - A-APP-008: Push Notification Config
 * - A-APP-009: Feature Flags
 */

const appService = require("./app.service");
const { asyncHandler } = require("../../../utils/asyncHandler");

/**
 * ==========================================
 * FAQ MANAGEMENT (A-APP-001)
 * ==========================================
 */

exports.getFAQs = asyncHandler(async (req, res) => {
  const result = await appService.getFAQs(req.query);
  res.json({ success: true, ...result });
});

exports.getFAQById = asyncHandler(async (req, res) => {
  const result = await appService.getFAQById(req.params.faqId);
  res.json({ success: true, ...result });
});

exports.createFAQ = asyncHandler(async (req, res) => {
  const result = await appService.createFAQ(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateFAQ = asyncHandler(async (req, res) => {
  const result = await appService.updateFAQ(req.params.faqId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

exports.deleteFAQ = asyncHandler(async (req, res) => {
  const result = await appService.deleteFAQ(req.params.faqId, req.admin.id);
  res.json({ success: true, ...result });
});

exports.reorderFAQs = asyncHandler(async (req, res) => {
  const result = await appService.reorderFAQs(req.body.faq_orders, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * HELP ARTICLES (A-APP-002)
 * ==========================================
 */

exports.getHelpArticles = asyncHandler(async (req, res) => {
  const result = await appService.getHelpArticles(req.query);
  res.json({ success: true, ...result });
});

exports.createHelpArticle = asyncHandler(async (req, res) => {
  const result = await appService.createHelpArticle(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateHelpArticle = asyncHandler(async (req, res) => {
  const result = await appService.updateHelpArticle(req.params.articleId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

exports.deleteHelpArticle = asyncHandler(async (req, res) => {
  const result = await appService.deleteHelpArticle(req.params.articleId, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * LEGAL DOCUMENTS (A-APP-003 & A-APP-004)
 * ==========================================
 */

exports.getLegalDocument = asyncHandler(async (req, res) => {
  const result = await appService.getLegalDocument(req.params.documentType);
  res.json({ success: true, ...result });
});

exports.updateLegalDocument = asyncHandler(async (req, res) => {
  const result = await appService.updateLegalDocument(
    req.params.documentType,
    req.body,
    req.admin.id
  );
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * BANNERS (A-APP-005)
 * ==========================================
 */

exports.getBanners = asyncHandler(async (req, res) => {
  const result = await appService.getBanners(req.query);
  res.json({ success: true, ...result });
});

exports.createBanner = asyncHandler(async (req, res) => {
  const result = await appService.createBanner(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateBanner = asyncHandler(async (req, res) => {
  const result = await appService.updateBanner(req.params.bannerId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

exports.deleteBanner = asyncHandler(async (req, res) => {
  const result = await appService.deleteBanner(req.params.bannerId, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * SHOP TYPES/CATEGORIES (A-APP-006)
 * ==========================================
 */

exports.getShopTypes = asyncHandler(async (req, res) => {
  const result = await appService.getShopTypes(req.query);
  res.json({ success: true, ...result });
});

exports.createShopType = asyncHandler(async (req, res) => {
  const result = await appService.createShopType(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateShopType = asyncHandler(async (req, res) => {
  const result = await appService.updateShopType(req.params.shopTypeId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

exports.deleteShopType = asyncHandler(async (req, res) => {
  const result = await appService.deleteShopType(req.params.shopTypeId, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * LOCATION DATA (A-APP-007)
 * ==========================================
 */

exports.getDivisions = asyncHandler(async (req, res) => {
  const result = await appService.getDivisions(req.query);
  res.json({ success: true, ...result });
});

exports.getDistricts = asyncHandler(async (req, res) => {
  const result = await appService.getDistricts(req.query);
  res.json({ success: true, ...result });
});

exports.getThanas = asyncHandler(async (req, res) => {
  const result = await appService.getThanas(req.query);
  res.json({ success: true, ...result });
});

exports.createDivision = asyncHandler(async (req, res) => {
  const result = await appService.createDivision(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.createDistrict = asyncHandler(async (req, res) => {
  const result = await appService.createDistrict(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.createThana = asyncHandler(async (req, res) => {
  const result = await appService.createThana(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateLocation = asyncHandler(async (req, res) => {
  const { locationType, locationId } = req.params;
  const result = await appService.updateLocation(locationType, locationId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * PUSH NOTIFICATION CONFIG (A-APP-008)
 * ==========================================
 */

exports.getPushNotificationConfig = asyncHandler(async (req, res) => {
  const result = await appService.getPushNotificationConfig();
  res.json({ success: true, ...result });
});

exports.updatePushNotificationConfig = asyncHandler(async (req, res) => {
  const result = await appService.updatePushNotificationConfig(req.body, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * FEATURE FLAGS (A-APP-009)
 * ==========================================
 */

exports.getFeatureFlags = asyncHandler(async (req, res) => {
  const result = await appService.getFeatureFlags(req.query);
  res.json({ success: true, ...result });
});

exports.createFeatureFlag = asyncHandler(async (req, res) => {
  const result = await appService.createFeatureFlag(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateFeatureFlag = asyncHandler(async (req, res) => {
  const result = await appService.updateFeatureFlag(req.params.flagId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});

exports.toggleFeatureFlag = asyncHandler(async (req, res) => {
  const result = await appService.toggleFeatureFlag(req.params.flagId, req.admin.id);
  res.json({ success: true, ...result });
});

exports.deleteFeatureFlag = asyncHandler(async (req, res) => {
  const result = await appService.deleteFeatureFlag(req.params.flagId, req.admin.id);
  res.json({ success: true, ...result });
});

/**
 * ==========================================
 * APP VERSIONS
 * ==========================================
 */

exports.getAppVersions = asyncHandler(async (req, res) => {
  const result = await appService.getAppVersions(req.query);
  res.json({ success: true, ...result });
});

exports.createAppVersion = asyncHandler(async (req, res) => {
  const result = await appService.createAppVersion(req.body, req.admin.id);
  res.status(201).json({ success: true, ...result });
});

exports.updateAppVersion = asyncHandler(async (req, res) => {
  const result = await appService.updateAppVersion(req.params.versionId, req.body, req.admin.id);
  res.json({ success: true, ...result });
});
