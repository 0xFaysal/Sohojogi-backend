/**
 * Auth Controller - HTTP Request Handlers
 * Routes requests to AuthService and sends responses
 */

const AuthService = require('./auth.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
    const result = await AuthService.register(req.body);
    
    return new ApiResponse(201, 'Registration successful. Please verify your phone number.', result).send(res);
});

/**
 * @route   POST /api/v1/auth/verify-otp
 * @desc    Verify OTP for registration/login/reset
 * @access  Public
 */
const verifyOtp = asyncHandler(async (req, res) => {
    const result = await AuthService.verifyOtp(req.body);
    
    const message = result.user 
        ? 'Account verified successfully' 
        : 'OTP verified successfully';
    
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
    const userAgent = req.get('User-Agent') || 'Unknown';
    
    const result = await AuthService.login(req.body, { ipAddress, userAgent });
    
    // Set refresh token in HTTP-only cookie (optional, for web clients)
    res.cookie('refresh_token', result.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    
    return new ApiResponse(200, 'Login successful', result).send(res);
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
        return new ApiResponse(401, 'Refresh token required', null).send(res);
    }
    
    const result = await AuthService.refreshToken(token);
    
    return new ApiResponse(200, 'Token refreshed', result).send(res);
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
    const refreshToken = req.body.refresh_token || req.cookies?.refresh_token;
    const logoutAllDevices = req.body.logout_all_devices || false;
    
    const result = await AuthService.logout(req.user.id, refreshToken, logoutAllDevices);
    
    // Clear refresh token cookie
    res.clearCookie('refresh_token');
    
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
    
    return new ApiResponse(200, 'User profile retrieved', { user }).send(res);
});

/**
 * @route   GET /api/v1/auth/sessions
 * @desc    Get user's active sessions
 * @access  Private
 */
const getSessions = asyncHandler(async (req, res) => {
    const { db } = require('../../config/database');
    
    const sessions = await db.manyOrNone(
        `SELECT id, device_info, ip_address, user_agent, created_at, last_activity
         FROM user_sessions
         WHERE user_id = $1 AND is_active = TRUE AND expires_at > NOW()
         ORDER BY last_activity DESC`,
        [req.user.id]
    );
    
    return new ApiResponse(200, 'Active sessions retrieved', { sessions }).send(res);
});

/**
 * @route   DELETE /api/v1/auth/sessions/:sessionId
 * @desc    Revoke a specific session
 * @access  Private
 */
const revokeSession = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;
    const { db } = require('../../config/database');
    
    await db.none(
        'UPDATE user_sessions SET is_active = FALSE WHERE id = $1 AND user_id = $2',
        [sessionId, req.user.id]
    );
    
    return new ApiResponse(200, 'Session revoked', null).send(res);
});

module.exports = {
    register,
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
    revokeSession
};
