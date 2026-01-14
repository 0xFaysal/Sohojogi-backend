# User Bank Loans API Documentation

## Overview

The User Bank Loans module enables users to access loan products from partner banks. This module handles eligibility checks, loan offers browsing, EMI calculation, loan applications, tracking, repayment management, and pre-approved offers.

**Base URL:** `/api/v1/user/loans`

**Authentication:** All endpoints require JWT authentication via Bearer token.

---

## Features Implemented

| Feature ID | Feature Name | Priority | Status |
|------------|--------------|----------|--------|
| U-BNK-001 | View Eligibility | High | ✅ |
| U-BNK-002 | Browse Offers | High | ✅ |
| U-BNK-003 | Loan Calculator | Medium | ✅ |
| U-BNK-004 | Apply for Loan | High | ✅ |
| U-BNK-005 | Track Application | High | ✅ |
| U-BNK-006 | View Active Loans | High | ✅ |
| U-BNK-007 | Repayment Schedule | High | ✅ |
| U-BNK-008 | Make Loan Payment | High | ✅ |
| U-BNK-009 | Loan History | Medium | ✅ |
| U-BNK-010 | Pre-Approved Offers | Medium | ✅ |

---

## Database Tables Used

- `loan_products` - Bank loan products with interest rates, tenure, requirements
- `loan_applications` - User loan applications with status tracking
- `loan_application_documents` - Supporting documents for applications
- `loans` - Active and past loans with principal, interest, EMI details
- `emi_schedules` - Monthly EMI breakdown with status
- `loan_repayments` - Payment records for loans
- `credit_scores` - User credit scores for eligibility
- `banks` - Partner bank information

---

## API Endpoints

### Dashboard & Summary

#### Get Loan Summary
```
GET /summary
```

Returns loan dashboard statistics including active loans, total borrowed, upcoming EMIs, etc.

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "activeLoans": 2,
      "totalBorrowed": 500000,
      "totalRepaid": 125000,
      "outstandingBalance": 375000,
      "completedLoans": 1
    },
    "upcomingPayment": {
      "dueDate": "2026-02-01",
      "amount": 15000,
      "loanId": "uuid",
      "bankName": "City Bank"
    },
    "creditHealth": {
      "score": 720,
      "tier": "GOLD",
      "eligibleAmount": 300000
    }
  }
}
```

---

#### Get Partner Banks
```
GET /banks
```

Returns list of all partner banks offering loan products.

**Response:**
```json
{
  "success": true,
  "data": {
    "banks": [
      {
        "id": "uuid",
        "bankName": "City Bank",
        "bankCode": "CITY",
        "logo": "/uploads/banks/city.png",
        "productCount": 5
      }
    ]
  }
}
```

---

### Eligibility & Offers (U-BNK-001, U-BNK-002)

#### Check Loan Eligibility
```
GET /eligibility
```

**U-BNK-001:** Checks user's eligibility for bank loans based on:
- NID verification status
- Phone verification status
- Credit score (minimum 400)
- Age (18-65 years)
- Transaction history (minimum 3 transactions)

**Response:**
```json
{
  "success": true,
  "data": {
    "eligible": true,
    "maxEligibleAmount": 300000,
    "creditScore": 720,
    "tier": "GOLD",
    "eligibilityFactors": [
      {
        "factor": "NID Verification",
        "status": "PASSED",
        "weight": 20
      },
      {
        "factor": "Credit Score",
        "status": "PASSED",
        "weight": 30,
        "details": "Score: 720 (Minimum: 400)"
      }
    ],
    "recommendations": [
      "Consider applying for a Gold-tier loan product"
    ]
  }
}
```

---

#### Browse Loan Offers
```
GET /offers
```

**U-BNK-002:** Browse loan products from partner banks.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| bankId | uuid | Filter by bank |
| loanType | string | PERSONAL, BUSINESS, EDUCATION, HOME, AUTO, etc. |
| minAmount | number | Minimum loan amount |
| maxAmount | number | Maximum loan amount |
| minTenure | number | Minimum tenure in months |
| maxTenure | number | Maximum tenure in months |
| maxInterestRate | number | Maximum interest rate |
| sortBy | string | interest_rate, max_amount, min_tenure, bank_name |
| sortOrder | string | ASC, DESC |
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20, max: 50) |

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "productName": "Personal Loan Gold",
        "loanType": "PERSONAL",
        "interestRate": 12.5,
        "interestType": "REDUCING",
        "minAmount": 50000,
        "maxAmount": 500000,
        "minTenure": 6,
        "maxTenure": 60,
        "processingFee": 1.5,
        "requirements": ["NID", "Bank Statement", "Salary Slip"],
        "bank": {
          "id": "uuid",
          "name": "City Bank",
          "logo": "/uploads/banks/city.png"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

---

#### Get Product Details
```
GET /offers/:productId
```

Returns detailed information about a specific loan product including EMI examples.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| productId | number | Loan product ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": 1,
      "productName": "Personal Loan Gold",
      "description": "Low interest personal loan for gold tier customers",
      "loanType": "PERSONAL",
      "interestRate": 12.5,
      "interestType": "REDUCING",
      "minAmount": 50000,
      "maxAmount": 500000,
      "minTenure": 6,
      "maxTenure": 60,
      "processingFee": 1.5,
      "latePenaltyRate": 2,
      "prepaymentPenalty": 3,
      "requirements": ["NID", "Bank Statement", "Salary Slip"],
      "termsAndConditions": "..."
    },
    "bank": {
      "id": "uuid",
      "name": "City Bank",
      "logo": "/uploads/banks/city.png",
      "phone": "+880-2-1234567"
    },
    "emiExamples": [
      {
        "amount": 100000,
        "tenure": 12,
        "monthlyEmi": 8885,
        "totalInterest": 6620
      },
      {
        "amount": 100000,
        "tenure": 24,
        "monthlyEmi": 4707,
        "totalInterest": 12968
      }
    ],
    "userEligibility": {
      "eligible": true,
      "maxAmount": 300000,
      "reason": null
    }
  }
}
```

