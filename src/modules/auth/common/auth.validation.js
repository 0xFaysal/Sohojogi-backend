const Joi = require("joi");

/**
 * Common Auth Validation Schemas
 * Used for shared auth endpoints across all user types (USER, SHOP, BANK, ADMIN)
 */

const authValidation = {
    /**
     * POST /api/auth/validate
     * Validates access token from Authorization header
     * No body required - token is in header
     */
    validateToken: Joi.object({
        // No body parameters required
        // Token comes from Authorization header: Bearer {accessToken}
    }).unknown(false), // Reject any body parameters
};

module.exports = authValidation;
