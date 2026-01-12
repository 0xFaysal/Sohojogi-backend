/**
 * Shop Module
 * Exports all shop-related components
 */

const shopRoutes = require("./shop.routes");
const ShopService = require("./shop.service");
const shopValidation = require("./shop.validation");
const shopController = require("./shop.controller");

module.exports = {
    shopRoutes,
    ShopService,
    shopValidation,
    shopController,
};
