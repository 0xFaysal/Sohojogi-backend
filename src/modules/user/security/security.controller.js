/**
 * User Security Controller
 * ========================
 * HTTP request handlers for security and privacy management
 */

const securityService = require('./security.service');
const { successResponse, errorResponse } = require('../../../utils/response');
const ApiError = require("../../../utils/ApiError");

class SecurityController {
    /**
     * ==========================================
     * PIN LOCK (U-SEC-003)
     * ==========================================
     */

    async getPinSettings(req, res) {
        try {
            const result = await securityService.getPinSettings(req.user.id);
            return successResponse(res, result, "PIN settings retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async setPin(req, res) {
        try {
            const {pin} = req.body;
            const result = await securityService.setPin(
                req.user.id,
                pin,
                req.ip
            );
            return successResponse(res, result, "PIN set successfully");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async verifyPin(req, res) {
        try {
            const {pin} = req.body;
            const result = await securityService.verifyPin(
                req.user.id,
                pin,
                req.ip
            );
            return successResponse(res, result, "PIN verified");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async changePin(req, res) {
        try {
            const {currentPin, newPin} = req.body;
            const result = await securityService.changePin(
                req.user.id,
                currentPin,
                newPin,
                req.ip
            );
            return successResponse(res, result, "PIN changed successfully");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async removePin(req, res) {
        try {
            const {pin} = req.body;
            const result = await securityService.removePin(
                req.user.id,
                pin,
                req.ip
            );
            return successResponse(res, result, "PIN removed successfully");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * LOGIN ALERTS (U-SEC-005)
     * ==========================================
     */

    async getLoginAlertSettings(req, res) {
        try {
            const result = await securityService.getLoginAlertSettings(
                req.user.id
            );
            return successResponse(
                res,
                result,
                "Login alert settings retrieved"
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async updateLoginAlerts(req, res) {
        try {
            const result = await securityService.updateLoginAlerts(
                req.user.id,
                req.body,
                req.ip
            );
            return successResponse(res, result, "Login alert settings updated");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async getSecurityAlerts(req, res) {
        try {
            const {page, limit, alertType, severity, resolved} = req.query;
            const result = await securityService.getSecurityAlerts(
                req.user.id,
                {
                    page: parseInt(page) || 1,
                    limit: parseInt(limit) || 20,
                    alertType,
                    severity,
                    resolved:
                        resolved !== undefined
                            ? resolved === "true"
                            : undefined,
                }
            );
            return successResponse(res, result, "Security alerts retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * PRIVACY SETTINGS (U-SEC-006)
     * ==========================================
     */

    async getPrivacySettings(req, res) {
        try {
            const result = await securityService.getPrivacySettings(
                req.user.id
            );
            return successResponse(res, result, "Privacy settings retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async updatePrivacySettings(req, res) {
        try {
            const result = await securityService.updatePrivacySettings(
                req.user.id,
                req.body,
                req.ip
            );
            return successResponse(res, result, "Privacy settings updated");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * DOWNLOAD DATA (U-SEC-007)
     * ==========================================
     */

    async requestDataDownload(req, res) {
        try {
            const {dataTypes} = req.body;
            const result = await securityService.requestDataDownload(
                req.user.id,
                dataTypes,
                req.ip
            );
            return successResponse(
                res,
                result,
                "Data download request submitted",
                202
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async getDataDownloadStatus(req, res) {
        try {
            const result = await securityService.getDataDownloadStatus(
                req.user.id
            );
            return successResponse(
                res,
                result,
                "Data download status retrieved"
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * QR PRIVACY (U-SEC-008)
     * ==========================================
     */

    async getQRSettings(req, res) {
        try {
            const result = await securityService.getQRSettings(req.user.id);
            return successResponse(res, result, "QR settings retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async updateQRSettings(req, res) {
        try {
            const result = await securityService.updateQRSettings(
                req.user.id,
                req.body,
                req.ip
            );
            return successResponse(res, result, "QR settings updated");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async regenerateQRCode(req, res) {
        try {
            const result = await securityService.regenerateQRCode(
                req.user.id,
                req.ip
            );
            return successResponse(res, result, "QR code regenerated");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async getQRCodeImage(req, res) {
        try {
            const {size, errorLevel, asImage} = req.query;

            const result = await securityService.generateQRCodeImage(
                req.user.id,
                {
                    size: parseInt(size) || 200,
                    errorLevel: errorLevel || "M",
                }
            );

            // If asImage=true, return raw PNG
            if (asImage === "true") {
                res.setHeader("Content-Type", "image/png");
                res.setHeader(
                    "Content-Disposition",
                    `inline; filename="qrcode-${result.qrCode}.png"`
                );
                return res.send(result.image.buffer);
            }

            return successResponse(
                res,
                {
                    qrCode: result.qrCode,
                    image: {
                        dataUrl: result.image.dataUrl,
                        mimeType: result.image.mimeType,
                        size: result.image.size,
                    },
                    user: result.user,
                },
                "QR code image generated"
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async verifyQRCode(req, res) {
        try {
            const {qrCode} = req.body;

            if (!qrCode) {
                return errorResponse(
                    res,
                    ApiError.badRequest("QR code is required")
                );
            }

            const result = await securityService.verifyUserQRCode(qrCode);

            if (!result.valid) {
                return res.status(400).json({
                    success: false,
                    message: result.error,
                });
            }

            return successResponse(
                res,
                result,
                "QR code verified successfully"
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * BLOCK SHOPS (U-SEC-009)
     * ==========================================
     */

    async getBlockedShops(req, res) {
        try {
            const {page, limit} = req.query;
            const result = await securityService.getBlockedShops(req.user.id, {
                page: parseInt(page) || 1,
                limit: parseInt(limit) || 20,
            });
            return successResponse(res, result, "Blocked shops retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async blockShop(req, res) {
        try {
            const {shopId, reason} = req.body;
            const result = await securityService.blockShop(
                req.user.id,
                shopId,
                reason,
                req.ip
            );
            return successResponse(
                res,
                result,
                "Shop blocked successfully",
                201
            );
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    async unblockShop(req, res) {
        try {
            const {shopId} = req.params;
            const result = await securityService.unblockShop(
                req.user.id,
                parseInt(shopId),
                req.ip
            );
            return successResponse(res, result, "Shop unblocked successfully");
        } catch (error) {
            return errorResponse(res, error);
        }
    }

    /**
     * ==========================================
     * ACTIVITY LOG (U-SEC-010)
     * ==========================================
     */

    async getActivityLog(req, res) {
        try {
            const {page, limit, activityType, startDate, endDate} = req.query;
            const result = await securityService.getActivityLog(req.user.id, {
                page: parseInt(page) || 1,
                limit: parseInt(limit) || 20,
                activityType,
                startDate,
                endDate,
            });
            return successResponse(res, result, "Activity log retrieved");
        } catch (error) {
            return errorResponse(res, error);
        }
    }
}

module.exports = new SecurityController();
