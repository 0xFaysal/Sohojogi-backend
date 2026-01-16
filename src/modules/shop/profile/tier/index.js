/**
 * Tier Module Index
 * =================
 * Export all tier-related modules
 */

const tierService = require('./tier.service');
const tierController = require('./tier.controller');
const tierValidation = require('./tier.validation');
const tierRoutes = require('./tier.routes');

module.exports = {
  tierService,
  tierController,
  tierValidation,
  tierRoutes
};
