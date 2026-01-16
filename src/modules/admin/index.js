/**
 * Admin Module Index
 * ==================
 * Exports all admin sub-module routes
 */

const usersRoutes = require('./users/users.routes');
const shopsRoutes = require('./shops/shops.routes');
const disputesRoutes = require('./disputes/disputes.routes');
const transactionsRoutes = require('./transactions/transactions.routes');
const settingsRoutes = require('./settings/settings.routes');
const reportsRoutes = require('./reports/reports.routes');
const banksRoutes = require("./banks/banks.routes");
const auditRoutes = require("./audit/audit.routes");

module.exports = {
    usersRoutes,
    shopsRoutes,
    disputesRoutes,
    transactionsRoutes,
    settingsRoutes,
    reportsRoutes,
    banksRoutes,
    auditRoutes,
};
