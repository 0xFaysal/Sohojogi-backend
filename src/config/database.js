// 1. Require dependencies
const pgPromise = require("pg-promise");
const config = require("./index");
const logger = require("../utils/logger");

// 2. Create pg-promise initialization options object
const initOptions = {
    // Connect event - fires when a new connection is established
    connect(e) {
        const cp = e.client.connectionParameters;
        logger.info("Connected to database: " + cp.database);
    },

    disconnect(e) {
        const cp = e.client.connectionParameters;
        logger.info("Disconnected from database: " + cp.database);
    },

    // Query event - fires for every query (useful for debugging)
    query(e) {
        // Only log in development to avoid performance issues in production
        if (config.app.isDevelopment) {
            logger.debug("QUERY: " + e.query);
        }
    },

    // Error event - fires on query errors
    error(err, e) {
        logger.error("Database Error: " + err.message);
        if (e && e.query) {
            logger.error("Failed Query: " + e.query);
        }
    },
};

// 3. Initialize pg-promise with options
const pgp = pgPromise(initOptions);

// 4. Configure PostgreSQL type parsers (IMPORTANT!)
//    BIGINT (type 20): Parse as integer, not string
pgp.pg.types.setTypeParser(20, (value) => {
    return parseInt(value, 10);
});
//    NUMERIC/DECIMAL (type 1700): Parse as float
pgp.pg.types.setTypeParser(1700, (value) => {
    return parseFloat(value);
});

// 5. Create the database instance using URI
//    For Neon PostgreSQL, we use connection string directly
//    pg-promise accepts a connection string (URI) directly
const db = pgp(config.db.uri);

// 6. Create a test connection function
const testConnection = async () => {
    try {
        // Use db.connect() to get a connection from the pool
        const connection = await db.connect();

        // Run a simple query to verify connection works
        const result = await connection.one(
            "SELECT NOW() as current_time, current_database() as database",
        );

        logger.info("✓ Database connection successful");
        logger.info("  Database: " + result.database);
        logger.info("  Server Time: " + result.current_time);

        // Release the connection back to pool
        connection.done();

        return true;
    } catch (error) {
        logger.error("✗ Database connection failed: " + error.message);
        throw error;
    }
};

// 7. Export db, pgp, raw pool, and testConnection
module.exports = {
    db,
    pgp,
    pool: db.$pool,
    testConnection,
};
