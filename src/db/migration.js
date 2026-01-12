/**
 * SHOJOGI Database Migration Runner
 * 
 * This script handles database schema migrations.
 * It reads SQL files from the migrations folder and executes them in order.
 * 
 * Usage:
 *   npm run migrate        - Run all pending migrations
 *   npm run migrate:status - Check migration status
 *   npm run migrate:reset  - Drop all tables and re-run migrations (DANGER!)
 */

const fs = require('fs');
const path = require('path');
const { db, pgp } = require('../config/database');
const logger = require('../utils/logger');

// Migrations directory path
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

/**
 * Create migrations tracking table if it doesn't exist
 */
const createMigrationsTable = async () => {
    const sql = `
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id SERIAL PRIMARY KEY,
            filename VARCHAR(255) UNIQUE NOT NULL,
            executed_at TIMESTAMPTZ DEFAULT NOW(),
            checksum VARCHAR(64),
            execution_time_ms INT
        );
    `;
    await db.none(sql);
    logger.info('✓ Migrations tracking table ready');
};

/**
 * Get list of already executed migrations
 */
const getExecutedMigrations = async () => {
    try {
        const result = await db.manyOrNone(
            'SELECT filename FROM schema_migrations ORDER BY id'
        );
        return result.map(row => row.filename);
    } catch (error) {
        // Table might not exist yet
        return [];
    }
};

/**
 * Get list of migration files from the migrations directory
 */
const getMigrationFiles = () => {
    if (!fs.existsSync(MIGRATIONS_DIR)) {
        logger.error('Migrations directory not found: ' + MIGRATIONS_DIR);
        return [];
    }
    
    const files = fs.readdirSync(MIGRATIONS_DIR)
        .filter(file => file.endsWith('.sql'))
        .sort(); // Sort alphabetically (001_, 002_, etc.)
    
    return files;
};

/**
 * Calculate a simple checksum for a file
 */
const calculateChecksum = (content) => {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(content).digest('hex').substring(0, 64);
};

/**
 * Execute a single migration file
 */
const executeMigration = async (filename) => {
    const filePath = path.join(MIGRATIONS_DIR, filename);
    const content = fs.readFileSync(filePath, 'utf-8');
    const checksum = calculateChecksum(content);
    
    const startTime = Date.now();
    
    logger.info(`\n${'='.repeat(60)}`);
    logger.info(`Running migration: ${filename}`);
    logger.info('='.repeat(60));
    
    try {
        // Execute the SQL file within a transaction
        await db.tx(async t => {
            // Split by semicolons but be careful with functions/triggers
            // For complex SQL, we execute the whole file at once
            await t.none(content);
            
            // Record the migration
            await t.none(
                `INSERT INTO schema_migrations (filename, checksum, execution_time_ms) 
                 VALUES ($1, $2, $3)`,
                [filename, checksum, Date.now() - startTime]
            );
        });
        
        const duration = Date.now() - startTime;
        logger.info(`✓ Migration completed in ${duration}ms`);
        
        return { success: true, duration };
    } catch (error) {
        logger.error(`✗ Migration failed: ${error.message}`);
        throw error;
    }
};

/**
 * Run all pending migrations
 */
const runMigrations = async () => {
    logger.info('\n' + '═'.repeat(60));
    logger.info('  SHOJOGI DATABASE MIGRATION');
    logger.info('═'.repeat(60) + '\n');
    
    try {
        // Ensure migrations table exists
        await createMigrationsTable();
        
        // Get executed and pending migrations
        const executedMigrations = await getExecutedMigrations();
        const migrationFiles = getMigrationFiles();
        
        const pendingMigrations = migrationFiles.filter(
            file => !executedMigrations.includes(file)
        );
        
        if (pendingMigrations.length === 0) {
            logger.info('✓ Database is up to date. No pending migrations.');
            return { success: true, executed: 0 };
        }
        
        logger.info(`Found ${pendingMigrations.length} pending migration(s):`);
        pendingMigrations.forEach(file => logger.info(`  - ${file}`));
        
        // Execute each pending migration
        let executedCount = 0;
        for (const migration of pendingMigrations) {
            await executeMigration(migration);
            executedCount++;
        }
        
        logger.info('\n' + '═'.repeat(60));
        logger.info(`  ✓ Successfully executed ${executedCount} migration(s)`);
        logger.info('═'.repeat(60) + '\n');
        
        return { success: true, executed: executedCount };
    } catch (error) {
        logger.error('\n' + '═'.repeat(60));
        logger.error('  ✗ MIGRATION FAILED');
        logger.error('═'.repeat(60));
        logger.error('Error: ' + error.message);
        throw error;
    }
};

