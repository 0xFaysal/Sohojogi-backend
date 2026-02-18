/**
 * Admin Bank Management Service (Simplified)
 * ============================================
 * Business logic for admin management of the platform bank
 *
 * NOTE: System supports only ONE bank. Admin creates it once.
 *
 * Features:
 * - A-BNK-001: View Bank (single bank) [H]
 * - A-BNK-002: Create Bank Account [H] (only if none exists)
 * - A-BNK-003: View Bank Profile [H]
 * - A-BNK-004: Edit Bank Details [M]
 * - A-BNK-005: View Bank Loan Portfolio [H]
 * - A-BNK-006: View Bank Commission [H]
 * - A-BNK-009: Suspend Bank [H]
 * - A-BNK-010: Activate Bank [M]
 * - A-BNK-011: Delete Bank [H]
 * - A-BNK-012: View Bank Activity [M]
 *
 * Tables Used:
 * - banks, bank_settings, bank_sessions, bank_commissions
 * - loans, loan_products, admin_audit_logs
 */

const {db} = require("../../../config/database");
const ApiError = require("../../../utils/ApiError");
const logger = require("../../../utils/logger");
const PasswordService = require("../../../services/password.service");
const emailService = require("../../../services/email.service");
const {
    generateRandomString,
    buildPaginationMeta,
    sanitizeObject,
} = require("../../../utils/helpers");

// Bank status enum
const BANK_STATUS = {
    ACTIVE: "ACTIVE",
    SUSPENDED: "SUSPENDED",
    INACTIVE: "INACTIVE",
};

class AdminBankService {
    /**
     * ==========================================
     * A-BNK-001: Get Bank
     * ==========================================
     * Get the platform bank (single bank system)
     * @returns {object} Bank info or null
     */
    async getBank() {
        const bank = await db.oneOrNone(`
      SELECT 
        b.id,
        b.bank_name,
        b.bank_email,
        b.bank_phone,
        b.bank_logo,
        b.status,
        b.email_verified,
        b.last_login,
        b.created_at,
        b.updated_at,
        (SELECT COUNT(*) FROM loan_products WHERE bank_id = b.id AND is_active = true) as active_products,
        (SELECT COUNT(*) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as active_loans,
        (SELECT COALESCE(SUM(outstanding_amount), 0) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as total_outstanding,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE bank_id = b.id) as total_commission
      FROM banks b
      WHERE b.status != 'INACTIVE'
      LIMIT 1
    `);

        return {bank};
    }

