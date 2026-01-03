// Test database connection
const { testConnection } = require('../config/database');
const logger = require('../utils/logger');

async function test() {
    try {
        logger.info('Testing Neon PostgreSQL connection...');
        await testConnection();
        logger.info('All tests passed!');
        process.exit(0);
    } catch (error) {
        logger.error('Test failed: ' + error.message);
        process.exit(1);
    }
}

test();