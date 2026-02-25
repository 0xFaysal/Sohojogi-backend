/**
 * Response Handler Utility
 * ========================
 * Standardized response formatting for API endpoints
 */

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (
    res,
    data = null,
    message = "Success",
    statusCode = 200,
) => {
    const response = {
        success: true,
        message,
        timestamp: new Date().toISOString(),
    };

    if (data !== null && data !== undefined) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {Error} error - Error object
 * @param {number} statusCode - HTTP status code (optional, uses error.statusCode)
 */
const errorResponse = (res, error, statusCode = null) => {
    const status = statusCode || error.statusCode || 500;

    const response = {
        success: false,
        message: error.message || "Internal Server Error",
        timestamp: new Date().toISOString(),
    };

    // Include validation errors if present
    if (
        error.errors &&
        Array.isArray(error.errors) &&
        error.errors.length > 0
    ) {
        response.errors = error.errors;
    }

    // Include error code if present
    if (error.code) {
        response.code = error.code;
    }

    return res.status(status).json(response);
};

/**
 * Send created response (201)
 * @param {Object} res - Express response object
 * @param {any} data - Response data
 * @param {string} message - Success message
 */
const createdResponse = (
    res,
    data = null,
    message = "Created successfully",
) => {
    return successResponse(res, data, message, 201);
};

/**
 * Send no content response (204)
 * @param {Object} res - Express response object
 */
const noContentResponse = (res) => {
    return res.status(204).send();
};

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {Array} items - Array of items
 * @param {Object} pagination - Pagination metadata
 * @param {string} message - Success message
 */
const paginatedResponse = (
    res,
    items,
    pagination,
    message = "Retrieved successfully",
) => {
    return successResponse(
        res,
        {
            items,
            pagination: {
                page: pagination.page || 1,
                limit: pagination.limit || 20,
                total: pagination.total || 0,
                totalPages: Math.ceil(
                    (pagination.total || 0) / (pagination.limit || 20),
                ),
                hasNextPage:
                    (pagination.page || 1) <
                    Math.ceil(
                        (pagination.total || 0) / (pagination.limit || 20),
                    ),
                hasPrevPage: (pagination.page || 1) > 1,
            },
        },
        message,
    );
};

module.exports = {
    successResponse,
    sendSuccess: successResponse,
    errorResponse,
    createdResponse,
    noContentResponse,
    paginatedResponse,
};
