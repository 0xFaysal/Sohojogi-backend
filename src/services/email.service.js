/**
 * Email Service
 * Handles all email sending functionality using Nodemailer
 */

const nodemailer = require("nodemailer");
const config = require("../config");
const logger = require("../utils/logger");

class EmailService {
    constructor() {
        this.transporter = null;
        this.initialized = false;
    }

    /**
     * Initialize the email transporter
     */
    initialize() {
        if (this.initialized) return;

        // For development, use Ethereal (fake SMTP) or configured SMTP
        if (config.email && config.email.host) {
            this.transporter = nodemailer.createTransport({
                host: config.email.host,
                port: config.email.port || 587,
                secure: config.email.secure || false,
                auth: {
                    user: config.email.user,
                    pass: config.email.pass,
                },
            });
        } else {
            // Fallback: Log emails in development
            logger.warn(
                "Email service not configured. Emails will be logged only.",
            );
            this.transporter = null;
        }

        this.initialized = true;
    }

    /**
     * Send an email
     * @param {Object} options - Email options
     * @param {string} options.to - Recipient email
     * @param {string} options.subject - Email subject
     * @param {string} options.text - Plain text body
     * @param {string} options.html - HTML body
     */
    async sendEmail({to, subject, text, html}) {
        this.initialize();

        const mailOptions = {
            from:
                config.email?.from ||
                `"${config.app.name || "SOHOJOGI"}" <noreply@SOHOJOGI.com>`,
            to,
            subject,
            text,
            html,
        };

        // If no transporter configured, log the email
        if (!this.transporter) {
            logger.info("📧 Email would be sent (not configured):", {
                to,
                subject,
                text: text?.substring(0, 100),
            });
            return {success: true, logged: true};
        }

        try {
            const info = await this.transporter.sendMail(mailOptions);
            logger.info(`📧 Email sent: ${info.messageId} to ${to}`);
            return {success: true, messageId: info.messageId};
        } catch (error) {
            logger.error(`📧 Email failed to ${to}:`, error.message);
            throw error;
        }
    }

    /**
     * Send OTP verification email
     * @param {string} to - Recipient email
     * @param {string} otp - OTP code
     * @param {string} purpose - Purpose of OTP (REGISTRATION, PASSWORD_RESET, etc.)
     * @param {string} name - User's name (optional)
     */
    async sendOtpEmail(to, otp, purpose = "VERIFICATION", name = "User") {
        const purposeTexts = {
            REGISTRATION: {
                subject: "Verify Your SOHOJOGI Account",
                heading: "Welcome to SOHOJOGI!",
                message: "Please use the following OTP to verify your account:",
            },
            PASSWORD_RESET: {
                subject: "Reset Your SOHOJOGI Password",
                heading: "Password Reset Request",
                message: "Please use the following OTP to reset your password:",
            },
            LOGIN: {
                subject: "SOHOJOGI Login Verification",
                heading: "Login Verification",
                message: "Please use the following OTP to complete your login:",
            },
            EMAIL_CHANGE: {
                subject: "Verify Your New Email - SOHOJOGI",
                heading: "Email Change Verification",
                message:
                    "Please use the following OTP to verify your new email:",
            },
            PHONE_CHANGE: {
                subject: "SOHOJOGI Phone Verification",
                heading: "Phone Change Verification",
                message:
                    "Please use the following OTP to verify your phone change:",
            },
        };

        const content = purposeTexts[purpose] || purposeTexts.REGISTRATION;

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">SOHOJOGI</h1>
                            <p style="margin: 10px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Decentralized Credit Platform</p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px;">${
                                content.heading
                            }</h2>
                            <p style="margin: 0 0 10px 0; color: #666666; font-size: 16px; line-height: 1.5;">Hello ${name},</p>
                            <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.5;">${
                                content.message
                            }</p>
                            
                            <!-- OTP Box -->
                            <div style="text-align: center; margin: 30px 0;">
                                <div style="display: inline-block; padding: 20px 40px; background-color: #f8f9fa; border-radius: 8px; border: 2px dashed #667eea;">
                                    <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #333333;">${otp}</span>
                                </div>
                            </div>
                            
                            <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                ⏰ This OTP will expire in <strong>10 minutes</strong>.
                            </p>
                            <p style="margin: 10px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                🔒 If you didn't request this, please ignore this email or contact support.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                            <p style="margin: 10px 0 0 0; color: #999999; font-size: 12px;">
                                This is an automated message. Please do not reply.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        const text = `
${content.heading}

Hello ${name},

${content.message}

Your OTP: ${otp}

This OTP will expire in 10 minutes.

If you didn't request this, please ignore this email.

© ${new Date().getFullYear()} SOHOJOGI
        `;

