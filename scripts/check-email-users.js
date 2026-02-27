/**
 * Script to check users in the database and test email sending
 */
require("dotenv").config();
const pgp = require("pg-promise")();
const db = pgp(process.env.DATABASE_URL);
const nodemailer = require("nodemailer");

async function main() {
    try {
        // Get users with their emails
        const users = await db.any(
            "SELECT id, first_name, last_name, email, phone, status, email_verified, created_at FROM users ORDER BY created_at DESC LIMIT 30"
        );
        console.log("=== USERS TABLE ===");
        console.log("Total retrieved:", users.length);
        users.forEach((u) => {
            const name = [u.first_name, u.last_name].filter(Boolean).join(" ") || "N/A";
            console.log(
                `  Name: ${name} | Email: ${u.email || "NO EMAIL"} | Phone: ${u.phone || "NO PHONE"} | Status: ${u.status} | EmailVerified: ${u.email_verified}`
            );
        });

        // Check notifications table recent records
        const notifs = await db.any(
            "SELECT id, recipient_type, recipient_id, notification_type, channel, delivery_status, created_at FROM notifications ORDER BY created_at DESC LIMIT 15"
        );
        console.log("\n=== RECENT NOTIFICATIONS ===");
        if (notifs.length === 0) {
            console.log("  No notifications found in database");
        }
        notifs.forEach((n) => {
            console.log(
                `  ${n.recipient_type} | ${n.notification_type} | ${n.channel} | status:${n.delivery_status} | ${n.created_at}`
            );
        });

        // Check notification_settings table
        try {
            const settings = await db.any(
                "SELECT entity_type, entity_id, email_enabled, push_enabled, sms_enabled FROM notification_settings LIMIT 10"
            );
            console.log("\n=== NOTIFICATION SETTINGS ===");
            if (settings.length === 0) {
                console.log("  No notification settings found");
            }
            settings.forEach((s) => {
                console.log(
                    `  ${s.entity_type} | email:${s.email_enabled} | push:${s.push_enabled} | sms:${s.sms_enabled}`
                );
            });
        } catch (e) {
            console.log("  notification_settings table error:", e.message);
        }

        // Check OTP verifications
        const otps = await db.any(
            "SELECT entity_type, sent_to, purpose, channel, is_used, created_at FROM otp_verifications ORDER BY created_at DESC LIMIT 10"
        );
        console.log("\n=== RECENT OTP VERIFICATIONS ===");
        if (otps.length === 0) {
            console.log("  No OTP records found");
        }
        otps.forEach((o) => {
            console.log(
                `  ${o.entity_type} | to:${o.sent_to} | purpose:${o.purpose} | channel:${o.channel} | used:${o.is_used} | ${o.created_at}`
            );
        });

        // Now test sending a real email to the first user with an email
        const userWithEmail = users.find((u) => u.email);
        if (userWithEmail) {
            console.log("\n=== SENDING TEST EMAIL ===");
            console.log(`Sending test to: ${userWithEmail.email}`);
            const userName = [userWithEmail.first_name, userWithEmail.last_name].filter(Boolean).join(" ") || "User";
            
            const transporter = nodemailer.createTransport({
                host: process.env.EMAIL_HOST,
                port: parseInt(process.env.EMAIL_PORT) || 587,
                secure: process.env.EMAIL_SECURE === "true",
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS,
                },
            });

            const info = await transporter.sendMail({
                from: `"Sohojogi" <${process.env.EMAIL_USER}>`,
                to: userWithEmail.email,
                subject: "Sohojogi - System Test Notification",
                html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                    <h2 style="color: #667eea;">Sohojogi System Test</h2>
                    <p>Hello ${userName},</p>
                    <p>This is a test notification email from the Sohojogi system. The email service is now working correctly.</p>
                    <p>Date: ${new Date().toLocaleString()}</p>
                    <hr>
                    <p style="color: #888; font-size: 12px;">This is an automated test message from Sohojogi.</p>
                </div>
                `,
                text: `Hello ${userName}, this is a test notification email from Sohojogi. Date: ${new Date().toLocaleString()}`,
            });
            console.log("Test email sent successfully! MessageId:", info.messageId);
            console.log("To:", userWithEmail.email);
        } else {
            console.log("\n  No users with email addresses found to send test email");
        }

    } catch (e) {
        console.error("Error:", e.message);
        console.error(e.stack);
    } finally {
        await db.$pool.end();
    }
}

main();