/**
 * Show migration status
 */
const showStatus = async () => {
    logger.info('\n' + '═'.repeat(60));
    logger.info('  MIGRATION STATUS');
    logger.info('═'.repeat(60) + '\n');
    
    try {
        await createMigrationsTable();
        
        const executedMigrations = await db.manyOrNone(
            'SELECT filename, executed_at, execution_time_ms FROM schema_migrations ORDER BY id'
        );
        const migrationFiles = getMigrationFiles();
        
        if (executedMigrations.length === 0 && migrationFiles.length === 0) {
            logger.info('No migrations found.');
            return;
        }
        
        logger.info('Executed migrations:');
        if (executedMigrations.length === 0) {
            logger.info('  (none)');
        } else {
            executedMigrations.forEach(m => {
                const date = new Date(m.executed_at).toISOString().replace('T', ' ').substring(0, 19);
                logger.info(`  ✓ ${m.filename} (${date}, ${m.execution_time_ms}ms)`);
            });
        }
        
        const executedNames = executedMigrations.map(m => m.filename);
        const pending = migrationFiles.filter(f => !executedNames.includes(f));
        
        logger.info('\nPending migrations:');
        if (pending.length === 0) {
            logger.info('  (none - database is up to date)');
        } else {
            pending.forEach(f => logger.info(`  ○ ${f}`));
        }
        
        // Show table counts
        logger.info('\n' + '-'.repeat(40));
        logger.info('Database Statistics:');
        
        const tableCount = await db.one(`
            SELECT COUNT(*) as count 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
              AND table_type = 'BASE TABLE'
        `);
        logger.info(`  Tables: ${tableCount.count}`);
        
        const indexCount = await db.one(`
            SELECT COUNT(*) as count 
            FROM pg_indexes 
            WHERE schemaname = 'public'
        `);
        logger.info(`  Indexes: ${indexCount.count}`);
        
        const triggerCount = await db.one(`
            SELECT COUNT(*) as count 
            FROM information_schema.triggers 
            WHERE trigger_schema = 'public'
        `);
        logger.info(`  Triggers: ${triggerCount.count}`);
        
    } catch (error) {
        logger.error('Error getting migration status: ' + error.message);
        throw error;
    }
};

/**
 * Run a single SQL file (ad-hoc migration)
 * Usage: node src/db/migration.js file <path-to-sql-file>
 */
const runSingleFile = async (sqlFilePath) => {
    const filePath = path.resolve(sqlFilePath);
    
    logger.info('\n' + '═'.repeat(60));
    logger.info('  RUN SQL FILE');
    logger.info('═'.repeat(60) + '\n');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
        logger.error(`File not found: ${filePath}`);
        throw new Error('SQL file not found');
    }
    
    logger.info(`📁 File: ${filePath}`);
    
    // Read the SQL file
    const content = fs.readFileSync(filePath, 'utf-8');
    const checksum = calculateChecksum(content);
    const filename = path.basename(filePath);
    
    logger.info(`📄 SQL Preview:\n`);
    logger.info('-'.repeat(60));
    logger.info(content.length > 500 ? content.substring(0, 500) + '\n...' : content);
    logger.info('-'.repeat(60) + '\n');
    
    const startTime = Date.now();
    
    try {
        // Execute the SQL file within a transaction
        await db.tx(async t => {
            await t.none(content);
        });
        
        const duration = Date.now() - startTime;
        
        logger.info(`\n✓ SQL executed successfully in ${duration}ms`);
        
        // Optionally log to schema_migrations
        try {
            await createMigrationsTable();
            await db.none(
                `INSERT INTO schema_migrations (filename, checksum, execution_time_ms) 
                 VALUES ($1, $2, $3)
                 ON CONFLICT (filename) DO UPDATE SET 
                    executed_at = NOW(),
                    execution_time_ms = $3`,
                [filename, checksum, duration]
            );
            logger.info(`📝 Logged to schema_migrations`);
        } catch (logError) {
            logger.warn(`⚠️  Could not log migration: ${logError.message}`);
        }
        
        return { success: true, duration };
    } catch (error) {
        logger.error(`\n✗ SQL execution failed: ${error.message}`);
        if (error.detail) logger.error(`Detail: ${error.detail}`);
        if (error.hint) logger.error(`Hint: ${error.hint}`);
        throw error;
    }
};

