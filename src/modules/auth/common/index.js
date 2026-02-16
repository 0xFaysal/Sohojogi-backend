/**
 * Common Auth Module Index
 * Exports all common auth-related modules
 */

const authRoutes = require("./auth.routes");
const authController = require("./auth.controller");
const authService = require("./auth.service");
const authValidation = require("./auth.validation");

module.exports = {
    authRoutes,
    authController,
    authService,
    authValidation,
};