        return this.sendEmail({
            to,
            subject: content.subject,
            text,
            html,
        });
    }

    /**
     * Send welcome email after successful registration
     */
    async sendWelcomeEmail(to, name) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Welcome to SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🎉 Welcome to SOHOJOGI!</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <p style="color: #666666; font-size: 16px; line-height: 1.6;">
                                Hi ${name},<br><br>
                                Welcome to SOHOJOGI - Bangladesh's first decentralized credit scoring platform!<br><br>
                                Your account has been successfully verified. You can now:
                            </p>
                            <ul style="color: #666666; font-size: 16px; line-height: 2;">
                                <li>Build your credit score through transactions</li>
                                <li>Access micro-loans from partner banks</li>
                                <li>Track your dues digitally</li>
                                <li>Enjoy seamless payment experiences</li>
                            </ul>
                            <p style="color: #666666; font-size: 16px;">
                                Get started by exploring your dashboard!
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; text-align: center; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">© ${new Date().getFullYear()} SOHOJOGI</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        return this.sendEmail({
            to,
            subject: "Welcome to SOHOJOGI! 🎉",
            text: `Welcome to SOHOJOGI, ${name}! Your account has been verified successfully.`,
            html,
        });
    }

    /**
     * Send password reset email with OTP and reset link/token
     * SECURITY: This is the ONLY way to get the reset token
     * The reset URL includes both token AND OTP for better UX
     */
    async sendPasswordResetEmail(to, otp, resetToken, name = "User") {
        // Include OTP in URL for auto-fill on frontend (better UX)
        const resetUrl = `${
            config.app.frontendUrl || "http://localhost:3000"
        }/auth/reset-password?token=${resetToken}&otp=${otp}`;

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your SOHOJOGI Password</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🔐 Password Reset</h1>
                            <p style="margin: 10px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">SOHOJOGI Security</p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 10px 0; color: #666666; font-size: 16px; line-height: 1.5;">Hello ${name},</p>
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.5;">
                                We received a request to reset your password. Use the OTP below to verify your identity:
                            </p>
                            
                            <!-- OTP Box -->
                            <div style="text-align: center; margin: 30px 0;">
                                <p style="color: #666666; font-size: 14px; margin-bottom: 10px;">Your Verification Code:</p>
                                <div style="display: inline-block; padding: 20px 40px; background-color: #fff3f3; border-radius: 8px; border: 2px dashed #e74c3c;">
                                    <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #e74c3c;">${otp}</span>
                                </div>
                            </div>

                            <!-- Reset Button -->
                            <div style="text-align: center; margin: 30px 0;">
                                <p style="color: #666666; font-size: 14px; margin-bottom: 15px;">Or click the button below:</p>
                                <a href="${resetUrl}" style="display: inline-block; padding: 15px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    Reset Password
                                </a>
                            </div>
                            
                            <!-- Security Warning -->
                            <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 30px 0;">
                                <p style="margin: 0; color: #856404; font-size: 14px;">
                                    ⚠️ <strong>Security Warning:</strong><br>
                                    • This link and OTP expire in <strong>10 minutes</strong><br>
                                    • Never share this OTP or link with anyone<br>
                                    • SOHOJOGI staff will never ask for your OTP
                                </p>
                            </div>
                            
                            <p style="margin: 20px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                If you didn't request this password reset, please ignore this email or contact support immediately if you suspect unauthorized access.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                            <p style="margin: 10px 0 0 0; color: #999999; font-size: 12px;">
                                This is an automated security message.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;

        const text = `
Password Reset Request

Hello ${name},

We received a request to reset your SOHOJOGI password.

Your OTP: ${otp}

Or use this link: ${resetUrl}

This OTP and link will expire in 10 minutes.

⚠️ Security Warning:
- Never share this OTP or link with anyone
- SOHOJOGI staff will never ask for your OTP

If you didn't request this, please ignore this email.

© ${new Date().getFullYear()} SOHOJOGI
        `;

        return this.sendEmail({
            to,
            subject: "🔐 Reset Your SOHOJOGI Password",
            text,
            html,
        });
    }
}

// Export singleton instance
const emailService = new EmailService();

// Add alias methods for compatibility
emailService.sendOtp = emailService.sendOtpEmail.bind(emailService);
emailService.sendPasswordReset =
    emailService.sendPasswordResetEmail.bind(emailService);

/**
 * Send shop approval notification
 */
emailService.sendShopApproved = async function (to, shopName) {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Shop Approved - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">✅ Shop Approved!</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <p style="color: #666666; font-size: 16px; line-height: 1.6;">
                                Great news!<br><br>
                                Your shop <strong>"${shopName}"</strong> has been approved and is now active on SOHOJOGI.<br><br>
                                You can now:
                            </p>
                            <ul style="color: #666666; font-size: 16px; line-height: 2;">
                                <li>Login to your shop dashboard</li>
                                <li>Add customers and create digital khatas</li>
                                <li>Record dues and receive payments</li>
                                <li>Track your shop's credit score</li>
                            </ul>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; text-align: center; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">© ${new Date().getFullYear()} SOHOJOGI</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return this.sendEmail({
        to,
        subject: `✅ Your Shop "${shopName}" is Approved!`,
        text: `Great news! Your shop "${shopName}" has been approved and is now active on SOHOJOGI.`,
        html,
    });
};