---

#### Get Pre-Approved Offers
```
GET /pre-approved
```

**U-BNK-010:** Get pre-approved loan offers based on credit tier.

**Response:**
```json
{
  "success": true,
  "data": {
    "hasPreApproved": true,
    "creditTier": "GOLD",
    "maxPreApprovedAmount": 300000,
    "offers": [
      {
        "product": {
          "id": 1,
          "name": "Personal Loan Gold",
          "interestRate": 12.5
        },
        "bank": {
          "name": "City Bank",
          "logo": "/uploads/banks/city.png"
        },
        "preApprovedAmount": 300000,
        "specialRate": 11.5,
        "validUntil": "2026-02-28"
      }
    ]
  }
}
```

---

### Loan Calculator (U-BNK-003)

#### Calculate EMI (Generic)
```
POST /calculate
```

**U-BNK-003:** Generic EMI calculator.

**Request Body:**
```json
{
  "principal": 100000,
  "interestRate": 12.5,
  "tenureMonths": 24,
  "interestType": "REDUCING"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| principal | number | Yes | Loan amount (1,000 - 10 crore) |
| interestRate | number | Yes | Annual interest rate (0.1% - 50%) |
| tenureMonths | number | Yes | Tenure in months (1 - 360) |
| interestType | string | No | FLAT or REDUCING (default: REDUCING) |

**Response:**
```json
{
  "success": true,
  "data": {
    "principal": 100000,
    "interestRate": 12.5,
    "tenureMonths": 24,
    "interestType": "REDUCING",
    "monthlyEmi": 4707,
    "totalInterest": 12968,
    "totalPayment": 112968,
    "schedule": [
      {
        "month": 1,
        "emi": 4707,
        "principal": 3665,
        "interest": 1042,
        "balance": 96335
      }
    ]
  }
}
```

---

#### Calculate EMI with Product
```
POST /calculate/:productId
```

Calculate EMI using specific product's terms.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| productId | number | Loan product ID |

**Request Body:**
```json
{
  "amount": 100000,
  "tenureMonths": 24
}
```

---

### Loan Application (U-BNK-004, U-BNK-005)

#### Apply for Loan
```
POST /apply
```

**U-BNK-004:** Submit a loan application.

**Request Body:**
```json
{
  "productId": 1,
  "requestedAmount": 200000,
  "requestedTenure": 24,
  "purpose": "Home renovation and furniture purchase",
  "employmentType": "SALARIED",
  "employerName": "ABC Corporation",
  "monthlyIncome": 50000,
  "yearsEmployed": 3,
  "bankAccountNumber": "1234567890123",
  "bankName": "City Bank",
  "branchName": "Dhanmondi",
  "references": [
    {
      "name": "John Doe",
      "relationship": "Colleague",
      "phone": "+8801712345678"
    }
  ],
  "existingLoans": [
    {
      "lender": "Bank ABC",
      "outstandingAmount": 50000,
      "emiAmount": 5000
    }
  ],
  "additionalNotes": "Looking for quick disbursement"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| productId | number | Yes | Loan product ID |
| requestedAmount | number | Yes | Amount requested |
| requestedTenure | number | Yes | Tenure in months |
| purpose | string | Yes | Loan purpose (min 10 chars) |
| employmentType | string | Yes | SALARIED, SELF_EMPLOYED, BUSINESS_OWNER, etc. |
| employerName | string | Conditional | Required if SALARIED |
| monthlyIncome | number | Yes | Monthly income |
| yearsEmployed | number | No | Years at current employment |
| bankAccountNumber | string | No | For disbursement |
| bankName | string | No | Bank name |
| branchName | string | No | Branch name |
| references | array | No | Up to 3 references |
| collateral | object | No | For secured loans |
| existingLoans | array | No | Current loan obligations |
| additionalNotes | string | No | Additional information |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "application": {
      "id": 123,
      "applicationNumber": "LA-20260114-001",
      "status": "SUBMITTED",
      "product": {
        "name": "Personal Loan Gold",
        "bank": "City Bank"
      },
      "requestedAmount": 200000,
      "requestedTenure": 24,
      "submittedAt": "2026-01-14T10:30:00Z",
      "estimatedProcessingTime": "3-5 business days"
    }
  },
  "message": "Loan application submitted successfully"
}
```

---

#### Get All Applications
```
GET /applications
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status |
| bankId | uuid | Filter by bank |
| sortBy | string | created_at, requested_amount, status |
| sortOrder | string | ASC, DESC |
| page | number | Page number |
| limit | number | Items per page |

