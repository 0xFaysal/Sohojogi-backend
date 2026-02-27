require("dotenv").config();
const pgp = require("pg-promise")();
const db = pgp(process.env.DATABASE_URL);

async function main() {
    try {
        // Check actual column names in users table
        const cols = await db.any(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position"
        );
        console.log("=== USERS TABLE COLUMNS ===");
        cols.forEach(c => console.log(`  ${c.column_name} (${c.data_type})`));

        // Get list of all tables
        const tables = await db.any(
            "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
        );
        console.log("\n=== ALL TABLES ===");
        tables.forEach(t => console.log(`  ${t.table_name}`));

    } catch(e) {
        console.error("Error:", e.message);
    } finally {
        await db.$pool.end();
    }
}
main();
