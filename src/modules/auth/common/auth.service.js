/**
 * Common Auth Service - Business Logic Layer
 * Handles shared authentication operations across all user types (USER, SHOP, BANK, ADMIN)
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const TokenService = require("../../../services/token.service");
const logger = require("../../../utils/logger");

class AuthService {
    /**
     * Validate access token and return user data
     * Extracts token, verifies it, queries database, and returns user info
     * 
     * @param {string} token - JWT access token
     * @returns {Object} - { user: { id, email, name, role } }
     * @throws {ApiError} - If token is invalid or user not found
     */
    static async validateToken(token) {
        // Verify token and extract payload
        const decoded = TokenService.verifyAccessToken(token);
        
        if (!decoded || !decoded.id || !decoded.type) {
            throw ApiError.unauthorized("Invalid token payload");
        }
        
        const userType = decoded.type; // USER, SHOP, BANK, ADMIN
        const userId = decoded.id;
        
        let userData = null;
        
        // Query database based on user type
        switch (userType) {
            case "USER":
                userData = await db.oneOrNone(
                    `SELECT 
                        id, 
                        email, 
                        CONCAT(first_name, ' ', last_name) as name,
                        first_name,
                        last_name,
                        username,
                        phone,
                        status,
                        profile_photo
                     FROM users 
                     WHERE id = $1`,
                    [userId]
                );
                
                if (!userData) {
                    throw ApiError.unauthorized("User not found");
                }
                
                if (userData.status !== "ACTIVE") {
                    throw ApiError.forbidden("Account is not active");
                }
                
                return {
                    user: {
                        id: userData.id,
                        email: userData.email,
                        name: userData.name,
                        role: "USER",
                        username: userData.username,
                        phone: userData.phone,
                        profile_photo: userData.profile_photo
                    }
                };
            
            case "SHOP":
                userData = await db.oneOrNone(
                    `SELECT 
                        id, 
                        shop_name as name,
                        business_email as email,
                        shop_code,
                        business_phone as phone,
                        owner_id,
                        status,
                        logo_url as profile_photo
                     FROM shops 
                     WHERE id = $1`,
                    [userId]
                );
                
                if (!userData) {
                    throw ApiError.unauthorized("Shop not found");
                }
                
                if (userData.status !== "ACTIVE") {
                    throw ApiError.forbidden("Shop account is not active");
                }
                
                return {
                    user: {
                        id: userData.id,
                        email: userData.email,
                        name: userData.name,
                        role: "SHOP",
                        shop_code: userData.shop_code,
                        phone: userData.phone,
                        owner_id: userData.owner_id,
                        profile_photo: userData.profile_photo
                    }
                };
            
            case "BANK":
                userData = await db.oneOrNone(
                    `SELECT 
                        bu.id, 
                        bu.email,
                        bu.full_name as name,
                        bu.phone,
                        bu.status,
                        b.bank_name,
                        b.id as bank_id
                     FROM bank_users bu
                     JOIN banks b ON bu.bank_id = b.id
                     WHERE bu.id = $1`,
                    [userId]
                );
                
                if (!userData) {
                    throw ApiError.unauthorized("Bank user not found");
                }
                
                if (userData.status !== "ACTIVE") {
                    throw ApiError.forbidden("Bank account is not active");
                }
                
                return {
                    user: {
                        id: userData.id,
                        email: userData.email,
                        name: userData.name,
                        role: "BANK",
                        phone: userData.phone,
                        bank_id: userData.bank_id,
                        bank_name: userData.bank_name
                    }
                };
            
            case "ADMIN":
                userData = await db.oneOrNone(
                    `SELECT 
                        id, 
                        email,
                        CONCAT(first_name, ' ', last_name) as name,
                        first_name,
                        last_name,
                        username,
                        role,
                        permissions,
                        status
                     FROM admins 
                     WHERE id = $1`,
                    [userId]
                );
                
                if (!userData) {
                    throw ApiError.unauthorized("Admin not found");
                }
                
                if (userData.status !== "ACTIVE") {
                    throw ApiError.forbidden("Admin account is not active");
                }
                
                return {
                    user: {
                        id: userData.id,
                        email: userData.email,
                        name: userData.name,
                        role: userData.role, // SUPER_ADMIN, ADMIN, etc.
                        username: userData.username,
                        permissions: userData.permissions
                    }
                };
            
            default:
                throw ApiError.unauthorized("Invalid user type");
        }
    }
}

module.exports = AuthService;
