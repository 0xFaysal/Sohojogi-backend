/**
 * Shop Controller
 * Handles HTTP requests for shop authentication and management
 */

const ShopService = require("./shop.service");
const { asyncHandler } = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

const shopController = {
    /**
     * @route   POST /api/v1/shop/register
     * @desc    Register a new shop
     * @access  Public (but requires authenticated user ID as owner)
     */
    register: asyncHandler(async (req, res) => {
        const result = await ShopService.register(req.body, req.files);
        return new ApiResponse(
            201,
            "Shop registered successfully",
            result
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
     * @route   POST /api/v1/shop/verify-email
     * @desc    Verify shop email with OTP
     * @access  Public
     */
    verifyEmail: asyncHandler(async (req, res) => {
        const {shop_id, otp_code} = req.body;
        const result = await ShopService.verifyEmail(shop_id, otp_code);
        return new ApiResponse(200, "Email verified", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/verify-otp
     * @desc    Generic OTP verification for shop
     * @access  Public
     */
    verifyOtp: asyncHandler(async (req, res) => {
        const {shop_id, otp_code, purpose} = req.body;

        if (purpose === "REGISTRATION") {
            const result = await ShopService.verifyEmail(shop_id, otp_code);
            return new ApiResponse(200, "Email verified", result).send(res);
        }

        // For LOGIN purpose, redirect to verify2FA
        if (purpose === "LOGIN") {
            const ip = req.ip || req.connection.remoteAddress;
            const userAgent = req.headers["user-agent"];
            const result = await ShopService.verify2FA(
                {shop_id, otp_code},
                ip,
                userAgent
            );

            res.cookie("shop_refresh_token", result.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 8 * 60 * 60 * 1000,
            });

            return new ApiResponse(200, "Login successful", result).send(res);
        }

        throw new Error("Invalid OTP purpose");
    }),

    /**
     * @route   POST /api/v1/shop/resend-otp
     * @desc    Resend OTP to shop
     * @access  Public
     */
    resendOtp: asyncHandler(async (req, res) => {
        const {shop_id} = req.body;
        const result = await ShopService.resendOtp(shop_id);
        return new ApiResponse(200, "OTP resent successfully", result).send(
            res
        );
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
     * @route   POST /api/v1/shop/resend-otp
     * @desc    Resend OTP to shop
     * @access  Public
     */
    resendOtp: asyncHandler(async (req, res) => {
        const {shop_id, purpose} = req.body;
        const result = await ShopService.resendOtp(shop_id, purpose);
        return new ApiResponse(200, "OTP sent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/forgot-password
     * @desc    Request password reset
     * @access  Public
     */
    forgotPassword: asyncHandler(async (req, res) => {
        const result = await ShopService.forgotPassword(req.body.email);
        return new ApiResponse(200, "Password reset initiated", result).send(
            res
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
            res
        );
    }),

    /**
     * @route   POST /api/v1/shop/change-password
     * @desc    Change password (authenticated)
     * @access  Private (Shop)
     */
    changePassword: asyncHandler(async (req, res) => {
        const shopId = req.shop.shop_id;
        const result = await ShopService.changePassword(shopId, req.body);
        return new ApiResponse(200, "Password changed", result).send(res);
    }),

    /**
     * @route   POST /api/v1/shop/refresh
     * @desc    Refresh access token
     * @access  Public (with valid refresh token)
     */
    refreshToken: asyncHandler(async (req, res) => {
        const refreshToken =
            req.cookies.shop_refresh_token || req.body.refresh_token;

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
        const shopId = req.shop.shop_id;
        const sessionToken = req.headers.authorization?.split(" ")[1];

        await ShopService.logout(shopId, sessionToken);

        res.clearCookie("shop_refresh_token");
        return new ApiResponse(200, "Logged out successfully", null).send(res);
    }),

    /**
     * @route   GET /api/v1/shop/me
     * @desc    Get shop profile
     * @access  Private (Shop)
     */
    getProfile: asyncHandler(async (req, res) => {
        const shopId = req.shop.shop_id;
        const result = await ShopService.getProfile(shopId);
        return new ApiResponse(200, "Profile retrieved", result).send(res);
    }),
};

module.exports = shopController;
