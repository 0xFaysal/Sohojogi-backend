// 1. Require dependencies
//    - your app from './app'
//    - your config from './config'
//    - your logger from './utils/logger'
//    - testConnection from './config/database'
const http = require('http');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { testConnection } = require('./config/database');
const socketService = require('./services/socket.service');

// 2. Create startup function (async)
const startServer = async () => {
    try {
        // 3. Test database connection first
        logger.info('Testing database connection...');
        await testConnection();
        logger.info('Database connected successfully ✓');
        
        // 4. Create HTTP server and initialize Socket.io
        const server = http.createServer(app);
        
        // Initialize Socket.io
        socketService.initialize(server);
        logger.info('Socket.io initialized ✓');
        
        // 5. Start the HTTP server
        server.listen(config.app.port, () => {
            logger.info(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 SHOJOGI API Server Started Successfully!             ║
║                                                           ║
║   Environment: ${config.app.env.padEnd(40)}║
║   Port: ${String(config.app.port).padEnd(47)}║
║   URL: ${config.app.url.padEnd(48)}║
║   Socket.io: Enabled                                      ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
            `);
        });
        
        // 5. Handle graceful shutdown
        //    When process receives SIGTERM or SIGINT (Ctrl+C)
        const gracefulShutdown = (signal) => {
            logger.info(`${signal} received. Shutting down gracefully...`);
            
            server.close(() => {
                logger.info('HTTP server closed.');
                // Close database connections here
                process.exit(0);
            });
            
            // Force close after 10 seconds
            setTimeout(() => {
                logger.error('Forcing shutdown...');
                process.exit(1);
            }, 10000);
        };
        
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        
    } catch (error) {
        // 6. Handle startup errors
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

// 7. Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit, just log
});

// 8. Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);  // Must exit on uncaught exception
});

// 9. Call the startup function
startServer();