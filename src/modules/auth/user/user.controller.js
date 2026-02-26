/**
 * User Controller - HTTP Request Handlers
 * Routes requests to UserService and sends responses
 *
 * Security Best Practices:
 * - Input validation using Joi schemas (applied at route level)
 * - Rate limiting applied at route level
 * - No sensitive data in logs
 * - Proper error handling with ApiError
 * - HTTP-only cookies for refresh tokens
 */

const UserService = require("./user.service");
const ApiResponse = require("../../../utils/ApiResponse");
const ApiError = require("../../../utils/ApiError");
const {asyncHandler} = require("../../../utils/asyncHandler");
const logger = require("../../../utils/logger");

/**
 * @route   POST /api/v1/user/register
 * @desc    Complete user registration (single request with all data + NID files)
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
    // Parse nested JSON fields from form-data
    const body = {...req.body};

    // Parse address fields if they come as JSON strings (from form-data)
    if (typeof body.present_address === "string") {
        try {
            body.present_address = JSON.parse(body.present_address);
        } catch (e) {
            throw new ApiError(400, "Invalid present_address format");
        }
    }
    if (typeof body.permanent_address === "string") {
        try {
            body.permanent_address = JSON.parse(body.permanent_address);
        } catch (e) {
            throw new ApiError(400, "Invalid permanent_address format");
        }
    }
    if (typeof body.same_as_present === "string") {
        body.same_as_present = body.same_as_present === "true";
    }
    if (typeof body.terms_accepted === "string") {
        body.terms_accepted = body.terms_accepted === "true";
    }

    // Support direct Cloudinary URLs (sent as JSON) or multer files (sent as FormData)
    let files = req.files;
    if (
        (!files || (!files.nid_front && !files.nid_back)) &&
        body.nid_front_url &&
        body.nid_back_url
    ) {
        files = {
            nid_front: [
                {
                    cloudinaryUrl: body.nid_front_url,
                    path: body.nid_front_url,
                    size: 0,
                    mimetype: "image/jpeg",
                },
            ],
            nid_back: [
                {
                    cloudinaryUrl: body.nid_back_url,
                    path: body.nid_back_url,
                    size: 0,
                    mimetype: "image/jpeg",
                },
            ],
        };
    }

    const result = await UserService.register(body, files);

    return new ApiResponse(201, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/user/verify-otp
 * @desc    Verify OTP for registration/login/reset
 * @access  Public
 * @security Rate limited to prevent brute force attacks
 * @note    Request body is pre-validated by Joi middleware
 */
