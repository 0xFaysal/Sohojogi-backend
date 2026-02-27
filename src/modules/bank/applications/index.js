/**
 * Bank Applications Module Index
 */

const applicationsRoutes = require("./applications.routes");
const applicationsController = require("./applications.controller");
const applicationsService = require("./applications.service");

module.exports = {
    applicationsRoutes,
    applicationsController,
    applicationsService,
};
