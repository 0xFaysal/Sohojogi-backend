/**
 * Backfill Email Notifications
 * ============================
 * This script sends emails for all existing PENDING notifications in the database.
 * It groups notifications by recipient and sends a digest email to each user.
 *
 * Run: node scripts/backfill-email-notifications.js
 */

require("dotenv").config();
const pgp = require("pg-promise")();
const db = pgp(process.env.DATABASE_URL);
const nodemailer = require("nodemailer");

// Create reusable transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Build HTML digest email for multiple notifications
 */
function buildDigestHtml(recipientName, notifications) {
    const rows = notifications
        .map(
            (n) => `
      <tr>
        <td style="padding:12px 15px;border-bottom:1px solid #f0f0f0;">
          <strong style="color:#333;font-size:14px;">${n.title}</strong><br>
          <span style="color:#666;font-size:13px;">${n.message}</span><br>
          <small style="color:#aaa;">${new Date(n.created_at).toLocaleString("en-BD", {timeZone: "Asia/Dhaka"})}</small>
        </td>
      </tr>`,
        )
        .join("");

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sohojogi Notifications</title>
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f4f4f4;">
  <table role="presentation" style="width:100%;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:30px 0;">
        <table role="presentation" style="width:600px;border-collapse:collapse;background-color:#fff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="padding:30px 40px 20px;text-align:center;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);border-radius:8px 8px 0 0;">
              <h1 style="margin:0;color:#fff;font-size:26px;font-weight:bold;">SOHOJOGI</h1>
              <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:13px;">Decentralized Credit Platform</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:30px 40px 10px;">
              <p style="color:#555;font-size:15px;margin:0 0 10px;">Hello ${recipientName || "there"},</p>
              <p style="color:#555;font-size:15px;margin:0 0 20px;">
                You have <strong>${notifications.length}</strong> notification${notifications.length > 1 ? "s" : ""} from Sohojogi:
              </p>
            </td>
          </tr>
          <!-- Notifications Table -->
          <tr>
            <td style="padding:0 40px 20px;">
              <table style="width:100%;border-collapse:collapse;border:1px solid #eee;border-radius:4px;">
                ${rows}
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 40px 30px;border-top:1px solid #eee;">
              <p style="color:#999;font-size:12px;margin:0;">This is an automated message from Sohojogi. Please log in to your dashboard to take action.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Get email for an entity
 */
async function getEmailForEntity(entityType, entityId) {
    if (entityType === "USER") {
        const row = await db.oneOrNone(
            "SELECT email, first_name, last_name FROM users WHERE id = $1",
            [entityId],
        );
        if (!row) return null;
        return {
            email: row.email,
            name: [row.first_name, row.last_name].filter(Boolean).join(" "),
        };
    } else if (entityType === "SHOP") {
        const row = await db.oneOrNone(
            "SELECT shop_email, shop_name FROM shops WHERE id = $1",
            [entityId],
        );
        return row ? {email: row.shop_email, name: row.shop_name} : null;
    } else if (entityType === "BANK") {
        const row = await db.oneOrNone(
            "SELECT bank_email, bank_name FROM banks WHERE id = $1",
            [entityId],
        );
        return row ? {email: row.bank_email, name: row.bank_name} : null;
    } else if (entityType === "ADMIN") {
        const row = await db.oneOrNone(
            "SELECT email FROM admins WHERE id = $1",
            [entityId],
        );
        return row ? {email: row.email, name: "Admin"} : null;
    }
    return null;
}

async function main() {
    try {
        // Verify SMTP connection
        await transporter.verify();
        console.log("✅ SMTP connection verified\n");

        // Get all PENDING notifications grouped by recipient
        const notifications = await db.any(`
            SELECT 
                recipient_type, recipient_id,
                json_agg(
                    json_build_object(
                        'id', id,
                        'title', title,
                        'message', message,
                        'notification_type', notification_type,
                        'created_at', created_at
                    ) ORDER BY created_at ASC
                ) as notifications,
                COUNT(*) as count
            FROM notifications
            WHERE delivery_status = 'PENDING'
            GROUP BY recipient_type, recipient_id
            ORDER BY recipient_type, count DESC
        `);

        console.log(`Found ${notifications.length} recipients with PENDING notifications\n`);

        let emailsSent = 0;
        let emailsFailed = 0;
        let emailsSkipped = 0;

        for (const group of notifications) {
            const {recipient_type, recipient_id, notifications: notifs, count} = group;
            
            console.log(`Processing ${recipient_type}:${recipient_id} — ${count} notifications`);

            // Get email for entity
            const entityInfo = await getEmailForEntity(recipient_type, recipient_id);
            
            if (!entityInfo || !entityInfo.email) {
                console.log(`  ⚠️  No email found — skipping`);
                emailsSkipped++;
                continue;
            }

            try {
                // Send digest email
                const htmlContent = buildDigestHtml(entityInfo.name, notifs);
                const textContent = notifs
                    .map((n) => `• ${n.title}: ${n.message}`)
                    .join("\n");

                const info = await transporter.sendMail({
                    from: `"Sohojogi" <${process.env.EMAIL_USER}>`,
                    to: entityInfo.email,
                    subject: `Sohojogi — You have ${count} pending notification${count > 1 ? "s" : ""}`,
                    html: htmlContent,
                    text: `Hello ${entityInfo.name || ""},\n\nYou have ${count} notifications:\n\n${textContent}\n\nPlease log in to your Sohojogi dashboard for details.`,
                });

                console.log(`  ✅ Email sent to ${entityInfo.email} — MessageId: ${info.messageId}`);

                // Mark notifications as SENT
                const notifIds = notifs.map((n) => n.id);
                await db.none(
                    `UPDATE notifications SET delivery_status = 'SENT' WHERE id = ANY($1::int[])`,
                    [notifIds],
                );

                // Insert into email_queue for tracking
                await db.none(
                    `INSERT INTO email_queue (recipient_email, recipient_type, recipient_id, subject, html_content, text_content, status, sent_at)
                     VALUES ($1, $2, $3, $4, $5, $6, 'SENT', NOW())`,
                    [
                        entityInfo.email,
                        recipient_type,
                        recipient_id,
                        `Sohojogi — You have ${count} pending notification${count > 1 ? "s" : ""}`,
                        htmlContent,
                        textContent,
                    ],
                );

                emailsSent++;
            } catch (err) {
                console.error(`  ❌ Failed to send to ${entityInfo.email}: ${err.message}`);
                emailsFailed++;
            }
        }

        console.log("\n========= SUMMARY =========");
        console.log(`✅ Emails sent:    ${emailsSent}`);
        console.log(`❌ Emails failed:  ${emailsFailed}`);
        console.log(`⚠️  Skipped:        ${emailsSkipped}`);
        console.log("============================");

    } catch (e) {
        console.error("Fatal error:", e.message);
        console.error(e.stack);
    } finally {
        await db.$pool.end();
    }
}

main();
