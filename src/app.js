const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const cookieParser = require('cookie-parser');
const config = require('./config');
const logger = require('./utils/logger');

// Import routes
const { authRoutes } = require('./modules/auth');

// Create Express app
const app = express();
//Trust proxy (if behind a proxy like Nginx)
app.set('trust proxy', 1);

//=====================
// Middleware Setup
//=====================
app.use(helmet()); // Security headers
app.use(cors({
    origin: config.app.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
})); // Enable CORS

app.use(morgan(
    config.app.isDevelopment ? 'dev' : 'combined',
    { stream: logger.stream }
)); // HTTP request logging

app.use(express.json({ limit: '10mb' })); // Body parser
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // URL-encoded parser
app.use(cookieParser()); // Cookie parser for refresh tokens

app.use('/updates', express.static(path.join(__dirname, '../updates'))); // Static files

//=====================
// Health Check Endpoint
//=====================
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SHOJOGI API is running',
        timestamp: new Date().toISOString(),
        environment: config.app.env
    });
});

//=====================
//API Routes
//=====================

// Auth routes
app.use(`/api/${config.app.apiVersion}/auth`, authRoutes);

// API welcome route
app.get(`/api/${config.app.apiVersion}`, (req, res) => {
    res.json({
        success: true,
        message: `Welcome to SHOJOGI API ${config.app.apiVersion}`,
        documentation: `/api/${config.app.apiVersion}/docs`  // Future: Swagger docs
    });
});

//=====================
// Global Error Handling
//=====================

//404 Not Found handler
app.use((req, res, next) => {
    const ApiError = require('./utils/ApiError');
    next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// Global error handler 
app.use((err, req, res, next) => {
    const logger = require('./utils/logger');
    
    // Log the error
    logger.logError(err, req);
    
    // Determine status code
    const statusCode = err.statusCode || 500;
    
    // Prepare error response
    const errorResponse = {
        success: false,
        message: err.message || 'Internal Server Error',
        ...(config.app.isDevelopment && { stack: err.stack }),
        ...(err.errors && err.errors.length && { errors: err.errors })
    };
    
    res.status(statusCode).json(errorResponse);
});

module.exports = app;