---

#### Track Application
```
GET /applications/:applicationId
```

**U-BNK-005:** Track application status with timeline.

**Response:**
```json
{
  "success": true,
  "data": {
    "application": {
      "id": 123,
      "applicationNumber": "LA-20260114-001",
      "status": "UNDER_REVIEW",
      "product": {...},
      "bank": {...},
      "requestedAmount": 200000,
      "approvedAmount": null,
      "requestedTenure": 24,
      "approvedTenure": null
    },
    "documents": [
      {
        "type": "NID",
        "status": "VERIFIED",
        "uploadedAt": "2026-01-14T10:35:00Z"
      }
    ],
    "timeline": [
      {
        "status": "SUBMITTED",
        "timestamp": "2026-01-14T10:30:00Z",
        "description": "Application submitted"
      },
      {
        "status": "UNDER_REVIEW",
        "timestamp": "2026-01-14T14:00:00Z",
        "description": "Application under review by bank"
      }
    ],
    "nextSteps": [
      "Your application is being reviewed",
      "Expected decision within 2 business days"
    ]
  }
}
```

---

#### Upload Application Document
```
POST /applications/:applicationId/documents
```

**Request Body:**
```json
{
  "documentType": "BANK_STATEMENT",
  "filePath": "/uploads/documents/statement.pdf",
  "fileSize": 1024000,
  "mimeType": "application/pdf",
  "description": "Last 6 months bank statement"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| documentType | string | Yes | NID, BANK_STATEMENT, SALARY_SLIP, etc. |
| filePath | string | Yes | File path |
| fileSize | number | No | File size (max 10MB) |
| mimeType | string | No | MIME type |
| description | string | No | Document description |

---

#### Cancel Application
```
POST /applications/:applicationId/cancel
```

Cancel a pending application (only DRAFT, SUBMITTED, or UNDER_REVIEW status).

---

#### Sign Loan Agreement
```
POST /applications/:applicationId/sign
```

E-sign the loan agreement after approval.

**Request Body:**
```json
{
  "signature": "base64_signature_data",
  "agreeToTerms": true,
  "otp": "123456"
}
```

---

### Active Loans (U-BNK-006)

#### Get Active Loans
```
GET /active
```

**U-BNK-006:** Get all active loans with summary.

**Response:**
```json
{
  "success": true,
  "data": {
    "loans": [
      {
        "id": "uuid",
        "loanNumber": "LN-CITY-2026-001",
        "product": {
          "name": "Personal Loan Gold"
        },
        "bank": {
          "name": "City Bank",
          "logo": "/uploads/banks/city.png"
        },
        "principalAmount": 200000,
        "interestRate": 12.5,
        "tenure": 24,
        "monthlyEmi": 9414,
        "disbursedAt": "2026-01-01",
        "outstandingBalance": 175000,
        "nextEmi": {
          "dueDate": "2026-02-01",
          "amount": 9414
        },
        "progress": {
          "paidEmis": 1,
          "totalEmis": 24,
          "percentComplete": 4.17
        }
      }
    ],
    "summary": {
      "totalActiveLoans": 1,
      "totalOutstanding": 175000,
      "totalMonthlyEmi": 9414
    }
  }
}
```

---

#### Get Loan Details
```
GET /:loanId
```

Get detailed information about a specific loan.

---

### Repayment (U-BNK-007, U-BNK-008)

#### Get Repayment Schedule
```
GET /:loanId/schedule
```

**U-BNK-007:** Get EMI repayment schedule.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by EMI status |
| upcoming | boolean | Show only upcoming EMIs |

**Response:**
```json
{
  "success": true,
  "data": {
    "loan": {
      "id": "uuid",
      "loanNumber": "LN-CITY-2026-001",
      "monthlyEmi": 9414
    },
    "schedule": [
      {
        "id": 1,
        "emiNumber": 1,
        "dueDate": "2026-02-01",
        "principalComponent": 7372,
        "interestComponent": 2042,
        "totalAmount": 9414,
        "status": "UPCOMING",
        "paidAmount": 0,
        "paidDate": null,
        "outstandingAfter": 167628
      }
    ],
    "summary": {
      "totalEmis": 24,
      "paidEmis": 0,
      "pendingEmis": 24,
      "overdueEmis": 0,
      "totalPaid": 0,
      "totalPending": 225936
    }
  }
}
```

---

#### Make Loan Payment
```
POST /:loanId/pay
```

**U-BNK-008:** Make a loan payment.

**Request Body:**
```json
{
  "amount": 9414,
  "paymentMethod": "BKASH",
  "emiId": 1,
  "transactionReference": "TRX123456789",
  "notes": "January EMI payment"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| amount | number | Yes | Payment amount (min ৳100) |
| paymentMethod | string | Yes | CASH, BKASH, NAGAD, ROCKET, CARD, BANK_TRANSFER, AUTO_DEBIT |
| emiId | number | No | Specific EMI to pay |
| transactionReference | string | Conditional | Required for digital payments |
| notes | string | No | Payment notes |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "payment": {
      "id": 1,
      "receiptNumber": "LRP-20260114-001",
      "amount": 9414,
      "paymentMethod": "BKASH",
      "status": "COMPLETED",
      "paidAt": "2026-01-14T10:30:00Z",
      "principalPaid": 7372,
      "interestPaid": 2042,
      "remainingBalance": 167628
    }
  },
  "message": "Loan payment processed successfully"
}
```

---

#### Get Payment History
```
GET /:loanId/payments
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |

