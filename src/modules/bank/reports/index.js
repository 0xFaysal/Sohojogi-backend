/**
 * Bank Reports Module Index
 */

const reportsRoutes = require("./reports.routes");
const reportsController = require("./reports.controller");
const reportsService = require("./reports.service");

module.exports = {
    reportsRoutes,
    reportsController,
    reportsService,
};
