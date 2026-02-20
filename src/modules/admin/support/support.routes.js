/**
 * Admin Support Tickets Routes
 * ================================
 * All admin support ticket endpoints
 *
 * Features:
 *   - List / search tickets
 *   - Ticket statistics dashboard
 *   - Ticket detail view with replies
 *   - Update ticket (assign, status, priority)
 *   - Reply to tickets
 *   - Category management (CRUD)
 *
 * Route prefix: /api/v1/admin/support
 */

const express = require("express");
const router = express.Router();
const supportController = require("./support.controller");
const validate = require("../../../middlewares/validate");
const {
    authenticateAdmin,
    requireRole,
    requireSuperAdmin,
} = require("../../../middlewares/adminAuth");
const {
    getTicketsSchema,
    getTicketStatsSchema,
    getTicketDetailsSchema,
    updateTicketSchema,
    replyTicketSchema,
    getCategoriesSchema,
    createCategorySchema,
    updateCategorySchema,
    deleteCategorySchema,
} = require("./support.validation");

// All routes require admin authentication
router.use(authenticateAdmin);

// ── Statistics ───────────────────────────────────────────
router.get(
    "/tickets/stats",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    supportController.getStats,
);

// ── List tickets ─────────────────────────────────────────
router.get(
    "/tickets",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getTicketsSchema),
    supportController.getTickets,
);

// ── Ticket details ───────────────────────────────────────
router.get(
    "/tickets/:ticketId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getTicketDetailsSchema),
    supportController.getTicketDetails,
);

// ── Update ticket (status, priority, assign) ─────────────
router.patch(
    "/tickets/:ticketId",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(updateTicketSchema),
    supportController.updateTicket,
);

// ── Reply to ticket ──────────────────────────────────────
router.post(
    "/tickets/:ticketId/reply",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(replyTicketSchema),
    supportController.replyToTicket,
);

// ── Categories management ────────────────────────────────
router.get(
    "/categories",
    requireRole("SUPER_ADMIN", "ADMIN", "MODERATOR"),
    validate(getCategoriesSchema),
    supportController.getCategories,
);

router.post(
    "/categories",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(createCategorySchema),
    supportController.createCategory,
);

router.put(
    "/categories/:id",
    requireRole("SUPER_ADMIN", "ADMIN"),
    validate(updateCategorySchema),
    supportController.updateCategory,
);

router.delete(
    "/categories/:id",
    requireSuperAdmin,
    validate(deleteCategorySchema),
    supportController.deleteCategory,
);

module.exports = router;
