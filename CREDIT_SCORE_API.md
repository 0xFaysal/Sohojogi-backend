# Sohojogi Credit Score Module - Complete API Testing Guide

Comprehensive testing reference for the Credit Score System with 7 factors (0-1000 range) and 6 tiers.

## 🌍 Base Configuration

- **Base URL:** `http://localhost:5000/api/v1`
- **Route Prefix:** `/user/credit` (User routes), `/admin/credit` (Admin routes)
- **Content-Type:** `application/json`
- **Authentication:** Required for all routes (`Authorization: Bearer {access_token}`)

---

## 📊 Credit Score System Overview

### Score Factors (7 Factors = 100% weight)

| Factor | Weight | Description |
|--------|--------|-------------|
| Payment History | 35% | On-time vs late/default payments over 24 months |
| Credit Utilization | 20% | Ratio of used credit to available credit limit |
| Account Age | 15% | How long the user has been on the platform |
| Total Transactions | 10% | Number of completed transactions in last 24 months |
| Credit Mix | 10% | Variety of credit types used (shops, loans, dues) |
| Recent Activity | 5% | Activity level in the last 30 days |
| Shop Diversity | 5% | Number of unique shops transacted with in last 12 months |

### Score Tiers (6 Tiers, Range 0-1000)

| Tier | Score Range | Max Due | Max Loan | Interest Discount |
|------|-------------|---------|----------|-------------------|
| VERY_POOR | 0-199 | ৳1,000 | ৳0 | 0% |
| POOR | 200-399 | ৳5,000 | ৳10,000 | 0% |
| FAIR | 400-549 | ৳15,000 | ৳50,000 | 1% |
| GOOD | 550-699 | ৳50,000 | ৳200,000 | 2.5% |
| VERY_GOOD | 700-849 | ৳100,000 | ৳500,000 | 4% |
| EXCELLENT | 850-1000 | ৳200,000 | ৳1,000,000 | 5% |

---

## 👤 USER CREDIT SCORE ROUTES

All user routes require authentication: `Authorization: Bearer {{user_token}}`

### 1. Get Current Credit Score

Get the user's current credit score and tier.

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/score`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score retrieved successfully",
  "data": {
    "user_id": "uuid-here",
    "current_score": 650,
    "previous_score": 620,
    "score_change": 30,
    "tier": "GOOD",
    "tier_details": {
      "tier_name": "GOOD",
      "min_score": 550,
      "max_score": 699,
      "credit_limit_multiplier": 1.50,
      "interest_rate_discount": 2.50,
      "max_due_amount": 50000.00,
      "max_loan_amount": 200000.00,
      "benefits": {
        "color": "lightgreen",
        "icon": "check-circle",
        "features": [
          "Enhanced credit limits",
          "Unlimited merchants",
          "Priority loan processing",
          "2.5% interest discount",
          "Quarterly credit reports"
        ],
        "restrictions": ["Standard verification for large amounts"],
        "improvement_tips": [
          "Maintain diverse credit mix",
          "Keep utilization below 30%",
          "Build longer account history"
        ]
      }
    },
    "last_updated": "2025-01-14T10:30:00Z",
    "next_update": "2025-01-15T10:30:00Z"
  }
}
```

**Error Response (500):**

```json
{
  "success": false,
  "message": "Failed to calculate score",
  "error": "Error calculating score"
}
```

---

### 2. Get Score Breakdown

