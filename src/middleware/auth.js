/**
 * Authentication Middleware
 * Verifies JWT tokens and attaches user to request
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { db } = require('../config/database');

/**
 * Authenticate user via JWT access token
 * Attaches user object to req.user
 */
const authenticate = asyncHandler(async (req, res, next) => {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Access token required');
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
        throw ApiError.unauthorized('Access token required');
    }
    
    try {
        // Verify token
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        
        // Check if user exists and is active
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, phone, username, status, profile_photo
             FROM users WHERE id = $1`,
            [decoded.id]
        );
        
        if (!user) {
            throw ApiError.unauthorized('User not found');
        }
        
        if (user.status !== 'ACTIVE') {
            throw ApiError.forbidden('Account is not active');
        }
        
        // Attach user to request
        req.user = user;
        req.tokenPayload = decoded;
        
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Access token expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw ApiError.unauthorized('Invalid access token');
        }
        throw error;
    }
});

/**
 * Optional authentication - doesn't fail if no token
 * Useful for routes that work for both authenticated and anonymous users
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
        return next();
    }
    
    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        
        const user = await db.oneOrNone(
            `SELECT id, first_name, last_name, email, phone, username, status, profile_photo
             FROM users WHERE id = $1 AND status = 'ACTIVE'`,
            [decoded.id]
        );
        
        if (user) {
            req.user = user;
            req.tokenPayload = decoded;
        }
    } catch (error) {
        // Silently ignore token errors for optional auth
    }
    
    next();
});

/**
 * Check if user has specific role/permission
 * Usage: authorize('ADMIN', 'MODERATOR')
 */
const authorize = (...allowedRoles) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.user) {
            throw ApiError.unauthorized('Authentication required');
        }
        
        // For now, check user type from token
        const userType = req.tokenPayload?.type || 'USER';
        
        if (!allowedRoles.includes(userType)) {
            throw ApiError.forbidden('You do not have permission to perform this action');
        }
        
        next();
    });
};

/**
 * Authenticate shop owner/staff
 */
const authenticateShop = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Access token required');
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        
        if (decoded.type !== 'SHOP') {
            throw ApiError.forbidden('Shop authentication required');
        }
        
        const shop = await db.oneOrNone(
            `SELECT id, shop_name, shop_code, owner_id, status
             FROM shops WHERE id = $1`,
            [decoded.id]
        );
        
        if (!shop) {
            throw ApiError.unauthorized('Shop not found');
        }
        
        if (shop.status !== 'ACTIVE') {
            throw ApiError.forbidden('Shop is not active');
        }
        
        req.shop = shop;
        req.tokenPayload = decoded;
        
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Access token expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw ApiError.unauthorized('Invalid access token');
        }
        throw error;
    }
});

/**
 * Authenticate bank user
 */
const authenticateBank = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Access token required');
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        
        if (decoded.type !== 'BANK') {
            throw ApiError.forbidden('Bank authentication required');
        }
        
        const bank = await db.oneOrNone(
            `SELECT id, bank_name, bank_code, status
             FROM banks WHERE id = $1`,
            [decoded.id]
        );
        
        if (!bank) {
            throw ApiError.unauthorized('Bank not found');
        }
        
        if (bank.status !== 'ACTIVE') {
            throw ApiError.forbidden('Bank account is not active');
        }
        
        req.bank = bank;
        req.tokenPayload = decoded;
        
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Access token expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw ApiError.unauthorized('Invalid access token');
        }
        throw error;
    }
});

/**
 * Authenticate admin
 */
const authenticateAdmin = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw ApiError.unauthorized('Access token required');
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, config.jwt.accessSecret);
        
        if (decoded.type !== 'ADMIN') {
            throw ApiError.forbidden('Admin authentication required');
        }
        
        const admin = await db.oneOrNone(
            `SELECT id, username, email, first_name, last_name, role, permissions, status
             FROM admins WHERE id = $1`,
            [decoded.id]
        );
        
        if (!admin) {
            throw ApiError.unauthorized('Admin not found');
        }
        
        if (admin.status !== 'ACTIVE') {
            throw ApiError.forbidden('Admin account is not active');
        }
        
        req.admin = admin;
        req.tokenPayload = decoded;
        
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('Access token expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw ApiError.unauthorized('Invalid access token');
        }
        throw error;
    }
});

/**
 * Check admin permission
 * Usage: adminPermission('users:write', 'loans:approve')
 */
const adminPermission = (...requiredPermissions) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.admin) {
            throw ApiError.unauthorized('Admin authentication required');
        }
        
        // Super admin has all permissions
        if (req.admin.role === 'SUPER_ADMIN') {
            return next();
        }
        
        const adminPermissions = req.admin.permissions || [];
        
        const hasPermission = requiredPermissions.some(
            permission => adminPermissions.includes(permission) || adminPermissions.includes('*')
        );
        
        if (!hasPermission) {
            throw ApiError.forbidden('Insufficient permissions');
        }
        
        next();
    });
};

module.exports = {
    authenticate,
    optionalAuth,
    authorize,
    authenticateShop,
    authenticateBank,
    authenticateAdmin,
    adminPermission
};
