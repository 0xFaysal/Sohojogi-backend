/**
 * Admin Bank Management Service
 * ==============================
 * Business logic for admin management of partner banks
 * 
 * Features:
 * - A-BNK-001: View All Banks [H]
 * - A-BNK-002: Create Bank Account [H]
 * - A-BNK-003: View Bank Profile [H]
 * - A-BNK-004: Edit Bank Details [M]
 * - A-BNK-005: View Bank Loan Portfolio [H]
 * - A-BNK-006: View Bank Commission [H]
 * - A-BNK-007: Generate API Keys [M]
 * - A-BNK-008: Revoke API Keys [M]
 * - A-BNK-009: Suspend Bank [H]
 * - A-BNK-010: Activate Bank [M]
 * - A-BNK-011: Delete Bank [H]
 * - A-BNK-012: View Bank Activity [M]
 * 
 * Tables Used:
 * - banks, bank_branches, bank_contacts, bank_documents
 * - bank_settings, bank_sessions, bank_commissions
 * - loans, loan_products, api_keys, admin_audit_logs
 */

const { db } = require('../../../config/database');
const ApiError = require('../../../utils/ApiError');
const logger = require('../../../utils/logger');
const PasswordService = require('../../../services/password.service');
const emailService = require('../../../services/email.service');
const { generateCode, generateRandomString, buildPaginationMeta, sanitizeObject } = require('../../../utils/helpers');
const crypto = require('crypto');

// Bank status enum
const BANK_STATUS = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  INACTIVE: 'INACTIVE'
};

// API Key status enum
const API_KEY_STATUS = {
  ACTIVE: 'ACTIVE',
  REVOKED: 'REVOKED',
  EXPIRED: 'EXPIRED'
};

class AdminBankService {
  /**
   * ==========================================
   * A-BNK-001: View All Banks
   * ==========================================
   * Get paginated list of partner banks with filters
   * @param {object} options - Query options
   * @returns {object} Banks list with pagination
   */
  async getBanks(options = {}) {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      hasActiveLoans,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      dateFrom,
      dateTo
    } = options;

    const offset = (page - 1) * limit;
    const params = [];
    const conditions = [];
    let paramIndex = 1;