/**
 * Send shop rejection notification
 */
emailService.sendShopRejected = async function (to, shopName, reason) {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Shop Registration Update - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">Shop Registration Update</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <p style="color: #666666; font-size: 16px; line-height: 1.6;">
                                We regret to inform you that your shop registration for <strong>"${shopName}"</strong> could not be approved at this time.
                            </p>
                            <div style="background-color: #fff3f3; border-left: 4px solid #e74c3c; padding: 15px; margin: 20px 0;">
                                <p style="margin: 0; color: #666666; font-size: 14px;">
                                    <strong>Reason:</strong><br>${reason}
                                </p>
                            </div>
                            <p style="color: #666666; font-size: 16px; line-height: 1.6;">
                                You may update your information and re-submit for review, or contact our support team for assistance.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; text-align: center; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">© ${new Date().getFullYear()} SOHOJOGI</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return this.sendEmail({
        to,
        subject: `Shop Registration Update - ${shopName}`,
        text: `Your shop "${shopName}" registration was not approved. Reason: ${reason}`,
        html,
    });
};

/**
 * Send bank welcome email with credentials
 */
emailService.sendBankWelcome = async function (
    to,
    bankName,
    temporaryPassword,
) {
    const loginUrl = `${
        config.app.frontendUrl || "http://localhost:3000"
    }/bank/login`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Welcome to SOHOJOGI - Bank Portal</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px;">🏦 Welcome to SOHOJOGI</h1>
                            <p style="margin: 10px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Bank Partner Portal</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px;">
                            <p style="color: #666666; font-size: 16px; line-height: 1.6;">
                                Dear ${bankName} Team,<br><br>
                                Your bank has been registered on the SOHOJOGI platform. You can now access the bank portal to:
                            </p>
                            <ul style="color: #666666; font-size: 16px; line-height: 2;">
                                <li>Review loan applications</li>
                                <li>Access credit scores of applicants</li>
                                <li>Disburse micro-loans</li>
                                <li>Track loan repayments</li>
                            </ul>
                            
                            <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                                <p style="margin: 0 0 10px 0; color: #333; font-weight: bold;">Your Login Credentials:</p>
                                <p style="margin: 0; color: #666666;">
                                    Email: <strong>${to}</strong><br>
                                    Temporary Password: <strong>${temporaryPassword}</strong>
                                </p>
                            </div>

                            <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
                                <p style="margin: 0; color: #856404; font-size: 14px;">
                                    ⚠️ <strong>Important:</strong><br>
                                    Please change your password immediately after first login.
                                </p>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${loginUrl}" style="display: inline-block; padding: 15px 40px; background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
                                    Login to Portal
                                </a>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; text-align: center; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">© ${new Date().getFullYear()} SOHOJOGI</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return this.sendEmail({
        to,
        subject: `Welcome to SOHOJOGI - ${bankName} Bank Portal`,
        text: `Welcome to SOHOJOGI! Your bank "${bankName}" has been registered. Login: ${to}, Temporary Password: ${temporaryPassword}. Please change your password after first login.`,
        html,
    });
};

/**
 * ==========================================
 * NOTIFICATION EMAIL TEMPLATES
 * ==========================================
 */

/**
 * Send generic notification email
 */