---

### Loan History (U-BNK-009)

#### Get Loan History
```
GET /history
```

**U-BNK-009:** Get all loan history (active, completed, etc.)

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | ACTIVE, PAID, OVERDUE, DEFAULTED, CLOSED |
| bankId | uuid | Filter by bank |
| startDate | date | Start date (ISO format) |
| endDate | date | End date (ISO format) |
| sortBy | string | disbursed_at, principal_amount, status, bank_name |
| sortOrder | string | ASC, DESC |
| page | number | Page number |
| limit | number | Items per page |

**Response:**
```json
{
  "success": true,
  "data": {
    "loans": [...],
    "summary": {
      "totalLoans": 3,
      "activeLoans": 1,
      "completedLoans": 2,
      "totalBorrowed": 500000,
      "totalRepaid": 325000
    },
    "pagination": {...}
  }
}
```

---

## Enums Reference

### Loan Types
- PERSONAL
- BUSINESS
- EDUCATION
- HOME
- AUTO
- AGRICULTURE
- MICROFINANCE

### Application Status
- DRAFT
- SUBMITTED
- UNDER_REVIEW
- DOCUMENTS_REQUIRED
- APPROVED
- REJECTED
- DISBURSED
- CANCELLED

### Loan Status
- ACTIVE
- PAID
- OVERDUE
- DEFAULTED
- CLOSED

