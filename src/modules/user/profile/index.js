/**
 * User Profile Module
 * 
 * Exports:
 * - profileRoutes: Express router for profile endpoints
 * - ProfileService: Service class for profile operations
 * - profileValidation: Joi validation schemas
 * 
 * Features:
 * - Profile CRUD operations (U-ACC-002, U-ACC-003)
 * - Email/Phone change with verification (U-ACC-004, U-ACC-005)
 * - Address management (U-ACC-006)
 * - Preferences management (U-ACC-007)
 * - Profile photo management (U-ACC-008)
 * - Account deactivation/deletion (U-ACC-009, U-ACC-010)
 * - Login history & device management (U-SEC-001, U-SEC-002)
 */

const profileRoutes = require("./profile.routes");
const ProfileService = require("./profile.service");
const profileValidation = require("./profile.validation");

module.exports = {
    profileRoutes,
    ProfileService,
    profileValidation,
};