    /**
     * ==========================================
     * A-BNK-002: Create Bank Account
     * ==========================================
     * Create the platform bank (only one allowed)
     * @param {object} bankData - Bank information
     * @param {string} adminId - Admin creating the bank
     * @returns {object} Created bank
     */
    async createBank(bankData, adminId) {
        // Check if a bank already exists
        const existingBank = await db.oneOrNone(
            "SELECT id FROM banks WHERE status != 'INACTIVE' LIMIT 1",
        );

        if (existingBank) {
            throw ApiError.conflict(
                "A bank already exists in the system. Only one bank is allowed.",
            );
        }

        const {bankName, bankEmail, bankPhone, bankLogo, settings} = bankData;

        // Check for duplicate email
        const duplicateEmail = await db.oneOrNone(
            "SELECT id FROM banks WHERE bank_email = $1",
            [bankEmail],
        );
        if (duplicateEmail) {
            throw ApiError.conflict("Bank with this email already exists");
        }

        // Generate temporary password
        const tempPassword = generateRandomString(12);
        const passwordHash = await PasswordService.hashPassword(tempPassword);

        return await db.tx(async (t) => {
            // Create bank
            const bank = await t.one(
                `
        INSERT INTO banks (
          bank_name, bank_email, password_hash, bank_phone, bank_logo, status
        ) VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
        RETURNING id, bank_name, bank_email, bank_phone, bank_logo, status, created_at
      `,
                [
                    bankName,
                    bankEmail,
                    passwordHash,
                    bankPhone,
                    bankLogo || null,
                ],
            );

            // Create default settings
            const bankSettings = settings || {};
            await t.none(
                `
        INSERT INTO bank_settings (
          bank_id, default_min_loan, default_max_loan, 
          default_interest_rate, default_tenure_months,
          default_min_credit_score, auto_approve_enabled
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `,
                [
                    bank.id,
                    bankSettings.defaultMinLoan || 3000,
                    bankSettings.defaultMaxLoan || 50000,
                    bankSettings.defaultInterestRate || 15,
                    bankSettings.defaultTenureMonths || 12,
                    bankSettings.defaultMinCreditScore || 500,
                    bankSettings.autoApproveEnabled || false,
                ],
            );

            // Log admin action
            await t.none(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          new_value, description, ip_address
        ) VALUES ($1, 'CREATE', 'BANK', $2, $3, $4, $5)
      `,
                [
                    adminId,
                    bank.id,
                    JSON.stringify({bank_name: bankName}),
                    `Created platform bank: ${bankName}`,
                    bankData.ipAddress || "0.0.0.0",
                ],
            );

            // Send welcome email with credentials
            try {
                await emailService.sendBankWelcome(bankEmail, {
                    bankName,
                    loginEmail: bankEmail,
                    tempPassword,
                    loginUrl: `${process.env.FRONTEND_URL}/dashboard/bank`,
                });
            } catch (emailError) {
                logger.error("Failed to send bank welcome email:", emailError);
            }

            logger.info(`Admin ${adminId} created platform bank: ${bankName}`);

            return {
                ...sanitizeObject(bank),
                temp_password: tempPassword,
                message:
                    "Bank account created. Credentials sent to bank email.",
            };
        });
    }

    /**
     * ==========================================
     * A-BNK-003: View Bank Profile
     * ==========================================
     * Get detailed bank information
     * @param {string} bankId - Bank UUID
     * @returns {object} Complete bank profile
     */
    async getBankDetails(bankId) {
        const bank = await db.oneOrNone(
            `
      SELECT 
        b.id,
        b.bank_name,
        b.bank_email,
        b.bank_phone,
        b.bank_logo,
        b.status,
        b.email_verified,
        b.last_login,
        b.last_login_ip,
        b.created_at,
        b.updated_at
      FROM banks b
      WHERE b.id = $1
    `,
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        // Get bank settings
        const settings = await db.oneOrNone(
            "SELECT * FROM bank_settings WHERE bank_id = $1",
            [bankId],
        );

        // Get loan products
        const loanProducts = await db.manyOrNone(
            `
      SELECT 
        id, product_name, product_code, description,
        min_amount, max_amount, interest_rate, interest_type,
        min_tenure_months, max_tenure_months, processing_fee_percent,
        min_credit_score, is_active, created_at
      FROM loan_products
      WHERE bank_id = $1
      ORDER BY is_active DESC, product_name ASC
    `,
            [bankId],
        );

        // Get summary statistics
        const stats = await db.one(
            `
      SELECT 
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1) as total_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'ACTIVE') as active_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'PAID') as completed_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'DEFAULTED') as defaulted_loans,
        (SELECT COALESCE(SUM(principal_amount), 0) FROM loans WHERE bank_id = $1) as total_disbursed,
        (SELECT COALESCE(SUM(outstanding_amount), 0) FROM loans WHERE bank_id = $1 AND status = 'ACTIVE') as total_outstanding,
        (SELECT COALESCE(SUM(total_paid), 0) FROM loans WHERE bank_id = $1) as total_collected,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE bank_id = $1) as total_commission,
        (SELECT COUNT(*) FROM loan_applications WHERE bank_id = $1 AND status = 'SUBMITTED') as pending_applications
    `,
            [bankId],
        );

        // Get active sessions count
        const activeSessions = await db.one(
            `
      SELECT COUNT(*) as count
      FROM bank_sessions
      WHERE bank_id = $1 AND is_active = true AND expires_at > NOW()
    `,
            [bankId],
        );

        return {
            bank,
            settings,
            loan_products: loanProducts,
            statistics: {
                ...stats,
                active_sessions: parseInt(activeSessions.count),
            },
        };
    }

    /**
     * ==========================================
     * A-BNK-004: Edit Bank Details
     * ==========================================
     * Update bank information
     * @param {string} bankId - Bank UUID
     * @param {object} updateData - Updated fields
     * @param {string} adminId - Admin making changes
     * @returns {object} Updated bank
     */
    async updateBank(bankId, updateData, adminId) {
        // Get current bank data
        const currentBank = await db.oneOrNone(
            "SELECT * FROM banks WHERE id = $1",
            [bankId],
        );

        if (!currentBank) {
            throw ApiError.notFound("Bank not found");
        }

        return await db.tx(async (t) => {
            // Build update query dynamically
            const allowedFields = [
                "bank_name",
                "bank_email",
                "bank_phone",
                "bank_logo",
            ];

            const updates = [];
            const values = [];
            let paramIndex = 1;

            const fieldMapping = {
                bankName: "bank_name",
                bankEmail: "bank_email",
                bankPhone: "bank_phone",
                bankLogo: "bank_logo",
            };

            for (const [camelField, dbField] of Object.entries(fieldMapping)) {
                if (updateData[camelField] !== undefined) {
                    updates.push(`${dbField} = $${paramIndex}`);
                    values.push(updateData[camelField]);
                    paramIndex++;
                }
            }

            if (updates.length === 0 && !updateData.settings) {
                throw ApiError.badRequest("No valid fields to update");
            }

            let updatedBank = currentBank;

            if (updates.length > 0) {
                updates.push("updated_at = NOW()");
                values.push(bankId);

                updatedBank = await t.one(
                    `
          UPDATE banks 
          SET ${updates.join(", ")}
          WHERE id = $${paramIndex}
          RETURNING id, bank_name, bank_email, bank_phone, bank_logo, status, updated_at
        `,
                    values,
                );
            }

            // Update settings if provided
            if (updateData.settings) {
                const settingsFields = {
                    defaultMinLoan: "default_min_loan",
                    defaultMaxLoan: "default_max_loan",
                    defaultInterestRate: "default_interest_rate",
                    defaultTenureMonths: "default_tenure_months",
                    defaultMinCreditScore: "default_min_credit_score",
                    autoApproveEnabled: "auto_approve_enabled",
                    autoApproveMaxAmount: "auto_approve_max_amount",
                    autoApproveMinScore: "auto_approve_min_score",
                    notificationEmail: "notification_email",
                    notificationSms: "notification_sms",
                };

                const settingsUpdates = [];
                const settingsValues = [];
                let sParamIndex = 1;

                for (const [camelField, dbField] of Object.entries(
                    settingsFields,
                )) {
                    if (updateData.settings[camelField] !== undefined) {
                        settingsUpdates.push(`${dbField} = $${sParamIndex}`);
                        settingsValues.push(updateData.settings[camelField]);
                        sParamIndex++;
                    }
                }

                if (settingsUpdates.length > 0) {
                    settingsUpdates.push("updated_at = NOW()");
                    settingsValues.push(bankId);

                    await t.none(
                        `
            UPDATE bank_settings 
            SET ${settingsUpdates.join(", ")}
            WHERE bank_id = $${sParamIndex}
          `,
                        settingsValues,
                    );
                }
            }

            // Log admin action
            await t.none(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'UPDATE', 'BANK', $2, $3, $4, $5, $6)
      `,
                [
                    adminId,
                    bankId,
                    JSON.stringify(
                        sanitizeObject({
                            bank_name: currentBank.bank_name,
                            bank_email: currentBank.bank_email,
                            status: currentBank.status,
                        }),
                    ),
                    JSON.stringify(updateData),
                    `Updated bank details: ${updatedBank.bank_name}`,
                    updateData.ipAddress || "0.0.0.0",
                ],
            );

            logger.info(`Admin ${adminId} updated bank ${bankId}`);

            return sanitizeObject(updatedBank);
        });
    }

    /**
     * ==========================================
     * A-BNK-005: View Bank Loan Portfolio
     * ==========================================
     */
    async getBankLoanPortfolio(bankId, options = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            sortBy = "created_at",
            sortOrder = "DESC",
            dateFrom,
            dateTo,
        } = options;

        const offset = (page - 1) * limit;

        // Verify bank exists
        const bank = await db.oneOrNone(
            "SELECT id, bank_name FROM banks WHERE id = $1",
            [bankId],
        );
        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        const params = [bankId];
        const conditions = ["l.bank_id = $1"];
        let paramIndex = 2;

        if (status) {
            conditions.push(`l.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`l.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`l.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause = `WHERE ${conditions.join(" AND ")}`;

        const validSortColumns = [
            "created_at",
            "principal_amount",
            "outstanding_amount",
            "status",
            "start_date",
        ];
        const safeSortBy = validSortColumns.includes(sortBy)
            ? sortBy
            : "created_at";
        const safeSortOrder =
            sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

        const loans = await db.manyOrNone(
            `
      SELECT 
        l.id, l.loan_code, l.principal_amount, l.interest_amount,
        l.total_amount, l.disbursed_amount, l.outstanding_amount,
        l.interest_rate, l.tenure_months, l.emi_amount,
        l.start_date, l.end_date, l.next_emi_date, l.status,
        l.paid_emis, l.total_emis, l.total_paid, l.created_at,
        u.id as user_id,
        u.first_name || ' ' || u.last_name as user_name,
        u.phone as user_phone,
        s.shop_name, s.shop_code,
        lp.product_name
      FROM loans l
      JOIN users u ON l.user_id = u.id
      JOIN shops s ON l.shop_id = s.id
      LEFT JOIN loan_applications la ON l.application_id = la.id
      LEFT JOIN loan_products lp ON la.product_id = lp.id
      ${whereClause}
      ORDER BY l.${safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total FROM loans l ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        // Portfolio summary
        const summary = await db.one(
            `
      SELECT 
        COUNT(*) as total_loans,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_loans,
        COUNT(*) FILTER (WHERE status = 'PAID') as completed_loans,
        COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_loans,
        COUNT(*) FILTER (WHERE status = 'DEFAULTED') as defaulted_loans,
        COALESCE(SUM(principal_amount), 0) as total_principal,
        COALESCE(SUM(disbursed_amount), 0) as total_disbursed,
        COALESCE(SUM(outstanding_amount), 0) as total_outstanding,
        COALESCE(SUM(total_paid), 0) as total_collected,
        COALESCE(AVG(interest_rate), 0) as avg_interest_rate
      FROM loans WHERE bank_id = $1
    `,
            [bankId],
        );

        return {
            bank: {id: bank.id, name: bank.bank_name},
            loans,
            summary,
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * ==========================================
     * A-BNK-006: View Bank Commission
     * ==========================================
     */
    async getBankCommission(bankId, options = {}) {
        const {page = 1, limit = 20, status, dateFrom, dateTo} = options;

        const offset = (page - 1) * limit;

        const bank = await db.oneOrNone(
            "SELECT id, bank_name FROM banks WHERE id = $1",
            [bankId],
        );
        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        const params = [bankId];
        const conditions = ["bc.bank_id = $1"];
        let paramIndex = 2;

        if (status) {
            conditions.push(`bc.status = $${paramIndex}`);
            params.push(status);
            paramIndex++;
        }

        if (dateFrom) {
            conditions.push(`bc.created_at >= $${paramIndex}`);
            params.push(dateFrom);
            paramIndex++;
        }

        if (dateTo) {
            conditions.push(`bc.created_at <= $${paramIndex}`);
            params.push(dateTo);
            paramIndex++;
        }

        const whereClause = `WHERE ${conditions.join(" AND ")}`;

        const commissions = await db.manyOrNone(
            `
      SELECT 
        bc.*,
        l.loan_code,
        l.principal_amount as loan_principal,
        u.first_name || ' ' || u.last_name as user_name,
        s.shop_name
      FROM bank_commissions bc
      JOIN loans l ON bc.loan_id = l.id
      JOIN users u ON l.user_id = u.id
      JOIN shops s ON l.shop_id = s.id
      ${whereClause}
      ORDER BY bc.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
            [...params, limit, offset],
        );

        const countResult = await db.one(
            `
      SELECT COUNT(*) as total FROM bank_commissions bc ${whereClause}
    `,
            params,
        );

        const total = parseInt(countResult.total);

        const summary = await db.one(
            `
      SELECT 
        COUNT(*) as total_commissions,
        COALESCE(SUM(commission_amount), 0) as total_amount,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PAID'), 0) as paid_amount,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PENDING'), 0) as pending_amount,
        COALESCE(AVG(commission_rate), 0) as avg_commission_rate
      FROM bank_commissions WHERE bank_id = $1
    `,
            [bankId],
        );

        return {
            bank: {id: bank.id, name: bank.bank_name},
            commissions,
            summary,
            pagination: buildPaginationMeta(total, page, limit),
        };
    }

    /**
     * ==========================================
     * A-BNK-009: Suspend Bank
     * ==========================================
     */
    async suspendBank(bankId, suspendData, adminId) {
        const {reason, notifyBank} = suspendData;

        const bank = await db.oneOrNone(
            "SELECT id, bank_name, bank_email, status FROM banks WHERE id = $1",
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        if (bank.status === "SUSPENDED") {
            throw ApiError.badRequest("Bank is already suspended");
        }

        const oldStatus = bank.status;

        return await db.tx(async (t) => {
            // Suspend bank
            await t.none(
                "UPDATE banks SET status = 'SUSPENDED', updated_at = NOW() WHERE id = $1",
                [bankId],
            );

            // Invalidate all active sessions
            await t.none(
                "UPDATE bank_sessions SET is_active = false WHERE bank_id = $1 AND is_active = true",
                [bankId],
            );

            // Log admin action
            await t.none(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'SUSPEND', 'BANK', $2, $3, $4, $5, $6)
      `,
                [
                    adminId,
                    bankId,
                    JSON.stringify({status: oldStatus}),
                    JSON.stringify({status: "SUSPENDED", reason}),
                    `Suspended bank: ${bank.bank_name}. Reason: ${reason || "Not specified"}`,
                    suspendData.ipAddress || "0.0.0.0",
                ],
            );

            // Send notification email
            if (notifyBank !== false) {
                try {
                    await emailService.sendBankSuspensionNotice(
                        bank.bank_email,
                        {
                            bankName: bank.bank_name,
                            reason: reason || "Policy violation",
                            supportEmail: process.env.SUPPORT_EMAIL,
                        },
                    );
                } catch (emailError) {
                    logger.error(
                        "Failed to send bank suspension email:",
                        emailError,
                    );
                }
            }

            logger.info(`Admin ${adminId} suspended bank ${bankId}`);

            return {
                bank_id: bankId,
                bank_name: bank.bank_name,
                status: "SUSPENDED",
                message:
                    "Bank has been suspended. All active sessions invalidated.",
            };
        });
    }

    /**
     * ==========================================
     * A-BNK-010: Activate Bank
     * ==========================================
     */
    async activateBank(bankId, activateData, adminId) {
        const {notifyBank} = activateData;

        const bank = await db.oneOrNone(
            "SELECT id, bank_name, bank_email, status FROM banks WHERE id = $1",
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        if (bank.status === "ACTIVE") {
            throw ApiError.badRequest("Bank is already active");
        }

        const oldStatus = bank.status;

        return await db.tx(async (t) => {
            await t.none(
                "UPDATE banks SET status = 'ACTIVE', updated_at = NOW() WHERE id = $1",
                [bankId],
            );

            await t.none(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'ACTIVATE', 'BANK', $2, $3, $4, $5, $6)
      `,
                [
                    adminId,
                    bankId,
                    JSON.stringify({status: oldStatus}),
                    JSON.stringify({status: "ACTIVE"}),
                    `Activated bank: ${bank.bank_name}`,
                    activateData.ipAddress || "0.0.0.0",
                ],
            );

            if (notifyBank !== false) {
                try {
                    await emailService.sendBankActivationNotice(
                        bank.bank_email,
                        {
                            bankName: bank.bank_name,
                            loginUrl: `${process.env.FRONTEND_URL}/dashboard/bank`,
                        },
                    );
                } catch (emailError) {
                    logger.error(
                        "Failed to send bank activation email:",
                        emailError,
                    );
                }
            }

            logger.info(`Admin ${adminId} activated bank ${bankId}`);

            return {
                bank_id: bankId,
                bank_name: bank.bank_name,
                previous_status: oldStatus,
                status: "ACTIVE",
                message: "Bank has been activated successfully.",
            };
        });
    }

    /**
     * ==========================================
     * A-BNK-011: Delete Bank
     * ==========================================
     */
    async deleteBank(bankId, deleteData, adminId) {
        const {reason, forceDelete} = deleteData;

        const bank = await db.oneOrNone(
            `
      SELECT 
        b.*,
        (SELECT COUNT(*) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as active_loans,
        (SELECT COUNT(*) FROM loan_applications WHERE bank_id = b.id AND status IN ('SUBMITTED', 'UNDER_REVIEW')) as pending_applications
      FROM banks b WHERE b.id = $1
    `,
            [bankId],
        );

        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        if (parseInt(bank.active_loans) > 0 && !forceDelete) {
            throw ApiError.badRequest(
                `Cannot delete bank with ${bank.active_loans} active loan(s). Use forceDelete option to override.`,
            );
        }

        return await db.tx(async (t) => {
            // Soft delete - set to INACTIVE
            await t.none(
                "UPDATE banks SET status = 'INACTIVE', updated_at = NOW() WHERE id = $1",
                [bankId],
            );

            // Invalidate sessions
            await t.none(
                "UPDATE bank_sessions SET is_active = false WHERE bank_id = $1",
                [bankId],
            );

            // Deactivate loan products
            await t.none(
                "UPDATE loan_products SET is_active = false WHERE bank_id = $1",
                [bankId],
            );

            // Log admin action
            await t.none(
                `
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, description, ip_address
        ) VALUES ($1, 'DELETE', 'BANK', $2, $3, $4, $5)
      `,
                [
                    adminId,
                    bankId,
                    JSON.stringify({bank_name: bank.bank_name}),
                    `Deleted bank: ${bank.bank_name}. Reason: ${reason || "Not specified"}`,
                    deleteData.ipAddress || "0.0.0.0",
                ],
            );

            logger.info(`Admin ${adminId} deleted bank ${bankId}`);

            return {
                bank_id: bankId,
                bank_name: bank.bank_name,
                status: "INACTIVE",
                message: "Bank has been deleted. Loan products deactivated.",
            };
        });
    }

    /**
     * ==========================================
     * A-BNK-012: View Bank Activity
     * ==========================================
     */
    async getBankActivity(bankId, options = {}) {
        const bank = await db.oneOrNone(
            "SELECT id, bank_name FROM banks WHERE id = $1",
            [bankId],
        );
        if (!bank) {
            throw ApiError.notFound("Bank not found");
        }

        // Get session history
        const sessionHistory = await db.manyOrNone(
            `
      SELECT id, device_info, ip_address, user_agent, is_active,
             created_at, last_activity, expires_at
      FROM bank_sessions
      WHERE bank_id = $1
      ORDER BY created_at DESC
      LIMIT 20
    `,
            [bankId],
        );

        // Get loan application activities
        const loanActivities = await db.manyOrNone(
            `
      SELECT 
        la.id, la.application_code, la.status, la.requested_amount,
        la.approved_amount, la.submitted_at, la.reviewed_at,
        u.first_name || ' ' || u.last_name as user_name,
        lp.product_name
      FROM loan_applications la
      JOIN users u ON la.user_id = u.id
      LEFT JOIN loan_products lp ON la.product_id = lp.id
      WHERE la.bank_id = $1
      ORDER BY la.created_at DESC
      LIMIT 20
    `,
            [bankId],
        );

        // Get admin actions on this bank
        const adminActions = await db.manyOrNone(
            `
      SELECT 
        aal.action_type, aal.description, aal.old_value,
        aal.new_value, aal.created_at,
        a.full_name as admin_name, a.role as admin_role
      FROM admin_audit_logs aal
      JOIN admins a ON aal.admin_id = a.id
      WHERE aal.target_type = 'BANK' AND aal.target_id = $1
      ORDER BY aal.created_at DESC
      LIMIT 30
    `,
            [bankId],
        );

        return {
            bank: {id: bank.id, name: bank.bank_name},
            session_history: sessionHistory,
            loan_activities: loanActivities,
            admin_actions: adminActions,
        };
    }

    /**
     * ==========================================
     * Get Bank Statistics (Dashboard)
     * ==========================================
     */
    async getBankStats() {
        const bankInfo = await db.oneOrNone(`
      SELECT id, bank_name, bank_logo, status, last_login, created_at
      FROM banks WHERE status != 'INACTIVE' LIMIT 1
    `);

        if (!bankInfo) {
            return {bank: null, loans: null, commissions: null};
        }

        const loanStats = await db.one(
            `
      SELECT 
        COUNT(*) as total_loans,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_loans,
        COALESCE(SUM(principal_amount), 0) as total_disbursed,
        COALESCE(SUM(outstanding_amount), 0) as total_outstanding,
        COALESCE(SUM(total_paid), 0) as total_collected
      FROM loans WHERE bank_id = $1
    `,
            [bankInfo.id],
        );

        const commissionStats = await db.one(
            `
      SELECT 
        COALESCE(SUM(commission_amount), 0) as total_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PENDING'), 0) as pending_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PAID'), 0) as paid_commission
      FROM bank_commissions WHERE bank_id = $1
    `,
            [bankInfo.id],
        );

        return {
            bank: bankInfo,
            loans: loanStats,
            commissions: commissionStats,
        };
    }

    /**
     * ==========================================
     * Force Logout Bank
     * ==========================================
     */
    async forceLogoutBank(bankId, adminId) {
        const result = await db.result(
            "UPDATE bank_sessions SET is_active = false WHERE bank_id = $1 AND is_active = true",
            [bankId],
        );

        await db.none(
            `
      INSERT INTO admin_audit_logs (
        admin_id, action_type, target_type, target_id, description, ip_address
      ) VALUES ($1, 'FORCE_LOGOUT', 'BANK', $2, $3, $4)
    `,
            [
                adminId,
                bankId,
                `Force logged out bank from ${result.rowCount} session(s)`,
                "0.0.0.0",
            ],
        );

        logger.info(`Admin ${adminId} force logged out bank ${bankId}`);

        return {
            bank_id: bankId,
            sessions_terminated: result.rowCount,
            message: `Successfully terminated ${result.rowCount} active session(s)`,
        };
    }
}

module.exports = new AdminBankService();
