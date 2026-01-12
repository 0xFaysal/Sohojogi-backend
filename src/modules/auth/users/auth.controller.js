/**
 * Auth Controller - HTTP Request Handlers
 * Routes requests to AuthService and sends responses
 */

const AuthService = require('./auth.service');
const ApiResponse = require('../../../utils/ApiResponse');
const { asyncHandler } = require('../../../utils/asyncHandler');
const logger = require("../../../utils/logger");

/**
 * @route   POST /api/v1/auth/register
 * @desc    Complete user registration (single request with all data + NID files)
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
    // Parse nested JSON fields from form-data
    const body = {...req.body};

    // Parse address fields if they come as JSON strings (from form-data)
    console.log("Before parsing:", body);

    if (typeof body.present_address === "string") {
        body.present_address = JSON.parse(body.present_address);
    }
    if (typeof body.permanent_address === "string") {
        body.permanent_address = JSON.parse(body.permanent_address);
    }
    if (typeof body.same_as_present === "string") {
        body.same_as_present = body.same_as_present === "true";
    }
    if (typeof body.terms_accepted === "string") {
        body.terms_accepted = body.terms_accepted === "true";
    }

    const result = await AuthService.register(body, req.files);

    return new ApiResponse(201, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/auth/verify-otp
 * @desc    Verify OTP for registration/login/reset
 * @access  Public
 */
const verifyOtp = asyncHandler(async (req, res) => {
    console.log("Verifying OTP with data:", req.body);

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get("User-Agent") || "Unknown";
    const deviceInfo = req.body.device_info || null;

    const result = await AuthService.verifyOtp(req.body, {
        ipAddress,
        userAgent,
        deviceInfo,
    });

    const message = result.user
        ? "Account verified successfully"
        : "OTP verified successfully";

    return new ApiResponse(200, message, result).send(res);
});

/**
 * @route   POST /api/v1/auth/resend-otp
 * @desc    Resend OTP
 * @access  Public
 */
const resendOtp = asyncHandler(async (req, res) => {
    const result = await AuthService.resendOtp(req.body);

    return new ApiResponse(200, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get("User-Agent") || "Unknown";
    console.log("Login attempt from IP:", ipAddress, "User-Agent:", userAgent);
    console.log("Login data:", req.body);
    const result = await AuthService.login(req.body, {ipAddress, userAgent});

    // Set refresh token in HTTP-only cookie (optional, for web clients)
    res.cookie("refresh_token", result.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return new ApiResponse(200, "Login successful", result).send(res);
});

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public (with refresh token)
 */
const refreshToken = asyncHandler(async (req, res) => {
    // Get refresh token from body or cookie
    const token = req.body.refresh_token || req.cookies?.refresh_token;

    if (!token) {
        return new ApiResponse(401, "Refresh token required", null).send(res);
    }

    const result = await AuthService.refreshToken(token);

    return new ApiResponse(200, "Token refreshed", result).send(res);
});

/**
 * @route   POST /api/v1/auth/check-availability
 * @desc    Check if email, phone, username, or NID already exists
 * @access  Public
 */
const checkAvailability = asyncHandler(async (req, res) => {
    const result = await AuthService.checkAvailability(req.body);

    return new ApiResponse(200, "Availability check completed", result).send(
        res
    );
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
    const refreshToken = req.body.refresh_token || req.cookies?.refresh_token;
    const logoutAllDevices = req.body.logout_all_devices || false;

    const result = await AuthService.logout(
        req.user.id,
        refreshToken,
        logoutAllDevices
    );

    // Clear refresh token cookie
    res.clearCookie("refresh_token");

    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Initiate password reset
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
    const result = await AuthService.forgotPassword(req.body);
    return new ApiResponse(200, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res) => {
    const result = await AuthService.resetPassword(req.body);
    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   POST /api/v1/auth/change-password
 * @desc    Change password (authenticated)
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
    const result = await AuthService.changePassword(req.user.id, req.body);

    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
    const user = await AuthService.getMe(req.user.id);

    return new ApiResponse(200, "User profile retrieved", {user}).send(res);
});

/**
 * @route   GET /api/v1/auth/sessions
 * @desc    Get user's active sessions
 * @access  Private
 */
const getSessions = asyncHandler(async (req, res) => {
    const {db} = require("../../../config/database");

    const sessions = await db.manyOrNone(
        `SELECT id, device_info, ip_address, user_agent, created_at, last_activity
         FROM user_sessions
         WHERE user_id = $1 AND is_active = TRUE AND expires_at > NOW()
         ORDER BY last_activity DESC`,
        [req.user.id]
    );

    return new ApiResponse(200, "Active sessions retrieved", {sessions}).send(
        res
    );
});

/**
 * @route   DELETE /api/v1/auth/sessions/:sessionId
 * @desc    Revoke a specific session
 * @access  Private
 */
const revokeSession = asyncHandler(async (req, res) => {
    const {sessionId} = req.params;
    const {db} = require("../../../config/database");

    await db.none(
        "UPDATE user_sessions SET is_active = FALSE WHERE id = $1 AND user_id = $2",
        [sessionId, req.user.id]
    );

    return new ApiResponse(200, "Session revoked", null).send(res);
});

module.exports = {
    register,
    checkAvailability,
    verifyOtp,
    resendOtp,
    login,
    refreshToken,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    getMe,
    getSessions,
    revokeSession,
};

