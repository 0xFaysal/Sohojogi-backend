/**
 * Validation Middleware
 * Uses Joi schemas to validate request data
 */

const ApiError = require('../utils/ApiError');

/**
 * Validate request body, query, or params against a Joi schema
 * @param {Object} schema - Joi validation schema
 * @param {string} property - Request property to validate ('body', 'query', 'params')
 */
const validate = (schema, property = 'body') => {
    return (req, res, next) => {
        const dataToValidate = req[property];
        
        const { error, value } = schema.validate(dataToValidate, {
            abortEarly: false, // Return all errors, not just the first
            stripUnknown: true, // Remove unknown fields
            convert: true // Convert types where possible
        });
        
        if (error) {
            // Format validation errors
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message.replace(/['"]/g, '')
            }));
            
            throw ApiError.badRequest('Validation failed', errors);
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
            
            const { error, value } = schema.validate(dataToValidate, {
                abortEarly: false,
                stripUnknown: true,
                convert: true
            });
            
            if (error) {
                const errors = error.details.map(detail => ({
                    field: `${property}.${detail.path.join('.')}`,
                    message: detail.message.replace(/['"]/g, '')
                }));
                allErrors.push(...errors);
            } else {
                req[property] = value;
            }
        }
        
        if (allErrors.length > 0) {
            throw ApiError.badRequest('Validation failed', allErrors);
        }
        
        next();
    };
};

module.exports = validate;
module.exports.validateMultiple = validateMultiple;
