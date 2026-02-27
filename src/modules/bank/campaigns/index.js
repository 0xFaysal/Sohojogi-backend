/**
 * Bank Campaigns Module Index
 */

const campaignsRoutes = require("./campaigns.routes");
const campaignsController = require("./campaigns.controller");
const campaignsService = require("./campaigns.service");

module.exports = {
    campaignsRoutes,
    campaignsController,
    campaignsService,
};
