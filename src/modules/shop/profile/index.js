/**
 * Shop Profile Module
 * ===================
 * Exports for shop profile management
 */

const profileService = require('./profile.service');
const profileController = require('./profile.controller');
const profileRoutes = require('./profile.routes');
const profileValidation = require('./profile.validation');

module.exports = {
  profileService,
  profileController,
  profileRoutes,
  profileValidation
};
