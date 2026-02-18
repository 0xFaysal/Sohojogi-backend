// 1. Require necessary modules:
const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");
const config = require("../config");

// 2. Define log format using winston.format.combine():
//    - Add timestamp with format 'YYYY-MM-DD HH:mm:ss'
//    - Add errors({ stack: true }) to capture stack traces
//    - Add a custom printf that outputs: [timestamp] [LEVEL]: message
const {combine, timestamp, printf, errors, colorize} = winston.format;
const logFormat = combine(
    timestamp({format: "YYYY-MM-DD HH:mm:ss"}),
    errors({stack: true}),
    printf(({timestamp, level, message, stack}) => {
        return stack
            ? `[${timestamp}] [${level.toUpperCase()}]: ${stack}`
            : `[${timestamp}] [${level.toUpperCase()}]: ${message}`;
    }),
);

// 3. Define console format (separate from file format):
//    - Add colorize({ all: true }) for colored output
//    - Same timestamp and printf structure
const consoleFormat = combine(
    colorize({all: true}),
    timestamp({format: "YYYY-MM-DD HH:mm:ss"}),
    printf(({timestamp, level, message, stack}) => {
        return stack
            ? `[${timestamp}] [${level}]: ${stack}`
            : `[${timestamp}] [${level}]: ${message}`;
    }),
);

// 4. Create transports array:
//    - Console transport with consoleFormat
const transports = [
    new winston.transports.Console({
        format: consoleFormat,
    }),
];

// 5. Add file transports (only in development/production):
//    - Error log: logs only 'error' level to 'error-%DATE%.log'
//    - Combined log: logs all levels to 'combined-%DATE%.log'
//    - Use DailyRotateFile with:
//      - datePattern: 'YYYY-MM-DD'
//      - maxSize: '20m'
//      - maxFiles: '14d' (keep 14 days)
if (
    ["development"].includes(process.env.NODE_ENV) ||
    (process.env.NODE_ENV === "production" && !process.env.VERCEL)
) {
    transports.push(
        new DailyRotateFile({
            filename: path.join(config.logging.filePath, "error-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            level: "error",
            maxSize: "20m",
            maxFiles: "14d",
            format: logFormat,
        }),
        new DailyRotateFile({
            filename: path.join(config.logging.filePath, "combined-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            maxSize: "20m",
            maxFiles: "14d",
            format: logFormat,
        }),
    );
}

// 6. Create the logger with winston.createLogger():
//    - level: from config.logging.level
//    - format: your logFormat
//    - transports: your transports array
//    - exitOnError: false
const logger = winston.createLogger({
    level: config.logging.level,
    format: logFormat,
    transports: transports,
    exitOnError: false,
});

// 7. Add a stream property for Morgan integration:
//    logger.stream = { write: (message) => logger.http(message.trim()) }
logger.stream = {
    write: (message) => {
        logger.http(message.trim());
    },
};

// 8. Add helper methods for structured logging:
//    - logger.logError(error, req) - logs errors with request context
//    - logger.logDb(query, params, duration) - logs database queries
//    - logger.logAuth(action, userId, success, ip) - logs auth events
logger.logError = (error, req = null) => {
    let logMessage = `Error: ${error.message}`;
    if (req) {
        logMessage += ` | URL: ${req.originalUrl} | Method: ${req.method} | IP: ${req.ip}`;
    }
    logger.error(logMessage);
};

logger.logDb = (query, params = [], duration = 0) => {
    const logMessage = `DB Query: ${query} | Params: ${JSON.stringify(params)} | Duration: ${duration}ms`;
    logger.info(logMessage);
};
logger.logAuth = (action, userId = null, success = true, ip = null) => {
    const status = success ? "SUCCESS" : "FAILURE";
    let logMessage = `Auth Action: ${action} | Status: ${status}`;
    if (userId) logMessage += ` | UserID: ${userId}`;
    if (ip) logMessage += ` | IP: ${ip}`;
    logger.info(logMessage);
};

// 9. Export the logger
module.exports = logger;
