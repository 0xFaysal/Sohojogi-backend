/**
 * Token Service - Shared Logic for JWT generation and verification
 * Used by User, Shop, Bank, and Admin modules
 */

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const config = require("../config");
const ApiError = require("../utils/ApiError");

class TokenService {
    /**
     * Generate Access Token
     * @param {Object} payload 
     * @param {string} [expiresIn] - Optional, defaults to config
     */
    static generateAccessToken(payload, expiresIn) {
        return jwt.sign(
            payload,
            config.jwt.accessSecret,
            { expiresIn: expiresIn || config.jwt.accessExpiry || "1h" }
        );
    }

    /**
     * Generate Refresh Token
     * @param {Object} payload 
     * @param {string} [expiresIn] - Optional, defaults to config
     */
    static generateRefreshToken(payload, expiresIn) {
        return jwt.sign(
            payload,
            config.jwt.refreshSecret,
            { expiresIn: expiresIn || config.jwt.refreshExpiry || "7d" }
        );
    }

    /**
     * Verify Access Token
     * @param {string} token 
     */
    static verifyAccessToken(token) {
        try {
            return jwt.verify(token, config.jwt.accessSecret);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Access token expired");
            }
            throw ApiError.unauthorized("Invalid access token");
        }
    }

    /**
     * Verify Refresh Token
     * @param {string} token 
     */
    static verifyRefreshToken(token) {
        try {
            return jwt.verify(token, config.jwt.refreshSecret);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw ApiError.unauthorized("Refresh token expired");
            }
            throw ApiError.unauthorized("Invalid refresh token");
        }
    }

    /**
     * Generate secure random token (hex)
     * e.g. for password resets
     * @param {number} bytes - default 32
     */
    static generateRandomToken(bytes = 32) {
        return crypto.randomBytes(bytes).toString("hex");
    }

    /**
     * Generate UUID v4
     */
    static generateUuid() {
        return crypto.randomUUID();
    }

    /**
     * Hash token (SHA256)
     * @param {string} token 
     */
    static hashToken(token) {
        return crypto.createHash("sha256").update(token).digest("hex");
    }
}

module.exports = TokenService;
