#!/usr/bin/env node

/**
 * Seed Super Admin Script
 * =======================
 * Creates the initial SUPER_ADMIN account for the platform.
 * Run ONCE during initial deployment. Refuses to run if any admin exists.
 *
 * Usage:
 *   node scripts/seed-super-admin.js
 *
 * Environment variables (in .env):
 *   SUPER_ADMIN_USERNAME  - Unique username (default: superadmin)
 *   SUPER_ADMIN_EMAIL     - Login email (required)
 *   SUPER_ADMIN_PASSWORD  - Strong password (required, min 12 chars)
 *   SUPER_ADMIN_FULL_NAME - Display name (default: Super Admin)
 *   SUPER_ADMIN_PHONE     - Phone number (optional)
 */

require("dotenv").config({path: require("path").resolve(__dirname, "../.env")});

const {db, pgp} = require("../src/config/database");
const bcrypt = require("bcryptjs");

// ── Configuration ──────────────────────────────────────────────
const BCRYPT_ROUNDS = 14; // Admin-level security

const SUPER_ADMIN = {
    username: process.env.SUPER_ADMIN_USERNAME || "superadmin",
    email: process.env.SUPER_ADMIN_EMAIL,
    password: process.env.SUPER_ADMIN_PASSWORD,
    full_name: process.env.SUPER_ADMIN_FULL_NAME || "Super Admin",
    phone: process.env.SUPER_ADMIN_PHONE || null,
};

// ── Validation ─────────────────────────────────────────────────
function validate() {
    const errors = [];

    if (!SUPER_ADMIN.email) {
        errors.push("SUPER_ADMIN_EMAIL is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(SUPER_ADMIN.email)) {
        errors.push("SUPER_ADMIN_EMAIL is not a valid email");
    }

    if (!SUPER_ADMIN.password) {
        errors.push("SUPER_ADMIN_PASSWORD is required");
    } else if (SUPER_ADMIN.password.length < 12) {
        errors.push("SUPER_ADMIN_PASSWORD must be at least 12 characters");
    } else if (
        !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(
            SUPER_ADMIN.password,
        )
    ) {
        errors.push(
            "SUPER_ADMIN_PASSWORD must contain uppercase, lowercase, number, and special character (!@#$%^&*)",
        );
    }

    if (SUPER_ADMIN.username.length < 3 || SUPER_ADMIN.username.length > 50) {
        errors.push("SUPER_ADMIN_USERNAME must be 3-50 characters");
    }

    return errors;
}

// ── Main ───────────────────────────────────────────────────────
async function seed() {
    console.log("\n🔐 SOHOJOGI — Super Admin Seed Script");
    console.log("═".repeat(45));

    // 1. Validate environment variables
    const errors = validate();
    if (errors.length > 0) {
        console.error("\n❌ Validation failed:");
        errors.forEach((e) => console.error(`   • ${e}`));
        console.error(
            "\nSet these in your .env file or as environment variables.\n",
        );
        process.exit(1);
    }

    try {
        // 2. Check if any admin already exists
        const existingAdmin = await db.oneOrNone(
            "SELECT id, email, role FROM admins LIMIT 1",
        );

        if (existingAdmin) {
            console.log("\n⚠️  An admin already exists in the database:");
            console.log(`   Email: ${existingAdmin.email}`);
            console.log(`   Role:  ${existingAdmin.role}`);
            console.log(
                "\n   This script only runs when NO admins exist (first-time setup).",
            );
            console.log(
                "   Use the admin dashboard to create additional admins.\n",
            );
            process.exit(0);
        }

        // 3. Check email uniqueness (extra safety)
        const emailExists = await db.oneOrNone(
            "SELECT id FROM admins WHERE email = $1",
            [SUPER_ADMIN.email.toLowerCase()],
        );
        if (emailExists) {
            console.error("\n❌ Email already in use.\n");
            process.exit(1);
        }

        // 4. Hash password with admin-level bcrypt rounds
        console.log("\n⏳ Hashing password (14 bcrypt rounds)...");
        const passwordHash = await bcrypt.hash(
            SUPER_ADMIN.password,
            BCRYPT_ROUNDS,
        );

        // 5. Insert super admin
        const admin = await db.one(
            `INSERT INTO admins (username, email, password_hash, full_name, phone, role, status)
             VALUES ($1, $2, $3, $4, $5, 'SUPER_ADMIN', 'ACTIVE')
             RETURNING id, username, email, full_name, role, created_at`,
            [
                SUPER_ADMIN.username.toLowerCase(),
                SUPER_ADMIN.email.toLowerCase(),
                passwordHash,
                SUPER_ADMIN.full_name,
                SUPER_ADMIN.phone,
            ],
        );

        // 6. Log the creation in audit_trails
        await db.none(
            `INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, reason, ip_address)
             VALUES ('ADMIN', $1, 'CREATE', 'ADMIN', $1, $2, '127.0.0.1')`,
            [admin.id, "Initial SUPER_ADMIN created via seed script"],
        );

        // 7. Success output
        console.log("\n✅ Super Admin created successfully!");
        console.log("─".repeat(45));
        console.log(`   ID:       ${admin.id}`);
        console.log(`   Username: ${admin.username}`);
        console.log(`   Email:    ${admin.email}`);
        console.log(`   Name:     ${admin.full_name}`);
        console.log(`   Role:     ${admin.role}`);
        console.log(`   Created:  ${admin.created_at}`);
        console.log("─".repeat(45));
        console.log("\n📋 Next steps:");
        console.log(
            "   1. Login at /admin/login with the email & password above",
        );
        console.log("   2. Create additional admins from the admin dashboard");
        console.log("   3. Create the bank from the admin dashboard");
        console.log(
            "   4. Remove SUPER_ADMIN_PASSWORD from .env after first login\n",
        );
    } catch (error) {
        console.error("\n❌ Failed to create super admin:");
        console.error(`   ${error.message}\n`);
        process.exit(1);
    } finally {
        pgp.end(); // Close all database connections
    }
}

seed();
