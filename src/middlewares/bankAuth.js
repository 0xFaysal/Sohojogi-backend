/**
 * Bank Authentication Middleware
 * Verifies JWT tokens for bank access
 */

const jwt = require("jsonwebtoken");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const { asyncHandler } = require("../utils/asyncHandler");
const { db } = require("../config/database");

/**
 * Authenticate bank via JWT access token
 * Attaches bank object to req.bank
 */
const authenticateBank = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw ApiError.unauthorized("Access token required");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        throw ApiError.unauthorized("Access token required");
    }

    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);

        // Verify this is a bank token
        if (decoded.entity_type !== "BANK") {
            throw ApiError.unauthorized("Invalid token type for bank access");
        }

        // Check if bank exists and is active
        const bank = await db.oneOrNone(
            `SELECT id, bank_name, business_email, status
             FROM banks WHERE id = $1`,
            [decoded.bank_id]
        );

        if (!bank) {
            throw ApiError.unauthorized("Bank not found");
        }

        if (bank.status !== "ACTIVE") {
            throw ApiError.forbidden("Bank account is not active");
        }

        // Attach bank to request
        req.bank = {
            bank_id: bank.id,
            bank_name: bank.bank_name,
            business_email: bank.business_email,
        };
        req.tokenPayload = decoded;

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw ApiError.unauthorized("Access token expired");
        }
        if (error.name === "JsonWebTokenError") {
            throw ApiError.unauthorized("Invalid access token");
        }
        throw error;
    }
});

/**
 * Optional bank authentication
 * Useful for routes that work for both authenticated and anonymous
 */
const optionalBankAuth = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next();
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);

        if (decoded.entity_type !== "BANK") {
            return next();
        }

        const bank = await db.oneOrNone(
            `SELECT id, bank_name, business_email, status
             FROM banks WHERE id = $1 AND status = 'ACTIVE'`,
            [decoded.bank_id]
        );

        if (bank) {
            req.bank = {
                bank_id: bank.id,
                bank_name: bank.bank_name,
                business_email: bank.business_email,
            };
            req.tokenPayload = decoded;
        }
    } catch (error) {
        // Silently fail for optional auth
    }

    next();
});

module.exports = {
    authenticateBank,
    optionalBankAuth,
};
