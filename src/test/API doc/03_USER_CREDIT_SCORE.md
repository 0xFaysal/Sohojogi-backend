# USER - CREDIT SCORE MODULE ENDPOINTS

**Base URL:** `http://localhost:5001/api/v1/user/credit`

**Module:** User Credit Score  
**Description:** Credit score calculation, history, breakdown, and tier benefits

---

## 1. Get User Credit Score

**Endpoint:** `GET /score`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/score`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Credit score retrieved",
    "data": {
        "credit_score": 750,
        "credit_tier": "gold",
        "last_updated": "2024-01-16T12:00:00Z",
        "next_update": "2024-02-16T12:00:00Z",
        "trend": "up",
        "trend_percentage": 5.2,
        "is_eligible_for_loan": true,
        "max_loan_amount": 50000
    }
}
```

---

## 2. Get Score Breakdown

**Endpoint:** `GET /score/breakdown`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/score/breakdown`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Score breakdown retrieved",
    "data": {
        "total_score": 750,
        "score_factors": {
            "payment_history": {
                "weight": 35,
                "points": 280,
                "description": "On-time payment performance"
            },
            "transaction_frequency": {
                "weight": 25,
                "points": 200,
                "description": "Number of transactions"
            },
            "due_completion_rate": {
                "weight": 20,
                "points": 140,
                "description": "Percentage of dues paid"
            },
            "account_age": {
                "weight": 10,
                "points": 80,
                "description": "Age of account in months"
            },
            "credit_inquiry": {
                "weight": 10,
                "points": 50,
                "description": "Recent credit inquiries"
            }
        },
        "delinquency_flags": [
            {
                "type": "overdue_payment",
                "count": 0,
                "impact": -50
            }
        ]
    }
}
```

---

## 3. Get Score History

**Endpoint:** `GET /history`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/history`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `start_date` (date, optional, format: YYYY-MM-DD)
- `end_date` (date, optional, format: YYYY-MM-DD)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Score history retrieved",
    "data": {
        "records": [
            {
                "date": "2024-01-16T12:00:00Z",
                "score": 750,
                "tier": "gold",
                "trend": "up",
                "change": 10,
                "reason": "Payment made on time"
            },
            {
                "date": "2024-01-09T12:00:00Z",
                "score": 740,
                "tier": "gold",
                "trend": "down",
                "change": -5,
                "reason": "Late payment"
            }
        ],
        "pagination": {
            "total": 48,
            "page": 1,
            "limit": 10,
            "pages": 5
        }
    }
}
```

---

## 4. Get Score Factors

**Endpoint:** `GET /factors`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/factors`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Score factors retrieved",
    "data": {
        "payment_history": {
            "on_time_count": 45,
            "late_count": 2,
            "missed_count": 0,
            "percentage": 95.7
        },
        "transaction_frequency": {
            "total_transactions": 120,
            "average_per_month": 15,
            "trend": "up"
        },
        "due_completion": {
            "total_due": 100,
            "completed": 95,
            "pending": 5,
            "percentage": 95
        },
        "account_age_months": 24,
        "credit_inquiries": {
            "last_3_months": 0,
            "last_6_months": 1,
            "last_12_months": 2
        }
    }
}
```

---

## 5. Get Tier Benefits

**Endpoint:** `GET /tier-benefits`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/tier-benefits`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Tier benefits retrieved",
    "data": {
        "current_tier": {
            "name": "gold",
            "label": "Gold Tier",
            "score_range": {
                "min": 700,
                "max": 849
            },
            "benefits": [
                {
                    "name": "Loan Eligibility",
                    "description": "Eligible for bank loans up to 50,000 BDT",
                    "limit": 50000
                },
                {
                    "name": "Extended Due Period",
                    "description": "Get up to 45 days credit period",
                    "days": 45
                },
                {
                    "name": "Lower Interest Rates",
                    "description": "Access special interest rates on loans",
                    "percentage": 8.5
                }
            ]
        },
        "next_tier": {
            "name": "platinum",
            "label": "Platinum Tier",
            "score_required": 850,
            "score_to_reach": 100,
            "benefits": [
                {
                    "name": "Premium Loan Access",
                    "description": "Eligible for bank loans up to 100,000 BDT",
                    "limit": 100000
                }
            ]
        }
    }
}
```

