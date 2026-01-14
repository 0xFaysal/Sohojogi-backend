/**
 * User Bank Loans Controller
 * ==========================
 * HTTP handlers for user loan operations from partner banks
 * 
 * Features (U-BNK-*):
 * - U-BNK-001: View Eligibility
 * - U-BNK-002: Browse Offers
 * - U-BNK-003: Loan Calculator
 * - U-BNK-004: Apply for Loan
 * - U-BNK-005: Track Application
 * - U-BNK-006: View Active Loans
 * - U-BNK-007: Repayment Schedule
 * - U-BNK-008: Make Loan Payment
 * - U-BNK-009: Loan History
 * - U-BNK-010: Pre-Approved Offers
 */

const loansService = require('./loans.service');
const { successResponse, errorResponse } = require('../../../utils/responseHandler');
const logger = require('../../../utils/logger');

class LoansController {
  /**
   * ==========================================
   * ELIGIBILITY & OFFERS (U-BNK-001, U-BNK-002)
   * ==========================================
   */

  /**
   * U-BNK-001: Check Loan Eligibility
   * GET /api/v1/user/loans/eligibility
   */
  async checkEligibility(req, res) {
    try {
      const userId = req.user.id;
      const result = await loansService.checkEligibility(userId);

      return successResponse(res, result, 'Loan eligibility retrieved successfully');
    } catch (error) {
      logger.error('Controller - checkEligibility error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * U-BNK-002: Browse Loan Offers
   * GET /api/v1/user/loans/offers
   */
  async browseOffers(req, res) {
    try {
      const userId = req.user.id;
      const { 
        bankId, 
        loanType, 
        minAmount, 
        maxAmount, 
        minTenure, 
        maxTenure,
        maxInterestRate,
        sortBy,
        sortOrder,
        page = 1, 
        limit = 20 
      } = req.query;

      const result = await loansService.browseOffers(userId, {
        bankId,
        loanType,
        minAmount: minAmount ? parseFloat(minAmount) : undefined,
        maxAmount: maxAmount ? parseFloat(maxAmount) : undefined,
        minTenure: minTenure ? parseInt(minTenure) : undefined,
        maxTenure: maxTenure ? parseInt(maxTenure) : undefined,
        maxInterestRate: maxInterestRate ? parseFloat(maxInterestRate) : undefined,
        sortBy,
        sortOrder,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit)
      });

      return successResponse(res, {
        products: result.products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Loan offers retrieved successfully');
    } catch (error) {
      logger.error('Controller - browseOffers error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Loan Product Details
   * GET /api/v1/user/loans/offers/:productId
   */
  async getProductDetails(req, res) {
    try {
      const userId = req.user.id;
      const { productId } = req.params;

      const result = await loansService.getProductDetails(productId, userId);

      return successResponse(res, result, 'Loan product details retrieved successfully');
    } catch (error) {
      logger.error('Controller - getProductDetails error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * LOAN CALCULATOR (U-BNK-003)
   * ==========================================
   */

  /**
   * U-BNK-003: EMI Calculator (Generic)
   * POST /api/v1/user/loans/calculate
   */
  async calculateLoan(req, res) {
    try {
      const { principal, interestRate, tenureMonths, interestType } = req.body;

      const result = loansService.calculateLoan(
        parseFloat(principal),
        parseFloat(interestRate),
        parseInt(tenureMonths),
        interestType
      );

      return successResponse(res, result, 'Loan calculation completed');
    } catch (error) {
      logger.error('Controller - calculateLoan error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * U-BNK-003: EMI Calculator with Product
   * POST /api/v1/user/loans/calculate/:productId
   */
  async calculateWithProduct(req, res) {
    try {
      const { productId } = req.params;
      const { amount, tenureMonths } = req.body;

      const result = await loansService.calculateWithProduct(
        productId,
        parseFloat(amount),
        parseInt(tenureMonths)
      );

      return successResponse(res, result, 'Loan calculation with product completed');
    } catch (error) {
      logger.error('Controller - calculateWithProduct error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * LOAN APPLICATION (U-BNK-004, U-BNK-005)
   * ==========================================
   */

  /**
   * U-BNK-004: Apply for Loan
   * POST /api/v1/user/loans/apply
   */
  async applyForLoan(req, res) {
    try {
      const userId = req.user.id;
      const applicationData = req.body;

      const result = await loansService.applyForLoan(userId, applicationData);

      return successResponse(res, { 
        application: result 
      }, 'Loan application submitted successfully', 201);
    } catch (error) {
      logger.error('Controller - applyForLoan error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Upload Application Document
   * POST /api/v1/user/loans/applications/:applicationId/documents
   */
  async uploadDocument(req, res) {
    try {
      const userId = req.user.id;
      const { applicationId } = req.params;
      const documentData = req.body;

      const result = await loansService.uploadApplicationDocument(
        userId,
        applicationId,
        documentData
      );

      return successResponse(res, { 
        document: result 
      }, 'Document uploaded successfully', 201);
    } catch (error) {
      logger.error('Controller - uploadDocument error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * U-BNK-005: Track Application
   * GET /api/v1/user/loans/applications/:applicationId
   */
  async trackApplication(req, res) {
    try {
      const userId = req.user.id;
      const { applicationId } = req.params;

      const result = await loansService.trackApplication(userId, applicationId);

      return successResponse(res, result, 'Application status retrieved successfully');
    } catch (error) {
      logger.error('Controller - trackApplication error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get All Applications
   * GET /api/v1/user/loans/applications
   */
  async getApplications(req, res) {
    try {
      const userId = req.user.id;
      const { 
        status, 
        bankId,
        sortBy,
        sortOrder,
        page = 1, 
        limit = 20 
      } = req.query;

      const result = await loansService.getApplications(userId, {
        status,
        bankId,
        sortBy,
        sortOrder,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit)
      });

      return successResponse(res, {
        applications: result.applications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Applications retrieved successfully');
    } catch (error) {
      logger.error('Controller - getApplications error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Cancel Application
   * POST /api/v1/user/loans/applications/:applicationId/cancel
   */
  async cancelApplication(req, res) {
    try {
      const userId = req.user.id;
      const { applicationId } = req.params;

      const result = await loansService.cancelApplication(userId, applicationId);

      return successResponse(res, { 
        application: result 
      }, 'Application cancelled successfully');
    } catch (error) {
      logger.error('Controller - cancelApplication error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Sign Loan Agreement
   * POST /api/v1/user/loans/applications/:applicationId/sign
   */
  async signAgreement(req, res) {
    try {
      const userId = req.user.id;
      const { applicationId } = req.params;
      const { signature, agreeToTerms, otp } = req.body;

      const result = await loansService.signAgreement(userId, applicationId, {
        signature,
        agreeToTerms,
        otp
      });

      return successResponse(res, { 
        application: result 
      }, 'Loan agreement signed successfully');
    } catch (error) {
      logger.error('Controller - signAgreement error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * ACTIVE LOANS (U-BNK-006)
   * ==========================================
   */

  /**
   * U-BNK-006: Get Active Loans
   * GET /api/v1/user/loans/active
   */
  async getActiveLoans(req, res) {
    try {
      const userId = req.user.id;

      const result = await loansService.getActiveLoans(userId);

      return successResponse(res, result, 'Active loans retrieved successfully');
    } catch (error) {
      logger.error('Controller - getActiveLoans error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Loan Details
   * GET /api/v1/user/loans/:loanId
   */
  async getLoanDetails(req, res) {
    try {
      const userId = req.user.id;
      const { loanId } = req.params;

      const result = await loansService.getLoanDetails(userId, loanId);

      return successResponse(res, result, 'Loan details retrieved successfully');
    } catch (error) {
      logger.error('Controller - getLoanDetails error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * REPAYMENT (U-BNK-007, U-BNK-008)
   * ==========================================
   */

  /**
   * U-BNK-007: Get Repayment Schedule
   * GET /api/v1/user/loans/:loanId/schedule
   */
  async getRepaymentSchedule(req, res) {
    try {
      const userId = req.user.id;
      const { loanId } = req.params;
      const { status, upcoming } = req.query;

      const result = await loansService.getRepaymentSchedule(userId, loanId, {
        status,
        upcoming: upcoming === 'true'
      });

      return successResponse(res, result, 'Repayment schedule retrieved successfully');
    } catch (error) {
      logger.error('Controller - getRepaymentSchedule error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * U-BNK-008: Make Loan Payment
   * POST /api/v1/user/loans/:loanId/pay
   */
  async makeLoanPayment(req, res) {
    try {
      const userId = req.user.id;
      const { loanId } = req.params;
      const { amount, paymentMethod, emiId, transactionReference, notes } = req.body;

      const result = await loansService.makeLoanPayment(userId, {
        loanId,
        amount: parseFloat(amount),
        paymentMethod,
        emiId: emiId ? parseInt(emiId) : undefined,
        transactionReference,
        notes
      });

      return successResponse(res, { 
        payment: result 
      }, 'Loan payment processed successfully', 201);
    } catch (error) {
      logger.error('Controller - makeLoanPayment error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Loan Payment History
   * GET /api/v1/user/loans/:loanId/payments
   */
  async getLoanPaymentHistory(req, res) {
    try {
      const userId = req.user.id;
      const { loanId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const result = await loansService.getLoanPaymentHistory(userId, loanId, {
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit)
      });

      return successResponse(res, {
        payments: result.payments,
        summary: result.summary,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Payment history retrieved successfully');
    } catch (error) {
      logger.error('Controller - getLoanPaymentHistory error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * LOAN HISTORY & PRE-APPROVED (U-BNK-009, U-BNK-010)
   * ==========================================
   */

  /**
   * U-BNK-009: Get Loan History
   * GET /api/v1/user/loans/history
   */
  async getLoanHistory(req, res) {
    try {
      const userId = req.user.id;
      const { 
        status, 
        bankId,
        startDate,
        endDate,
        sortBy,
        sortOrder,
        page = 1, 
        limit = 20 
      } = req.query;

      const result = await loansService.getLoanHistory(userId, {
        status,
        bankId,
        startDate,
        endDate,
        sortBy,
        sortOrder,
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit)
      });

      return successResponse(res, {
        loans: result.loans,
        summary: result.summary,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: result.total,
          totalPages: Math.ceil(result.total / limit)
        }
      }, 'Loan history retrieved successfully');
    } catch (error) {
      logger.error('Controller - getLoanHistory error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * U-BNK-010: Get Pre-Approved Offers
   * GET /api/v1/user/loans/pre-approved
   */
  async getPreApprovedOffers(req, res) {
    try {
      const userId = req.user.id;

      const result = await loansService.getPreApprovedOffers(userId);

      return successResponse(res, result, 'Pre-approved offers retrieved successfully');
    } catch (error) {
      logger.error('Controller - getPreApprovedOffers error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * ==========================================
   * SUMMARY & UTILITIES
   * ==========================================
   */

  /**
   * Get Loan Summary/Dashboard
   * GET /api/v1/user/loans/summary
   */
  async getLoanSummary(req, res) {
    try {
      const userId = req.user.id;

      const result = await loansService.getLoanSummary(userId);

      return successResponse(res, result, 'Loan summary retrieved successfully');
    } catch (error) {
      logger.error('Controller - getLoanSummary error:', error);
      return errorResponse(res, error);
    }
  }

  /**
   * Get Partner Banks
   * GET /api/v1/user/loans/banks
   */
  async getPartnerBanks(req, res) {
    try {
      const result = await loansService.getPartnerBanks();

      return successResponse(res, { banks: result }, 'Partner banks retrieved successfully');
    } catch (error) {
      logger.error('Controller - getPartnerBanks error:', error);
      return errorResponse(res, error);
    }
  }
}

module.exports = new LoansController();
