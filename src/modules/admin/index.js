/**
 * Admin Module Index
 * ==================
 * Exports all admin sub-module routes
 */

const usersRoutes = require("./users/users.routes");
const shopsRoutes = require("./shops/shops.routes");
const disputesRoutes = require("./disputes/disputes.routes");
const transactionsRoutes = require("./transactions/transactions.routes");
const settingsRoutes = require("./settings/settings.routes");
const reportsRoutes = require("./reports/reports.routes");
const banksRoutes = require("./banks/banks.routes");
const auditRoutes = require("./audit/audit.routes");
const revenueRoutes = require("./revenue/revenue.routes");
const communicationRoutes = require("./communication/communication.routes");
const appRoutes = require("./app/app.routes");
const creditScoreAdminRoutes = require("./credit-score/creditScoreAdmin.routes");
const loansRoutes = require("./loans/loans.routes");
const supportRoutes = require("./support/support.routes");

module.exports = {
    usersRoutes,
    shopsRoutes,
    disputesRoutes,
    transactionsRoutes,
    settingsRoutes,
    reportsRoutes,
    banksRoutes,
    auditRoutes,
    revenueRoutes,
    communicationRoutes,
    appRoutes,
    creditScoreAdminRoutes,
    loansRoutes,
    supportRoutes,
};