emailService.sendNotificationEmail = async function (
    to,
    notification,
    recipientName = "User",
) {
    const notificationStyles = {
        TRANSACTION: {color: "#667eea", icon: "💳", bgColor: "#f0f3ff"},
        PAYMENT: {color: "#27ae60", icon: "💰", bgColor: "#f0fff4"},
        REMINDER: {color: "#f39c12", icon: "⏰", bgColor: "#fff9e6"},
        SCORE: {color: "#9b59b6", icon: "📊", bgColor: "#f8f0ff"},
        SECURITY: {color: "#e74c3c", icon: "🔒", bgColor: "#fff0f0"},
        SYSTEM: {color: "#3498db", icon: "📢", bgColor: "#f0f8ff"},
        PROMOTION: {color: "#1abc9c", icon: "🎁", bgColor: "#f0fffc"},
        ACHIEVEMENT: {color: "#f1c40f", icon: "🏆", bgColor: "#fffcf0"},
        DEFAULT: {color: "#667eea", icon: "🔔", bgColor: "#f8f9fa"},
    };

    const style =
        notificationStyles[notification.notification_type] ||
        notificationStyles.DEFAULT;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${notification.title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, ${style.color} 0%, ${style.color}cc 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 48px;">${style.icon}</span>
                            <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 24px; font-weight: bold;">SOHOJOGI</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 10px 0; color: #666666; font-size: 16px;">Hi ${recipientName},</p>
                            
                            <div style="background-color: ${style.bgColor}; border-left: 4px solid ${style.color}; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
                                <h2 style="margin: 0 0 10px 0; color: #333333; font-size: 20px;">${notification.title}</h2>
                                <p style="margin: 0; color: #666666; font-size: 16px; line-height: 1.6;">${notification.message}</p>
                            </div>
                            
                            ${
                                notification.action_url
                                    ? `
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${notification.action_url}" style="display: inline-block; padding: 15px 40px; background: ${style.color}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    ${notification.action_text || "View Details"}
                                </a>
                            </div>
                            `
                                    : ""
                            }
                            
                            <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                This notification was sent from your SOHOJOGI account. You can manage your notification preferences in your account settings.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                            <p style="margin: 10px 0 0 0; color: #999999; font-size: 12px;">
                                <a href="${config.app.frontendUrl || "http://localhost:3000"}/settings/notifications" style="color: #667eea; text-decoration: none;">Manage Notification Settings</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const text = `
Hi ${recipientName},

${notification.title}

${notification.message}

${notification.action_url ? `View more: ${notification.action_url}` : ""}

---
© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `${style.icon} ${notification.title}`,
        text,
        html,
    });
};

/**
 * Send payment reminder email
 */
