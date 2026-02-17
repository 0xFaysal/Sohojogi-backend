/**
 * Bank Controller
 * Handles HTTP requests for bank authentication and management
 */

const BankService = require("./bank.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");

const bankController = {
    /**
     * @route   POST /api/v1/bank/login
     * @desc    Bank login - Step 1 (credentials)
     * @access  Public
     */
    login: asyncHandler(async (req, res) => {
        const ip = req.ip || req.connection.remoteAddress;
        const result = await BankService.login(req.body, ip);
        return new ApiResponse(200, "2FA code sent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/bank/verify-otp
     * @desc    Bank login - Step 2 (Verify OTP)
     * @access  Public
     */
    verifyOtp: asyncHandler(async (req, res) => {
        const ip = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers["user-agent"];
        // Standardize input
        const {otp, purpose, identifier} = req.body;
        const id = identifier || req.body.bank_id;
        const code = otp || req.body.otp_code;

        const result = await BankService.verifyOtp(
            {identifier: id, otp: code, purpose},
            ip,
            userAgent,
        );

        // Set refresh token in HTTP-only cookie
        res.cookie("bank_refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 4 * 60 * 60 * 1000, // 4 hours
        });

        return new ApiResponse(200, "Login successful", result).send(res);
    }),

    /**
     * @route   POST /api/v1/bank/resend-otp
     * @desc    Resend OTP to bank
     * @access  Public
     */
    resendOtp: asyncHandler(async (req, res) => {
        const {bank_id, purpose, identifier} = req.body;
        const id = identifier || bank_id;
        const result = await BankService.resendOtp(id, purpose);
        return new ApiResponse(200, "OTP sent", result).send(res);
    }),

    /**
     * @route   POST /api/v1/bank/forgot-password
     * @desc    Request password reset
     * @access  Public
     */
    forgotPassword: asyncHandler(async (req, res) => {
        const result = await BankService.forgotPassword(req.body.email);
        return new ApiResponse(200, "Password reset initiated", result).send(
            res,
        );
    }),

    /**
     * @route   POST /api/v1/bank/reset-password
     * @desc    Reset password with token and OTP
     * @access  Public
     */
    resetPassword: asyncHandler(async (req, res) => {
        const result = await BankService.resetPassword(req.body);
        return new ApiResponse(200, "Password reset successful", result).send(
            res,
        );
    }),

    /**
     * @route   POST /api/v1/bank/refresh-token
     * @desc    Refresh access token
     * @access  Public (with valid refresh token)
     */
    refreshToken: asyncHandler(async (req, res) => {
        const refreshToken =
            req.cookies.bank_refresh_token || req.body.refresh_token;

        if (!refreshToken) {
            throw new Error("Refresh token required");
        }

        const result = await BankService.refreshToken(refreshToken);
        return new ApiResponse(200, "Token refreshed", result).send(res);
    }),

    /**
     * @route   POST /api/v1/bank/logout
     * @desc    Logout bank
     * @access  Private (Bank)
     */
    logout: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const refreshToken =
            req.cookies.bank_refresh_token || req.body.refresh_token;
        const ip = req.ip || req.connection.remoteAddress;

        await BankService.logout(bankId, refreshToken, ip);

        res.clearCookie("bank_refresh_token");
        return new ApiResponse(200, "Logged out successfully", null).send(res);
    }),

    /**
     * @route   POST /api/v1/bank/change-password
     * @desc    Change password (authenticated)
     * @access  Private (Bank)
     */
    changePassword: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await BankService.changePassword(bankId, req.body, ip);
        return new ApiResponse(200, "Password changed", result).send(res);
    }),

    /**
     * @route   GET /api/v1/bank/me
     * @desc    Get bank profile
     * @access  Private (Bank)
     */
    getProfile: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const result = await BankService.getProfile(bankId);
        return new ApiResponse(200, "Profile retrieved", result).send(res);
    }),

    /**
     * @route   GET /api/v1/bank/sessions
     * @desc    Get active sessions
     * @access  Private (Bank)
     */
    getSessions: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const result = await BankService.getSessions(bankId);
        return new ApiResponse(200, "Sessions retrieved", result).send(res);
    }),

    /**
     * @route   DELETE /api/v1/bank/sessions/:sessionId
     * @desc    Terminate a specific session
     * @access  Private (Bank)
     */
    terminateSession: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const {sessionId} = req.params;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await BankService.terminateSession(
            bankId,
            sessionId,
            ip,
        );
        return new ApiResponse(200, "Session terminated", result).send(res);
    }),

    /**
     * @route   DELETE /api/v1/bank/sessions
     * @desc    Terminate all other sessions
     * @access  Private (Bank)
     */
    terminateAllSessions: asyncHandler(async (req, res) => {
        const bankId = req.bank.id;
        const refreshToken =
            req.cookies.bank_refresh_token || req.body.refresh_token;
        const ip = req.ip || req.connection.remoteAddress;
        const result = await BankService.terminateAllSessions(
            bankId,
            refreshToken,
            ip,
        );
        return new ApiResponse(200, "All sessions terminated", result).send(
            res,
        );
    }),
};

module.exports = bankController;
