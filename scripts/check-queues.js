require("dotenv").config();
const pgp = require("pg-promise")();
const db = pgp(process.env.DATABASE_URL);

async function main() {
    try {
        // Check email_queue columns
        const emailQueueCols = await db.any(
            "SELECT column_name, data_type, column_default FROM information_schema.columns WHERE table_name = 'email_queue' ORDER BY ordinal_position"
        );
        console.log("=== EMAIL_QUEUE TABLE COLUMNS ===");
        emailQueueCols.forEach(c => console.log(`  ${c.column_name} (${c.data_type}) default:${c.column_default}`));

        // Check recent email_queue entries
        const queue = await db.any("SELECT * FROM email_queue ORDER BY created_at DESC LIMIT 10");
        console.log("\n=== EMAIL_QUEUE ENTRIES ===");
        console.log("Count:", queue.length);
        queue.forEach(q => console.log(`  to:${q.to_email||q.recipient_email||q.email} | subject:${q.subject} | status:${q.status} | ${q.created_at}`));

        // Check notifications delivery_status distribution
        const dist = await db.any(
            "SELECT delivery_status, COUNT(*) as cnt FROM notifications GROUP BY delivery_status"
        );
        console.log("\n=== NOTIFICATION DELIVERY STATUS DISTRIBUTION ===");
        dist.forEach(d => console.log(`  ${d.delivery_status}: ${d.cnt}`));

        // Check the notifications table column constraints for delivery_status
        const constraints = await db.any(
            "SELECT column_name, column_default, is_nullable FROM information_schema.columns WHERE table_name = 'notifications' ORDER BY ordinal_position"
        );
        console.log("\n=== NOTIFICATIONS COLUMNS ===");
        constraints.forEach(c => console.log(`  ${c.column_name} | default:${c.column_default} | nullable:${c.is_nullable}`));

    } catch(e) {
        console.error("Error:", e.message);
    } finally {
        await db.$pool.end();
    }
}
main();