emailService.sendPaymentReminderEmail = async function (
    to,
    reminderData,
    recipientName = "User",
) {
    const {shop_name, amount, due_date, due_code, days_until_due} =
        reminderData;

    const urgencyColor =
        days_until_due <= 1
            ? "#e74c3c"
            : days_until_due <= 3
              ? "#f39c12"
              : "#27ae60";
    const urgencyText =
        days_until_due <= 1
            ? "Urgent!"
            : days_until_due <= 3
              ? "Due Soon"
              : "Upcoming";

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Reminder - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, ${urgencyColor} 0%, ${urgencyColor}cc 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 48px;">⏰</span>
                            <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 24px; font-weight: bold;">Payment Reminder</h1>
                            <span style="display: inline-block; padding: 5px 15px; background: rgba(255,255,255,0.2); border-radius: 20px; color: #ffffff; font-size: 14px; margin-top: 10px;">${urgencyText}</span>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px;">Hi ${recipientName},</p>
                            <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                                This is a friendly reminder about your upcoming payment:
                            </p>
                            
                            <!-- Payment Details Card -->
                            <div style="background-color: #f8f9fa; border-radius: 12px; padding: 25px; margin: 20px 0;">
                                <table style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Shop</span><br>
                                            <span style="color: #333; font-size: 18px; font-weight: bold;">${shop_name}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Due Code</span><br>
                                            <span style="color: #333; font-size: 16px; font-family: monospace;">${due_code}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Amount Due</span><br>
                                            <span style="color: ${urgencyColor}; font-size: 28px; font-weight: bold;">৳${parseFloat(amount).toLocaleString()}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0;">
                                            <span style="color: #999; font-size: 14px;">Due Date</span><br>
                                            <span style="color: #333; font-size: 18px;">${new Date(due_date).toLocaleDateString("en-US", {weekday: "long", year: "numeric", month: "long", day: "numeric"})}</span>
                                            <span style="display: block; color: ${urgencyColor}; font-size: 14px; margin-top: 5px;">
                                                ${days_until_due === 0 ? "⚠️ Due Today!" : days_until_due === 1 ? "⚠️ Due Tomorrow!" : `📅 ${days_until_due} days remaining`}
                                            </span>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${config.app.frontendUrl || "http://localhost:3000"}/dashboard/user/dues" style="display: inline-block; padding: 15px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    View My Dues
                                </a>
                            </div>
                            
                            <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                💡 <strong>Tip:</strong> Paying on time helps improve your credit score!
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const text = `
Payment Reminder

Hi ${recipientName},

You have an upcoming payment:

Shop: ${shop_name}
Due Code: ${due_code}
Amount: ৳${parseFloat(amount).toLocaleString()}
Due Date: ${new Date(due_date).toLocaleDateString()}
Days Remaining: ${days_until_due}

Paying on time helps improve your credit score!

© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `⏰ Payment Reminder: ৳${parseFloat(amount).toLocaleString()} due ${days_until_due === 0 ? "today" : days_until_due === 1 ? "tomorrow" : `in ${days_until_due} days`}`,
        text,
        html,
    });
};

/**
 * Send security alert email
 */
emailService.sendSecurityAlertEmail = async function (
    to,
    alertData,
    recipientName = "User",
) {
    const {
        alert_type,
        severity,
        description,
        ip_address,
        device_info,
        location,
    } = alertData;

    const severityColors = {
        HIGH: "#e74c3c",
        MEDIUM: "#f39c12",
        LOW: "#3498db",
    };

    const color = severityColors[severity] || severityColors.MEDIUM;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Security Alert - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, ${color} 0%, ${color}cc 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 48px;">🔒</span>
                            <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 24px; font-weight: bold;">Security Alert</h1>
                            <span style="display: inline-block; padding: 5px 15px; background: rgba(255,255,255,0.2); border-radius: 20px; color: #ffffff; font-size: 14px; margin-top: 10px;">${severity} PRIORITY</span>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px;">Hi ${recipientName},</p>
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                                We detected unusual activity on your SOHOJOGI account:
                            </p>
                            
                            <!-- Alert Details Card -->
                            <div style="background-color: #fff0f0; border: 1px solid ${color}; border-radius: 12px; padding: 25px; margin: 20px 0;">
                                <h3 style="margin: 0 0 15px 0; color: ${color}; font-size: 18px;">${alert_type.replace(/_/g, " ")}</h3>
                                <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px; line-height: 1.6;">${description}</p>
                                
                                <table style="width: 100%; border-collapse: collapse;">
                                    ${
                                        ip_address
                                            ? `
                                    <tr>
                                        <td style="padding: 8px 0; color: #999; font-size: 14px; width: 100px;">IP Address:</td>
                                        <td style="padding: 8px 0; color: #333; font-size: 14px; font-family: monospace;">${ip_address}</td>
                                    </tr>
                                    `
                                            : ""
                                    }
                                    ${
                                        device_info
                                            ? `
                                    <tr>
                                        <td style="padding: 8px 0; color: #999; font-size: 14px;">Device:</td>
                                        <td style="padding: 8px 0; color: #333; font-size: 14px;">${device_info}</td>
                                    </tr>
                                    `
                                            : ""
                                    }
                                    ${
                                        location
                                            ? `
                                    <tr>
                                        <td style="padding: 8px 0; color: #999; font-size: 14px;">Location:</td>
                                        <td style="padding: 8px 0; color: #333; font-size: 14px;">${location}</td>
                                    </tr>
                                    `
                                            : ""
                                    }
                                    <tr>
                                        <td style="padding: 8px 0; color: #999; font-size: 14px;">Time:</td>
                                        <td style="padding: 8px 0; color: #333; font-size: 14px;">${new Date().toLocaleString()}</td>
                                    </tr>
                                </table>
                            </div>

                            <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
                                <p style="margin: 0; color: #856404; font-size: 14px;">
                                    <strong>⚠️ If this wasn't you:</strong><br>
                                    • Change your password immediately<br>
                                    • Enable two-factor authentication<br>
                                    • Contact our support team
                                </p>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${config.app.frontendUrl || "http://localhost:3000"}/settings/security" style="display: inline-block; padding: 15px 40px; background: ${color}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    Review Account Security
                                </a>
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                            <p style="margin: 10px 0 0 0; color: #999999; font-size: 12px;">
                                If you have concerns, contact us at support@sohojogi.com
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const text = `
Security Alert - ${severity} PRIORITY

Hi ${recipientName},

We detected unusual activity on your SOHOJOGI account:

Alert Type: ${alert_type}
Description: ${description}
${ip_address ? `IP Address: ${ip_address}` : ""}
${device_info ? `Device: ${device_info}` : ""}
${location ? `Location: ${location}` : ""}
Time: ${new Date().toLocaleString()}

If this wasn't you:
- Change your password immediately
- Enable two-factor authentication
- Contact our support team

© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `🔒 Security Alert: ${alert_type.replace(/_/g, " ")}`,
        text,
        html,
    });
};

/**
 * Send credit score change notification email
 */