Get detailed breakdown of all 7 factors with calculations.

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/score/breakdown`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score breakdown retrieved successfully",
  "data": {
    "user_id": "uuid-here",
    "total_score": 650,
    "calculation_date": "2025-01-14T10:30:00Z",
    "factors": [
      {
        "factor_code": "payment_history",
        "factor_name": "Payment History",
        "weight_percentage": 35,
        "factor_score": 80,
        "weighted_contribution": 28,
        "description": "Most important factor. Measures on-time vs late/default payments",
        "details": {
          "on_time_payments": 45,
          "late_payments": 3,
          "default_payments": 0,
          "total_payments": 48,
          "on_time_ratio": 93.75,
          "calculation": "(45/48)*100 - (3/48)*30 - (0/48)*60 = 80"
        }
      },
      {
        "factor_code": "credit_utilization",
        "factor_name": "Credit Utilization",
        "weight_percentage": 20,
        "factor_score": 75,
        "weighted_contribution": 15,
        "description": "Ratio of used credit to available credit limit. Target: keep below 30%",
        "details": {
          "available_credit": 100000,
          "used_credit": 25000,
          "utilization_ratio": 25,
          "bracket": "10-30%",
          "calculation": "25% utilization = Score 75"
        }
      },
      {
        "factor_code": "account_age",
        "factor_name": "Account Age",
        "weight_percentage": 15,
        "factor_score": 100,
        "weighted_contribution": 15,
        "description": "How long the user has been on the platform",
        "details": {
          "account_created": "2023-01-14",
          "account_age_days": 730,
          "account_age_months": 24,
          "age_bracket": ">365d",
          "calculation": "730 days > 365d = Score 100"
        }
      },
      {
        "factor_code": "total_transactions",
        "factor_name": "Total Transactions",
        "weight_percentage": 10,
        "factor_score": 85,
        "weighted_contribution": 8.5,
        "description": "Total number of completed transactions in last 24 months",
        "details": {
          "completed_transactions": 85,
          "transaction_bracket": "50-100",
          "calculation": "85 transactions in bracket 50-100 = Score 85"
        }
      },
      {
        "factor_code": "credit_mix",
        "factor_name": "Credit Mix",
        "weight_percentage": 10,
        "factor_score": 70,
        "weighted_contribution": 7,
        "description": "Variety of credit types used - dues, loans, etc.",
        "details": {
          "unique_shops": 12,
          "loan_applications": 2,
          "due_accounts": 8,
          "diversity_score": 70,
          "calculation": "Base 30 + shop_bonus 25 + loan_bonus 15 + due_bonus 0 = 70"
        }
      },
      {
        "factor_code": "recent_activity",
        "factor_name": "Recent Activity",
        "weight_percentage": 5,
        "factor_score": 100,
        "weighted_contribution": 5,
        "description": "Activity level in the last 30 days",
        "details": {
          "transactions_last_30_days": 8,
          "activity_bracket": ">5",
          "calculation": "8 transactions in last 30 days = Score 100"
        }
      },
      {
        "factor_code": "shop_diversity",
        "factor_name": "Shop Diversity",
        "weight_percentage": 5,
        "factor_score": 85,
        "weighted_contribution": 4.25,
        "description": "Number of unique shops transacted with in last 12 months",
        "details": {
          "unique_shops_12m": 6,
          "shop_bracket": ">5",
          "calculation": "6 shops in last 12 months = Score 85"
        }
      }
    ],
    "summary": {
      "total_weight": 100,
      "total_contribution": 82.75,
      "final_score": 650,
      "tier": "GOOD"
    }
  }
}
```

---

### 3. Get Score History

Get historical score records with pagination.

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/history?limit=20&offset=0`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Query Parameters:**
  - `limit` (optional): Records per page (default: 20, max: 100)
  - `offset` (optional): Number of records to skip (default: 0)
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score history retrieved successfully",
  "data": {
    "user_id": "uuid-here",
    "history": [
      {
        "id": 100,
        "score": 650,
        "tier": "GOOD",
        "reason": "Monthly recalculation",
        "changes": {
          "payment_history": { "from": 75, "to": 80, "change": 5 },
          "credit_utilization": { "from": 75, "to": 75, "change": 0 },
          "account_age": { "from": 100, "to": 100, "change": 0 },
          "total_transactions": { "from": 80, "to": 85, "change": 5 },
          "credit_mix": { "from": 65, "to": 70, "change": 5 },
          "recent_activity": { "from": 90, "to": 100, "change": 10 },
          "shop_diversity": { "from": 80, "to": 85, "change": 5 }
        },
        "previous_score": 620,
        "score_change": 30,
        "created_at": "2025-01-14T10:30:00Z"
      },
      {
        "id": 99,
        "score": 620,
        "tier": "GOOD",
        "reason": "Monthly recalculation",
        "previous_score": 600,
        "score_change": 20,
        "created_at": "2025-01-07T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 52,
      "limit": 20,
      "offset": 0,
      "remaining": 32
    }
  }
}
```

---

### 4. Get Score Factors

