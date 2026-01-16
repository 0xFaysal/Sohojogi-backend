/**
 * Shop Communication Module
 * ==========================
 * Communication features for shops
 * 
 * Features: S-COM-004, S-COM-005, S-COM-007
 * Note: S-COM-001/002/003/006/008 are handled by common/chat module
 */

const communicationRoutes = require('./communication.routes');
const communicationService = require('./communication.service');
const communicationController = require('./communication.controller');
const communicationValidation = require('./communication.validation');

module.exports = {
  communicationRoutes,
  communicationService,
  communicationController,
  communicationValidation
};
