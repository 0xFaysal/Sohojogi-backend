/**
 * Input Sanitization Middleware
 * Extra layer of protection against XSS and SQL injection
 */

/**
 * Sanitize string to prevent XSS
 */
const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
};

/**
 * Recursively sanitize object properties
 */
const sanitizeObject = (obj) => {
    if (obj === null || obj === undefined) return obj;
    
    if (typeof obj === 'string') {
        return sanitizeString(obj);
    }
    
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
    }
    
    if (typeof obj === 'object') {
        const sanitized = {};
        for (const key of Object.keys(obj)) {
            sanitized[key] = sanitizeObject(obj[key]);
        }
        return sanitized;
    }
    
    return obj;
};

/**
 * Validate that ID parameters are integers
 */
const validateIntParam = (param) => {
    if (param === undefined || param === null) return null;
    const num = parseInt(param, 10);
    if (isNaN(num) || num.toString() !== param.toString()) {
        return null;
    }
    return num;
};

/**
 * Middleware to sanitize request inputs
 */
const sanitizeInput = (req, res, next) => {
    // Sanitize body (skip for file uploads)
    if (req.body && !req.is('multipart/form-data')) {
        req.body = sanitizeObject(req.body);
    }
    
    // Validate and sanitize params (IDs should be integers)
    if (req.params) {
        for (const key of Object.keys(req.params)) {
            if (key.endsWith('Id') || key === 'id') {
                const validated = validateIntParam(req.params[key]);
                if (validated === null && req.params[key] !== undefined) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid ${key} parameter`
                    });
                }
                req.params[key] = validated;
            }
        }
    }
    
    // Sanitize query strings
    if (req.query) {
        req.query = sanitizeObject(req.query);
    }
    
    next();
};

module.exports = {
    sanitizeInput,
    sanitizeString,
    sanitizeObject,
    validateIntParam
};