Get information about all 7 credit score factors.

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/factors`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Factors retrieved successfully",
  "data": {
    "factors": [
      {
        "id": 1,
        "factor_code": "payment_history",
        "factor_name": "Payment History",
        "weight_percentage": 35,
        "description": "Most important factor. Measures on-time vs late/default payments over 24 months. Higher on-time ratio = higher score.",
        "calculation_formula": "(on_time_payments / total_payments) * 100 - (late_ratio * 30) - (default_ratio * 60)",
        "is_active": true,
        "impact": "HIGH",
        "tips": [
          "Always pay your dues on time",
          "Set reminders for payment dates",
          "Avoid late payments at all costs"
        ]
      },
      {
        "id": 2,
        "factor_code": "credit_utilization",
        "factor_name": "Credit Utilization",
        "weight_percentage": 20,
        "description": "Ratio of used credit to available credit limit. Lower utilization = better score. Target: keep below 30%.",
        "calculation_formula": "Score based on utilization brackets: 0-10%=100, 10-30%=90, 30-50%=70, 50-70%=50, 70-90%=30, 90-100%=10",
        "is_active": true,
        "impact": "HIGH",
        "tips": [
          "Keep credit utilization below 30%",
          "Use only what you need",
          "Pay off dues regularly to free up credit"
        ]
      },
      {
        "id": 3,
        "factor_code": "account_age",
        "factor_name": "Account Age",
        "weight_percentage": 15,
        "description": "How long the user has been on the platform. Older accounts demonstrate longer trust relationship.",
        "calculation_formula": "Score based on account age: <30d=20, 30-90d=40, 90-180d=60, 180-365d=80, >365d=100",
        "is_active": true,
        "impact": "MEDIUM",
        "tips": [
          "Keep your account active",
          "Regular transactions help build history",
          "Longer account history = higher score"
        ]
      },
      {
        "id": 4,
        "factor_code": "total_transactions",
        "factor_name": "Total Transactions",
        "weight_percentage": 10,
        "description": "Total number of completed transactions in last 24 months. More transactions = more data = more reliable score.",
        "calculation_formula": "Score based on count: 0-5=30, 5-20=50, 20-50=70, 50-100=85, >100=100",
        "is_active": true,
        "impact": "MEDIUM",
        "tips": [
          "Make regular purchases",
          "Complete at least 20 transactions in 24 months",
          "Higher transaction volume = more reliable profile"
        ]
      },
      {
        "id": 5,
        "factor_code": "credit_mix",
        "factor_name": "Credit Mix",
        "weight_percentage": 10,
        "description": "Variety of credit types used - dues from different shops, loan applications. Diverse credit mix shows broader trustworthiness.",
        "calculation_formula": "Base 30 + shop_bonus (up to 45) + loan_bonus (15) + due_bonus (10)",
        "is_active": true,
        "impact": "MEDIUM",
        "tips": [
          "Use credit with multiple shops",
          "Diversify your credit usage",
          "Apply for different credit products"
        ]
      },
      {
        "id": 6,
        "factor_code": "recent_activity",
        "factor_name": "Recent Activity",
        "weight_percentage": 5,
        "description": "Activity level in the last 30 days. Active users who make regular transactions show engagement.",
        "calculation_formula": "Score based on recent activity: 0=40, 1-2=60, 3-5=80, >5=100",
        "is_active": true,
        "impact": "LOW",
        "tips": [
          "Stay active on the platform",
          "Make transactions regularly",
          "Maintain consistent engagement"
        ]
      },
      {
        "id": 7,
        "factor_code": "shop_diversity",
        "factor_name": "Shop Diversity",
        "weight_percentage": 5,
        "description": "Number of unique shops transacted with in last 12 months. More shops = broader trust network.",
        "calculation_formula": "Score based on unique shops: 0=30, 1=50, 2-3=70, 4-5=85, >5=100",
        "is_active": true,
        "impact": "LOW",
        "tips": [
          "Shop at different merchants",
          "Build relationships with multiple shops",
          "Diversify your shopping network"
        ]
      }
    ],
    "total_weight": 100,
    "summary": "All 7 factors are active and contribute to your credit score calculation"
  }
}
```

---

### 5. Get Tier Benefits

