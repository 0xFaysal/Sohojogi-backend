/**
 * Password Service - Shared Logic for Password Hashing and Comparison
 * Used by User, Shop, Bank, and Admin modules
 */

const bcrypt = require("bcryptjs");
const config = require("../config");

class PasswordService {
    /**
     * Hash password
     * @param {string} password 
     * @param {number} [saltRounds] - Optional, defaults to config.bcrypt.saltRounds or 10
     */
    static async hashPassword(password, saltRounds) {
        const rounds = saltRounds || parseInt(config.bcrypt.saltRounds) || 12;
        return bcrypt.hash(password, rounds);
    }

    /**
     * Compare password with hash
     * @param {string} password 
     * @param {string} hash 
     */
    static async comparePassword(password, hash) {
        return bcrypt.compare(password, hash);
    }
}

module.exports = PasswordService;
