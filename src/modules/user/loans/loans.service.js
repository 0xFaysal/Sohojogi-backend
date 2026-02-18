/**
 * User Bank Loans Service
 * =======================
 * Business logic for user loan management from partner banks
 *
 * Features (U-BNK-*):
 * - U-BNK-001: View Eligibility [H]
 * - U-BNK-002: Browse Offers [H]
 * - U-BNK-003: Loan Calculator [M]
 * - U-BNK-004: Apply for Loan [H]
 * - U-BNK-005: Track Application [H]
 * - U-BNK-006: View Active Loans [H]
 * - U-BNK-007: Repayment Schedule [H]
 * - U-BNK-008: Make Loan Payment [H]
 * - U-BNK-009: Loan History [M]
 * - U-BNK-010: Pre-Approved Offers [M]
 *
 * Tables Used:
 * - loan_products, loan_applications, loan_application_documents
 * - loans, emi_schedules, loan_repayments
 * - credit_scores, banks
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const {generateCode} = require("../../../utils/helpers");

// Loan application status enum
const APPLICATION_STATUS = {
    DRAFT: "DRAFT",
    SUBMITTED: "SUBMITTED",
    UNDER_REVIEW: "UNDER_REVIEW",
    DOCUMENTS_REQUIRED: "DOCUMENTS_REQUIRED",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    DISBURSED: "DISBURSED",
    CANCELLED: "CANCELLED",
};

// Loan status enum
const LOAN_STATUS = {
    ACTIVE: "ACTIVE",
    PAID: "PAID",
    OVERDUE: "OVERDUE",
    DEFAULTED: "DEFAULTED",
    CLOSED: "CLOSED",
};

// EMI status enum
const EMI_STATUS = {
    UPCOMING: "UPCOMING",
    DUE: "DUE",
    PAID: "PAID",
    PARTIAL: "PARTIAL",
    OVERDUE: "OVERDUE",
    WAIVED: "WAIVED",
};

class LoansService {
    /**
     * ==========================================
     * ELIGIBILITY & OFFERS (U-BNK-001, U-BNK-002)
     * ==========================================
     */

    /**
     * Check user's loan eligibility
     * U-BNK-001: View Eligibility
     */
    async checkEligibility(userId) {
        try {
            // Get user's credit score and details
            const user = await db.oneOrNone(
                `SELECT 
          u.id,
          CONCAT(u.first_name, ' ', u.last_name) as full_name,
          u.email,
          u.phone,
          u.nid_verified,
          u.email_verified,
          u.phone_verified,
          u.date_of_birth,
          u.created_at,
          cs.score,
          cs.tier,
          cs.total_credit_limit,
          cs.available_credit
        FROM users u
        LEFT JOIN credit_scores cs ON u.id = cs.user_id
        WHERE u.id = $1 AND u.status = 'ACTIVE'`,
                [userId],
            );

            if (!user) {
                throw ApiError.notFound("User not found");
            }

            // Calculate age
            const age = user.date_of_birth
                ? Math.floor(
                      (Date.now() - new Date(user.date_of_birth)) /
                          (365.25 * 24 * 60 * 60 * 1000),
                  )
                : null;

            // Get payment history stats
            const paymentStats = await db.oneOrNone(
                `SELECT 
          COUNT(*) as total_transactions,
          COUNT(*) FILTER (WHERE status = 'PAID') as paid_on_time,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_count,
          AVG(CASE WHEN actual_payment_date IS NOT NULL THEN 
            EXTRACT(DAY FROM actual_payment_date - due_date) 
          END) as avg_days_to_pay
        FROM dues
        WHERE user_id = $1`,
                [userId],
            );

            // Check existing loans
            const existingLoans = await db.one(
                `SELECT 
          COUNT(*) as active_loans,
          COALESCE(SUM(outstanding_amount), 0) as total_outstanding
        FROM loans
        WHERE user_id = $1 AND status = 'ACTIVE'`,
                [userId],
            );

            // Eligibility criteria
            const eligibility = {
                is_eligible: true,
                reasons: [],
                requirements_met: [],
                credit_score: user.score || 0,
                tier: user.tier || "UNRATED",
                max_loan_amount: 0,
                eligible_products_count: 0,
            };

            // Check verification status
            if (!user.nid_verified) {
                eligibility.is_eligible = false;
                eligibility.reasons.push("NID verification required");
            } else {
                eligibility.requirements_met.push("NID verified");
            }

            if (!user.phone_verified) {
                eligibility.is_eligible = false;
                eligibility.reasons.push("Phone verification required");
            } else {
                eligibility.requirements_met.push("Phone verified");
            }

            // Check credit score
            if (!user.score || user.score < 400) {
                eligibility.is_eligible = false;
                eligibility.reasons.push(
                    `Credit score too low (minimum 400 required, current: ${user.score || 0})`,
                );
            } else {
                eligibility.requirements_met.push(
                    `Credit score: ${user.score}`,
                );
            }

            // Check age
            if (age && (age < 18 || age > 65)) {
                eligibility.is_eligible = false;
                eligibility.reasons.push("Age must be between 18-65 years");
            } else if (age) {
                eligibility.requirements_met.push(`Age: ${age} years`);
            }

            // Check transaction history
            if (parseInt(paymentStats?.total_transactions || 0) < 3) {
                eligibility.is_eligible = false;
                eligibility.reasons.push(
                    "Minimum 3 completed transactions required",
                );
            } else {
                eligibility.requirements_met.push(
                    `Transaction history: ${paymentStats.total_transactions}`,
                );
            }

            // Calculate max loan amount based on score and tier
            if (eligibility.is_eligible) {
                const tierLimits = {
                    PLATINUM: 500000,
                    GOLD: 300000,
                    SILVER: 150000,
                    BRONZE: 50000,
                    UNRATED: 0,
                };
                eligibility.max_loan_amount =
                    tierLimits[user.tier] || tierLimits["UNRATED"];

                // Get count of eligible products
                const productCount = await db.one(
                    `SELECT COUNT(*) as count 
           FROM loan_products 
           WHERE is_active = true AND min_credit_score <= $1`,
                    [user.score],
                );
                eligibility.eligible_products_count = parseInt(
                    productCount.count,
                );
            }

            return {
                user_id: userId,
                eligibility,
                profile: {
                    name: user.full_name,
                    credit_score: user.score,
                    tier: user.tier,
                    age,
                    verifications: {
                        nid: user.nid_verified,
                        email: user.email_verified,
                        phone: user.phone_verified,
                    },
                },
                payment_history: {
                    total_transactions: parseInt(
                        paymentStats?.total_transactions || 0,
                    ),
                    on_time_payments: parseInt(paymentStats?.paid_on_time || 0),
                    overdue_count: parseInt(paymentStats?.overdue_count || 0),
                    avg_payment_days: parseFloat(
                        paymentStats?.avg_days_to_pay || 0,
                    ).toFixed(1),
                },
                existing_loans: {
                    active_count: parseInt(existingLoans.active_loans),
                    total_outstanding: parseFloat(
                        existingLoans.total_outstanding,
                    ),
                },
            };
        } catch (error) {
            logger.error("Error checking loan eligibility:", error);
            throw error;
        }
    }

    /**
     * Browse available loan offers
     * U-BNK-002: Browse Offers
     */
    async browseOffers(userId, filters = {}) {
        try {
            const {
                bankId,
                minAmount,
                maxAmount,
                minTenure,
                maxTenure,
                sortBy = "interest_rate",
                sortOrder = "ASC",
                limit = 20,
                offset = 0,
            } = filters;

            // Get user's credit score
            const userScore = await db.oneOrNone(
                "SELECT score FROM credit_scores WHERE user_id = $1",
                [userId],
            );
            const score = userScore?.score || 0;

            const conditions = [
                "lp.is_active = true",
                "lp.min_credit_score <= $1",
            ];
            const params = [score];
            let paramIndex = 2;

            if (bankId) {
                conditions.push(`lp.bank_id = $${paramIndex++}`);
                params.push(bankId);
            }

            if (minAmount) {
                conditions.push(`lp.max_amount >= $${paramIndex++}`);
                params.push(minAmount);
            }

            if (maxAmount) {
                conditions.push(`lp.min_amount <= $${paramIndex++}`);
                params.push(maxAmount);
            }

            if (minTenure) {
                conditions.push(`lp.max_tenure_months >= $${paramIndex++}`);
                params.push(minTenure);
            }

            if (maxTenure) {
                conditions.push(`lp.min_tenure_months <= $${paramIndex++}`);
                params.push(maxTenure);
            }

            const validSortColumns = {
                interest_rate: "lp.interest_rate",
                max_amount: "lp.max_amount",
                min_amount: "lp.min_amount",
                product_name: "lp.product_name",
            };
            const sortColumn = validSortColumns[sortBy] || "lp.interest_rate";
            const order = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

            params.push(limit, offset);

            const query = `
        SELECT 
          lp.id as product_id,
          lp.product_code,
          lp.product_name,
          lp.description,
          lp.min_amount,
          lp.max_amount,
          lp.interest_rate,
          lp.interest_type,
          lp.min_tenure_months,
          lp.max_tenure_months,
          lp.processing_fee_percent,
          lp.processing_fee_fixed,
          lp.min_credit_score,
          lp.required_documents,
          b.id as bank_id,
          b.bank_name,
          b.bank_logo,
          CASE WHEN $1 >= lp.min_credit_score THEN true ELSE false END as is_eligible
        FROM loan_products lp
        INNER JOIN banks b ON lp.bank_id = b.id AND b.status = 'ACTIVE'
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order}
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM loan_products lp
        INNER JOIN banks b ON lp.bank_id = b.id AND b.status = 'ACTIVE'
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [products, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                products: products.map((p) => ({
                    ...p,
                    min_amount: parseFloat(p.min_amount),
                    max_amount: parseFloat(p.max_amount),
                    interest_rate: parseFloat(p.interest_rate),
                    processing_fee_percent: parseFloat(
                        p.processing_fee_percent,
                    ),
                    processing_fee_fixed: parseFloat(p.processing_fee_fixed),
                })),
                total: parseInt(countResult.total),
                user_credit_score: score,
            };
        } catch (error) {
            logger.error("Error browsing loan offers:", error);
            throw error;
        }
    }

    /**
     * Get single loan product details
     */
    async getProductDetails(productId, userId) {
        try {
            const userScore = await db.oneOrNone(
                "SELECT score FROM credit_scores WHERE user_id = $1",
                [userId],
            );

            const product = await db.oneOrNone(
                `SELECT 
          lp.id as product_id,
          lp.product_code,
          lp.product_name,
          lp.description,
          lp.min_amount,
          lp.max_amount,
          lp.interest_rate,
          lp.interest_type,
          lp.min_tenure_months,
          lp.max_tenure_months,
          lp.processing_fee_percent,
          lp.processing_fee_fixed,
          lp.min_credit_score,
          lp.min_age,
          lp.max_age,
          lp.required_documents,
          b.id as bank_id,
          b.bank_name,
          b.bank_logo,
          b.bank_email,
          b.bank_phone
        FROM loan_products lp
        INNER JOIN banks b ON lp.bank_id = b.id
        WHERE lp.id = $1 AND lp.is_active = true`,
                [productId],
            );

            if (!product) {
                throw ApiError.notFound("Loan product not found");
            }

            const score = userScore?.score || 0;
            const isEligible = score >= product.min_credit_score;

            return {
                ...product,
                min_amount: parseFloat(product.min_amount),
                max_amount: parseFloat(product.max_amount),
                interest_rate: parseFloat(product.interest_rate),
                processing_fee_percent: parseFloat(
                    product.processing_fee_percent,
                ),
                processing_fee_fixed: parseFloat(product.processing_fee_fixed),
                is_eligible: isEligible,
                eligibility_gap: isEligible
                    ? 0
                    : product.min_credit_score - score,
                user_credit_score: score,
            };
        } catch (error) {
            logger.error("Error fetching loan product details:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * LOAN CALCULATOR (U-BNK-003)
     * ==========================================
     */

    /**
     * Calculate loan EMI and schedule
     * U-BNK-003: Loan Calculator
     */
    calculateLoan(
        principal,
        interestRate,
        tenureMonths,
        interestType = "REDUCING",
    ) {
        try {
            const P = parseFloat(principal);
            const annualRate = parseFloat(interestRate);
            const N = parseInt(tenureMonths);

            let emi, totalInterest, totalAmount;
            const schedule = [];

            if (interestType === "FLAT") {
                // Flat interest calculation
                totalInterest = (P * annualRate * N) / (100 * 12);
                totalAmount = P + totalInterest;
                emi = totalAmount / N;

                const principalComponent = P / N;
                const interestComponent = totalInterest / N;

                for (let i = 1; i <= N; i++) {
                    schedule.push({
                        emi_number: i,
                        principal_component:
                            Math.round(principalComponent * 100) / 100,
                        interest_component:
                            Math.round(interestComponent * 100) / 100,
                        emi_amount: Math.round(emi * 100) / 100,
                        outstanding_after:
                            Math.round((P - principalComponent * i) * 100) /
                            100,
                    });
                }
            } else {
                // Reducing balance (standard EMI) calculation
                const monthlyRate = annualRate / (12 * 100);

                if (monthlyRate === 0) {
                    emi = P / N;
                } else {
                    emi =
                        (P * monthlyRate * Math.pow(1 + monthlyRate, N)) /
                        (Math.pow(1 + monthlyRate, N) - 1);
                }

                let balance = P;
                totalInterest = 0;

                for (let i = 1; i <= N; i++) {
                    const interestComponent = balance * monthlyRate;
                    const principalComponent = emi - interestComponent;
                    balance -= principalComponent;
                    totalInterest += interestComponent;

                    schedule.push({
                        emi_number: i,
                        principal_component:
                            Math.round(principalComponent * 100) / 100,
                        interest_component:
                            Math.round(interestComponent * 100) / 100,
                        emi_amount: Math.round(emi * 100) / 100,
                        outstanding_after: Math.max(
                            0,
                            Math.round(balance * 100) / 100,
                        ),
                    });
                }

                totalAmount = P + totalInterest;
            }

            return {
                principal: P,
                interest_rate: annualRate,
                tenure_months: N,
                interest_type: interestType,
                emi_amount: Math.round(emi * 100) / 100,
                total_interest: Math.round(totalInterest * 100) / 100,
                total_amount: Math.round(totalAmount * 100) / 100,
                schedule,
            };
        } catch (error) {
            logger.error("Error calculating loan:", error);
            throw error;
        }
    }

    /**
     * Calculate loan with product details
     */
    async calculateWithProduct(productId, amount, tenureMonths) {
        try {
            const product = await db.oneOrNone(
                `SELECT 
          interest_rate, interest_type, 
          processing_fee_percent, processing_fee_fixed,
          min_amount, max_amount, min_tenure_months, max_tenure_months
        FROM loan_products 
        WHERE id = $1 AND is_active = true`,
                [productId],
            );

            if (!product) {
                throw ApiError.notFound("Loan product not found");
            }

            // Validate amount and tenure
            if (
                amount < parseFloat(product.min_amount) ||
                amount > parseFloat(product.max_amount)
            ) {
                throw ApiError.badRequest(
                    `Amount must be between ${product.min_amount} and ${product.max_amount}`,
                );
            }

            if (
                tenureMonths < product.min_tenure_months ||
                tenureMonths > product.max_tenure_months
            ) {
                throw ApiError.badRequest(
                    `Tenure must be between ${product.min_tenure_months} and ${product.max_tenure_months} months`,
                );
            }

            // Calculate processing fee
            const processingFee = Math.max(
                parseFloat(product.processing_fee_fixed),
                (amount * parseFloat(product.processing_fee_percent)) / 100,
            );

            const calculation = this.calculateLoan(
                amount,
                parseFloat(product.interest_rate),
                tenureMonths,
                product.interest_type,
            );

            return {
                ...calculation,
                processing_fee: Math.round(processingFee * 100) / 100,
                disbursement_amount:
                    Math.round((amount - processingFee) * 100) / 100,
                total_payable:
                    Math.round(
                        (calculation.total_amount + processingFee) * 100,
                    ) / 100,
            };
        } catch (error) {
            logger.error("Error calculating loan with product:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * LOAN APPLICATION (U-BNK-004, U-BNK-005)
     * ==========================================
     */

    /**
     * Apply for a loan
     * U-BNK-004: Apply for Loan
     */
    async applyForLoan(userId, applicationData) {
        try {
            const {
                productId,
                shopId,
                requestedAmount,
                tenureMonths,
                monthlyIncome,
                employmentType,
                employerName,
                purpose,
            } = applicationData;

            // Check eligibility
            const eligibility = await this.checkEligibility(userId);
            if (!eligibility.eligibility.is_eligible) {
                throw ApiError.badRequest("User not eligible for loans", {
                    reasons: eligibility.eligibility.reasons,
                });
            }

            // Validate product
            const product = await db.oneOrNone(
                `SELECT 
          lp.*, b.id as bank_id, b.bank_name
        FROM loan_products lp
        INNER JOIN banks b ON lp.bank_id = b.id
        WHERE lp.id = $1 AND lp.is_active = true AND b.status = 'ACTIVE'`,
                [productId],
            );

            if (!product) {
                throw ApiError.notFound(
                    "Loan product not found or unavailable",
                );
            }

            // Validate amount and tenure
            if (
                requestedAmount < parseFloat(product.min_amount) ||
                requestedAmount > parseFloat(product.max_amount)
            ) {
                throw ApiError.badRequest(
                    `Requested amount must be between ৳${product.min_amount} and ৳${product.max_amount}`,
                );
            }

            if (
                tenureMonths < product.min_tenure_months ||
                tenureMonths > product.max_tenure_months
            ) {
                throw ApiError.badRequest(
                    `Tenure must be between ${product.min_tenure_months} and ${product.max_tenure_months} months`,
                );
            }

            // Validate shop
            const shop = await db.oneOrNone(
                "SELECT id, shop_name FROM shops WHERE id = $1 AND status = $2",
                [shopId, "ACTIVE"],
            );

            if (!shop) {
                throw ApiError.notFound("Shop not found or inactive");
            }

            // Check for existing pending applications
            const existingApp = await db.oneOrNone(
                `SELECT id FROM loan_applications 
         WHERE user_id = $1 AND status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW')`,
                [userId],
            );

            if (existingApp) {
                throw ApiError.conflict(
                    "You already have a pending loan application",
                );
            }

            // Generate application code
            const applicationCode = await generateCode("LA");

            // Create application
            const application = await db.one(
                `INSERT INTO loan_applications (
          application_code, user_id, bank_id, product_id, shop_id,
          requested_amount, monthly_income, employment_type, employer_name,
          purpose, tenure_months, interest_rate, processing_fee,
          credit_score_at_application, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'SUBMITTED')
        RETURNING 
          id, application_code, requested_amount, tenure_months, 
          interest_rate, status, created_at`,
                [
                    applicationCode,
                    userId,
                    product.bank_id,
                    productId,
                    shopId,
                    requestedAmount,
                    monthlyIncome,
                    employmentType,
                    employerName || null,
                    purpose,
                    tenureMonths,
                    product.interest_rate,
                    Math.max(
                        parseFloat(product.processing_fee_fixed),
                        (requestedAmount *
                            parseFloat(product.processing_fee_percent)) /
                            100,
                    ),
                    eligibility.eligibility.credit_score,
                ],
            );

            // Calculate EMI for response
            const calculation = this.calculateLoan(
                requestedAmount,
                parseFloat(product.interest_rate),
                tenureMonths,
                product.interest_type,
            );

            logger.info(
                `Loan application submitted: ${applicationCode} by user ${userId}`,
            );

            return {
                application,
                product: {
                    product_name: product.product_name,
                    bank_name: product.bank_name,
                    interest_rate: parseFloat(product.interest_rate),
                },
                shop: {
                    shop_name: shop.shop_name,
                },
                calculation: {
                    emi_amount: calculation.emi_amount,
                    total_interest: calculation.total_interest,
                    total_amount: calculation.total_amount,
                },
                next_steps: [
                    "Upload required documents",
                    "Wait for bank review",
                    "Sign agreement if approved",
                ],
            };
        } catch (error) {
            logger.error("Error applying for loan:", error);
            throw error;
        }
    }

    /**
     * Upload application documents
     */
    async uploadApplicationDocument(userId, applicationId, documentData) {
        try {
            const {documentType, documentName, filePath, fileSize, mimeType} =
                documentData;

            // Verify application ownership
            const application = await db.oneOrNone(
                "SELECT id, status FROM loan_applications WHERE id = $1 AND user_id = $2",
                [applicationId, userId],
            );

            if (!application) {
                throw ApiError.notFound("Application not found");
            }

            if (
                !["DRAFT", "SUBMITTED", "DOCUMENTS_REQUIRED"].includes(
                    application.status,
                )
            ) {
                throw ApiError.badRequest(
                    "Cannot upload documents at this stage",
                );
            }

            const document = await db.one(
                `INSERT INTO loan_application_documents (
          application_id, document_type, document_name, 
          file_path, file_size, mime_type
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, document_type, document_name, uploaded_at`,
                [
                    applicationId,
                    documentType,
                    documentName,
                    filePath,
                    fileSize,
                    mimeType,
                ],
            );

            return document;
        } catch (error) {
            logger.error("Error uploading application document:", error);
            throw error;
        }
    }

    /**
     * Track application status
     * U-BNK-005: Track Application
     */
    async trackApplication(userId, applicationId) {
        try {
            const application = await db.oneOrNone(
                `SELECT 
          la.id,
          la.application_code,
          la.requested_amount,
          la.approved_amount,
          la.tenure_months,
          la.interest_rate,
          la.processing_fee,
          la.credit_score_at_application,
          la.status,
          la.rejection_reason,
          la.reviewed_at,
          la.approved_at,
          la.user_agreement_signed,
          la.agreement_signed_at,
          la.created_at,
          la.updated_at,
          lp.product_name,
          lp.interest_type,
          b.bank_name,
          b.bank_logo,
          s.shop_name
        FROM loan_applications la
        INNER JOIN loan_products lp ON la.product_id = lp.id
        INNER JOIN banks b ON la.bank_id = b.id
        INNER JOIN shops s ON la.shop_id = s.id
        WHERE la.id = $1 AND la.user_id = $2`,
                [applicationId, userId],
            );

            if (!application) {
                throw ApiError.notFound("Application not found");
            }

            // Get uploaded documents
            const documents = await db.manyOrNone(
                `SELECT 
          id, document_type, document_name, 
          verification_status, rejection_reason, uploaded_at
        FROM loan_application_documents
        WHERE application_id = $1`,
                [applicationId],
            );

            // Build timeline
            const timeline = [
                {
                    status: "SUBMITTED",
                    label: "Application Submitted",
                    timestamp: application.created_at,
                    completed: true,
                },
            ];

            if (application.status !== "DRAFT") {
                timeline.push({
                    status: "UNDER_REVIEW",
                    label: "Under Review",
                    timestamp: application.reviewed_at,
                    completed: [
                        "UNDER_REVIEW",
                        "APPROVED",
                        "REJECTED",
                        "DISBURSED",
                    ].includes(application.status),
                });
            }

            if (["APPROVED", "DISBURSED"].includes(application.status)) {
                timeline.push({
                    status: "APPROVED",
                    label: "Approved",
                    timestamp: application.approved_at,
                    completed: true,
                });
            }

            if (application.status === "REJECTED") {
                timeline.push({
                    status: "REJECTED",
                    label: "Rejected",
                    timestamp: application.reviewed_at,
                    completed: true,
                });
            }

            if (application.status === "DISBURSED") {
                timeline.push({
                    status: "DISBURSED",
                    label: "Disbursed",
                    timestamp: application.agreement_signed_at,
                    completed: true,
                });
            }

            return {
                application: {
                    ...application,
                    requested_amount: parseFloat(application.requested_amount),
                    approved_amount: application.approved_amount
                        ? parseFloat(application.approved_amount)
                        : null,
                    interest_rate: parseFloat(application.interest_rate),
                    processing_fee: parseFloat(application.processing_fee),
                },
                documents,
                timeline,
                can_cancel: ["DRAFT", "SUBMITTED"].includes(application.status),
                needs_signature:
                    application.status === "APPROVED" &&
                    !application.user_agreement_signed,
            };
        } catch (error) {
            logger.error("Error tracking application:", error);
            throw error;
        }
    }

    /**
     * Get all user applications
     */
    async getApplications(userId, filters = {}) {
        try {
            const {status, limit = 20, offset = 0} = filters;

            const conditions = ["la.user_id = $1"];
            const params = [userId];
            let paramIndex = 2;

            if (status) {
                conditions.push(`la.status = $${paramIndex++}`);
                params.push(status);
            }

            params.push(limit, offset);

            const query = `
        SELECT 
          la.id,
          la.application_code,
          la.requested_amount,
          la.approved_amount,
          la.tenure_months,
          la.status,
          la.created_at,
          lp.product_name,
          b.bank_name,
          b.bank_logo,
          s.shop_name
        FROM loan_applications la
        INNER JOIN loan_products lp ON la.product_id = lp.id
        INNER JOIN banks b ON la.bank_id = b.id
        INNER JOIN shops s ON la.shop_id = s.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY la.created_at DESC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM loan_applications la
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [applications, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            return {
                applications: applications.map((a) => ({
                    ...a,
                    requested_amount: parseFloat(a.requested_amount),
                    approved_amount: a.approved_amount
                        ? parseFloat(a.approved_amount)
                        : null,
                })),
                total: parseInt(countResult.total),
            };
        } catch (error) {
            logger.error("Error fetching applications:", error);
            throw error;
        }
    }

    /**
     * Cancel application
     */
    async cancelApplication(userId, applicationId) {
        try {
            const result = await db.oneOrNone(
                `UPDATE loan_applications 
         SET status = 'CANCELLED', updated_at = NOW()
         WHERE id = $1 AND user_id = $2 AND status IN ('DRAFT', 'SUBMITTED')
         RETURNING id, application_code, status`,
                [applicationId, userId],
            );

            if (!result) {
                throw ApiError.badRequest("Cannot cancel this application");
            }

            return result;
        } catch (error) {
            logger.error("Error cancelling application:", error);
            throw error;
        }
    }

    /**
     * Sign loan agreement
     */
    async signAgreement(userId, applicationId, signature) {
        try {
            const application = await db.oneOrNone(
                "SELECT id, status FROM loan_applications WHERE id = $1 AND user_id = $2",
                [applicationId, userId],
            );

            if (!application) {
                throw ApiError.notFound("Application not found");
            }

            if (application.status !== "APPROVED") {
                throw ApiError.badRequest("Application is not approved");
            }

            const result = await db.one(
                `UPDATE loan_applications 
         SET user_agreement_signed = true, 
             agreement_signed_at = NOW(),
             e_signature = $3,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, application_code, user_agreement_signed, agreement_signed_at`,
                [applicationId, userId, signature],
            );

            return result;
        } catch (error) {
            logger.error("Error signing agreement:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * ACTIVE LOANS (U-BNK-006, U-BNK-007)
     * ==========================================
     */

    /**
     * Get user's active loans
     * U-BNK-006: View Active Loans
     */
    async getActiveLoans(userId) {
        try {
            const loans = await db.manyOrNone(
                `SELECT 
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
          l.late_fees_accumulated,
          l.created_at,
          b.bank_name,
          b.bank_logo,
          s.shop_name,
          lp.product_name
        FROM loans l
        INNER JOIN banks b ON l.bank_id = b.id
        INNER JOIN shops s ON l.shop_id = s.id
        INNER JOIN loan_applications la ON l.application_id = la.id
        INNER JOIN loan_products lp ON la.product_id = lp.id
        WHERE l.user_id = $1 AND l.status IN ('ACTIVE', 'OVERDUE')
        ORDER BY l.next_emi_date ASC`,
                [userId],
            );

            const summary = {
                total_loans: loans.length,
                total_outstanding: loans.reduce(
                    (sum, l) => sum + parseFloat(l.outstanding_amount),
                    0,
                ),
                total_emi_due: loans.reduce(
                    (sum, l) => sum + parseFloat(l.emi_amount),
                    0,
                ),
                next_payment_date:
                    loans.length > 0 ? loans[0].next_emi_date : null,
            };

            return {
                loans: loans.map((l) => ({
                    ...l,
                    principal_amount: parseFloat(l.principal_amount),
                    interest_amount: parseFloat(l.interest_amount),
                    total_amount: parseFloat(l.total_amount),
                    disbursed_amount: parseFloat(l.disbursed_amount),
                    outstanding_amount: parseFloat(l.outstanding_amount),
                    interest_rate: parseFloat(l.interest_rate),
                    emi_amount: parseFloat(l.emi_amount),
                    total_paid: parseFloat(l.total_paid),
                    late_fees_accumulated: parseFloat(l.late_fees_accumulated),
                    progress_percent: Math.round(
                        (l.paid_emis / l.total_emis) * 100,
                    ),
                })),
                summary,
            };
        } catch (error) {
            logger.error("Error fetching active loans:", error);
            throw error;
        }
    }

    /**
     * Get loan details
     */
    async getLoanDetails(userId, loanId) {
        try {
            const loan = await db.oneOrNone(
                `SELECT 
          l.*,
          b.bank_name,
          b.bank_logo,
          b.bank_phone,
          s.shop_name,
          lp.product_name,
          lp.interest_type,
          la.application_code
        FROM loans l
        INNER JOIN banks b ON l.bank_id = b.id
        INNER JOIN shops s ON l.shop_id = s.id
        INNER JOIN loan_applications la ON l.application_id = la.id
        INNER JOIN loan_products lp ON la.product_id = lp.id
        WHERE l.id = $1 AND l.user_id = $2`,
                [loanId, userId],
            );

            if (!loan) {
                throw ApiError.notFound("Loan not found");
            }

            // Get next 3 upcoming EMIs
            const upcomingEmis = await db.manyOrNone(
                `SELECT 
          id, emi_number, principal_component, interest_component,
          emi_amount, due_date, status, late_fee
        FROM emi_schedules
        WHERE loan_id = $1 AND status IN ('UPCOMING', 'DUE', 'PARTIAL')
        ORDER BY emi_number ASC
        LIMIT 3`,
                [loanId],
            );

            return {
                loan: {
                    ...loan,
                    principal_amount: parseFloat(loan.principal_amount),
                    interest_amount: parseFloat(loan.interest_amount),
                    total_amount: parseFloat(loan.total_amount),
                    disbursed_amount: parseFloat(loan.disbursed_amount),
                    outstanding_amount: parseFloat(loan.outstanding_amount),
                    interest_rate: parseFloat(loan.interest_rate),
                    emi_amount: parseFloat(loan.emi_amount),
                    total_paid: parseFloat(loan.total_paid),
                    late_fees_accumulated: parseFloat(
                        loan.late_fees_accumulated,
                    ),
                    progress_percent: Math.round(
                        (loan.paid_emis / loan.total_emis) * 100,
                    ),
                },
                upcoming_emis: upcomingEmis.map((e) => ({
                    ...e,
                    principal_component: parseFloat(e.principal_component),
                    interest_component: parseFloat(e.interest_component),
                    emi_amount: parseFloat(e.emi_amount),
                    late_fee: parseFloat(e.late_fee),
                })),
            };
        } catch (error) {
            logger.error("Error fetching loan details:", error);
            throw error;
        }
    }

    /**
     * Get repayment schedule
     * U-BNK-007: Repayment Schedule
     */
    async getRepaymentSchedule(userId, loanId) {
        try {
            // Verify loan ownership
            const loan = await db.oneOrNone(
                "SELECT id, loan_code, emi_amount, total_emis FROM loans WHERE id = $1 AND user_id = $2",
                [loanId, userId],
            );

            if (!loan) {
                throw ApiError.notFound("Loan not found");
            }

            const schedule = await db.manyOrNone(
                `SELECT 
          id,
          emi_number,
          principal_component,
          interest_component,
          emi_amount,
          due_date,
          status,
          paid_amount,
          late_fee,
          paid_date
        FROM emi_schedules
        WHERE loan_id = $1
        ORDER BY emi_number ASC`,
                [loanId],
            );

            const summary = {
                total_emis: loan.total_emis,
                paid_emis: schedule.filter((s) => s.status === "PAID").length,
                upcoming_emis: schedule.filter((s) => s.status === "UPCOMING")
                    .length,
                overdue_emis: schedule.filter((s) => s.status === "OVERDUE")
                    .length,
                total_late_fees: schedule.reduce(
                    (sum, s) => sum + parseFloat(s.late_fee || 0),
                    0,
                ),
            };

            return {
                loan_code: loan.loan_code,
                emi_amount: parseFloat(loan.emi_amount),
                schedule: schedule.map((s) => ({
                    ...s,
                    principal_component: parseFloat(s.principal_component),
                    interest_component: parseFloat(s.interest_component),
                    emi_amount: parseFloat(s.emi_amount),
                    paid_amount: parseFloat(s.paid_amount),
                    late_fee: parseFloat(s.late_fee),
                })),
                summary,
            };
        } catch (error) {
            logger.error("Error fetching repayment schedule:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * LOAN PAYMENTS (U-BNK-008)
     * ==========================================
     */

    /**
     * Make loan payment
     * U-BNK-008: Make Loan Payment
     */
    async makeLoanPayment(userId, paymentData) {
        try {
            const {
                loanId,
                emiId,
                amount,
                paymentMethod,
                transactionId,
                gatewayResponse,
            } = paymentData;

            // Verify loan ownership and status
            const loan = await db.oneOrNone(
                `SELECT id, loan_code, emi_amount, outstanding_amount, status
         FROM loans WHERE id = $1 AND user_id = $2`,
                [loanId, userId],
            );

            if (!loan) {
                throw ApiError.notFound("Loan not found");
            }

            if (loan.status !== "ACTIVE" && loan.status !== "OVERDUE") {
                throw ApiError.badRequest("Loan is not active");
            }

            // Get EMI details if specified
            let emi = null;
            if (emiId) {
                emi = await db.oneOrNone(
                    `SELECT id, emi_number, emi_amount, late_fee, status
           FROM emi_schedules WHERE id = $1 AND loan_id = $2`,
                    [emiId, loanId],
                );

                if (!emi) {
                    throw ApiError.notFound("EMI not found");
                }

                if (emi.status === "PAID") {
                    throw ApiError.badRequest("This EMI is already paid");
                }
            }

            // Generate repayment code
            const repaymentCode = await generateCode("RPY");

            // Calculate principal and interest split (simplified)
            const emiAmount = emi
                ? parseFloat(emi.emi_amount)
                : parseFloat(loan.emi_amount);
            const lateFee = emi ? parseFloat(emi.late_fee) : 0;

            // For simplicity, assume 70% principal, 30% interest for the split
            const principalPaid = amount * 0.7;
            const interestPaid = amount * 0.3;

            // Create repayment record
            const repayment = await db.one(
                `INSERT INTO loan_repayments (
          repayment_code, loan_id, emi_id, user_id, amount,
          principal_paid, interest_paid, late_fee_paid,
          payment_method, transaction_id, gateway_response, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'COMPLETED')
        RETURNING id, repayment_code, amount, status, created_at`,
                [
                    repaymentCode,
                    loanId,
                    emiId || null,
                    userId,
                    amount,
                    principalPaid,
                    interestPaid,
                    Math.min(lateFee, amount - emiAmount),
                    paymentMethod,
                    transactionId,
                    gatewayResponse ? JSON.stringify(gatewayResponse) : null,
                ],
            );

            // Update EMI status if fully paid
            if (emi && amount >= emiAmount + lateFee) {
                await db.none(
                    `UPDATE emi_schedules 
           SET status = 'PAID', paid_amount = $1, paid_date = CURRENT_DATE, updated_at = NOW()
           WHERE id = $2`,
                    [amount, emiId],
                );
            } else if (emi) {
                await db.none(
                    `UPDATE emi_schedules 
           SET status = 'PARTIAL', paid_amount = COALESCE(paid_amount, 0) + $1, updated_at = NOW()
           WHERE id = $2`,
                    [amount, emiId],
                );
            }

            // Update loan outstanding amount
            await db.none(
                `UPDATE loans 
         SET outstanding_amount = outstanding_amount - $1,
             total_paid = total_paid + $1,
             paid_emis = (SELECT COUNT(*) FROM emi_schedules WHERE loan_id = $2 AND status = 'PAID'),
             next_emi_date = (
               SELECT MIN(due_date) FROM emi_schedules 
               WHERE loan_id = $2 AND status IN ('UPCOMING', 'DUE', 'PARTIAL')
             ),
             updated_at = NOW()
         WHERE id = $2`,
                [amount, loanId],
            );

            logger.info(
                `Loan payment recorded: ${repaymentCode} for loan ${loan.loan_code}`,
            );

            return {
                repayment,
                loan: {
                    loan_code: loan.loan_code,
                    new_outstanding:
                        parseFloat(loan.outstanding_amount) - amount,
                },
            };
        } catch (error) {
            logger.error("Error making loan payment:", error);
            throw error;
        }
    }

    /**
     * Get payment history for a loan
     */
    async getLoanPaymentHistory(userId, loanId) {
        try {
            // Verify loan ownership
            const loan = await db.oneOrNone(
                "SELECT id, loan_code FROM loans WHERE id = $1 AND user_id = $2",
                [loanId, userId],
            );

            if (!loan) {
                throw ApiError.notFound("Loan not found");
            }

            const payments = await db.manyOrNone(
                `SELECT 
          lr.id,
          lr.repayment_code,
          lr.amount,
          lr.principal_paid,
          lr.interest_paid,
          lr.late_fee_paid,
          lr.payment_method,
          lr.transaction_id,
          lr.status,
          lr.created_at,
          es.emi_number
        FROM loan_repayments lr
        LEFT JOIN emi_schedules es ON lr.emi_id = es.id
        WHERE lr.loan_id = $1
        ORDER BY lr.created_at DESC`,
                [loanId],
            );

            const summary = {
                total_payments: payments.length,
                total_amount_paid: payments.reduce(
                    (sum, p) => sum + parseFloat(p.amount),
                    0,
                ),
                total_late_fees_paid: payments.reduce(
                    (sum, p) => sum + parseFloat(p.late_fee_paid || 0),
                    0,
                ),
            };

            return {
                loan_code: loan.loan_code,
                payments: payments.map((p) => ({
                    ...p,
                    amount: parseFloat(p.amount),
                    principal_paid: parseFloat(p.principal_paid),
                    interest_paid: parseFloat(p.interest_paid),
                    late_fee_paid: parseFloat(p.late_fee_paid),
                })),
                summary,
            };
        } catch (error) {
            logger.error("Error fetching loan payment history:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * LOAN HISTORY (U-BNK-009)
     * ==========================================
     */

    /**
     * Get all loan history
     * U-BNK-009: Loan History
     */
    async getLoanHistory(userId, filters = {}) {
        try {
            const {status, limit = 20, offset = 0} = filters;

            const conditions = ["l.user_id = $1"];
            const params = [userId];
            let paramIndex = 2;

            if (status) {
                conditions.push(`l.status = $${paramIndex++}`);
                params.push(status);
            }

            params.push(limit, offset);

            const query = `
        SELECT 
          l.id,
          l.loan_code,
          l.principal_amount,
          l.total_amount,
          l.outstanding_amount,
          l.interest_rate,
          l.tenure_months,
          l.status,
          l.paid_emis,
          l.total_emis,
          l.total_paid,
          l.start_date,
          l.end_date,
          l.closed_at,
          l.created_at,
          b.bank_name,
          b.bank_logo,
          lp.product_name
        FROM loans l
        INNER JOIN banks b ON l.bank_id = b.id
        INNER JOIN loan_applications la ON l.application_id = la.id
        INNER JOIN loan_products lp ON la.product_id = lp.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY l.created_at DESC
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total
        FROM loans l
        WHERE ${conditions.join(" AND ")}
      `;

            const countParams = params.slice(0, -2);

            const [loans, countResult] = await Promise.all([
                db.manyOrNone(query, params),
                db.one(countQuery, countParams),
            ]);

            const summary = {
                total_loans: parseInt(countResult.total),
                active_loans: loans.filter((l) => l.status === "ACTIVE").length,
                completed_loans: loans.filter(
                    (l) => l.status === "PAID" || l.status === "CLOSED",
                ).length,
                total_borrowed: loans.reduce(
                    (sum, l) => sum + parseFloat(l.principal_amount),
                    0,
                ),
                total_repaid: loans.reduce(
                    (sum, l) => sum + parseFloat(l.total_paid),
                    0,
                ),
            };

            return {
                loans: loans.map((l) => ({
                    ...l,
                    principal_amount: parseFloat(l.principal_amount),
                    total_amount: parseFloat(l.total_amount),
                    outstanding_amount: parseFloat(l.outstanding_amount),
                    interest_rate: parseFloat(l.interest_rate),
                    total_paid: parseFloat(l.total_paid),
                    progress_percent: Math.round(
                        (l.paid_emis / l.total_emis) * 100,
                    ),
                })),
                total: parseInt(countResult.total),
                summary,
            };
        } catch (error) {
            logger.error("Error fetching loan history:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PRE-APPROVED OFFERS (U-BNK-010)
     * ==========================================
     */

    /**
     * Get pre-approved loan offers
     * U-BNK-010: Pre-Approved Offers
     */
    async getPreApprovedOffers(userId) {
        try {
            // Get user's credit profile
            const user = await db.oneOrNone(
                `SELECT 
          u.id,
          CONCAT(u.first_name, ' ', u.last_name) as full_name,
          u.date_of_birth,
          u.nid_verified,
          cs.score,
          cs.tier,
          cs.total_credit_limit
        FROM users u
        LEFT JOIN credit_scores cs ON u.id = cs.user_id
        WHERE u.id = $1 AND u.status = 'ACTIVE'`,
                [userId],
            );

            if (!user || !user.nid_verified || !user.score) {
                return {
                    offers: [],
                    message: "Complete your profile to see pre-approved offers",
                };
            }

            // Calculate age
            const age = user.date_of_birth
                ? Math.floor(
                      (Date.now() - new Date(user.date_of_birth)) /
                          (365.25 * 24 * 60 * 60 * 1000),
                  )
                : 30; // default age if not set

            // Get pre-approved offers based on credit score and tier
            const tierMultipliers = {
                PLATINUM: 5.0,
                GOLD: 3.0,
                SILVER: 2.0,
                BRONZE: 1.0,
            };
            const multiplier = tierMultipliers[user.tier] || 1.0;

            // Get eligible products with pre-approved amounts
            const offers = await db.manyOrNone(
                `SELECT 
          lp.id as product_id,
          lp.product_code,
          lp.product_name,
          lp.description,
          lp.min_amount,
          lp.max_amount,
          lp.interest_rate,
          lp.interest_type,
          lp.min_tenure_months,
          lp.max_tenure_months,
          lp.processing_fee_percent,
          lp.processing_fee_fixed,
          b.id as bank_id,
          b.bank_name,
          b.bank_logo,
          LEAST(lp.max_amount, $2 * $3) as pre_approved_amount
        FROM loan_products lp
        INNER JOIN banks b ON lp.bank_id = b.id
        WHERE lp.is_active = true 
          AND b.status = 'ACTIVE'
          AND lp.min_credit_score <= $1
          AND lp.min_age <= $4 
          AND lp.max_age >= $4
        ORDER BY lp.interest_rate ASC
        LIMIT 5`,
                [user.score, user.total_credit_limit || 50000, multiplier, age],
            );

            return {
                offers: offers.map((o) => ({
                    ...o,
                    min_amount: parseFloat(o.min_amount),
                    max_amount: parseFloat(o.max_amount),
                    interest_rate: parseFloat(o.interest_rate),
                    processing_fee_percent: parseFloat(
                        o.processing_fee_percent,
                    ),
                    processing_fee_fixed: parseFloat(o.processing_fee_fixed),
                    pre_approved_amount: parseFloat(o.pre_approved_amount),
                    is_pre_approved: true,
                })),
                user_profile: {
                    credit_score: user.score,
                    tier: user.tier,
                    credit_limit: parseFloat(user.total_credit_limit || 0),
                },
            };
        } catch (error) {
            logger.error("Error fetching pre-approved offers:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * UTILITY METHODS
     * ==========================================
     */

    /**
     * Get loan summary statistics
     */
    async getLoanSummary(userId) {
        try {
            const summary = await db.one(
                `SELECT 
          COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_loans,
          COUNT(*) FILTER (WHERE status = 'PAID') as completed_loans,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_loans,
          COALESCE(SUM(principal_amount) FILTER (WHERE status IN ('ACTIVE', 'OVERDUE')), 0) as total_borrowed,
          COALESCE(SUM(outstanding_amount) FILTER (WHERE status IN ('ACTIVE', 'OVERDUE')), 0) as total_outstanding,
          COALESCE(SUM(total_paid), 0) as total_repaid
        FROM loans
        WHERE user_id = $1`,
                [userId],
            );

            // Get pending applications
            const pendingApps = await db.one(
                `SELECT COUNT(*) as count 
         FROM loan_applications 
         WHERE user_id = $1 AND status IN ('SUBMITTED', 'UNDER_REVIEW')`,
                [userId],
            );

            // Get next EMI due
            const nextEmi = await db.oneOrNone(
                `SELECT 
          es.due_date,
          es.emi_amount,
          l.loan_code,
          b.bank_name
        FROM emi_schedules es
        INNER JOIN loans l ON es.loan_id = l.id
        INNER JOIN banks b ON l.bank_id = b.id
        WHERE l.user_id = $1 AND es.status IN ('UPCOMING', 'DUE')
        ORDER BY es.due_date ASC
        LIMIT 1`,
                [userId],
            );

            return {
                loans: {
                    active: parseInt(summary.active_loans),
                    completed: parseInt(summary.completed_loans),
                    overdue: parseInt(summary.overdue_loans),
                },
                amounts: {
                    total_borrowed: parseFloat(summary.total_borrowed),
                    total_outstanding: parseFloat(summary.total_outstanding),
                    total_repaid: parseFloat(summary.total_repaid),
                },
                pending_applications: parseInt(pendingApps.count),
                next_emi: nextEmi
                    ? {
                          due_date: nextEmi.due_date,
                          amount: parseFloat(nextEmi.emi_amount),
                          loan_code: nextEmi.loan_code,
                          bank_name: nextEmi.bank_name,
                      }
                    : null,
            };
        } catch (error) {
            logger.error("Error fetching loan summary:", error);
            throw error;
        }
    }

    /**
     * Get available banks with loan products
     */
    async getPartnerBanks() {
        try {
            const banks = await db.manyOrNone(
                `SELECT 
          b.id,
          b.bank_name,
          b.bank_logo,
          COUNT(lp.id) as product_count,
          MIN(lp.interest_rate) as min_interest_rate,
          MAX(lp.max_amount) as max_loan_amount
        FROM banks b
        INNER JOIN loan_products lp ON b.id = lp.bank_id AND lp.is_active = true
        WHERE b.status = 'ACTIVE'
        GROUP BY b.id, b.bank_name, b.bank_logo
        ORDER BY b.bank_name`,
            );

            return banks.map((b) => ({
                ...b,
                product_count: parseInt(b.product_count),
                min_interest_rate: parseFloat(b.min_interest_rate),
                max_loan_amount: parseFloat(b.max_loan_amount),
            }));
        } catch (error) {
            logger.error("Error fetching partner banks:", error);
            throw error;
        }
    }
}

module.exports = new LoansService();