Get detailed information about all 6 credit tiers and their benefits.

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/tier-benefits`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Tier benefits retrieved successfully",
  "data": {
    "current_tier": "GOOD",
    "current_score": 650,
    "tiers": [
      {
        "tier_name": "VERY_POOR",
        "min_score": 0,
        "max_score": 199,
        "credit_limit_multiplier": 0.50,
        "interest_rate_discount": 0.00,
        "max_due_amount": 1000.00,
        "max_loan_amount": 0.00,
        "status": "locked",
        "color": "red",
        "icon": "alert-circle",
        "features": [
          "Basic account access",
          "View credit score",
          "Limited to 1 merchant"
        ],
        "restrictions": [
          "No loan eligibility",
          "Max ৳1,000 due limit",
          "Requires deposit for some merchants"
        ],
        "improvement_tips": [
          "Make on-time payments",
          "Build transaction history",
          "Avoid defaults"
        ]
      },
      {
        "tier_name": "POOR",
        "min_score": 200,
        "max_score": 399,
        "credit_limit_multiplier": 0.75,
        "interest_rate_discount": 0.00,
        "max_due_amount": 5000.00,
        "max_loan_amount": 10000.00,
        "status": "locked",
        "color": "orange",
        "icon": "alert-triangle"
      },
      {
        "tier_name": "FAIR",
        "min_score": 400,
        "max_score": 549,
        "credit_limit_multiplier": 1.00,
        "interest_rate_discount": 1.00,
        "max_due_amount": 15000.00,
        "max_loan_amount": 50000.00,
        "status": "locked",
        "color": "yellow",
        "icon": "minus-circle"
      },
      {
        "tier_name": "GOOD",
        "min_score": 550,
        "max_score": 699,
        "credit_limit_multiplier": 1.50,
        "interest_rate_discount": 2.50,
        "max_due_amount": 50000.00,
        "max_loan_amount": 200000.00,
        "status": "current",
        "color": "lightgreen",
        "icon": "check-circle",
        "features": [
          "Enhanced credit limits",
          "Unlimited merchants",
          "Priority loan processing",
          "2.5% interest discount",
          "Quarterly credit reports"
        ],
        "restrictions": ["Standard verification for large amounts"],
        "improvement_tips": [
          "Maintain diverse credit mix",
          "Keep utilization below 30%",
          "Build longer account history"
        ]
      },
      {
        "tier_name": "VERY_GOOD",
        "min_score": 700,
        "max_score": 849,
        "credit_limit_multiplier": 2.00,
        "interest_rate_discount": 4.00,
        "max_due_amount": 100000.00,
        "max_loan_amount": 500000.00,
        "status": "locked",
        "color": "green",
        "icon": "award"
      },
      {
        "tier_name": "EXCELLENT",
        "min_score": 850,
        "max_score": 1000,
        "credit_limit_multiplier": 3.00,
        "interest_rate_discount": 5.00,
        "max_due_amount": 200000.00,
        "max_loan_amount": 1000000.00,
        "status": "locked",
        "color": "gold",
        "icon": "crown"
      }
    ],
    "next_tier": {
      "tier_name": "VERY_GOOD",
      "min_score": 700,
      "points_needed": 50,
      "estimated_time": "1-2 months"
    }
  }
}
```

---

### 6. Dispute Score

File a dispute against the current credit score calculation.

- **Method:** `POST`
- **URL:** `{{base_url}}/user/credit/dispute`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "dispute_reason": "INCORRECT_FACTOR_CALCULATION",
  "dispute_details": "The payment history factor seems incorrect. I have made all payments on time but the score shows otherwise.",
  "supporting_evidence": "I have attached screenshots of successful payments",
  "factor_disputed": "payment_history"
}
```

**Dispute Reasons:**

- `INCORRECT_FACTOR_CALCULATION` - One or more factors calculated incorrectly
- `MISSING_TRANSACTION_DATA` - Some transactions not included in calculation
- `OUTDATED_INFORMATION` - System using old/incorrect data
- `SYSTEM_ERROR` - Technical error in score calculation
- `OTHER` - Other reason (describe in details)

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Dispute filed successfully",
  "data": {
    "dispute_id": "dispute-uuid",
    "user_id": "user-uuid",
    "current_score": 650,
    "disputed_score": 650,
    "dispute_reason": "INCORRECT_FACTOR_CALCULATION",
    "dispute_details": "The payment history factor seems incorrect...",
    "factor_disputed": "payment_history",
    "status": "PENDING",
    "created_at": "2025-01-14T10:30:00Z",
    "expected_resolution": "2025-01-28T10:30:00Z",
    "next_step": "Admin will review and respond within 14 days"
  }
}
```

**Error Response (429) - Rate Limited:**

```json
{
  "success": false,
  "message": "Too many disputes filed",
  "error": "Rate limit exceeded. You can file 5 disputes per hour"
}
```

---

## 👨‍💼 ADMIN CREDIT SCORE ROUTES

All admin routes require authentication and admin role: `Authorization: Bearer {{admin_token}}`

### 1. List Users by Score

