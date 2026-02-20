/**
 * Shop Controller
 * Handles HTTP requests for shop authentication and management
 */

const ShopService = require("./shop.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");
const ApiError = require("../../../utils/ApiError");

const shopController = {
    /**
     * @route   POST /api/v1/shop/check-availability
     * @desc    Check if shop email, phone, TIN, or trade license already exists
     * @access  Public
     */
    checkAvailability: asyncHandler(async (req, res) => {
        const result = await ShopService.checkAvailability(req.body);
        return new ApiResponse(
            200,
            "Availability check completed",
            result,
        ).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/register
     * @desc    Register a new shop
     * @access  Public (but requires authenticated user ID as owner)
     */
    register: asyncHandler(async (req, res) => {
        const body = req.body;

        // Parse shop_address if it comes as a JSON string (from FormData)
        if (typeof body.shop_address === "string") {
            try {
                body.shop_address = JSON.parse(body.shop_address);
            } catch (e) {
                throw new ApiError(400, "Invalid shop_address format");
            }
        }

        // Support direct Cloudinary URLs (sent as JSON) or multer files (sent as FormData)
        let files = req.files;
        if (
            (!files ||
                (!files.trade_license_doc && !files.tin_certificate_doc)) &&
            body.trade_license_doc_url &&
            body.tin_certificate_doc_url
        ) {
            files = {
                trade_license_doc: [
                    {
                        cloudinaryUrl: body.trade_license_doc_url,
                        path: body.trade_license_doc_url,
                        size: 0,
                        mimetype: "application/pdf",
                    },
                ],
                tin_certificate_doc: [
                    {
                        cloudinaryUrl: body.tin_certificate_doc_url,
                        path: body.tin_certificate_doc_url,
                        size: 0,
                        mimetype: "application/pdf",
                    },
                ],
            };
        }

        const result = await ShopService.register(body, files);
        return new ApiResponse(
            201,
            "Shop registered successfully",
            result,
        ).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/login
     * @desc    Shop login - Step 1 (credentials)
     * @access  Public
     */
    login: asyncHandler(async (req, res) => {
        const ip = req.ip || req.connection.remoteAddress;
        const result = await ShopService.login(req.body, ip);
        return new ApiResponse(200, "2FA code sent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/verify-otp
     * @desc    Unified OTP verification for shop (Login & Registration)
     * @access  Public
     */
    verifyOtp: asyncHandler(async (req, res) => {
        const {shop_id, otp_code, purpose, remember_me} = req.body;
        // Map generic names to service method
        const identifier = shop_id || req.body.identifier;
        const otp = otp_code || req.body.otp;

        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers["user-agent"];

        const result = await ShopService.verifyOtp(
            {identifier, otp, purpose, remember_me: !!remember_me},
            ip,
            userAgent,
        );

        // Note: refresh_token cookie is set by the frontend via setAuthFromVerification
        // (same pattern as user login — no server-side cookie needed)

        return new ApiResponse(200, result.message, result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/resend-otp
     * @desc    Resend OTP to shop
     * @access  Public
     */
    resendOtp: asyncHandler(async (req, res) => {
        const {shop_id, purpose} = req.body;
        const identifier = shop_id || req.body.identifier;
        const result = await ShopService.resendOtp(identifier, purpose);
        return new ApiResponse(200, "OTP sent", result).send(res);
    }),

    /**
     * @route   GET /api/v1/shop/status/:shop_id
     * @desc    Check shop registration status
     * @access  Public (no authentication required)
     */
    checkRegistrationStatus: asyncHandler(async (req, res) => {
        const {shop_id} = req.params;
        const result = await ShopService.checkRegistrationStatus(shop_id);
        return new ApiResponse(200, "Shop status retrieved", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/forgot-password
     * @desc    Request password reset
     * @access  Public
     */
    forgotPassword: asyncHandler(async (req, res) => {
        const result = await ShopService.forgotPassword(req.body.email);
        return new ApiResponse(200, "Password reset initiated", result).send(
            res,
        );
    }),

    /**
     * @route   POST /api/v1/shop/reset-password
     * @desc    Reset password with token and OTP
     * @access  Public
     */
    resetPassword: asyncHandler(async (req, res) => {
        const result = await ShopService.resetPassword(req.body);
        return new ApiResponse(200, "Password reset successful", result).send(
            res,
        );
    }),

    /**
     * @route   POST /api/v1/shop/refresh-token
     * @desc    Refresh access token
     * @access  Public (with valid refresh token)
     */
    refreshToken: asyncHandler(async (req, res) => {
        const refreshToken =
            req.cookies.refresh_token ||
            req.cookies.shop_refresh_token ||
            req.body.refresh_token;

        if (!refreshToken) {
            throw new Error("Refresh token required");
        }

        const result = await ShopService.refreshToken(refreshToken);
        return new ApiResponse(200, "Token refreshed", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/logout
     * @desc    Logout shop
     * @access  Private (Shop)
     */
    logout: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const refreshToken =
            req.cookies.refresh_token ||
            req.cookies.shop_refresh_token ||
            req.body.refresh_token;

        await ShopService.logout(shopId, refreshToken);

        res.clearCookie("refresh_token");
        res.clearCookie("shop_refresh_token");
        return new ApiResponse(200, "Logged out successfully", null).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/change-password
     * @desc    Change password (authenticated)
     * @access  Private (Shop)
     */
    changePassword: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const result = await ShopService.changePassword(shopId, req.body);
        return new ApiResponse(200, "Password changed", result).send(res);
    }),

    /**
     * @route   GET /api/v1/shop/me
     * @desc    Get shop profile
     * @access  Private (Shop)
     */
    getProfile: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const result = await ShopService.getProfile(shopId);
        return new ApiResponse(200, "Profile retrieved", result).send(res);
    }),

    /**
     * @route   GET /api/v1/shop/sessions
     * @desc    Get shop's active sessions
     * @access  Private (Shop)
     */
    getSessions: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const result = await ShopService.getSessions(shopId);
        return new ApiResponse(200, "Sessions retrieved", result).send(res);
    }),

    /**
     * @route   DELETE /api/v1/shop/sessions/:sessionId
     * @desc    Revoke a specific session
     * @access  Private (Shop)
     */
    revokeSession: asyncHandler(async (req, res) => {
        const {sessionId} = req.params;
        const shopId = req.shop.id;
        const result = await ShopService.revokeSession(shopId, sessionId);
        return new ApiResponse(200, "Session revoked", result).send(res);
    }),

    /**
     * @route   GET /api/v1/shop/login-history
     * @desc    Get shop's login history (S-SEC-003)
     * @access  Private (Shop)
     */
    getLoginHistory: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const {
            startDate,
            endDate,
            status,
            sortOrder,
            limit = 20,
            page = 1,
        } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const filters = {startDate, endDate, status, sortOrder};
        const result = await ShopService.getLoginHistory(
            shopId,
            filters,
            parseInt(limit),
            offset,
        );
        return new ApiResponse(200, "Login history retrieved", result).send(
            res,
        );
    }),

    /**
     * @route   GET /api/v1/shop/login-stats
     * @desc    Get shop's login statistics
     * @access  Private (Shop)
     */
    getLoginStats: asyncHandler(async (req, res) => {
        const shopId = req.shop.id;
        const result = await ShopService.getLoginStats(shopId);
        return new ApiResponse(200, "Login statistics retrieved", result).send(
            res,
        );
    }),
};

module.exports = shopController;
