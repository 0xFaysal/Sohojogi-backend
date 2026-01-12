/**
 * Database Seeder
 * Runs seed files to populate the database with initial data
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { db, pgp } = require('../config/database');

const SEEDS_DIR = path.join(__dirname, 'seeds');

async function runSeeds() {
    console.log('🌱 Starting database seeding...\n');

    try {
        // Get all SQL files in seeds directory
        const seedFiles = fs.readdirSync(SEEDS_DIR)
            .filter(file => file.endsWith('.sql'))
            .sort(); // Run in order (001_, 002_, etc.)

        if (seedFiles.length === 0) {
            console.log('No seed files found in', SEEDS_DIR);
            return;
        }

        console.log(`Found ${seedFiles.length} seed file(s):\n`);

        for (const file of seedFiles) {
            const filePath = path.join(SEEDS_DIR, file);
            console.log(`📄 Running: ${file}`);

            const sql = fs.readFileSync(filePath, 'utf-8');

            try {
                // Use multi() to allow multiple statements with results
                await db.multi(sql);
                console.log(`   ✅ ${file} - Success\n`);
            } catch (error) {
                console.error(`   ❌ ${file} - Failed`);
                console.error(`   Error: ${error.message}\n`);
                throw error; // Stop on first error
            }
        }

        console.log('🎉 All seeds completed successfully!');

    } catch (error) {
        console.error('\n❌ Seeding failed:', error.message);
        process.exit(1);
    } finally {
        pgp.end();
    }
}

// Run if called directly
if (require.main === module) {
    runSeeds();
}

module.exports = { runSeeds };