List users filtered by credit score tier or range.

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/users?tier=GOOD&page=1&limit=50`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Query Parameters:**
  - `tier` (optional): Filter by tier (VERY_POOR, POOR, FAIR, GOOD, VERY_GOOD, EXCELLENT)
  - `min_score` (optional): Minimum score filter
  - `max_score` (optional): Maximum score filter
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Records per page (default: 50, max: 100)
  - `sort` (optional): Sort by field (score_desc, score_asc, recent)
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "user_id": "user-uuid-1",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com",
        "phone": "01712345678",
        "current_score": 650,
        "tier": "GOOD",
        "last_score_update": "2025-01-14T10:30:00Z",
        "account_age_days": 730,
        "total_transactions": 85,
        "credit_utilization": 25,
        "recent_activity": 8
      },
      {
        "user_id": "user-uuid-2",
        "first_name": "Jane",
        "last_name": "Smith",
        "email": "jane@example.com",
        "phone": "01787654321",
        "current_score": 580,
        "tier": "GOOD",
        "last_score_update": "2025-01-14T09:00:00Z",
        "account_age_days": 450,
        "total_transactions": 45,
        "credit_utilization": 35,
        "recent_activity": 3
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 245,
      "pages": 5
    },
    "summary": {
      "total_users_filtered": 245,
      "average_score": 615,
      "score_distribution": {
        "VERY_POOR": 15,
        "POOR": 35,
        "FAIR": 65,
        "GOOD": 95,
        "VERY_GOOD": 30,
        "EXCELLENT": 5
      }
    }
  }
}
```

---

### 2. Recalculate User Score

Manually trigger score recalculation for a specific user.

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/credit/recalculate/:userId`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "reason": "User requested recalculation",
  "force_recalculation": true
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score recalculated successfully",
  "data": {
    "user_id": "user-uuid",
    "old_score": 620,
    "new_score": 650,
    "score_change": 30,
    "old_tier": "GOOD",
    "new_tier": "GOOD",
    "recalculation_time": "2.5 seconds",
    "factors_recalculated": {
      "payment_history": { "value": 80, "weight": 35 },
      "credit_utilization": { "value": 75, "weight": 20 },
      "account_age": { "value": 100, "weight": 15 },
      "total_transactions": { "value": 85, "weight": 10 },
      "credit_mix": { "value": 70, "weight": 10 },
      "recent_activity": { "value": 100, "weight": 5 },
      "shop_diversity": { "value": 85, "weight": 5 }
    },
    "recalculated_at": "2025-01-14T10:35:00Z",
    "audit_log_id": "audit-uuid"
  }
}
```

---

### 3. Adjust User Score

Manually adjust a user's score with audit trail.

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/credit/adjust/:userId`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "adjustment_amount": 50,
  "adjustment_type": "INCREMENT",
  "reason": "Correction for data error",
  "notes": "User had 10 transactions missing from database due to sync issue"
}
```

**Adjustment Types:**

