/**
 * Admin Module
 * Exports all admin-related components
 */

const adminRoutes = require("./admin.routes");
const AdminService = require("./admin.service");
const adminValidation = require("./admin.validation");
const adminController = require("./admin.controller");

module.exports = {
    adminRoutes,
    AdminService,
    adminValidation,
    adminController,
};
