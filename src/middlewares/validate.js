/**
 * Validation Middleware
 * Uses Joi schemas to validate request data
 */

const ApiError = require("../utils/ApiError");

/**
 * Validate request body, query, or params against a Joi schema
 * @param {Object} schema - Joi validation schema OR object with {query, body, params} Joi schemas
 * @param {string} property - Request property to validate ('body', 'query', 'params')
 */
const validate = (schema, property = "body") => {
    return (req, res, next) => {
        // Auto-detect multi-property schema objects like { query: Joi, body: Joi, params: Joi }
        if (typeof schema.validate !== "function") {
            // It's a multi-property schema object
            const allErrors = [];

            for (const [prop, propSchema] of Object.entries(schema)) {
                if (!propSchema || typeof propSchema.validate !== "function")
                    continue;
                const dataToValidate = req[prop];
                const {error, value} = propSchema.validate(dataToValidate, {
                    abortEarly: false,
                    stripUnknown: true,
                    convert: true,
                });
                if (error) {
                    const errors = error.details.map((detail) => ({
                        field: `${prop}.${detail.path.join(".")}`,
                        message: detail.message.replace(/['"]/g, ""),
                    }));
                    allErrors.push(...errors);
                } else {
                    req[prop] = value;
                }
            }

            if (allErrors.length > 0) {
                throw ApiError.badRequest("Validation failed", allErrors);
            }

            return next();
        }

        // Single schema validation
        const dataToValidate = req[property];

        const {error, value} = schema.validate(dataToValidate, {
            abortEarly: false, // Return all errors, not just the first
            stripUnknown: true, // Remove unknown fields
            convert: true, // Convert types where possible
        });

        if (error) {
            // Format validation errors
            const errors = error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message.replace(/['"]/g, ""),
            }));

            throw ApiError.badRequest("Validation failed", errors);
        }

        // Replace request data with validated/sanitized data
        req[property] = value;

        next();
    };
};

/**
 * Validate multiple properties at once
 * @param {Object} schemas - Object with property names as keys and Joi schemas as values
 */
const validateMultiple = (schemas) => {
    return (req, res, next) => {
        const allErrors = [];

        for (const [property, schema] of Object.entries(schemas)) {
            const dataToValidate = req[property];

            const {error, value} = schema.validate(dataToValidate, {
                abortEarly: false,
                stripUnknown: true,
                convert: true,
            });

            if (error) {
                const errors = error.details.map((detail) => ({
                    field: `${property}.${detail.path.join(".")}`,
                    message: detail.message.replace(/['"]/g, ""),
                }));
                allErrors.push(...errors);
            } else {
                req[property] = value;
            }
        }

        if (allErrors.length > 0) {
            throw ApiError.badRequest("Validation failed", allErrors);
        }

        next();
    };
};

module.exports = validate;
module.exports.validateMultiple = validateMultiple;