- `INCREMENT` - Add points to score
- `DECREMENT` - Subtract points from score
- `SET` - Set score to specific value

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score adjusted successfully",
  "data": {
    "user_id": "user-uuid",
    "old_score": 650,
    "adjustment_amount": 50,
    "adjustment_type": "INCREMENT",
    "new_score": 700,
    "old_tier": "GOOD",
    "new_tier": "VERY_GOOD",
    "reason": "Correction for data error",
    "notes": "User had 10 transactions missing...",
    "adjusted_by": "admin-uuid",
    "adjusted_at": "2025-01-14T10:40:00Z",
    "audit_log_id": "audit-uuid",
    "notification_sent": true
  }
}
```

---

### 4. Get Audit Log

Get administrative audit log of all score changes and adjustments.

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/audit-log?action=ADJUSTMENT&page=1&limit=50`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Query Parameters:**
  - `action` (optional): Filter by action (RECALCULATION, ADJUSTMENT, DISPUTE_RESOLUTION)
  - `user_id` (optional): Filter by specific user
  - `admin_id` (optional): Filter by specific admin
  - `start_date` (optional): Start date (ISO format)
  - `end_date` (optional): End date (ISO format)
  - `page` (optional): Page number
  - `limit` (optional): Records per page
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Audit logs retrieved successfully",
  "data": {
    "logs": [
      {
        "id": "audit-uuid-1",
        "action": "ADJUSTMENT",
        "user_id": "user-uuid",
        "user_name": "John Doe",
        "user_email": "john@example.com",
        "admin_id": "admin-uuid",
        "admin_email": "admin@sohojogi.com",
        "old_score": 650,
        "new_score": 700,
        "score_change": 50,
        "reason": "Correction for data error",
        "notes": "User had 10 transactions missing",
        "ip_address": "192.168.1.1",
        "user_agent": "PostmanRuntime/7.26.1",
        "created_at": "2025-01-14T10:40:00Z"
      },
      {
        "id": "audit-uuid-2",
        "action": "RECALCULATION",
        "user_id": "user-uuid",
        "user_name": "John Doe",
        "old_score": 620,
        "new_score": 650,
        "score_change": 30,
        "reason": "User requested recalculation",
        "admin_id": "admin-uuid",
        "created_at": "2025-01-14T10:35:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 328,
      "pages": 7
    },
    "summary": {
      "total_adjustments": 150,
      "total_recalculations": 178,
      "total_disputes_resolved": 25
    }
  }
}
```

---

### 5. List Disputes

Get list of all score disputes (pending, resolved, rejected).

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/disputes?status=PENDING&page=1&limit=50`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Query Parameters:**
  - `status` (optional): Filter by status (PENDING, RESOLVED, REJECTED, CANCELLED)
  - `user_id` (optional): Filter by user
  - `page` (optional): Page number
  - `limit` (optional): Records per page
  - `sort` (optional): Sort order (recent, oldest, high_priority)
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Disputes retrieved successfully",
  "data": {
    "disputes": [
      {
        "dispute_id": "dispute-uuid-1",
        "user_id": "user-uuid",
        "user_name": "John Doe",
        "user_email": "john@example.com",
        "current_score": 650,
        "disputed_score": 650,
        "dispute_reason": "INCORRECT_FACTOR_CALCULATION",
        "dispute_details": "The payment history factor seems incorrect...",
        "factor_disputed": "payment_history",
        "status": "PENDING",
        "created_at": "2025-01-14T10:30:00Z",
        "expected_resolution": "2025-01-28T10:30:00Z",
        "days_pending": 5,
        "priority": "NORMAL"
      },
      {
        "dispute_id": "dispute-uuid-2",
        "user_id": "user-uuid-2",
        "user_name": "Jane Smith",
        "status": "RESOLVED",
        "resolution": "ACCEPTED",
        "old_score": 620,
        "adjusted_score": 680,
        "score_adjustment": 60,
        "resolved_by": "admin-uuid",
        "resolved_at": "2025-01-13T14:20:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 128,
      "pages": 3
    },
    "summary": {
      "total_pending": 45,
      "total_resolved": 75,
      "total_rejected": 8,
      "average_resolution_time_days": 12
    }
  }
}
```

---

### 6. Resolve Dispute

Accept or reject a score dispute with decision reasoning.

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/credit/disputes/:disputeId/resolve`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "resolution": "ACCEPTED",
  "adjustment_amount": 60,
  "decision_notes": "Payment history calculation was missing 10 recent transactions due to data sync delay. User's actual on-time ratio is 95% not 80%.",
  "send_notification": true
}
```

**Resolution Types:**

- `ACCEPTED` - Dispute valid, score adjusted
- `REJECTED` - Dispute invalid, score unchanged
- `PARTIAL` - Partial adjustment

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Dispute resolved successfully",
  "data": {
    "dispute_id": "dispute-uuid",
    "user_id": "user-uuid",
    "user_email": "john@example.com",
    "resolution": "ACCEPTED",
    "old_score": 650,
    "new_score": 710,
    "adjustment_amount": 60,
    "decision_notes": "Payment history calculation was missing...",
    "status": "RESOLVED",
    "resolved_by": "admin-uuid",
    "resolved_at": "2025-01-14T11:00:00Z",
    "notification_sent": true,
    "notification_channel": "EMAIL",
    "audit_log_id": "audit-uuid"
  }
}
```

---

### 7. Get Factor Configuration

Get current configuration of all 7 scoring factors.

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/config/factors`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Factor configuration retrieved successfully",
  "data": {
    "factors": [
      {
        "id": 1,
        "factor_code": "payment_history",
        "factor_name": "Payment History",
        "weight_percentage": 35,
        "description": "Most important factor. Measures on-time vs late/default payments over 24 months.",
        "calculation_formula": "(on_time_payments / total_payments) * 100 - (late_ratio * 30) - (default_ratio * 60)",
        "is_active": true,
        "max_factor_score": 100,
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-12-15T10:30:00Z"
      },
      {
        "id": 2,
        "factor_code": "credit_utilization",
        "factor_name": "Credit Utilization",
        "weight_percentage": 20,
        "description": "Ratio of used credit to available credit limit.",
        "calculation_formula": "Score based on utilization brackets: 0-10%=100, 10-30%=90, 30-50%=70, 50-70%=50, 70-90%=30, 90-100%=10",
        "is_active": true,
        "max_factor_score": 100
      }
    ],
    "total_weight": 100,
    "weight_status": "BALANCED"
  }
}
```

