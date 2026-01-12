/**
 * Auth Module Index
 * Exports all auth-related modules
 */

const userRoutes = require('./user.routes');
const userController = require('./user.controller');
const userService = require('./user.service');
const userValidation = require('./user.validation');

module.exports = {
    userRoutes,
    userController,
    userService,
    userValidation
};
