/**
 * Post-migration health checks – run once, delete after.
 * Usage:  node src/test/post-migration-check.js
 */
require("dotenv").config();
const {db} = require("../config/database");

async function runChecks() {
    const results = [];
    try {
        // 1. account_lockouts table
        const lo = await db.one("SELECT COUNT(*) FROM account_lockouts");
        results.push({
            check: "account_lockouts table exists",
            status: "OK",
            detail: lo.count + " rows",
        });

        // 2. available_credit GENERATED column
        const cs = await db.oneOrNone(
            "SELECT credit_limit, used_credit, available_credit FROM credit_scores LIMIT 1",
        );
        if (cs) {
            const expected =
                parseFloat(cs.credit_limit) - parseFloat(cs.used_credit);
            const actual = parseFloat(cs.available_credit);
            const ok = Math.abs(expected - actual) < 0.01;
            results.push({
                check: "available_credit GENERATED",
                status: ok ? "OK" : "MISMATCH",
                detail: `expected ${expected}, got ${actual}`,
            });
        } else {
            results.push({
                check: "available_credit GENERATED",
                status: "SKIP (no rows)",
                detail: "",
            });
        }

        // 3. available_quantity GENERATED column
        const inv = await db.oneOrNone(
            "SELECT stock_quantity, reserved_quantity, available_quantity FROM inventory LIMIT 1",
        );
        if (inv) {
            const expected = inv.stock_quantity - inv.reserved_quantity;
            const ok = expected === inv.available_quantity;
            results.push({
                check: "available_quantity GENERATED",
                status: ok ? "OK" : "MISMATCH",
                detail: `expected ${expected}, got ${inv.available_quantity}`,
            });
        } else {
            results.push({
                check: "available_quantity GENERATED",
                status: "SKIP (no rows)",
                detail: "",
            });
        }

        // 4. coupon_usages.final_amount dropped
        const col = await db.oneOrNone(
            "SELECT column_name FROM information_schema.columns WHERE table_name='coupon_usages' AND column_name='final_amount'",
        );
        results.push({
            check: "coupon_usages.final_amount dropped",
            status: !col ? "OK" : "STILL EXISTS",
            detail: "",
        });

        // 5. failed_login_attempts / lockout_until dropped from all 4 tables
        const stale = await db.any(
            "SELECT table_name FROM information_schema.columns WHERE column_name IN ('failed_login_attempts','lockout_until') AND table_name IN ('users','shops','banks','admins')",
        );
        results.push({
            check: "failed_login_attempts/lockout_until dropped",
            status: stale.length === 0 ? "OK" : "STILL EXISTS",
            detail: stale.map((r) => r.table_name).join(", "),
        });

        // 6. account_lockouts UPSERT + DELETE round-trip
        const testId = "00000000-0000-0000-0000-000000000099";
        await db.none(
            `INSERT INTO account_lockouts(entity_type,entity_id,failed_attempts,locked_until,last_failed_at)
             VALUES('USER',$1,1,NULL,NOW())
             ON CONFLICT(entity_type,entity_id) DO UPDATE
               SET failed_attempts=account_lockouts.failed_attempts+1, updated_at=NOW()`,
            [testId],
        );
        // Run a second time to confirm increment
        await db.none(
            `INSERT INTO account_lockouts(entity_type,entity_id,failed_attempts,locked_until,last_failed_at)
             VALUES('USER',$1,1,NULL,NOW())
             ON CONFLICT(entity_type,entity_id) DO UPDATE
               SET failed_attempts=account_lockouts.failed_attempts+1, updated_at=NOW()`,
            [testId],
        );
        const row = await db.one(
            "SELECT failed_attempts FROM account_lockouts WHERE entity_type='USER' AND entity_id=$1",
            [testId],
        );
        await db.none("DELETE FROM account_lockouts WHERE entity_id=$1", [
            testId,
        ]);
        results.push({
            check: "account_lockouts UPSERT round-trip",
            status: row.failed_attempts === 2 ? "OK" : "WRONG COUNT",
            detail: `failed_attempts=${row.failed_attempts} (expected 2)`,
        });

        // 7. GENERATED column rejects manual write
        try {
            await db.none(
                "UPDATE credit_scores SET available_credit = 0 WHERE 1=0",
            );
            results.push({
                check: "GENERATED col rejects manual write",
                status: "WRITABLE (bad)",
                detail: "",
            });
        } catch (e) {
            // PostgreSQL raises: column "x" can only be updated to DEFAULT
            results.push({
                check: "GENERATED col rejects manual write",
                status: "OK",
                detail: e.message.substring(0, 70),
            });
        }

        // 8. Partial index on account_lockouts
        const idx = await db.oneOrNone(
            "SELECT indexname FROM pg_indexes WHERE tablename='account_lockouts' AND indexname='idx_account_lockouts_locked'",
        );
        results.push({
            check: "account_lockouts partial index",
            status: idx ? "OK" : "MISSING",
            detail: idx?.indexname || "",
        });

        // 9. ENTERPRISE plan no longer in subscription_plans
        const ent = await db.oneOrNone(
            "SELECT plan_code FROM subscription_plans WHERE plan_code='ENTERPRISE'",
        );
        results.push({
            check: "ENTERPRISE plan removed",
            status: !ent ? "OK" : "STILL EXISTS",
            detail: "",
        });

        // 10. Subscription plans are only FREE + PRO
        const plans = await db.any(
            "SELECT plan_code FROM subscription_plans ORDER BY plan_code",
        );
        const codes = plans.map((p) => p.plan_code).join(", ");
        results.push({
            check: "Only FREE + PRO plans exist",
            status: codes === "FREE, PRO" ? "OK" : `CHECK: ${codes}`,
            detail: codes,
        });

        // 11. Server can query auth path (simulate login SELECT shape)
        const userRow = await db.oneOrNone(
            `SELECT u.id, u.email, u.status, al.failed_attempts, al.locked_until
             FROM users u
             LEFT JOIN account_lockouts al ON al.entity_type='USER' AND al.entity_id=u.id
             LIMIT 1`,
        );
        results.push({
            check: "User login SELECT shape valid",
            status: "OK",
            detail: userRow ? `id=${userRow.id}` : "no users yet",
        });

        const shopRow = await db.oneOrNone(
            `SELECT s.id, s.shop_email, s.status, al.failed_attempts, al.locked_until
             FROM shops s
             LEFT JOIN account_lockouts al ON al.entity_type='SHOP' AND al.entity_id=s.id
             LIMIT 1`,
        );
        results.push({
            check: "Shop login SELECT shape valid",
            status: "OK",
            detail: shopRow ? `id=${shopRow.id}` : "no shops yet",
        });

        const bankRow = await db.oneOrNone(
            `SELECT b.id, b.bank_email, b.status, al.failed_attempts, al.locked_until
             FROM banks b
             LEFT JOIN account_lockouts al ON al.entity_type='BANK' AND al.entity_id=b.id
             LIMIT 1`,
        );
        results.push({
            check: "Bank login SELECT shape valid",
            status: "OK",
            detail: bankRow ? `id=${bankRow.id}` : "no banks yet",
        });

        const adminRow = await db.oneOrNone(
            `SELECT a.id, a.email, a.role, al.failed_attempts, al.locked_until
             FROM admins a
             LEFT JOIN account_lockouts al ON al.entity_type='ADMIN' AND al.entity_id=a.id
             LIMIT 1`,
        );
        results.push({
            check: "Admin login SELECT shape valid",
            status: "OK",
            detail: adminRow ? `id=${adminRow.id}` : "no admins yet",
        });
    } catch (err) {
        results.push({
            check: "FATAL ERROR",
            status: "ERROR",
            detail: err.message,
        });
    } finally {
        await db.$pool.end();
    }

    console.log("\n=== POST-MIGRATION HEALTH CHECKS ===\n");
    let pass = 0,
        fail = 0,
        skip = 0;
    results.forEach((r) => {
        if (r.status === "OK") {
            pass++;
        } else if (r.status.startsWith("SKIP")) {
            skip++;
        } else {
            fail++;
        }
        const icon =
            r.status === "OK"
                ? "OK"
                : r.status.startsWith("SKIP")
                  ? "SKIP"
                  : "FAIL";
        const line = `[${icon}] ${r.check.padEnd(44)}${r.detail ? "  — " + r.detail : ""}`;
        console.log(line);
    });
    console.log(
        `\n--- ${pass} passed | ${fail} failed | ${skip} skipped ---\n`,
    );
}

runChecks();