emailService.sendScoreChangeEmail = async function (
    to,
    scoreData,
    recipientName = "User",
) {
    const {old_score, new_score, change_reason} = scoreData;
    const scoreDiff = new_score - old_score;
    const isIncrease = scoreDiff > 0;

    const color = isIncrease ? "#27ae60" : "#e74c3c";
    const icon = isIncrease ? "📈" : "📉";

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Credit Score Update - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, ${color} 0%, ${color}cc 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 48px;">${icon}</span>
                            <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 24px; font-weight: bold;">Credit Score ${isIncrease ? "Increased" : "Decreased"}</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px;">Hi ${recipientName},</p>
                            <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                                ${isIncrease ? "Great news! Your credit score has improved!" : "Your credit score has changed. Here are the details:"}
                            </p>
                            
                            <!-- Score Display -->
                            <div style="text-align: center; margin: 30px 0;">
                                <table style="width: 100%; max-width: 400px; margin: 0 auto; border-collapse: collapse;">
                                    <tr>
                                        <td style="text-align: center; padding: 20px;">
                                            <span style="color: #999; font-size: 14px;">Previous Score</span><br>
                                            <span style="color: #333; font-size: 42px; font-weight: bold;">${old_score}</span>
                                        </td>
                                        <td style="text-align: center; padding: 20px;">
                                            <span style="font-size: 24px;">→</span>
                                        </td>
                                        <td style="text-align: center; padding: 20px;">
                                            <span style="color: #999; font-size: 14px;">New Score</span><br>
                                            <span style="color: ${color}; font-size: 42px; font-weight: bold;">${new_score}</span>
                                        </td>
                                    </tr>
                                </table>
                                
                                <div style="display: inline-block; padding: 10px 25px; background-color: ${isIncrease ? "#f0fff4" : "#fff0f0"}; border-radius: 25px; margin-top: 20px;">
                                    <span style="color: ${color}; font-size: 18px; font-weight: bold;">${isIncrease ? "+" : ""}${scoreDiff} points</span>
                                </div>
                            </div>
                            
                            ${
                                change_reason
                                    ? `
                            <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
                                <p style="margin: 0; color: #666666; font-size: 14px;">
                                    <strong>Reason:</strong> ${change_reason}
                                </p>
                            </div>
                            `
                                    : ""
                            }

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${config.app.frontendUrl || "http://localhost:3000"}/dashboard/user/credit-score" style="display: inline-block; padding: 15px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    View Score Details
                                </a>
                            </div>
                            
                            ${
                                !isIncrease
                                    ? `
                            <p style="margin: 30px 0 0 0; color: #999999; font-size: 14px; line-height: 1.5;">
                                💡 <strong>Tips to improve your score:</strong><br>
                                • Pay your dues on time<br>
                                • Maintain regular transactions<br>
                                • Keep your account information updated
                            </p>
                            `
                                    : ""
                            }
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const text = `
Credit Score ${isIncrease ? "Increased" : "Decreased"}

Hi ${recipientName},

Your credit score has changed:

Previous Score: ${old_score}
New Score: ${new_score}
Change: ${isIncrease ? "+" : ""}${scoreDiff} points

${change_reason ? `Reason: ${change_reason}` : ""}

© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `${icon} Your Credit Score ${isIncrease ? "Increased" : "Decreased"}: ${old_score} → ${new_score}`,
        text,
        html,
    });
};

/**
 * Send transaction notification email
 */
emailService.sendTransactionEmail = async function (
    to,
    transactionData,
    recipientName = "User",
) {
    const {transaction_type, amount, shop_name, status, due_code} =
        transactionData;

    const typeConfig = {
        DUE_CREATED: {color: "#f39c12", icon: "📝", title: "New Due Recorded"},
        PAYMENT_RECEIVED: {
            color: "#27ae60",
            icon: "✅",
            title: "Payment Confirmed",
        },
        PAYMENT_PENDING: {
            color: "#3498db",
            icon: "⏳",
            title: "Payment Pending",
        },
        DUE_APPROVED: {color: "#27ae60", icon: "✓", title: "Due Approved"},
        DEFAULT: {color: "#667eea", icon: "💳", title: "Transaction Update"},
    };

    const config_data = typeConfig[transaction_type] || typeConfig.DEFAULT;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config_data.title} - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px; text-align: center; background: linear-gradient(135deg, ${config_data.color} 0%, ${config_data.color}cc 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 48px;">${config_data.icon}</span>
                            <h1 style="margin: 10px 0 0 0; color: #ffffff; font-size: 24px; font-weight: bold;">${config_data.title}</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px 0; color: #666666; font-size: 16px;">Hi ${recipientName},</p>
                            
                            <!-- Transaction Details Card -->
                            <div style="background-color: #f8f9fa; border-radius: 12px; padding: 25px; margin: 20px 0;">
                                <table style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Shop</span><br>
                                            <span style="color: #333; font-size: 18px; font-weight: bold;">${shop_name}</span>
                                        </td>
                                    </tr>
                                    ${
                                        due_code
                                            ? `
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Due Code</span><br>
                                            <span style="color: #333; font-size: 16px; font-family: monospace;">${due_code}</span>
                                        </td>
                                    </tr>
                                    `
                                            : ""
                                    }
                                    <tr>
                                        <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                            <span style="color: #999; font-size: 14px;">Amount</span><br>
                                            <span style="color: ${config_data.color}; font-size: 28px; font-weight: bold;">৳${parseFloat(amount).toLocaleString()}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0;">
                                            <span style="color: #999; font-size: 14px;">Status</span><br>
                                            <span style="display: inline-block; padding: 5px 15px; background-color: ${config_data.color}20; color: ${config_data.color}; border-radius: 20px; font-size: 14px; font-weight: bold;">${status || transaction_type.replace(/_/g, " ")}</span>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${config.app.frontendUrl || "http://localhost:3000"}/dashboard/user/transactions" style="display: inline-block; padding: 15px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                                    View Transactions
                                </a>
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0; color: #999999; font-size: 12px;">
                                © ${new Date().getFullYear()} SOHOJOGI. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const text = `
${config_data.title}

Hi ${recipientName},

Transaction Details:
Shop: ${shop_name}
${due_code ? `Due Code: ${due_code}` : ""}
Amount: ৳${parseFloat(amount).toLocaleString()}
Status: ${status || transaction_type.replace(/_/g, " ")}

© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `${config_data.icon} ${config_data.title}: ৳${parseFloat(amount).toLocaleString()} - ${shop_name}`,
        text,
        html,
    });
};

