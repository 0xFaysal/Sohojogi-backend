/**
 * Email Service
 * Handles all email sending functionality using Nodemailer
 */

const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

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
                "Email service not configured. Emails will be logged only."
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
    temporaryPassword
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

module.exports = emailService;
