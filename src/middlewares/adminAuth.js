/**
 * Admin Authentication Middleware
 * Verifies JWT tokens for admin access with role-based permissions
 */

const jwt = require("jsonwebtoken");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const { asyncHandler } = require("../utils/asyncHandler");
const { db } = require("../config/database");

// Admin roles hierarchy
const ADMIN_ROLES = {
    SUPER_ADMIN: "SUPER_ADMIN",
    ADMIN: "ADMIN",
    MODERATOR: "MODERATOR",
};

/**
 * Authenticate admin via JWT access token
 * Attaches admin object to req.admin
 */
const authenticateAdmin = asyncHandler(async (req, res, next) => {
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

        // Verify this is an admin token
        if (decoded.entity_type !== "ADMIN") {
            throw ApiError.unauthorized("Invalid token type for admin access");
        }

        // Check if admin exists and is active
        const admin = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, role, is_active
             FROM admins WHERE id = $1`,
            [decoded.admin_id]
        );

        if (!admin) {
            throw ApiError.unauthorized("Admin not found");
        }

        if (!admin.is_active) {
            throw ApiError.forbidden("Admin account is deactivated");
        }

        // Attach admin to request
        req.admin = {
            admin_id: admin.id,
            name: `${admin.first_name} ${admin.last_name}`,
            email: admin.email,
            role: admin.role,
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
 * Require specific admin roles
 * Use after authenticateAdmin
 */
const requireRole = (...allowedRoles) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.admin) {
            throw ApiError.unauthorized("Admin authentication required");
        }

        if (!allowedRoles.includes(req.admin.role)) {
            throw ApiError.forbidden(
                `This action requires one of these roles: ${allowedRoles.join(", ")}`
            );
        }

        next();
    });
};

/**
 * Require SUPER_ADMIN role specifically
 */
const requireSuperAdmin = asyncHandler(async (req, res, next) => {
    if (!req.admin) {
        throw ApiError.unauthorized("Admin authentication required");
    }

    if (req.admin.role !== ADMIN_ROLES.SUPER_ADMIN) {
        throw ApiError.forbidden("This action requires Super Admin access");
    }

    next();
});

/**
 * Check if admin can perform action on target
 * SUPER_ADMIN > ADMIN > MODERATOR
 */
const canManage = (adminRole, targetRole) => {
    const roleHierarchy = {
        SUPER_ADMIN: 3,
        ADMIN: 2,
        MODERATOR: 1,
    };

    return roleHierarchy[adminRole] > roleHierarchy[targetRole];
};

/**
 * Middleware to check admin can manage target admin
 */
const requireHigherRole = asyncHandler(async (req, res, next) => {
    if (!req.admin) {
        throw ApiError.unauthorized("Admin authentication required");
    }

    const { adminId } = req.params;

    if (!adminId) {
        return next();
    }

    // SUPER_ADMIN can manage anyone
    if (req.admin.role === ADMIN_ROLES.SUPER_ADMIN) {
        return next();
    }

    // Get target admin's role
    const targetAdmin = await db.oneOrNone(
        "SELECT role FROM admins WHERE id = $1",
        [adminId]
    );

    if (!targetAdmin) {
        throw ApiError.notFound("Target admin not found");
    }

    if (!canManage(req.admin.role, targetAdmin.role)) {
        throw ApiError.forbidden("You cannot manage admins with equal or higher role");
    }

    next();
});

module.exports = {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
    requireHigherRole,
    canManage,
    ADMIN_ROLES,
};
