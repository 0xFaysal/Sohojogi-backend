/**
 * User Security Routes
 * ====================
 * Express routes for security and privacy management
 *
 * Base path: /api/v1/user/security
 *
 * Features:
 * - U-SEC-003: PIN Lock [M]
 * - U-SEC-005: Login Alerts [H]
 * - U-SEC-006: Privacy Settings [M]
 * - U-SEC-007: Download Data [L]
 * - U-SEC-008: QR Privacy [H]
 * - U-SEC-009: Block Shops [L]
 * - U-SEC-010: Activity Log [M]
 *
 * Note: 2FA, Biometric, Devices, Login History are in auth/profile modules
 */

const express = require("express");
const router = express.Router();
const securityController = require("./security.controller");
const securityValidation = require("./security.validation");
const {authenticate} = require("../../../middlewares/auth");
const validate = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");

// Apply authentication to all routes
router.use(authenticate);

/**
 * ==========================================
 * PIN LOCK (U-SEC-003)
 * ==========================================
 */

// GET /pin - Get PIN settings
router.get("/pin", generalLimiter, securityController.getPinSettings);

// POST /pin - Set PIN
router.post(
    "/pin",
    strictLimiter,
    validate(securityValidation.setPin),
    securityController.setPin,
);

// POST /pin/verify - Verify PIN
router.post(
    "/pin/verify",
    strictLimiter,
    validate(securityValidation.verifyPin),
    securityController.verifyPin,
);

// PUT /pin - Change PIN
router.put(
    "/pin",
    strictLimiter,
    validate(securityValidation.changePin),
    securityController.changePin,
);

// DELETE /pin - Remove PIN
router.delete(
    "/pin",
    strictLimiter,
    validate(securityValidation.removePin),
    securityController.removePin,
);

/**
 * ==========================================
 * LOGIN ALERTS (U-SEC-005)
 * ==========================================
 */

// GET /login-alerts - Get login alert settings
router.get(
    "/login-alerts",
    generalLimiter,
    securityController.getLoginAlertSettings,
);

// PUT /login-alerts - Update login alert settings
router.put(
    "/login-alerts",
    generalLimiter,
    validate(securityValidation.updateLoginAlerts),
    securityController.updateLoginAlerts,
);

// GET /alerts - Get security alerts history
router.get(
    "/alerts",
    generalLimiter,
    validate(securityValidation.alertsQuery, "query"),
    securityController.getSecurityAlerts,
);

/**
 * ==========================================
 * PRIVACY SETTINGS (U-SEC-006)
 * ==========================================
 */

// GET /privacy - Get privacy settings
router.get("/privacy", generalLimiter, securityController.getPrivacySettings);

// PUT /privacy - Update privacy settings
router.put(
    "/privacy",
    generalLimiter,
    validate(securityValidation.updatePrivacySettings),
    securityController.updatePrivacySettings,
);

/**
 * ==========================================
 * DOWNLOAD DATA (U-SEC-007)
 * ==========================================
 */

// POST /data/download - Request data download
router.post(
    "/data/download",
    strictLimiter,
    validate(securityValidation.requestDataDownload),
    securityController.requestDataDownload,
);

// GET /data/download - Get download status
router.get(
    "/data/download",
    generalLimiter,
    securityController.getDataDownloadStatus,
);

/**
 * ==========================================
 * QR PRIVACY (U-SEC-008)
 * ==========================================
 */

// GET /qr - Get QR settings
router.get("/qr", generalLimiter, securityController.getQRSettings);

// GET /qr/image - Get QR code image
// Query: size (default 200), errorLevel (L/M/Q/H, default M), asImage (true/false)
router.get("/qr/image", generalLimiter, securityController.getQRCodeImage);

// PUT /qr - Update QR settings
router.put(
    "/qr",
    generalLimiter,
    validate(securityValidation.updateQRSettings),
    securityController.updateQRSettings,
);

// POST /qr/regenerate - Regenerate QR code
router.post(
    "/qr/regenerate",
    strictLimiter,
    securityController.regenerateQRCode,
);

// POST /qr/verify - Verify a QR code (for shops)
// Body: { qrCode: string }
router.post("/qr/verify", generalLimiter, securityController.verifyQRCode);

/**
 * ==========================================
 * BLOCK SHOPS (U-SEC-009)
 * ==========================================
 */

// GET /blocked-shops - Get blocked shops
router.get(
    "/blocked-shops",
    generalLimiter,
    validate(securityValidation.paginationQuery, "query"),
    securityController.getBlockedShops,
);

// POST /blocked-shops - Block a shop
router.post(
    "/blocked-shops",
    generalLimiter,
    validate(securityValidation.blockShop),
    securityController.blockShop,
);

// DELETE /blocked-shops/:shopId - Unblock a shop
router.delete(
    "/blocked-shops/:shopId",
    generalLimiter,
    validate(securityValidation.shopId, "params"),
    securityController.unblockShop,
);

/**
 * ==========================================
 * ACTIVITY LOG (U-SEC-010)
 * ==========================================
 */

// GET /activity - Get activity log
router.get(
    "/activity",
    generalLimiter,
    validate(securityValidation.activityLogQuery, "query"),
    securityController.getActivityLog,
);

module.exports = router;
