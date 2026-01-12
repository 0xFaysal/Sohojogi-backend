/**
 * Bank Module
 * Exports all bank-related components
 */

const bankRoutes = require("./bank.routes");
const BankService = require("./bank.service");
const bankValidation = require("./bank.validation");
const bankController = require("./bank.controller");

module.exports = {
    bankRoutes,
    BankService,
    bankValidation,
    bankController,
};
