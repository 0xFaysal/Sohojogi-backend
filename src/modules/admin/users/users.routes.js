/**
 * Admin User Management Routes
 * ============================
 * Routes for platform user management by admins
 *
 * Features:
 * - A-USR-001: View Users [H]
 * - A-USR-002: User Details [H]
 * - A-USR-003: Create User [H]
 * - A-USR-004: Update User [M]
 * - A-USR-005: Reset Password [H]
 * - A-USR-006: Force Logout [M]
 * - A-USR-007: Delete User [L]
 * - A-USR-008: Verify NID [H]
 * - A-USR-009: Suspend User [H]
 * - A-USR-010: Unsuspend User [M]
 */

const express = require("express");
const router = express.Router();
const usersController = require("./users.controller");
const validate = require("../../../middlewares/validate");
const { validateMultiple } = require("../../../middlewares/validate");
const {
    generalLimiter,
    strictLimiter,
} = require("../../../middlewares/rateLimiter");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const {
    getUsersSchema,
    getUserDetailsSchema,
    createUserSchema,
    updateUserSchema,
    resetPasswordSchema,
    forceLogoutSchema,
    deleteUserSchema,
    verifyNIDSchema,
    suspendUserSchema,
    unsuspendUserSchema,
    getUserActivitySchema,
    getUserStatsSchema,
} = require("./users.validation");

// All routes require admin authentication
router.use(authenticateAdmin);

// ============================
// USER STATISTICS (Dashboard)
// ============================

/**
 * @route   GET /api/v1/admin/users/stats
 * @desc    Get user statistics for dashboard
 * @access  Admin, Moderator
 */
router.get(
    "/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getUserStatsSchema.query, 'query'),
    usersController.getUserStats,
);

// ============================
// USER MANAGEMENT
// ============================

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get paginated list of users with filters
 * @access  Admin, Moderator
 */
router.get(
    "/",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getUsersSchema.query, 'query'),
    usersController.getUsers,
);

/**
 * @route   GET /api/v1/admin/users/:userId
 * @desc    Get detailed user information
 * @access  Admin, Moderator
 */
router.get(
    "/:userId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getUserDetailsSchema.params, 'params'),
    usersController.getUserDetails,
);

/**
 * @route   POST /api/v1/admin/users
 * @desc    Create new user (admin-initiated)
 * @access  Super Admin, Admin
 */
router.post(
    "/",
    requireRole("SUPER_ADMIN", "ADMIN"),
    generalLimiter,
    validate(createUserSchema.body, 'body'),
    usersController.createUser,
);

/**
 * @route   PUT /api/v1/admin/users/:userId
 * @desc    Update user information
 * @access  Super Admin, Admin
 */
router.put(
    "/:userId",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(updateUserSchema),
    usersController.updateUser,
);

/**
 * @route   GET /api/v1/admin/users/:userId/activity
 * @desc    Get user activity timeline
 * @access  Admin, Moderator
 */
router.get(
    "/:userId/activity",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validateMultiple(getUserActivitySchema),
    usersController.getUserActivity,
);

// ============================
// USER ACTIONS (Admin Only)
// ============================

/**
 * @route   POST /api/v1/admin/users/:userId/reset-password
 * @desc    Reset user password (generates temp password)
 * @access  Super Admin, Admin
 */
router.post(
    "/:userId/reset-password",
    requireRole("SUPER_ADMIN", "ADMIN"),
    generalLimiter,
    validateMultiple(resetPasswordSchema),
    usersController.resetUserPassword,
);

/**
 * @route   POST /api/v1/admin/users/:userId/force-logout
 * @desc    Force logout user from all sessions
 * @access  Super Admin, Admin
 */
router.post(
    "/:userId/force-logout",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(forceLogoutSchema.params, 'params'),
    usersController.forceLogout,
);

/**
 * @route   POST /api/v1/admin/users/:userId/verify-nid
 * @desc    Verify or reject user NID document
 * @access  Super Admin, Admin
 */
router.post(
    "/:userId/verify-nid",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(verifyNIDSchema),
    usersController.verifyNID,
);

/**
 * @route   POST /api/v1/admin/users/:userId/suspend
 * @desc    Suspend user account
 * @access  Super Admin, Admin
 */
router.post(
    "/:userId/suspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(suspendUserSchema),
    usersController.suspendUser,
);

/**
 * @route   POST /api/v1/admin/users/:userId/unsuspend
 * @desc    Unsuspend (reactivate) user account
 * @access  Super Admin, Admin
 */
router.post(
    "/:userId/unsuspend",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validateMultiple(unsuspendUserSchema),
    usersController.unsuspendUser,
);

// ============================
// USER DELETION (Super Admin Only)
// ============================

/**
 * @route   DELETE /api/v1/admin/users/:userId
 * @desc    Delete user (soft delete)
 * @access  Super Admin only
 */
router.delete(
    "/:userId",
    requireSuperAdmin,
    generalLimiter,
    validateMultiple(deleteUserSchema),
    usersController.deleteUser,
);

module.exports = router;
