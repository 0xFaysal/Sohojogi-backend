const fs = require("fs");
const path = require("path");
const {db} = require("../config/database");

// ==========================================
// MANUAL MIGRATION CONFIGURATION
// ==========================================
// Change this filename to the SQL file you want to run
// const SQL_FILENAME = '005_remove_shop_staff.sql';
// const SQL_FILENAME = '006_credit_score_config_table.sql';
// const SQL_FILENAME = '007_update_tier_names_constraint.sql';
// const SQL_FILENAME = '008_add_feedback_and_block_lists.sql';
// const SQL_FILENAME = '009_shop_tier_system.sql';
// const SQL_FILENAME = "010_custom_report_templates.sql";
// const SQL_FILENAME = "010_user_audit_trigger.sql";
// const SQL_FILENAME = "011_credit_score_disputes.sql";
// const SQL_FILENAME = "012_simplify_addresses.sql";
// const SQL_FILENAME = "013_simplify_banks.sql";
// const SQL_FILENAME = "020_approve_existing_shops.sql";
// const SQL_FILENAME = "022_communication_tables.sql";
const SQL_FILENAME = "023_expand_transaction_logs_entity_type.sql";
// ==========================================

async function runSimpleMigration() {
    try {
        console.log("--- Simple Migration Script ---");

        // Construct full path
        const filePath = path.join(__dirname, "migrations", SQL_FILENAME);
        console.log(`Target File: ${SQL_FILENAME}`);
        console.log(`Full Path:   ${filePath}`);

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            console.error(`\n❌ Error: File not found!`);
            console.error(
                `Please check if '${SQL_FILENAME}' exists in the 'src/db/migrations' folder.`,
            );
            process.exit(1);
        }

        // Read SQL content
        const sql = fs.readFileSync(filePath, "utf8");
        console.log(`\nExecuting SQL content...`);

        // Execute query
        await db.none(sql);

        console.log(`\n✅ Success! Database updated successfully.`);
    } catch (error) {
        console.error(`\n❌ Error executing SQL:`);
        console.error(error.message || error);
    } finally {
        console.log("\nDone.");
        // Force exit to close database pool
        process.exit();
    }
}

runSimpleMigration();