/**
 * Reset database - DROP ALL TABLES and re-run migrations
 * WARNING: This is destructive!
 */
const resetDatabase = async () => {
    logger.warn('\n' + '!'.repeat(60));
    logger.warn('  ⚠️  WARNING: DATABASE RESET');
    logger.warn('  This will DROP ALL TABLES and data!');
    logger.warn('!'.repeat(60) + '\n');
    
    try {
        // Drop all tables in the public schema
        logger.info('Dropping all tables...');
        
        await db.tx(async t => {
            // Disable foreign key checks temporarily
            await t.none('SET session_replication_role = replica;');
            
            // Get all tables
            const tables = await t.manyOrNone(`
                SELECT tablename FROM pg_tables 
                WHERE schemaname = 'public'
            `);
            
            // Drop each table
            for (const table of tables) {
                await t.none(`DROP TABLE IF EXISTS "${table.tablename}" CASCADE`);
                logger.info(`  Dropped: ${table.tablename}`);
            }
            
            // Re-enable foreign key checks
            await t.none('SET session_replication_role = DEFAULT;');
            
            // Drop functions
            const functions = await t.manyOrNone(`
                SELECT proname FROM pg_proc 
                WHERE pronamespace = 'public'::regnamespace
            `);
            
            for (const func of functions) {
                try {
                    await t.none(`DROP FUNCTION IF EXISTS "${func.proname}" CASCADE`);
                } catch (e) {
                    // Ignore errors for built-in functions
                }
            }
        });
        
        logger.info('\n✓ All tables dropped');
        
        // Now run migrations fresh
        logger.info('\nRunning migrations from scratch...\n');
        await runMigrations();
        
        logger.info('\n✓ Database reset complete!');
        
    } catch (error) {
        logger.error('Reset failed: ' + error.message);
        throw error;
    }
};

/**
 * Main entry point
 */
const main = async () => {
    const command = process.argv[2] || 'run';
    
    try {
        switch (command) {
            case 'run':
            case 'up':
                await runMigrations();
                break;
                
            case 'status':
                await showStatus();
                break;
                
            case 'reset':
                // Require confirmation for reset
                if (process.argv[3] !== '--confirm') {
                    logger.error('Reset requires --confirm flag');
                    logger.error('Usage: npm run migrate:reset -- --confirm');
                    process.exit(1);
                }
                await resetDatabase();
                break;
            
            case 'file':
                // Run a specific SQL file
                const sqlFile = process.argv[3];
                if (!sqlFile) {
                    logger.error('Please provide a SQL file path');
                    logger.error('Usage: node src/db/migration.js file <path-to-sql-file>');
                    process.exit(1);
                }
                await runSingleFile(sqlFile);
                break;
                
            default:
                logger.error(`Unknown command: ${command}`);
                logger.info('Available commands: run, status, reset, file <path>');
                process.exit(1);
        }
        
        process.exit(0);
    } catch (error) {
        logger.error('Migration error: ' + error.message);
        process.exit(1);
    }
};

// Export functions for programmatic use
module.exports = {
    runMigrations,
    showStatus,
    resetDatabase,
    runSingleFile,
    createMigrationsTable,
    getExecutedMigrations,
    getMigrationFiles,
    executeMigration
};

// Run if called directly
if (require.main === module) {
    main();
}