---

## 6. Dispute Credit Score

**Endpoint:** `POST /dispute`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/dispute`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (5 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request Body

```json
{
    "reason": "Incorrect payment history recorded",
    "description": "I made payment on time but it shows as late",
    "evidence_urls": ["https://example.com/proof1.pdf"]
}
```

### Response (201 Created)

```json
{
    "success": true,
    "message": "Dispute submitted successfully",
    "data": {
        "dispute_id": "DISP-123456",
        "status": "pending",
        "created_at": "2024-01-16T12:00:00Z",
        "expected_resolution": "2024-01-23T12:00:00Z"
    }
}
```

---

## 7. Get Tier Benefits Configuration (Admin)

**Endpoint:** `GET /admin/config/factors`  
**Full URL:** `http://localhost:5001/api/v1/user/credit/admin/config/factors`  
**Authentication:** Required (Admin Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {admin_access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Factor configuration retrieved",
    "data": {
        "factors": [
            {
                "factor_id": "payment_history",
                "name": "Payment History",
                "weight": 35,
                "description": "On-time payment performance",
                "status": "active"
            },
            {
                "factor_id": "transaction_frequency",
                "name": "Transaction Frequency",
                "weight": 25,
                "description": "Number of transactions",
                "status": "active"
            }
        ]
    }
}
```

---

## Error Responses

### 400 Bad Request

```json
{
    "success": false,
    "message": "Invalid dispute reason",
    "code": "VALIDATION_ERROR"
}
```

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Unauthorized. Please login first.",
    "code": "UNAUTHORIZED"
}
```

### 403 Forbidden

```json
{
    "success": false,
    "message": "Admin access required",
    "code": "FORBIDDEN"
}
```

### 429 Too Many Requests

```json
{
    "success": false,
    "message": "Rate limit exceeded. Try again later",
    "code": "RATE_LIMIT_EXCEEDED"
}
```

---

## Postman Collection Setup

### 1. Create Environment Variables

In Postman, create a new environment called `Sohojogi Local` with:

```
BASE_URL: http://localhost:5001/api/v1
USER_TOKEN: {your_access_token_from_login}
ADMIN_TOKEN: {admin_access_token}
```

### 2. Test Collection

**Request 1: Get User Score**

- Method: GET
- URL: {{BASE_URL}}/user/credit/score
- Headers: Authorization: Bearer {{USER_TOKEN}}

**Request 2: Get Score Breakdown**

- Method: GET
- URL: {{BASE_URL}}/user/credit/score/breakdown
- Headers: Authorization: Bearer {{USER_TOKEN}}

**Request 3: Get Score History**

- Method: GET
- URL: {{BASE_URL}}/user/credit/history?page=1&limit=10
- Headers: Authorization: Bearer {{USER_TOKEN}}

**Request 4: Get Score Factors**

- Method: GET
- URL: {{BASE_URL}}/user/credit/factors
- Headers: Authorization: Bearer {{USER_TOKEN}}

**Request 5: Get Tier Benefits**

- Method: GET
- URL: {{BASE_URL}}/user/credit/tier-benefits
- Headers: Authorization: Bearer {{USER_TOKEN}}

**Request 6: Dispute Score**

- Method: POST
- URL: {{BASE_URL}}/user/credit/dispute
- Headers:
    - Authorization: Bearer {{USER_TOKEN}}
    - Content-Type: application/json
- Body (raw JSON):

```json
{
    "reason": "Incorrect payment history recorded",
    "description": "I made payment on time but it shows as late",
    "evidence_urls": []
}
```

### 3. Tests Script (Add to each request)

```javascript
pm.test("Response status is success", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.be.true;
});

pm.test("Response has data", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data).to.exist;
});
```

---

## Notes

- All timestamps are in ISO 8601 format
- All monetary values are in BDT (Bangladesh Taka)
- Pagination defaults: page=1, limit=10, max_limit=50
- Admin endpoints require admin authentication
- User endpoints require standard user authentication
