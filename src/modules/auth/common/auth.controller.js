/**
 * Common Auth Controller - HTTP Request Handlers
 * Routes requests to AuthService and sends responses
 * Handles shared authentication operations across all user types
 */

const AuthService = require("./auth.service");
const ApiResponse = require("../../../utils/ApiResponse");
const ApiError = require("../../../utils/ApiError");
const {asyncHandler} = require("../../../utils/asyncHandler");
const logger = require("../../../utils/logger");

/**
 * @route   POST /api/v1/auth/validate
 * @desc    Validate access token and return user data
 * @access  Public (but requires valid token in header)
 * @header  Authorization: Bearer {accessToken}
 * @returns { user: { id, email, name, role } }
 */
const validateToken = asyncHandler(async (req, res) => {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw ApiError.unauthorized(
            "Access token required in Authorization header",
        );
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        throw ApiError.unauthorized("Access token required");
    }

    // Validate token and get user data
    const result = await AuthService.validateToken(token);

    // Log validation attempt (no sensitive data)
    logger.info("Token validation successful", {
        userId: result.user.id,
        role: result.user.role,
        ip: req.ip || req.connection.remoteAddress,
    });

    return new ApiResponse(200, "Token is valid", result).send(res);
});

module.exports = {
    validateToken,
};