### EMI Status
- UPCOMING
- DUE
- PAID
- PARTIAL
- OVERDUE
- WAIVED

### Employment Types
- SALARIED
- SELF_EMPLOYED
- BUSINESS_OWNER
- FREELANCER
- RETIRED
- STUDENT
- UNEMPLOYED

### Document Types
- NID
- PASSPORT
- DRIVING_LICENSE
- TIN
- BANK_STATEMENT
- SALARY_SLIP
- BUSINESS_LICENSE
- INCOME_PROOF
- ADDRESS_PROOF
- OTHER

### Payment Methods
- CASH
- BKASH
- NAGAD
- ROCKET
- CARD
- BANK_TRANSFER
- AUTO_DEBIT

---

## Eligibility Tiers

| Tier | Credit Score | Max Eligible Amount |
|------|-------------|---------------------|
| PLATINUM | 800+ | ৳5,00,000 |
| GOLD | 700-799 | ৳3,00,000 |
| SILVER | 550-699 | ৳1,50,000 |
| BRONZE | 400-549 | ৳50,000 |

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Validation Error | Invalid request data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | User not eligible |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate application |
| 429 | Too Many Requests | Rate limit exceeded |

---

## Rate Limits

- Standard endpoints: 100 requests per 15 minutes
- Application endpoints: 10 requests per 15 minutes
- Payment endpoints: 10 requests per 15 minutes

---

## Module Structure

```
src/modules/user/loans/
├── index.js              # Module exports
├── loans.controller.js   # HTTP request handlers
├── loans.routes.js       # Express routes
├── loans.service.js      # Business logic
└── loans.validation.js   # Joi validation schemas
```

---

## Total Endpoints: 20

| Method | Endpoint | Feature |
|--------|----------|---------|
| GET | /summary | Dashboard |
| GET | /banks | Partner banks |
| GET | /eligibility | U-BNK-001 |
| GET | /offers | U-BNK-002 |
| GET | /offers/:productId | Product details |
| GET | /pre-approved | U-BNK-010 |
| POST | /calculate | U-BNK-003 |
| POST | /calculate/:productId | U-BNK-003 |
| POST | /apply | U-BNK-004 |
| GET | /applications | List applications |
| GET | /applications/:id | U-BNK-005 |
| POST | /applications/:id/documents | Upload document |
| POST | /applications/:id/cancel | Cancel application |
| POST | /applications/:id/sign | Sign agreement |
| GET | /active | U-BNK-006 |
| GET | /history | U-BNK-009 |
| GET | /:loanId | Loan details |
| GET | /:loanId/schedule | U-BNK-007 |
| POST | /:loanId/pay | U-BNK-008 |
| GET | /:loanId/payments | Payment history |