const verifyOtp = asyncHandler(async (req, res) => {
    // Body is already validated and sanitized by middleware
    const {
        otp,
        otp_code,
        identifier,
        entity_id,
        entity_type,
        purpose,
        device_info,
        remember_me,
    } = req.body;

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get("User-Agent") || "Unknown";

    // Normalize field names from validated data
    const code = otp || otp_code;
    const userIdentifier = identifier || entity_id;

    // Log OTP verification attempt (no sensitive data)
    logger.info("OTP verification attempt", {
        purpose,
        hasIdentifier: !!userIdentifier,
        ip: ipAddress,
    });

    const result = await UserService.verifyOtp(
        {
            entity_type: entity_type || "USER",
            entity_id: entity_id || null,
            identifier: identifier || null,
            otp_code: code,
            purpose,
            remember_me: !!remember_me,
        },
        {
            ipAddress,
            userAgent,
            deviceInfo: device_info || null,
        },
    );

    const message = result.user
        ? "Account verified successfully"
        : "OTP verified successfully";

    if (result.refresh_token) {
        res.cookie("refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }

    return new ApiResponse(200, message, result).send(res);
});

/**
 * @route   POST /api/v1/user/resend-otp
 * @desc    Resend OTP
 * @access  Public
 * @security Rate limited to prevent abuse
 * @note    Request body is pre-validated by Joi middleware
 */
const resendOtp = asyncHandler(async (req, res) => {
    // Body is already validated and sanitized by middleware
    const {identifier, entity_id, email, phone, purpose, channel} = req.body;

    // Normalize identifier from validated data
    const userIdentifier = identifier || entity_id || email || phone;

    // Log resend attempt (no sensitive data)
    logger.info("OTP resend requested", {
        purpose,
        channel,
    });

    const result = await UserService.resendOtp({
        identifier: userIdentifier,
        purpose,
        channel,
    });

    return new ApiResponse(200, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/user/login
 * @desc    Login user
 * @access  Public
 * @security Rate limited to prevent brute force attacks
 */
const login = asyncHandler(async (req, res) => {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get("User-Agent") || "Unknown";
    const deviceInfo = req.body.device_info || null;

    // Log login attempt without sensitive data
    logger.info("Login attempt", {ip: ipAddress});

    // Pass deviceInfo to service for immediate login scenarios (no 2FA)
    const result = await UserService.login(req.body, {
        ipAddress,
        userAgent,
        deviceInfo,
    });

    // If login successful immediately (no 2FA or tokens generated)
    if (result.refresh_token) {
        // Set refresh token in HTTP-only cookie (optional, for web clients)
        res.cookie("refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        return new ApiResponse(200, "Login successful", result).send(res);
    }

    // If 2FA OTP was sent
    return new ApiResponse(200, result.message || "2FA code sent", result).send(
        res,
    );
});

/**
 * @route   POST /api/v1/user/refresh
 * @desc    Refresh access token
 * @access  Public (with refresh token)
 */
const refreshToken = asyncHandler(async (req, res) => {
    // Get refresh token from body or cookie
    const token = req.body?.refresh_token || req.cookies?.refresh_token;

    if (!token) {
        return new ApiResponse(401, "Refresh token required", null).send(res);
    }

    const result = await UserService.refreshToken(token);

    return new ApiResponse(200, "Token refreshed", result).send(res);
});

/**
 * @route   POST /api/v1/user/check-availability
 * @desc    Check if email, phone, username, or NID already exists
 * @access  Public
 */
const checkAvailability = asyncHandler(async (req, res) => {
    const result = await UserService.checkAvailability(req.body);

    return new ApiResponse(200, "Availability check completed", result).send(
        res,
    );
});

/**
 * @route   POST /api/v1/user/logout
 * @desc    Logout user
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
    const refreshToken = req.body?.refresh_token || req.cookies?.refresh_token;
    const logoutAllDevices = req.body?.logout_all_devices || false;

    const result = await UserService.logout(
        req.user.id,
        refreshToken,
        logoutAllDevices,
    );

    // Clear refresh token cookie
    res.clearCookie("refresh_token");

    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   POST /api/v1/user/forgot-password
 * @desc    Initiate password reset
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
    const result = await UserService.forgotPassword(req.body);
    return new ApiResponse(200, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/user/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res) => {
    const result = await UserService.resetPassword(req.body);
    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   POST /api/v1/user/change-password/send-otp
 * @desc    Verify current password and send OTP for password change
 * @access  Private
 */
const changePasswordSendOtp = asyncHandler(async (req, res) => {
    const result = await UserService.changePasswordSendOtp(
        req.user.id,
        req.body,
    );
    return new ApiResponse(200, result.message, result).send(res);
});

/**
 * @route   POST /api/v1/user/change-password
 * @desc    Change password with OTP verification (authenticated)
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
    const result = await UserService.changePassword(req.user.id, req.body);
    return new ApiResponse(200, result.message, null).send(res);
});

/**
 * @route   GET /api/v1/user/sessions
 * @desc    Get user's active sessions
 * @access  Private
 */
const getSessions = asyncHandler(async (req, res) => {
    const {db} = require("../../../config/database");

    const sessions = await db.manyOrNone(
        `SELECT id, device_info, ip_address, user_agent, created_at, last_activity
         FROM sessions
         WHERE actor_type = 'USER' AND actor_id = $1 AND is_active = TRUE AND expires_at > NOW()
         ORDER BY last_activity DESC`,
        [req.user.id],
    );

    return new ApiResponse(200, "Active sessions retrieved", {sessions}).send(
        res,
    );
});

/**
 * @route   DELETE /api/v1/user/sessions/:sessionId
 * @desc    Revoke a specific session
 * @access  Private
 */
const revokeSession = asyncHandler(async (req, res) => {
    const {sessionId} = req.params;
    const {db} = require("../../../config/database");

    const result = await db.result(
        "UPDATE sessions SET is_active = FALSE WHERE id = $1 AND actor_type = 'USER' AND actor_id = $2",
        [sessionId, req.user.id],
    );

    if (result.rowCount === 0) {
        return new ApiResponse(404, "Session not found", null).send(res);
    }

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
    changePasswordSendOtp,
    changePassword,
    getSessions,
    revokeSession,
};