---

### 8. Update Factor Configuration

Update the weight or configuration of a specific factor.

- **Method:** `PUT`
- **URL:** `{{base_url}}/admin/credit/config/factors/:factorId`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "weight_percentage": 40,
  "description": "Updated: Most critical factor for creditworthiness",
  "is_active": true,
  "reason": "Increased weight based on statistical analysis showing payment history is most predictive"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Factor configuration updated successfully",
  "data": {
    "factor_id": 1,
    "factor_code": "payment_history",
    "old_weight": 35,
    "new_weight": 40,
    "weight_change": 5,
    "description": "Updated: Most critical factor...",
    "updated_by": "admin-uuid",
    "updated_at": "2025-01-14T11:15:00Z",
    "rebalance_applied": true,
    "new_total_weight": 100,
    "audit_log_id": "audit-uuid",
    "note": "All users will have scores recalculated within 1 hour"
  }
}
```

---

## ⚙️ SCORE RANGE CONFIGURATION ROUTES

Dynamic configuration of credit score ranges and thresholds. Changes are audit-logged and require admin approval.

### 1. Get Score Range Configuration

Get all score range configuration settings.

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/config/score-range`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Score range configuration retrieved successfully",
  "data": {
    "config": [
      {
        "id": 1,
        "config_key": "score_min",
        "config_value": "0",
        "value_type": "number",
        "description": "Minimum possible credit score",
        "min_allowed": "0",
        "max_allowed": "100",
        "is_editable": true,
        "requires_recalculation": true,
        "last_modified_by": "admin-uuid",
        "last_modified_at": "2024-12-01T10:00:00Z",
        "created_at": "2024-01-01T00:00:00Z"
      },
      {
        "id": 2,
        "config_key": "score_max",
        "config_value": "1000",
        "value_type": "number",
        "description": "Maximum possible credit score",
        "min_allowed": "500",
        "max_allowed": "2000",
        "is_editable": true,
        "requires_recalculation": true,
        "last_modified_at": "2024-12-15T14:30:00Z"
      },
      {
        "id": 3,
        "config_key": "score_new_user",
        "config_value": "300",
        "value_type": "number",
        "description": "Default score for new users",
        "min_allowed": "0",
        "max_allowed": "500",
        "is_editable": true,
        "requires_recalculation": false
      },
      {
        "id": 4,
        "config_key": "score_recalculation_interval_hours",
        "config_value": "24",
        "value_type": "number",
        "description": "Hours between automatic score recalculations",
        "min_allowed": "1",
        "max_allowed": "168",
        "is_editable": true
      },
      {
        "id": 5,
        "config_key": "system_maintenance_mode",
        "config_value": "false",
        "value_type": "boolean",
        "description": "When true, score calculations are paused",
        "is_editable": true
      }
    ],
    "summary": {
      "total_config_keys": 13,
      "score_range": "0 - 1000",
      "last_updated": "2024-12-15T14:30:00Z",
      "requires_recalculation_count": 2
    }
  }
}
```

---

### 2. Update Score Range Configuration

Update a specific configuration value with audit trail.

- **Method:** `PUT`
- **URL:** `{{base_url}}/admin/credit/config/score-range/:configKey`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Rate Limit:** 5 requests/hour (Strict)
- **Body:** `raw (JSON)`

```json
{
  "new_value": "1200",
  "reason": "Expanded score range to accommodate higher-performing users",
  "notes": "This change will allow scores up to 1200 for exceptional users. Requires full system recalculation."
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Configuration updated successfully",
  "data": {
    "config_key": "score_max",
    "old_value": "1000",
    "new_value": "1200",
    "value_type": "number",
    "reason": "Expanded score range to accommodate higher-performing users",
    "notes": "This change will allow scores up to 1200...",
    "updated_by": "admin-uuid",
    "updated_at": "2025-01-14T11:30:00Z",
    "change_id": "change-uuid",
    "requires_recalculation": true,
    "recalculation_scheduled": true,
    "recalculation_start_time": "2025-01-14T12:00:00Z",
    "estimated_recalculation_duration": "30 minutes",
    "audit_log_id": "audit-uuid"
  }
}
```

**Validation Error Response (400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "error": "Value 1200 exceeds maximum allowed 2000"
}
```