/**
 * Send purchase receipt email after POS sale
 * @param {string} to - Customer email
 * @param {Object} receiptData - Receipt details
 * @param {string} receiptData.sale_code - Sale reference code
 * @param {string} receiptData.shop_name - Shop name
 * @param {Array}  receiptData.items - [{product_name, quantity, unit_price, total_price}]
 * @param {Array}  receiptData.payments - [{method, amount}]
 * @param {number} receiptData.subtotal
 * @param {number} receiptData.discount_amount
 * @param {number} receiptData.total_amount
 * @param {string} receiptData.payment_status - PAID/PARTIAL/DUE/PENDING
 * @param {number} receiptData.due_amount
 * @param {string} receiptData.customer_name
 * @param {string} receiptData.created_at
 */
emailService.sendPurchaseReceiptEmail = async function (to, receiptData) {
    const {
        sale_code,
        shop_name,
        items = [],
        payments = [],
        subtotal,
        discount_amount = 0,
        total_amount,
        payment_status,
        due_amount = 0,
        customer_name = "Valued Customer",
        created_at,
    } = receiptData;

    const saleDate = created_at
        ? new Date(created_at).toLocaleString("en-BD", {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : new Date().toLocaleString("en-BD", {
              dateStyle: "medium",
              timeStyle: "short",
          });

    const statusColors = {
        PAID: "#27ae60",
        PARTIAL: "#f39c12",
        DUE: "#e74c3c",
        PENDING: "#3498db",
    };
    const statusColor = statusColors[payment_status] || "#667eea";

    const itemsHtml = items
        .map(
            (i) => `
        <tr>
            <td style="padding: 10px 12px; border-bottom: 1px solid #eee; color: #333; font-size: 14px;">${i.product_name}</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #eee; color: #666; font-size: 14px; text-align: center;">${i.quantity}</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #eee; color: #666; font-size: 14px; text-align: right;">৳${parseFloat(i.unit_price).toLocaleString()}</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #eee; color: #333; font-size: 14px; text-align: right; font-weight: 600;">৳${parseFloat(i.total_price).toLocaleString()}</td>
        </tr>
    `,
        )
        .join("");

    const paymentsHtml = payments
        .map(
            (p) => `
        <tr>
            <td style="padding: 6px 0; color: #666; font-size: 14px;">${p.method.replace(/_/g, " ")}</td>
            <td style="padding: 6px 0; color: #333; font-size: 14px; text-align: right; font-weight: 600;">৳${parseFloat(p.amount).toLocaleString()}</td>
        </tr>
    `,
        )
        .join("");

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Purchase Receipt - SOHOJOGI</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 30px 40px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                            <span style="font-size: 40px;">🧾</span>
                            <h1 style="margin: 8px 0 0 0; color: #ffffff; font-size: 22px; font-weight: bold;">Purchase Receipt</h1>
                            <p style="margin: 5px 0 0 0; color: rgba(255,255,255,0.85); font-size: 14px;">${shop_name}</p>
                        </td>
                    </tr>

                    <!-- Sale Info -->
                    <tr>
                        <td style="padding: 30px 40px 15px 40px;">
                            <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Hi ${customer_name},</p>
                            <p style="margin: 0 0 20px 0; color: #666; font-size: 14px;">Thank you for your purchase! Here is your receipt:</p>

                            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
                                <tr>
                                    <td style="padding: 6px 0; color: #999; font-size: 13px;">Sale Code</td>
                                    <td style="padding: 6px 0; text-align: right; color: #333; font-size: 13px; font-family: monospace; font-weight: bold;">${sale_code}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #999; font-size: 13px;">Date</td>
                                    <td style="padding: 6px 0; text-align: right; color: #333; font-size: 13px;">${saleDate}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #999; font-size: 13px;">Status</td>
                                    <td style="padding: 6px 0; text-align: right;">
                                        <span style="display: inline-block; padding: 3px 12px; background-color: ${statusColor}20; color: ${statusColor}; border-radius: 12px; font-size: 12px; font-weight: bold;">${payment_status}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Items Table -->
                    <tr>
                        <td style="padding: 0 40px;">
                            <table style="width: 100%; border-collapse: collapse; background-color: #f8f9fa; border-radius: 8px; overflow: hidden;">
                                <thead>
                                    <tr style="background-color: #eef0f5;">
                                        <th style="padding: 12px; text-align: left; color: #555; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Item</th>
                                        <th style="padding: 12px; text-align: center; color: #555; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Qty</th>
                                        <th style="padding: 12px; text-align: right; color: #555; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Price</th>
                                        <th style="padding: 12px; text-align: right; color: #555; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${itemsHtml}
                                </tbody>
                            </table>
                        </td>
                    </tr>

                    <!-- Totals -->
                    <tr>
                        <td style="padding: 20px 40px;">
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="padding: 6px 0; color: #999; font-size: 14px;">Subtotal</td>
                                    <td style="padding: 6px 0; color: #333; font-size: 14px; text-align: right;">৳${parseFloat(subtotal).toLocaleString()}</td>
                                </tr>
                                ${
                                    discount_amount > 0
                                        ? `
                                <tr>
                                    <td style="padding: 6px 0; color: #27ae60; font-size: 14px;">Discount</td>
                                    <td style="padding: 6px 0; color: #27ae60; font-size: 14px; text-align: right;">-৳${parseFloat(discount_amount).toLocaleString()}</td>
                                </tr>`
                                        : ""
                                }
                                <tr style="border-top: 2px solid #333;">
                                    <td style="padding: 12px 0; color: #333; font-size: 18px; font-weight: bold;">Total</td>
                                    <td style="padding: 12px 0; color: #333; font-size: 18px; font-weight: bold; text-align: right;">৳${parseFloat(total_amount).toLocaleString()}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Payments Breakdown -->
                    <tr>
                        <td style="padding: 0 40px 20px 40px;">
                            <div style="background-color: #f0f4ff; border-radius: 8px; padding: 15px 20px;">
                                <p style="margin: 0 0 10px 0; color: #555; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">Payment Breakdown</p>
                                <table style="width: 100%; border-collapse: collapse;">
                                    ${paymentsHtml}
                                    ${
                                        due_amount > 0
                                            ? `
                                    <tr>
                                        <td style="padding: 6px 0; color: #e74c3c; font-size: 14px; font-weight: 600;">Due Balance</td>
                                        <td style="padding: 6px 0; color: #e74c3c; font-size: 14px; font-weight: 600; text-align: right;">৳${parseFloat(due_amount).toLocaleString()}</td>
                                    </tr>`
                                            : ""
                                    }
                                </table>
                            </div>
                        </td>
                    </tr>

                    <!-- View Details Button -->
                    <tr>
                        <td style="padding: 10px 40px 30px 40px; text-align: center;">
                            <a href="${config.app.frontendUrl || "http://localhost:3000"}/dashboard/user/transactions" style="display: inline-block; padding: 14px 35px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px;">
                                View Transaction Details
                            </a>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 25px 40px; background-color: #f8f9fa; border-radius: 0 0 8px 8px; text-align: center;">
                            <p style="margin: 0 0 5px 0; color: #999; font-size: 12px;">Thank you for shopping at ${shop_name}!</p>
                            <p style="margin: 0; color: #bbb; font-size: 11px;">© ${new Date().getFullYear()} SOHOJOGI. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    const itemsText = items
        .map(
            (i) =>
                `  ${i.product_name} x${i.quantity} — ৳${parseFloat(i.unit_price).toLocaleString()} = ৳${parseFloat(i.total_price).toLocaleString()}`,
        )
        .join("\n");

    const paymentsText = payments
        .map(
            (p) =>
                `  ${p.method.replace(/_/g, " ")}: ৳${parseFloat(p.amount).toLocaleString()}`,
        )
        .join("\n");

    const text = `
Purchase Receipt — ${shop_name}

Hi ${customer_name},

Sale Code: ${sale_code}
Date: ${saleDate}
Status: ${payment_status}

Items:
${itemsText}

Subtotal: ৳${parseFloat(subtotal).toLocaleString()}${discount_amount > 0 ? `\nDiscount: -৳${parseFloat(discount_amount).toLocaleString()}` : ""}
Total: ৳${parseFloat(total_amount).toLocaleString()}

Payments:
${paymentsText}${due_amount > 0 ? `\nDue Balance: ৳${parseFloat(due_amount).toLocaleString()}` : ""}

Thank you for shopping at ${shop_name}!
© ${new Date().getFullYear()} SOHOJOGI
    `;

    return this.sendEmail({
        to,
        subject: `🧾 Purchase Receipt from ${shop_name} — ৳${parseFloat(total_amount).toLocaleString()} (${sale_code})`,
        text,
        html,
    });
};

module.exports = emailService;
