/**
 * Admin Support Tickets Controller
 * ==================================
 * HTTP handlers for admin support ticket management
 */

const supportService = require("./support.service");
const {ApiResponse} = require("../../../utils/ApiResponse");
const logger = require("../../../utils/logger");

class AdminSupportController {
    async getTickets(req, res, next) {
        try {
            const result = await supportService.getTickets(req.query);
            return res.json(new ApiResponse(200, result, "Tickets fetched"));
        } catch (err) {
            next(err);
        }
    }

    async getStats(req, res, next) {
        try {
            const result = await supportService.getStats();
            return res.json(
                new ApiResponse(200, result, "Support stats fetched"),
            );
        } catch (err) {
            next(err);
        }
    }

    async getTicketDetails(req, res, next) {
        try {
            const result = await supportService.getTicketDetails(
                req.params.ticketId,
            );
            return res.json(
                new ApiResponse(200, result, "Ticket details fetched"),
            );
        } catch (err) {
            next(err);
        }
    }

    async updateTicket(req, res, next) {
        try {
            const result = await supportService.updateTicket(
                req.params.ticketId,
                req.body,
                req.admin.id,
            );
            return res.json(new ApiResponse(200, result, "Ticket updated"));
        } catch (err) {
            next(err);
        }
    }

    async replyToTicket(req, res, next) {
        try {
            const result = await supportService.replyToTicket(
                req.params.ticketId,
                req.body,
                req.admin.id,
            );
            return res.json(new ApiResponse(201, result, "Reply added"));
        } catch (err) {
            next(err);
        }
    }

    async getCategories(req, res, next) {
        try {
            const result = await supportService.getCategories(req.query);
            return res.json(new ApiResponse(200, result, "Categories fetched"));
        } catch (err) {
            next(err);
        }
    }

    async createCategory(req, res, next) {
        try {
            const result = await supportService.createCategory(
                req.body,
                req.admin.id,
            );
            return res.json(new ApiResponse(201, result, "Category created"));
        } catch (err) {
            next(err);
        }
    }

    async updateCategory(req, res, next) {
        try {
            const result = await supportService.updateCategory(
                parseInt(req.params.id),
                req.body,
                req.admin.id,
            );
            return res.json(new ApiResponse(200, result, "Category updated"));
        } catch (err) {
            next(err);
        }
    }

    async deleteCategory(req, res, next) {
        try {
            const result = await supportService.deleteCategory(
                parseInt(req.params.id),
                req.admin.id,
            );
            return res.json(new ApiResponse(200, result, "Category deleted"));
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new AdminSupportController();
