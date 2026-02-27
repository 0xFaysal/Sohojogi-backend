/**
 * Bank Loan Products Module Index
 */

const loanProductsRoutes = require("./loanProducts.routes");
const loanProductsController = require("./loanProducts.controller");
const loanProductsService = require("./loanProducts.service");

module.exports = {
    loanProductsRoutes,
    loanProductsController,
    loanProductsService,
};