    // Build WHERE conditions
    if (search) {
      conditions.push(`(
        b.bank_name ILIKE $${paramIndex} OR 
        b.bank_email ILIKE $${paramIndex} OR 
        b.bank_code ILIKE $${paramIndex} OR 
        b.bank_short_code ILIKE $${paramIndex} OR
        b.swift_code ILIKE $${paramIndex}
      )`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (status) {
      conditions.push(`b.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (dateFrom) {
      conditions.push(`b.created_at >= $${paramIndex}`);
      params.push(dateFrom);
      paramIndex++;
    }

    if (dateTo) {
      conditions.push(`b.created_at <= $${paramIndex}`);
      params.push(dateTo);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Validate sort columns
    const validSortColumns = ['created_at', 'bank_name', 'bank_code', 'status', 'last_login'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Get banks with summary stats
    const banks = await db.manyOrNone(`
      SELECT 
        b.id,
        b.bank_code,
        b.bank_name,
        b.bank_short_code,
        b.bank_email,
        b.bank_phone,
        b.hotline_number,
        b.website_url,
        b.bank_license_no,
        b.swift_code,
        b.routing_number,
        b.bank_logo,
        b.status,
        b.email_verified,
        b.last_login,
        b.created_at,
        b.updated_at,
        (SELECT COUNT(*) FROM bank_branches WHERE bank_id = b.id AND status = 'ACTIVE') as branch_count,
        (SELECT COUNT(*) FROM loan_products WHERE bank_id = b.id AND is_active = true) as active_products,
        (SELECT COUNT(*) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as active_loans,
        (SELECT COALESCE(SUM(outstanding_amount), 0) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as total_outstanding,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE bank_id = b.id) as total_commission
      FROM banks b
      ${whereClause}
      ORDER BY b.${safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    // Get total count
    const countResult = await db.one(`
      SELECT COUNT(*) as total
      FROM banks b
      ${whereClause}
    `, params);

    const total = parseInt(countResult.total);

    return {
      banks,
      pagination: buildPaginationMeta(total, page, limit)
    };
  }

  /**
   * ==========================================
   * A-BNK-002: Create Bank Account
   * ==========================================
   * Onboard a new partner bank
   * @param {object} bankData - Bank information
   * @param {string} adminId - Admin creating the bank
   * @returns {object} Created bank
   */
  async createBank(bankData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      const {
        bankName,
        bankShortCode,
        bankEmail,
        bankPhone,
        hotlineNumber,
        websiteUrl,
        bankLicenseNo,
        licenseIssueDate,
        licenseExpiryDate,
        regulatoryAuthority,
        swiftCode,
        routingNumber,
        bankLogo,
        // Head office address
        headOfficeAddress,
        // Primary contact
        primaryContact,
        // Initial settings
        settings
      } = bankData;

      // Check for duplicates
      const existingBank = await client.query(`
        SELECT id, bank_name, bank_email, bank_license_no 
        FROM banks 
        WHERE bank_email = $1 OR bank_license_no = $2 OR bank_name = $3
      `, [bankEmail, bankLicenseNo, bankName]);

      if (existingBank.rows.length > 0) {
        const existing = existingBank.rows[0];
        if (existing.bank_email === bankEmail) {
          throw ApiError.conflict('Bank with this email already exists');
        }
        if (existing.bank_license_no === bankLicenseNo) {
          throw ApiError.conflict('Bank with this license number already exists');
        }
        if (existing.bank_name === bankName) {
          throw ApiError.conflict('Bank with this name already exists');
        }
      }

      // Generate bank code
      const bankCode = generateCode('BNK', 8);
      
      // Generate temporary password
      const tempPassword = generateRandomString(12);
      const passwordHash = await PasswordService.hash(tempPassword);

      // Create head office address if provided
      let addressId = null;
      if (headOfficeAddress) {
        const addressResult = await client.query(`
          INSERT INTO addresses (
            street_address, area, post_code, thana_id, 
            district_id, division_id, address_type
          ) VALUES ($1, $2, $3, $4, $5, $6, 'OFFICE')
          RETURNING id
        `, [
          headOfficeAddress.streetAddress,
          headOfficeAddress.area,
          headOfficeAddress.postCode,
          headOfficeAddress.thanaId,
          headOfficeAddress.districtId,
          headOfficeAddress.divisionId
        ]);
        addressId = addressResult.rows[0].id;
      }

      // Create bank
      const bankResult = await client.query(`
        INSERT INTO banks (
          bank_code, bank_name, bank_short_code, bank_email,
          password_hash, bank_phone, hotline_number, website_url,
          head_office_address_id, bank_license_no, license_issue_date,
          license_expiry_date, regulatory_authority, swift_code,
          routing_number, bank_logo, status, created_by
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, 'PENDING', $17
        )
        RETURNING *
      `, [
        bankCode, bankName, bankShortCode.toUpperCase(), bankEmail,
        passwordHash, bankPhone, hotlineNumber, websiteUrl,
        addressId, bankLicenseNo, licenseIssueDate,
        licenseExpiryDate, regulatoryAuthority || 'Bangladesh Bank', swiftCode,
        routingNumber, bankLogo, adminId
      ]);

      const bank = bankResult.rows[0];

      // Create primary contact if provided
      if (primaryContact) {
        await client.query(`
          INSERT INTO bank_contacts (
            bank_id, contact_name, contact_email, 
            contact_phone, designation, is_primary
          ) VALUES ($1, $2, $3, $4, $5, true)
        `, [
          bank.id,
          primaryContact.name,
          primaryContact.email,
          primaryContact.phone,
          primaryContact.designation
        ]);
      }

      // Create default settings
      const bankSettings = settings || {};
      await client.query(`
        INSERT INTO bank_settings (
          bank_id, default_min_loan, default_max_loan, 
          default_interest_rate, default_tenure_months,
          default_min_credit_score, auto_approve_enabled
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        bank.id,
        bankSettings.defaultMinLoan || 3000,
        bankSettings.defaultMaxLoan || 50000,
        bankSettings.defaultInterestRate || 15,
        bankSettings.defaultTenureMonths || 12,
        bankSettings.defaultMinCreditScore || 500,
        bankSettings.autoApproveEnabled || false
      ]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          new_value, description, ip_address
        ) VALUES ($1, 'CREATE', 'BANK', $2, $3, $4, $5)
      `, [
        adminId,
        bank.id,
        JSON.stringify({ bank_name: bankName, bank_code: bankCode }),
        `Created new partner bank: ${bankName}`,
        bankData.ipAddress || null
      ]);

      await client.query('COMMIT');

      // Send welcome email with credentials
      try {
        await emailService.sendBankWelcome(bankEmail, {
          bankName,
          bankCode,
          loginEmail: bankEmail,
          tempPassword,
          loginUrl: `${process.env.BANK_PORTAL_URL}/login`
        });
      } catch (emailError) {
        logger.error('Failed to send bank welcome email:', emailError);
      }

      logger.info(`Admin ${adminId} created new bank: ${bankName} (${bankCode})`);

      return {
        ...sanitizeObject({
          id: bank.id,
          bank_code: bank.bank_code,
          bank_name: bank.bank_name,
          bank_short_code: bank.bank_short_code,
          bank_email: bank.bank_email,
          status: bank.status,
          created_at: bank.created_at
        }),
        temp_password: tempPassword,
        message: 'Bank account created. Credentials sent to bank email.'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error creating bank:', error);
      throw error;
    } finally {
      client.release();
    }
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
    // Get main bank info
    const bank = await db.oneOrNone(`
      SELECT 
        b.*,
        a.street_address as head_office_street,
        a.area as head_office_area,
        a.post_code as head_office_post_code,
        t.thana_name,
        d.district_name,
        div.division_name,
        creator.full_name as created_by_name
      FROM banks b
      LEFT JOIN addresses a ON b.head_office_address_id = a.id
      LEFT JOIN thanas t ON a.thana_id = t.id
      LEFT JOIN districts d ON a.district_id = d.id
      LEFT JOIN divisions div ON d.division_id = div.id
      LEFT JOIN admins creator ON b.created_by = creator.id
      WHERE b.id = $1
    `, [bankId]);

    if (!bank) {
      throw ApiError.notFound('Bank not found');
    }

    // Get bank branches
    const branches = await db.manyOrNone(`
      SELECT 
        bb.*,
        a.street_address,
        a.area,
        d.district_name,
        div.division_name
      FROM bank_branches bb
      LEFT JOIN addresses a ON bb.address_id = a.id
      LEFT JOIN districts d ON a.district_id = d.id
      LEFT JOIN divisions div ON d.division_id = div.id
      WHERE bb.bank_id = $1
      ORDER BY bb.is_main_branch DESC, bb.branch_name ASC
    `, [bankId]);

    // Get bank contacts
    const contacts = await db.manyOrNone(`
      SELECT id, contact_name, contact_email, contact_phone, 
             designation, is_primary, created_at
      FROM bank_contacts
      WHERE bank_id = $1
      ORDER BY is_primary DESC, created_at ASC
    `, [bankId]);

    // Get bank documents
    const documents = await db.manyOrNone(`
      SELECT id, document_type, document_name, file_path, 
             file_size, mime_type, created_at
      FROM bank_documents
      WHERE bank_id = $1
      ORDER BY created_at DESC
    `, [bankId]);

    // Get bank settings
    const settings = await db.oneOrNone(`
      SELECT * FROM bank_settings WHERE bank_id = $1
    `, [bankId]);

    // Get loan products
    const loanProducts = await db.manyOrNone(`
      SELECT 
        id, product_name, product_code, description,
        min_amount, max_amount, interest_rate, interest_type,
        min_tenure_months, max_tenure_months, processing_fee_percent,
        min_credit_score, is_active, created_at
      FROM loan_products
      WHERE bank_id = $1
      ORDER BY is_active DESC, product_name ASC
    `, [bankId]);

    // Get summary statistics
    const stats = await db.one(`
      SELECT 
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1) as total_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'ACTIVE') as active_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'PAID') as completed_loans,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND status = 'DEFAULTED') as defaulted_loans,
        (SELECT COALESCE(SUM(principal_amount), 0) FROM loans WHERE bank_id = $1) as total_disbursed,
        (SELECT COALESCE(SUM(outstanding_amount), 0) FROM loans WHERE bank_id = $1 AND status = 'ACTIVE') as total_outstanding,
        (SELECT COALESCE(SUM(total_paid), 0) FROM loans WHERE bank_id = $1) as total_collected,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE bank_id = $1) as total_commission,
        (SELECT COALESCE(SUM(commission_amount), 0) FROM bank_commissions WHERE bank_id = $1 AND status = 'PENDING') as pending_commission,
        (SELECT COUNT(*) FROM loan_applications WHERE bank_id = $1 AND status = 'SUBMITTED') as pending_applications,
        (SELECT COUNT(*) FROM api_keys WHERE entity_type = 'BANK' AND entity_id = $1 AND status = 'ACTIVE') as active_api_keys
    `, [bankId]);

    // Get active sessions
    const activeSessions = await db.one(`
      SELECT COUNT(*) as count
      FROM bank_sessions
      WHERE bank_id = $1 AND is_active = true AND expires_at > NOW()
    `, [bankId]);

    // Remove sensitive data
    delete bank.password_hash;

    return {
      bank: sanitizeObject(bank),
      branches,
      contacts,
      documents,
      settings,
      loan_products: loanProducts,
      statistics: {
        ...stats,
        active_sessions: parseInt(activeSessions.count)
      }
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
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      // Get current bank data
      const currentBank = await client.query(
        'SELECT * FROM banks WHERE id = $1',
        [bankId]
      );

      if (currentBank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      const oldData = currentBank.rows[0];

      // Build update query dynamically
      const allowedFields = [
        'bank_name', 'bank_short_code', 'bank_email', 'bank_phone',
        'hotline_number', 'website_url', 'swift_code', 'routing_number',
        'bank_logo', 'regulatory_authority'
      ];

      const updates = [];
      const values = [];
      let paramIndex = 1;

      for (const field of allowedFields) {
        const camelField = field.replace(/_([a-z])/g, g => g[1].toUpperCase());
        if (updateData[camelField] !== undefined) {
          updates.push(`${field} = $${paramIndex}`);
          values.push(updateData[camelField]);
          paramIndex++;
        }
      }

      if (updates.length === 0) {
        throw ApiError.badRequest('No valid fields to update');
      }

      updates.push(`updated_at = NOW()`);
      values.push(bankId);

      const updateResult = await client.query(`
        UPDATE banks 
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `, values);

      const updatedBank = updateResult.rows[0];

      // Update settings if provided
      if (updateData.settings) {
        const settingsFields = [
          'default_min_loan', 'default_max_loan', 'default_interest_rate',
          'default_tenure_months', 'default_min_credit_score', 
          'auto_approve_enabled', 'auto_approve_max_amount', 'auto_approve_min_score',
          'notification_email', 'notification_sms'
        ];

        const settingsUpdates = [];
        const settingsValues = [];
        let settingsParamIndex = 1;

        for (const field of settingsFields) {
          const camelField = field.replace(/_([a-z])/g, g => g[1].toUpperCase());
          if (updateData.settings[camelField] !== undefined) {
            settingsUpdates.push(`${field} = $${settingsParamIndex}`);
            settingsValues.push(updateData.settings[camelField]);
            settingsParamIndex++;
          }
        }

        if (settingsUpdates.length > 0) {
          settingsUpdates.push(`updated_at = NOW()`);
          settingsValues.push(bankId);

          await client.query(`
            UPDATE bank_settings 
            SET ${settingsUpdates.join(', ')}
            WHERE bank_id = $${settingsParamIndex}
          `, settingsValues);
        }
      }

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'UPDATE', 'BANK', $2, $3, $4, $5, $6)
      `, [
        adminId,
        bankId,
        JSON.stringify(sanitizeObject({
          bank_name: oldData.bank_name,
          bank_email: oldData.bank_email,
          status: oldData.status
        })),
        JSON.stringify(updateData),
        `Updated bank details: ${updatedBank.bank_name}`,
        updateData.ipAddress || null
      ]);

      await client.query('COMMIT');

      logger.info(`Admin ${adminId} updated bank ${bankId}`);

      delete updatedBank.password_hash;
      return sanitizeObject(updatedBank);
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error updating bank:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-005: View Bank Loan Portfolio
   * ==========================================
   * Get bank's loans on the platform
   * @param {string} bankId - Bank UUID
   * @param {object} options - Query options
   * @returns {object} Loan portfolio with stats
   */
  async getBankLoanPortfolio(bankId, options = {}) {
    const {
      page = 1,
      limit = 20,
      status,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      dateFrom,
      dateTo
    } = options;

    const offset = (page - 1) * limit;

    // Verify bank exists
    const bank = await db.oneOrNone('SELECT id, bank_name FROM banks WHERE id = $1', [bankId]);
    if (!bank) {
      throw ApiError.notFound('Bank not found');
    }

    const params = [bankId];
    const conditions = ['l.bank_id = $1'];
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

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const validSortColumns = ['created_at', 'principal_amount', 'outstanding_amount', 'status', 'start_date'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Get loans
    const loans = await db.manyOrNone(`
      SELECT 
        l.id,
        l.loan_code,
        l.principal_amount,
        l.interest_amount,
        l.total_amount,
        l.disbursed_amount,
        l.outstanding_amount,
        l.interest_rate,
        l.tenure_months,
        l.emi_amount,
        l.start_date,
        l.end_date,
        l.next_emi_date,
        l.status,
        l.paid_emis,
        l.total_emis,
        l.total_paid,
        l.created_at,
        u.id as user_id,
        u.first_name || ' ' || u.last_name as user_name,
        u.phone as user_phone,
        s.shop_name,
        s.shop_code,
        lp.product_name
      FROM loans l
      JOIN users u ON l.user_id = u.id
      JOIN shops s ON l.shop_id = s.id
      LEFT JOIN loan_applications la ON l.application_id = la.id
      LEFT JOIN loan_products lp ON la.product_id = lp.id
      ${whereClause}
      ORDER BY l.${safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    // Get total count
    const countResult = await db.one(`
      SELECT COUNT(*) as total
      FROM loans l
      ${whereClause}
    `, params);

    const total = parseInt(countResult.total);

    // Get portfolio summary
    const summary = await db.one(`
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
        COALESCE(SUM(interest_amount), 0) as total_interest,
        COALESCE(AVG(interest_rate), 0) as avg_interest_rate,
        COALESCE(AVG(tenure_months), 0) as avg_tenure
      FROM loans
      WHERE bank_id = $1
    `, [bankId]);

    return {
      bank: { id: bank.id, name: bank.bank_name },
      loans,
      summary,
      pagination: buildPaginationMeta(total, page, limit)
    };
  }

  /**
   * ==========================================
   * A-BNK-006: View Bank Commission
   * ==========================================
   * Get commission details for a bank
   * @param {string} bankId - Bank UUID
   * @param {object} options - Query options
   * @returns {object} Commission details
   */
  async getBankCommission(bankId, options = {}) {
    const {
      page = 1,
      limit = 20,
      status,
      dateFrom,
      dateTo
    } = options;

    const offset = (page - 1) * limit;

    // Verify bank exists
    const bank = await db.oneOrNone('SELECT id, bank_name FROM banks WHERE id = $1', [bankId]);
    if (!bank) {
      throw ApiError.notFound('Bank not found');
    }

    const params = [bankId];
    const conditions = ['bc.bank_id = $1'];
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

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    // Get commissions
    const commissions = await db.manyOrNone(`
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
    `, [...params, limit, offset]);

    // Get total count
    const countResult = await db.one(`
      SELECT COUNT(*) as total
      FROM bank_commissions bc
      ${whereClause}
    `, params);

    const total = parseInt(countResult.total);

    // Get commission summary
    const summary = await db.one(`
      SELECT 
        COUNT(*) as total_commissions,
        COALESCE(SUM(commission_amount), 0) as total_amount,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PAID'), 0) as paid_amount,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PENDING'), 0) as pending_amount,
        COALESCE(AVG(commission_rate), 0) as avg_commission_rate,
        COALESCE(SUM(loan_amount), 0) as total_loan_value
      FROM bank_commissions
      WHERE bank_id = $1
    `, [bankId]);

    // Get monthly trend (last 12 months)
    const monthlyTrend = await db.manyOrNone(`
      SELECT 
        TO_CHAR(created_at, 'YYYY-MM') as month,
        COUNT(*) as commission_count,
        SUM(commission_amount) as total_commission,
        SUM(loan_amount) as total_loan_value
      FROM bank_commissions
      WHERE bank_id = $1 AND created_at >= NOW() - INTERVAL '12 months'
      GROUP BY TO_CHAR(created_at, 'YYYY-MM')
      ORDER BY month DESC
    `, [bankId]);

    // Get commission rates
    const commissionRates = await db.manyOrNone(`
      SELECT * FROM commission_rates
      WHERE entity_type = 'BANK' AND (entity_id = $1 OR entity_id IS NULL)
      ORDER BY min_amount ASC
    `, [bankId]);

    return {
      bank: { id: bank.id, name: bank.bank_name },
      commissions,
      summary,
      monthly_trend: monthlyTrend,
      commission_rates: commissionRates,
      pagination: buildPaginationMeta(total, page, limit)
    };
  }

  /**
   * ==========================================
   * A-BNK-007: Generate API Keys
   * ==========================================
   * Create API credentials for a bank
   * @param {string} bankId - Bank UUID
   * @param {object} keyData - API key configuration
   * @param {string} adminId - Admin creating the key
   * @returns {object} Generated API key
   */
  async generateApiKey(bankId, keyData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      // Verify bank exists and is active
      const bank = await client.query(
        'SELECT id, bank_name, status FROM banks WHERE id = $1',
        [bankId]
      );

      if (bank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      if (bank.rows[0].status !== 'ACTIVE') {
        throw ApiError.forbidden('Cannot generate API keys for inactive banks');
      }

      const { name, permissions, expiresAt, ipWhitelist, rateLimit } = keyData;

      // Generate API key and secret
      const apiKey = `bnk_${generateRandomString(32)}`;
      const apiSecret = generateRandomString(64);
      const hashedSecret = crypto.createHash('sha256').update(apiSecret).digest('hex');

      // Create API key
      const keyResult = await client.query(`
        INSERT INTO api_keys (
          entity_type, entity_id, key_name, api_key, api_secret,
          permissions, ip_whitelist, rate_limit_per_minute,
          expires_at, status, created_by
        ) VALUES (
          'BANK', $1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE', $9
        )
        RETURNING id, key_name, api_key, permissions, ip_whitelist,
                  rate_limit_per_minute, expires_at, status, created_at
      `, [
        bankId,
        name || 'Default API Key',
        apiKey,
        hashedSecret,
        JSON.stringify(permissions || ['read']),
        ipWhitelist ? JSON.stringify(ipWhitelist) : null,
        rateLimit || 60,
        expiresAt || null,
        adminId
      ]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          new_value, description, ip_address
        ) VALUES ($1, 'GENERATE_API_KEY', 'BANK', $2, $3, $4, $5)
      `, [
        adminId,
        bankId,
        JSON.stringify({ key_name: name, api_key: apiKey }),
        `Generated API key for bank: ${bank.rows[0].bank_name}`,
        keyData.ipAddress || null
      ]);

      await client.query('COMMIT');

      logger.info(`Admin ${adminId} generated API key for bank ${bankId}`);

      return {
        ...keyResult.rows[0],
        api_secret: apiSecret,
        message: 'API key generated. Store the secret securely - it will not be shown again.'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error generating API key:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-008: Revoke API Keys
   * ==========================================
   * Disable a bank's API access
   * @param {string} bankId - Bank UUID
   * @param {string} keyId - API key ID
   * @param {string} adminId - Admin revoking the key
   * @param {string} reason - Revocation reason
   * @returns {object} Revoked key status
   */
  async revokeApiKey(bankId, keyId, adminId, reason) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      // Verify API key exists and belongs to bank
      const apiKey = await client.query(`
        SELECT ak.*, b.bank_name
        FROM api_keys ak
        JOIN banks b ON ak.entity_id = b.id
        WHERE ak.id = $1 AND ak.entity_type = 'BANK' AND ak.entity_id = $2
      `, [keyId, bankId]);

      if (apiKey.rows.length === 0) {
        throw ApiError.notFound('API key not found for this bank');
      }

      if (apiKey.rows[0].status === 'REVOKED') {
        throw ApiError.badRequest('API key is already revoked');
      }

      // Revoke the key
      await client.query(`
        UPDATE api_keys 
        SET status = 'REVOKED', 
            revoked_at = NOW(), 
            revoked_by = $1,
            revocation_reason = $2,
            updated_at = NOW()
        WHERE id = $3
      `, [adminId, reason || 'Revoked by admin', keyId]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, description, ip_address
        ) VALUES ($1, 'REVOKE_API_KEY', 'BANK', $2, $3, $4, $5)
      `, [
        adminId,
        bankId,
        JSON.stringify({ key_id: keyId, key_name: apiKey.rows[0].key_name }),
        `Revoked API key for bank: ${apiKey.rows[0].bank_name}. Reason: ${reason || 'Not specified'}`,
        null
      ]);

      await client.query('COMMIT');

      logger.info(`Admin ${adminId} revoked API key ${keyId} for bank ${bankId}`);

      return {
        key_id: keyId,
        status: 'REVOKED',
        revoked_at: new Date(),
        message: 'API key has been revoked successfully'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error revoking API key:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-009: Suspend Bank
   * ==========================================
   * Temporarily disable bank access
   * @param {string} bankId - Bank UUID
   * @param {object} suspendData - Suspension details
   * @param {string} adminId - Admin suspending the bank
   * @returns {object} Suspended bank status
   */
  async suspendBank(bankId, suspendData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      const { reason, notifyBank } = suspendData;

      // Get current bank status
      const bank = await client.query(
        'SELECT id, bank_name, bank_email, status FROM banks WHERE id = $1',
        [bankId]
      );

      if (bank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      if (bank.rows[0].status === 'SUSPENDED') {
        throw ApiError.badRequest('Bank is already suspended');
      }

      const oldStatus = bank.rows[0].status;

      // Suspend bank
      await client.query(`
        UPDATE banks 
        SET status = 'SUSPENDED', updated_at = NOW()
        WHERE id = $1
      `, [bankId]);

      // Invalidate all active sessions
      await client.query(`
        UPDATE bank_sessions 
        SET is_active = false 
        WHERE bank_id = $1 AND is_active = true
      `, [bankId]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'SUSPEND', 'BANK', $2, $3, $4, $5, $6)
      `, [
        adminId,
        bankId,
        JSON.stringify({ status: oldStatus }),
        JSON.stringify({ status: 'SUSPENDED', reason }),
        `Suspended bank: ${bank.rows[0].bank_name}. Reason: ${reason || 'Not specified'}`,
        suspendData.ipAddress || null
      ]);

      await client.query('COMMIT');

      // Send notification email
      if (notifyBank !== false) {
        try {
          await emailService.sendBankSuspensionNotice(bank.rows[0].bank_email, {
            bankName: bank.rows[0].bank_name,
            reason: reason || 'Policy violation',
            supportEmail: process.env.SUPPORT_EMAIL
          });
        } catch (emailError) {
          logger.error('Failed to send bank suspension email:', emailError);
        }
      }

      logger.info(`Admin ${adminId} suspended bank ${bankId}`);

      return {
        bank_id: bankId,
        bank_name: bank.rows[0].bank_name,
        status: 'SUSPENDED',
        suspended_at: new Date(),
        message: 'Bank has been suspended. All active sessions invalidated.'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error suspending bank:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-010: Activate Bank
   * ==========================================
   * Re-enable suspended or pending bank
   * @param {string} bankId - Bank UUID
   * @param {object} activateData - Activation details
   * @param {string} adminId - Admin activating the bank
   * @returns {object} Activated bank status
   */
  async activateBank(bankId, activateData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      const { notifyBank } = activateData;

      // Get current bank status
      const bank = await client.query(
        'SELECT id, bank_name, bank_email, status FROM banks WHERE id = $1',
        [bankId]
      );

      if (bank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      if (bank.rows[0].status === 'ACTIVE') {
        throw ApiError.badRequest('Bank is already active');
      }

      const oldStatus = bank.rows[0].status;

      // Activate bank
      await client.query(`
        UPDATE banks 
        SET status = 'ACTIVE', updated_at = NOW()
        WHERE id = $1
      `, [bankId]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, new_value, description, ip_address
        ) VALUES ($1, 'ACTIVATE', 'BANK', $2, $3, $4, $5, $6)
      `, [
        adminId,
        bankId,
        JSON.stringify({ status: oldStatus }),
        JSON.stringify({ status: 'ACTIVE' }),
        `Activated bank: ${bank.rows[0].bank_name}`,
        activateData.ipAddress || null
      ]);

      await client.query('COMMIT');

      // Send notification email
      if (notifyBank !== false) {
        try {
          await emailService.sendBankActivationNotice(bank.rows[0].bank_email, {
            bankName: bank.rows[0].bank_name,
            loginUrl: `${process.env.BANK_PORTAL_URL}/login`
          });
        } catch (emailError) {
          logger.error('Failed to send bank activation email:', emailError);
        }
      }

      logger.info(`Admin ${adminId} activated bank ${bankId}`);

      return {
        bank_id: bankId,
        bank_name: bank.rows[0].bank_name,
        previous_status: oldStatus,
        status: 'ACTIVE',
        activated_at: new Date(),
        message: 'Bank has been activated successfully.'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error activating bank:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-011: Delete Bank
   * ==========================================
   * Remove bank partnership (soft delete)
   * @param {string} bankId - Bank UUID
   * @param {object} deleteData - Deletion details
   * @param {string} adminId - Admin deleting the bank
   * @returns {object} Deletion status
   */
  async deleteBank(bankId, deleteData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      const { reason, forceDelete } = deleteData;

      // Get bank with related counts
      const bank = await client.query(`
        SELECT 
          b.*,
          (SELECT COUNT(*) FROM loans WHERE bank_id = b.id AND status = 'ACTIVE') as active_loans,
          (SELECT COUNT(*) FROM loan_applications WHERE bank_id = b.id AND status IN ('SUBMITTED', 'UNDER_REVIEW')) as pending_applications
        FROM banks b
        WHERE b.id = $1
      `, [bankId]);

      if (bank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      const bankData = bank.rows[0];

      // Check for active loans
      if (parseInt(bankData.active_loans) > 0 && !forceDelete) {
        throw ApiError.badRequest(
          `Cannot delete bank with ${bankData.active_loans} active loan(s). Use forceDelete option to override.`
        );
      }

      // Check for pending applications
      if (parseInt(bankData.pending_applications) > 0 && !forceDelete) {
        throw ApiError.badRequest(
          `Cannot delete bank with ${bankData.pending_applications} pending application(s). Use forceDelete option to override.`
        );
      }

      // Set bank to INACTIVE (soft delete)
      await client.query(`
        UPDATE banks 
        SET status = 'INACTIVE', updated_at = NOW()
        WHERE id = $1
      `, [bankId]);

      // Invalidate all sessions
      await client.query(`
        UPDATE bank_sessions SET is_active = false WHERE bank_id = $1
      `, [bankId]);

      // Revoke all API keys
      await client.query(`
        UPDATE api_keys 
        SET status = 'REVOKED', revoked_at = NOW(), revoked_by = $1
        WHERE entity_type = 'BANK' AND entity_id = $2 AND status = 'ACTIVE'
      `, [adminId, bankId]);

      // Deactivate all loan products
      await client.query(`
        UPDATE loan_products SET is_active = false WHERE bank_id = $1
      `, [bankId]);

      // Log admin action
      await client.query(`
        INSERT INTO admin_audit_logs (
          admin_id, action_type, target_type, target_id,
          old_value, description, ip_address
        ) VALUES ($1, 'DELETE', 'BANK', $2, $3, $4, $5)
      `, [
        adminId,
        bankId,
        JSON.stringify({
          bank_name: bankData.bank_name,
          bank_code: bankData.bank_code,
          active_loans: bankData.active_loans,
          pending_applications: bankData.pending_applications
        }),
        `Deleted bank partnership: ${bankData.bank_name}. Reason: ${reason || 'Not specified'}`,
        deleteData.ipAddress || null
      ]);

      await client.query('COMMIT');

      // Send notification
      try {
        await emailService.sendBankPartnershipTermination(bankData.bank_email, {
          bankName: bankData.bank_name,
          reason: reason || 'Partnership termination',
          supportEmail: process.env.SUPPORT_EMAIL
        });
      } catch (emailError) {
        logger.error('Failed to send bank deletion email:', emailError);
      }

      logger.info(`Admin ${adminId} deleted bank ${bankId}`);

      return {
        bank_id: bankId,
        bank_name: bankData.bank_name,
        status: 'INACTIVE',
        deleted_at: new Date(),
        message: 'Bank partnership has been terminated. All API keys revoked, loan products deactivated.'
      };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error deleting bank:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * A-BNK-012: View Bank Activity
   * ==========================================
   * Get bank's platform activities
   * @param {string} bankId - Bank UUID
   * @param {object} options - Query options
   * @returns {object} Activity log
   */
  async getBankActivity(bankId, options = {}) {
    const {
      page = 1,
      limit = 50,
      activityType,
      dateFrom,
      dateTo
    } = options;

    const offset = (page - 1) * limit;

    // Verify bank exists
    const bank = await db.oneOrNone('SELECT id, bank_name FROM banks WHERE id = $1', [bankId]);
    if (!bank) {
      throw ApiError.notFound('Bank not found');
    }

    // Get login history
    const loginHistory = await db.manyOrNone(`
      SELECT 
        'LOGIN' as activity_type,
        la.success,
        la.failure_reason,
        la.ip_address,
        la.user_agent,
        la.created_at
      FROM login_attempts la
      WHERE la.entity_type = 'BANK' AND la.entity_id = $1
      ORDER BY la.created_at DESC
      LIMIT 20
    `, [bankId]);

    // Get session history
    const sessionHistory = await db.manyOrNone(`
      SELECT 
        id,
        device_info,
        ip_address,
        user_agent,
        is_active,
        created_at,
        last_activity,
        expires_at
      FROM bank_sessions
      WHERE bank_id = $1
      ORDER BY created_at DESC
      LIMIT 20
    `, [bankId]);

    // Get loan application activities
    const loanActivities = await db.manyOrNone(`
      SELECT 
        la.id,
        la.application_code,
        la.status,
        la.requested_amount,
        la.approved_amount,
        la.submitted_at,
        la.reviewed_at,
        u.first_name || ' ' || u.last_name as user_name,
        lp.product_name
      FROM loan_applications la
      JOIN users u ON la.user_id = u.id
      LEFT JOIN loan_products lp ON la.product_id = lp.id
      WHERE la.bank_id = $1
      ORDER BY la.created_at DESC
      LIMIT 20
    `, [bankId]);

    // Get recent API requests
    const apiRequests = await db.manyOrNone(`
      SELECT 
        arl.endpoint,
        arl.method,
        arl.status_code,
        arl.response_time_ms,
        arl.ip_address,
        arl.created_at
      FROM api_request_logs arl
      JOIN api_keys ak ON arl.key_id = ak.id
      WHERE ak.entity_type = 'BANK' AND ak.entity_id = $1
      ORDER BY arl.created_at DESC
      LIMIT 50
    `, [bankId]);

    // Get admin actions on this bank
    const adminActions = await db.manyOrNone(`
      SELECT 
        aal.action_type,
        aal.description,
        aal.old_value,
        aal.new_value,
        aal.created_at,
        a.full_name as admin_name,
        a.role as admin_role
      FROM admin_audit_logs aal
      JOIN admins a ON aal.admin_id = a.id
      WHERE aal.target_type = 'BANK' AND aal.target_id = $1
      ORDER BY aal.created_at DESC
      LIMIT 30
    `, [bankId]);

    // Get summary stats
    const activitySummary = await db.one(`
      SELECT 
        (SELECT COUNT(*) FROM login_attempts WHERE entity_type = 'BANK' AND entity_id = $1 AND created_at >= NOW() - INTERVAL '30 days') as logins_30d,
        (SELECT COUNT(*) FROM login_attempts WHERE entity_type = 'BANK' AND entity_id = $1 AND success = false AND created_at >= NOW() - INTERVAL '30 days') as failed_logins_30d,
        (SELECT COUNT(*) FROM loan_applications WHERE bank_id = $1 AND created_at >= NOW() - INTERVAL '30 days') as applications_30d,
        (SELECT COUNT(*) FROM loans WHERE bank_id = $1 AND created_at >= NOW() - INTERVAL '30 days') as loans_disbursed_30d,
        (SELECT COUNT(*) FROM api_request_logs arl JOIN api_keys ak ON arl.key_id = ak.id WHERE ak.entity_type = 'BANK' AND ak.entity_id = $1 AND arl.created_at >= NOW() - INTERVAL '24 hours') as api_requests_24h
    `, [bankId]);

    return {
      bank: { id: bank.id, name: bank.bank_name },
      login_history: loginHistory,
      session_history: sessionHistory,
      loan_activities: loanActivities,
      api_requests: apiRequests,
      admin_actions: adminActions,
      summary: activitySummary
    };
  }

  /**
   * ==========================================
   * HELPER: Get Bank Statistics (Dashboard)
   * ==========================================
   * Get overall bank statistics for admin dashboard
   * @returns {object} Bank statistics
   */
  async getBankStats() {
    const stats = await db.one(`
      SELECT 
        COUNT(*) as total_banks,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_banks,
        COUNT(*) FILTER (WHERE status = 'PENDING') as pending_banks,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED') as suspended_banks,
        COUNT(*) FILTER (WHERE status = 'INACTIVE') as inactive_banks,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_banks_30d
      FROM banks
    `);

    const loanStats = await db.one(`
      SELECT 
        COUNT(*) as total_loans,
        COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_loans,
        COALESCE(SUM(principal_amount), 0) as total_disbursed,
        COALESCE(SUM(outstanding_amount), 0) as total_outstanding,
        COALESCE(SUM(total_paid), 0) as total_collected
      FROM loans
    `);

    const commissionStats = await db.one(`
      SELECT 
        COALESCE(SUM(commission_amount), 0) as total_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PENDING'), 0) as pending_commission,
        COALESCE(SUM(commission_amount) FILTER (WHERE status = 'PAID'), 0) as paid_commission
      FROM bank_commissions
    `);

    const topBanks = await db.manyOrNone(`
      SELECT 
        b.id,
        b.bank_name,
        b.bank_code,
        b.bank_logo,
        COUNT(l.id) as loan_count,
        COALESCE(SUM(l.principal_amount), 0) as total_disbursed
      FROM banks b
      LEFT JOIN loans l ON b.id = l.bank_id
      WHERE b.status = 'ACTIVE'
      GROUP BY b.id, b.bank_name, b.bank_code, b.bank_logo
      ORDER BY loan_count DESC
      LIMIT 5
    `);

    return {
      banks: stats,
      loans: loanStats,
      commissions: commissionStats,
      top_banks: topBanks
    };
  }

  /**
   * ==========================================
   * HELPER: Get Bank API Keys
   * ==========================================
   * List all API keys for a bank
   * @param {string} bankId - Bank UUID
   * @returns {Array} API keys
   */
  async getBankApiKeys(bankId) {
    const keys = await db.manyOrNone(`
      SELECT 
        id,
        key_name,
        api_key,
        permissions,
        ip_whitelist,
        rate_limit_per_minute,
        status,
        last_used_at,
        expires_at,
        created_at,
        (SELECT COUNT(*) FROM api_request_logs WHERE key_id = api_keys.id) as total_requests,
        (SELECT COUNT(*) FROM api_request_logs WHERE key_id = api_keys.id AND created_at >= NOW() - INTERVAL '24 hours') as requests_24h
      FROM api_keys
      WHERE entity_type = 'BANK' AND entity_id = $1
      ORDER BY created_at DESC
    `, [bankId]);

    return keys;
  }

  /**
   * ==========================================
   * HELPER: Add Bank Branch
   * ==========================================
   * Add a new branch to a bank
   * @param {string} bankId - Bank UUID
   * @param {object} branchData - Branch information
   * @param {string} adminId - Admin adding the branch
   * @returns {object} Created branch
   */
  async addBankBranch(bankId, branchData, adminId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');

      // Verify bank exists
      const bank = await client.query(
        'SELECT id, bank_name FROM banks WHERE id = $1',
        [bankId]
      );

      if (bank.rows.length === 0) {
        throw ApiError.notFound('Bank not found');
      }

      const {
        branchName,
        branchPhone,
        branchEmail,
        branchManager,
        routingNumber,
        isMainBranch,
        address
      } = branchData;

      // Generate branch code
      const branchCode = generateCode('BR', 6);

      // Create address if provided
      let addressId = null;
      if (address) {
        const addressResult = await client.query(`
          INSERT INTO addresses (
            street_address, area, post_code, thana_id, 
            district_id, division_id, address_type
          ) VALUES ($1, $2, $3, $4, $5, $6, 'BRANCH')
          RETURNING id
        `, [
          address.streetAddress,
          address.area,
          address.postCode,
          address.thanaId,
          address.districtId,
          address.divisionId
        ]);
        addressId = addressResult.rows[0].id;
      }

      // If this is main branch, unset other main branches
      if (isMainBranch) {
        await client.query(
          'UPDATE bank_branches SET is_main_branch = false WHERE bank_id = $1',
          [bankId]
        );
      }

      // Create branch
      const branchResult = await client.query(`
        INSERT INTO bank_branches (
          bank_id, branch_code, branch_name, address_id,
          branch_phone, branch_email, branch_manager,
          routing_number, is_main_branch
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [
        bankId, branchCode, branchName, addressId,
        branchPhone, branchEmail, branchManager,
        routingNumber, isMainBranch || false
      ]);

      await client.query('COMMIT');

      logger.info(`Admin ${adminId} added branch ${branchCode} to bank ${bankId}`);

      return branchResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error('Error adding bank branch:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * ==========================================
   * HELPER: Force Logout Bank
   * ==========================================
   * Invalidate all bank sessions
   * @param {string} bankId - Bank UUID
   * @param {string} adminId - Admin performing action
   * @returns {object} Logout result
   */
  async forceLogoutBank(bankId, adminId) {
    const result = await db.result(`
      UPDATE bank_sessions 
      SET is_active = false 
      WHERE bank_id = $1 AND is_active = true
    `, [bankId]);

    await db.none(`
      INSERT INTO admin_audit_logs (
        admin_id, action_type, target_type, target_id,
        description
      ) VALUES ($1, 'FORCE_LOGOUT', 'BANK', $2, $3)
    `, [adminId, bankId, `Force logged out bank from ${result.rowCount} session(s)`]);

    logger.info(`Admin ${adminId} force logged out bank ${bankId} from ${result.rowCount} sessions`);

    return {
      bank_id: bankId,
      sessions_terminated: result.rowCount,
      message: `Successfully terminated ${result.rowCount} active session(s)`
    };
  }
}

module.exports = new AdminBankService();
