# USER - CREDIT SCORE MODULE ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1/user/credit-score`

**Module:** User Credit Score  
**Description:** Credit score calculation, history, breakdown, and tier benefits

---

## 1. Get User Credit Score

**Endpoint:** `GET /score`  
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

## 6. Get Credit Limit Recommendation

**Endpoint:** `GET /recommended-limit`  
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
    "message": "Recommended credit limit retrieved",
    "data": {
        "recommended_limit": 75000,
        "current_limit": 50000,
        "available_increase": 25000,
        "recommendation_date": "2024-01-16T12:00:00Z",
        "valid_until": "2024-04-16T12:00:00Z",
        "reason": "Consistent payment history and high credit score"
    }
}
```

---

## 7. Get Score Comparison (Peer Comparison)

**Endpoint:** `GET /peer-comparison`  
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
    "message": "Peer comparison retrieved",
    "data": {
        "your_score": 750,
        "your_tier": "gold",
        "average_score": 680,
        "percentile": 78,
        "comparison": {
            "message": "Your credit score is in the top 22% of users",
            "rank": "Excellent"
        },
        "similar_users": {
            "count": 1250,
            "average_score": 745,
            "score_range": "700-799"
        }
    }
}
```

---

## 8. Get Score Improvement Tips

**Endpoint:** `GET /improvement-tips`  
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
    "message": "Improvement tips retrieved",
    "data": {
        "current_issues": [
            {
                "issue": "Occasional late payments",
                "impact": -25,
                "tip": "Set payment reminders to make on-time payments",
                "priority": "high"
            }
        ],
        "recommendations": [
            {
                "title": "Increase Transaction Frequency",
                "description": "Make more regular transactions at shops",
                "potential_gain": 20,
                "difficulty": "easy"
            },
            {
                "title": "Maintain Consistent Payment History",
                "description": "Continue making on-time payments",
                "potential_gain": 15,
                "difficulty": "easy"
            },
            {
                "title": "Diversify Credit Usage",
                "description": "Use credit at different shops",
                "potential_gain": 10,
                "difficulty": "medium"
            }
        ]
    }
}
```

---

## 9. Get Default/Delinquency Status

**Endpoint:** `GET /delinquency-status`  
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
    "message": "Delinquency status retrieved",
    "data": {
        "status": "clean",
        "delinquent_dues": 0,
        "total_outstanding": 0,
        "overdue_days": 0,
        "last_delinquency": null,
        "days_since_resolution": null,
        "flags": []
    }
}
```

---

## 10. Get Score Transparency Report

**Endpoint:** `GET /transparency-report`  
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
    "message": "Transparency report retrieved",
    "data": {
        "report_date": "2024-01-16T12:00:00Z",
        "score_summary": {
            "current_score": 750,
            "score_range": "700-849",
            "tier": "gold"
        },
        "calculation_methodology": "Weighted sum of payment history (35%), transaction frequency (25%), due completion (20%), account age (10%), and credit inquiries (10%)",
        "data_accuracy": {
            "last_verified": "2024-01-16T12:00:00Z",
            "data_sources": [
                "shop_transactions",
                "payment_records",
                "account_data"
            ],
            "confidence_score": 98
        },
        "rights_and_complaints": {
            "message": "You have the right to dispute any information in your credit score",
            "contact": "support@sohojogi.com"
        }
    }
}
```

---

## Error Responses

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Unauthorized. Please login first.",
    "code": "UNAUTHORIZED"
}
```

### 404 Not Found

```json
{
    "success": false,
    "message": "Credit score data not found",
    "code": "NOT_FOUND"
}
```

---

## Postman Collection Setup

**Environment Variables:**

```
BASE_URL: http://localhost:3000/api/v1
USER_TOKEN: {access_token from login}
```

**Tests Script:**

```javascript
pm.test("Score is a number", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.credit_score).to.be.a("number");
});

pm.test("Score is between 0 and 1000", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.credit_score).to.be.above(0);
    pm.expect(jsonData.data.credit_score).to.be.below(1000);
});
```
