/**
 * Shop Authentication Middleware
 * Verifies JWT tokens for shop and staff access
 */

const jwt = require("jsonwebtoken");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const {asyncHandler} = require("../utils/asyncHandler");
const {db} = require("../config/database");

/**
 * Authenticate shop via JWT access token
 * Attaches shop object to req.shop
 */
const authenticateShop = asyncHandler(async (req, res, next) => {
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

        // Verify this is a shop token
        if (decoded.entity_type !== "SHOP") {
            throw ApiError.unauthorized("Invalid token type for shop access");
        }

        // Check if shop exists and is active
        // Token payload uses 'id' for shop_id (consistent with user tokens)
        const shopId = decoded.id || decoded.shop_id;
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, shop_email, status, owner_id
             FROM shops WHERE id = $1`,
            [shopId],
        );

        if (!shop) {
            throw ApiError.unauthorized("Shop not found");
        }

        if (shop.status !== "APPROVED" && shop.status !== "ACTIVE") {
            throw ApiError.forbidden("Shop account is not approved");
        }

        // Attach shop to request (use 'id' for consistency with controllers)
        req.shop = {
            id: shop.id,
            shop_name: shop.shop_name,
            business_email: shop.shop_email,
            owner_id: shop.owner_id,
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

module.exports = {
    authenticateShop,
};
