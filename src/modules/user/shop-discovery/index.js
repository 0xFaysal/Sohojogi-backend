/**
 * Shop Discovery Module - Index
 * =============================
 * Exports all module components for user shop discovery
 * 
 * Features Covered (U-SHP-*):
 * - U-SHP-001: Browse Partner Shops
 * - U-SHP-002: Shop Search
 * - U-SHP-004: Shop Details
 * - U-SHP-005: Shop Categories
 * - U-SHP-006: Favorite Shops
 * - U-SHP-007: Give Shop Review
 * - U-SHP-008: View Shop Reviews
 * - U-SHP-009: Shop Contact Info
 * - U-SHP-010: Shop Credit Policy
 * - U-SHP-011: Nearby Shops
 * 
 * Usage:
 * const { routes, service, validation, controller } = require('./shop-discovery');
 * 
 * // Mount routes
 * app.use('/api/v1/user/shops', routes);
 */

const shopDiscoveryRoutes = require('./shopDiscovery.routes');
const shopDiscoveryService = require('./shopDiscovery.service');
const shopDiscoveryValidation = require('./shopDiscovery.validation');
const shopDiscoveryController = require('./shopDiscovery.controller');

module.exports = {
  routes: shopDiscoveryRoutes,
  service: shopDiscoveryService,
  validation: shopDiscoveryValidation,
  controller: shopDiscoveryController,
};