---

### 3. Get Score Range Configuration History

Get audit history of all configuration changes.

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/credit/config/score-range/history?config_key=score_max&page=1&limit=50`
- **Headers:** `Authorization: Bearer {{admin_token}}`
- **Query Parameters:**
  - `config_key` (optional): Filter by config key
  - `start_date` (optional): Start date (ISO format)
  - `end_date` (optional): End date (ISO format)
  - `admin_id` (optional): Filter by admin
  - `page` (optional): Page number
  - `limit` (optional): Records per page
- **Rate Limit:** 60 requests/hour

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Configuration history retrieved successfully",
  "data": {
    "history": [
      {
        "id": 1,
        "config_id": 2,
        "config_key": "score_max",
        "old_value": "1000",
        "new_value": "1200",
        "value_type": "number",
        "change_reason": "Expanded score range to accommodate higher-performing users",
        "changed_by": "admin-uuid",
        "admin_email": "admin@sohojogi.com",
        "changed_at": "2025-01-14T11:30:00Z",
        "ip_address": "192.168.1.100",
        "user_agent": "PostmanRuntime/7.26.1",
        "notes": "This change will allow scores up to 1200..."
      },
      {
        "id": 2,
        "config_id": 2,
        "config_key": "score_max",
        "old_value": "999",
        "new_value": "1000",
        "value_type": "number",
        "change_reason": "Initial system setup",
        "changed_by": "admin-uuid",
        "changed_at": "2024-12-01T08:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 28,
      "pages": 1
    },
    "summary": {
      "config_key": "score_max",
      "first_change": "2024-12-01T08:00:00Z",
      "last_change": "2025-01-14T11:30:00Z",
      "total_changes": 2,
      "current_value": "1200"
    }
  }
}
```

---

## 📋 Testing Checklist

### User Routes

- [ ] Get Current Score - Returns current score with tier
- [ ] Get Score Breakdown - Shows all 7 factors with calculation details
- [ ] Get Score History - Pagination and filtering works
- [ ] Get Score Factors - Returns all factors with descriptions
- [ ] Get Tier Benefits - Shows all 6 tiers with benefits
- [ ] Dispute Score - Creates new dispute with proper reasons

### Admin Routes

- [ ] List Users by Score - Filtering and pagination works
- [ ] Recalculate Score - Triggers calculation successfully
- [ ] Adjust Score - Updates score and logs audit trail
- [ ] Get Audit Log - Shows all changes with filtering
- [ ] List Disputes - Displays pending and resolved disputes
- [ ] Resolve Dispute - Accepts/rejects with proper reasoning
- [ ] Get Factor Config - Returns all factor settings
- [ ] Update Factor Config - Updates weights properly

### Configuration Routes

- [ ] Get Config - Returns all configuration values
- [ ] Update Config - Changes values and requires audit logging
- [ ] Get History - Shows all configuration changes
- [ ] Config Validation - Validates min/max bounds
- [ ] Recalculation Trigger - Changes requiring recalc are scheduled

---

## 🔐 Security & Rate Limiting

| Route Type | Rate Limit | Purpose |
|------------|-----------|---------|
| User Queries | 60/hour | Standard user access |
| User Disputes | 5/hour | Prevent abuse |
| Admin Recalc | 5/hour | Prevent system overload |
| Admin Adjust | 5/hour | Prevent unauthorized changes |
| Admin Config | 5/hour | Protect critical settings |
| Admin View | 60/hour | Standard admin access |

---

## 🧪 Example Postman Scripts

### Extract Score from Response

```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("user_score", jsonData.data.current_score);
    pm.environment.set("user_tier", jsonData.data.tier);
}
```

### Validate Score Range

```javascript
const responseJson = pm.response.json();
const score = responseJson.data.current_score;
pm.test("Score is within valid range (0-1000)", function() {
    pm.expect(score).to.be.at.least(0);
    pm.expect(score).to.be.at.most(1000);
});
```

### Test Pagination

```javascript
const responseJson = pm.response.json();
pm.test("Pagination data is valid", function() {
    pm.expect(responseJson.data.pagination).to.have.property('page');
    pm.expect(responseJson.data.pagination).to.have.property('limit');
    pm.expect(responseJson.data.pagination).to.have.property('total');
});
```

---
