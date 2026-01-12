/**
 * Shop Authentication Middleware
 * Verifies JWT tokens for shop and staff access
 */

const jwt = require("jsonwebtoken");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const { asyncHandler } = require("../utils/asyncHandler");
const { db } = require("../config/database");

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
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, business_email, status, owner_id
             FROM shops WHERE id = $1`,
            [decoded.shop_id]
        );

        if (!shop) {
            throw ApiError.unauthorized("Shop not found");
        }

        if (shop.status !== "ACTIVE") {
            throw ApiError.forbidden("Shop account is not active");
        }

        // Attach shop to request
        req.shop = {
            shop_id: shop.id,
            shop_name: shop.shop_name,
            business_email: shop.business_email,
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

/**
 * Authenticate shop staff via JWT access token
 * Attaches staff object to req.staff
 */
const authenticateStaff = asyncHandler(async (req, res, next) => {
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

        // Verify this is a staff token
        if (decoded.entity_type !== "SHOP_STAFF") {
            throw ApiError.unauthorized("Invalid token type for staff access");
        }

        // Check if staff exists and is active
        const staff = await db.oneOrNone(
            `SELECT ss.id, ss.shop_id, ss.user_id, ss.role, ss.permissions, ss.is_active,
                    s.shop_name, s.status as shop_status
             FROM shop_staff ss
             JOIN shops s ON s.id = ss.shop_id
             WHERE ss.id = $1`,
            [decoded.staff_id]
        );

        if (!staff) {
            throw ApiError.unauthorized("Staff not found");
        }

        if (!staff.is_active) {
            throw ApiError.forbidden("Staff account is not active");
        }

        if (staff.shop_status !== "ACTIVE") {
            throw ApiError.forbidden("Shop is not active");
        }

        // Attach staff to request
        req.staff = {
            staff_id: staff.id,
            shop_id: staff.shop_id,
            user_id: staff.user_id,
            role: staff.role,
            permissions: staff.permissions,
            shop_name: staff.shop_name,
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
 * Authenticate either shop owner or staff
 * Useful for routes accessible by both
 */
const authenticateShopOrStaff = asyncHandler(async (req, res, next) => {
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

        if (decoded.entity_type === "SHOP") {
            // Shop owner authentication
            const shop = await db.oneOrNone(
                `SELECT id, shop_name, business_email, status, owner_id
                 FROM shops WHERE id = $1`,
                [decoded.shop_id]
            );

            if (!shop) {
                throw ApiError.unauthorized("Shop not found");
            }

            if (shop.status !== "ACTIVE") {
                throw ApiError.forbidden("Shop account is not active");
            }

            req.shop = {
                shop_id: shop.id,
                shop_name: shop.shop_name,
                business_email: shop.business_email,
                owner_id: shop.owner_id,
            };
            req.isOwner = true;
        } else if (decoded.entity_type === "SHOP_STAFF") {
            // Staff authentication
            const staff = await db.oneOrNone(
                `SELECT ss.id, ss.shop_id, ss.user_id, ss.role, ss.permissions, ss.is_active,
                        s.shop_name, s.status as shop_status
                 FROM shop_staff ss
                 JOIN shops s ON s.id = ss.shop_id
                 WHERE ss.id = $1`,
                [decoded.staff_id]
            );

            if (!staff) {
                throw ApiError.unauthorized("Staff not found");
            }

            if (!staff.is_active) {
                throw ApiError.forbidden("Staff account is not active");
            }

            if (staff.shop_status !== "ACTIVE") {
                throw ApiError.forbidden("Shop is not active");
            }

            req.staff = {
                staff_id: staff.id,
                shop_id: staff.shop_id,
                user_id: staff.user_id,
                role: staff.role,
                permissions: staff.permissions,
                shop_name: staff.shop_name,
            };
            req.shop = { shop_id: staff.shop_id };
            req.isOwner = false;
        } else {
            throw ApiError.unauthorized("Invalid token type");
        }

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
 * Check staff permissions
 * Use after authenticateStaff or authenticateShopOrStaff
 */
const requirePermission = (permission) => {
    return asyncHandler(async (req, res, next) => {
        // Shop owner has all permissions
        if (req.isOwner) {
            return next();
        }

        // Staff with MANAGER role has all permissions
        if (req.staff?.role === "MANAGER") {
            return next();
        }

        // Check specific permission
        if (!req.staff?.permissions?.[permission]) {
            throw ApiError.forbidden(
                `You do not have permission to perform this action (${permission} required)`
            );
        }

        next();
    });
};

/**
 * Check if user is shop owner (not staff)
 */
const requireOwner = asyncHandler(async (req, res, next) => {
    if (!req.isOwner) {
        throw ApiError.forbidden("This action requires shop owner access");
    }
    next();
});

/**
 * Check if user has specific staff role
 */
const requireRole = (...roles) => {
    return asyncHandler(async (req, res, next) => {
        // Shop owner can access all
        if (req.isOwner) {
            return next();
        }

        if (!req.staff?.role) {
            throw ApiError.forbidden("Staff role required");
        }

        if (!roles.includes(req.staff.role)) {
            throw ApiError.forbidden(
                `This action requires one of these roles: ${roles.join(", ")}`
            );
        }

        next();
    });
};

module.exports = {
    authenticateShop,
    authenticateStaff,
    authenticateShopOrStaff,
    requirePermission,
    requireOwner,
    requireRole,
};
