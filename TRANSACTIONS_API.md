# User Transactions API Documentation

## Overview
The User Transactions module handles all dues (Baki/বাকি), payments, and dispute management for users. This module allows users to view their outstanding dues, approve/reject pending transactions, make payments, and file disputes.

**Base URL:** `/api/v1/user/transactions`

**Authentication:** All endpoints require JWT Bearer token

---

## Table of Contents
1. [Dashboard & Summary](#1-dashboard--summary)
2. [Dues Management](#2-dues-management)
3. [Payments](#3-payments)
4. [Disputes](#4-disputes)
5. [Status Codes & Enums](#5-status-codes--enums)
6. [Testing with cURL](#6-testing-with-curl)

---

## 1. Dashboard & Summary

### 1.1 Get Due Summary Dashboard (U-TXN-015)
Get an overview of user's dues, upcoming payments, and trends.

**Endpoint:** `GET /summary`

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "active_dues": 5,
      "pending_approval": 2,
      "overdue_count": 1,
      "paid_count": 15,
      "total_outstanding": 15500.00,
      "overdue_amount": 3200.00,
      "total_late_fees": 150.00,
      "active_shop_count": 3
    },
    "upcoming_dues": [
      {
        "id": "uuid",
        "due_code": "DUE123456",
        "current_balance": 2500.00,
        "due_date": "2025-01-20",
        "shop_name": "ABC Grocery",
        "shop_logo": "https://...",
        "days_until_due": 5
      }
    ],
    "overdue_dues": [
      {
        "id": "uuid",
        "due_code": "DUE123457",
        "current_balance": 3200.00,
        "late_fee": 150.00,
        "due_date": "2025-01-05",
        "overdue_days": 10,
        "shop_name": "XYZ Store",
        "shop_logo": "https://..."
      }
    ],
    "monthly_trend": [
      {
        "month": "2025-01",
        "transaction_count": 8,
        "total_amount": 12500.00,
        "paid_amount": 8500.00
      }
    ]
  },
  "message": "Due summary retrieved successfully"
}
```

---

### 1.2 Get Transaction Analytics (U-TXN-018)
Get detailed analytics of user's transaction patterns.

**Endpoint:** `GET /analytics`

**Query Parameters:**
| Parameter | Type | Required | Default | Values |
|-----------|------|----------|---------|--------|
| period | string | No | 6months | 1month, 3months, 6months, 1year |

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "6months",
    "stats": {
      "total_transactions": 25,
      "total_amount": 45000.00,
      "avg_transaction": 1800.00,
      "unique_shops": 5,
      "completed_count": 20,
      "overdue_count": 2
    },
    "payment_methods": [
      {
        "payment_method": "BKASH",
        "count": 12,
        "total_amount": 25000.00
      },
      {
        "payment_method": "CASH",
        "count": 8,
        "total_amount": 15000.00
      }
    ],
    "top_shops": [
      {
        "shop_id": "uuid",
        "shop_name": "ABC Grocery",
        "shop_logo": "https://...",
        "transaction_count": 10,
        "total_amount": 18000.00
      }
    ],
    "payment_timeliness": {
      "on_time": 18,
      "late": 5,
      "still_overdue": 2
    }
  },
  "message": "Analytics retrieved successfully"
}
```

---

## 2. Dues Management

### 2.1 Get Active Dues (U-TXN-001)
Get list of all active/pending dues.

**Endpoint:** `GET /dues/active`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 50) |
| shopId | uuid | No | - | Filter by shop |
| status | string | No | - | PENDING_APPROVAL, ACTIVE, PARTIALLY_PAID, OVERDUE |
| sortBy | string | No | due_date | due_date, created_at, amount, shop_name |
| sortOrder | string | No | ASC | ASC, DESC |

**Response:**
```json
{
  "success": true,
  "data": {
    "dues": [
      {
        "id": "uuid",
        "due_code": "DUE123456ABC",
        "original_amount": 5000.00,
        "current_balance": 3000.00,
        "late_fee": 0,
        "total_amount": 5000.00,
        "description": "Monthly groceries",
        "due_date": "2025-01-25",
        "grace_period_days": 7,
        "status": "PARTIALLY_PAID",
        "user_approved": true,
        "user_approved_at": "2025-01-10T10:00:00Z",
        "is_overdue": false,
        "overdue_days": 0,
        "created_at": "2025-01-05T14:30:00Z",
        "shop_id": "uuid",
        "shop_name": "ABC Grocery",
        "shop_logo": "https://...",
        "shop_phone": "+8801712345678",
        "shop_type": "Grocery",
        "item_count": 5,
        "paid_amount": 2000.00
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  },
  "message": "Active dues retrieved successfully"
}
```

---

### 2.2 Get Transaction History (U-TXN-002)
Get all transaction history with filters.

**Endpoint:** `GET /history`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 100) |
| shopId | uuid | No | - | Filter by shop |
| status | string | No | - | Any due status |
| startDate | date | No | - | ISO format |
| endDate | date | No | - | ISO format |
| minAmount | number | No | - | Minimum amount |
| maxAmount | number | No | - | Maximum amount |
| sortBy | string | No | created_at | due_date, created_at, amount, status |
| sortOrder | string | No | DESC | ASC, DESC |

---

### 2.3 Get Transaction Details (U-TXN-003)
Get detailed information about a specific transaction.

**Endpoint:** `GET /dues/:dueId`

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "uuid",
      "due_code": "DUE123456ABC",
      "original_amount": 5000.00,
      "current_balance": 3000.00,
      "late_fee": 0,
      "total_amount": 5000.00,
      "description": "Monthly groceries",
      "due_date": "2025-01-25",
      "grace_period_days": 7,
      "status": "PARTIALLY_PAID",
      "user_approved": true,
      "user_approved_at": "2025-01-10T10:00:00Z",
      "user_rejection_reason": null,
      "is_overdue": false,
      "overdue_days": 0,
      "created_at": "2025-01-05T14:30:00Z",
      "updated_at": "2025-01-12T09:00:00Z",
      "paid_at": null,
      "shop_id": "uuid",
      "shop_code": "SHP123",
      "shop_name": "ABC Grocery",
      "shop_logo": "https://...",
      "shop_phone": "+8801712345678",
      "shop_email": "abc@shop.com",
      "shop_type": "Grocery",
      "shop_address": "123 Main St",
      "district_name": "Dhaka",
      "thana_name": "Gulshan",
      "items": [
        {
          "item_id": 1,
          "item_name": "Rice (5kg)",
          "quantity": 2,
          "unit_price": 500.00,
          "total_price": 1000.00,
          "product_name": "Premium Rice",
          "product_code": "PRD001"
        }
      ],
      "payments": [
        {
          "payment_id": 1,
          "payment_uuid": "uuid",
          "payment_code": "PAY123ABC",
          "amount": 2000.00,
          "payment_method": "BKASH",
          "payment_type": "PARTIAL",
          "status": "COMPLETED",
          "transaction_id": "TRX123456",
          "marked_by": "USER",
          "receipt_number": "RCP123",
          "created_at": "2025-01-12T09:00:00Z"
        }
      ],
      "active_dispute": null,
      "summary": {
        "total_amount": 5000.00,
        "total_paid": 2000.00,
        "remaining": 3000.00,
        "payment_count": 1
      }
    }
  },
  "message": "Transaction details retrieved successfully"
}
```

---

### 2.4 Get Due Items (U-TXN-006)
Get line items for a specific due.

**Endpoint:** `GET /dues/:dueId/items`

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "item_id": 1,
        "item_name": "Rice (5kg)",
        "quantity": 2,
        "unit_price": 500.00,
        "total_price": 1000.00,
        "created_at": "2025-01-05T14:30:00Z",
        "product_id": 123,
        "product_name": "Premium Rice",
        "product_code": "PRD001",
        "product_image": "https://..."
      }
    ],
    "summary": {
      "total_items": 5,
      "total_quantity": 12,
      "total_amount": 5000.00
    }
  },
  "message": "Due items retrieved successfully"
}
```

---

### 2.5 Approve Transaction (U-TXN-004)
Approve a pending transaction created by a shop.

**Endpoint:** `POST /dues/:dueId/approve`

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "uuid",
      "due_code": "DUE123456ABC",
      "status": "ACTIVE",
      "user_approved_at": "2025-01-15T10:30:00Z"
    }
  },
  "message": "Transaction approved successfully"
}
```

---

### 2.6 Reject Transaction (U-TXN-005)
Reject a pending transaction.

**Endpoint:** `POST /dues/:dueId/reject`

**Request Body:**
```json
{
  "reason": "I did not make this purchase. This transaction is incorrect."
}
```

**Validation:**
- `reason`: Required, 10-500 characters

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "uuid",
      "due_code": "DUE123456ABC",
      "status": "CANCELLED",
      "user_rejection_reason": "I did not make this purchase..."
    }
  },
  "message": "Transaction rejected successfully"
}
```

---

## 3. Payments

### 3.1 Get Payment History (U-TXN-007)
Get all payments made by the user.

**Endpoint:** `GET /payments`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 100) |
| shopId | uuid | No | - | Filter by shop |
| status | string | No | - | PENDING, COMPLETED, FAILED, REFUNDED |
| paymentMethod | string | No | - | CASH, BKASH, NAGAD, etc. |
| startDate | date | No | - | ISO format |
| endDate | date | No | - | ISO format |

**Response:**
```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "payment_id": 1,
        "payment_uuid": "uuid",
        "payment_code": "PAY123ABC",
        "amount": 2000.00,
        "payment_method": "BKASH",
        "payment_type": "PARTIAL",
        "status": "COMPLETED",
        "transaction_id": "TRX123456",
        "marked_by": "USER",
        "receipt_number": "RCP123",
        "created_at": "2025-01-12T09:00:00Z",
        "due_id": "uuid",
        "due_code": "DUE123456ABC",
        "due_amount": 5000.00,
        "shop_id": "uuid",
        "shop_name": "ABC Grocery",
        "shop_logo": "https://..."
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 25,
      "totalPages": 2
    }
  },
  "message": "Payment history retrieved successfully"
}
```

---

### 3.2 Get Payment Details (U-TXN-008)
Get detailed information about a specific payment.

**Endpoint:** `GET /payments/:paymentId`

---

### 3.3 Process Payment (U-TXN-019/020/021)
Process a payment for a due. Supports all payment methods.

**Endpoint:** `POST /dues/:dueId/pay`

**Request Body:**
```json
{
  "amount": 2500.00,
  "payment_method": "BKASH",
  "transaction_id": "TRX987654321"
}
```

**Validation:**
- `amount`: Required, positive number
- `payment_method`: Required (CASH, BKASH, NAGAD, ROCKET, CARD, BANK_TRANSFER, SSL_COMMERZ)
- `transaction_id`: Required for digital payments

**Response:**
```json
{
  "success": true,
  "data": {
    "payment": {
      "payment_id": 2,
      "uuid": "uuid",
      "payment_code": "PAY456DEF",
      "amount": 2500.00,
      "status": "COMPLETED"
    },
    "due": {
      "id": "uuid",
      "current_balance": 500.00,
      "status": "PARTIALLY_PAID"
    }
  },
  "message": "Payment processed successfully"
}
```

---

### 3.4 Mark Cash Payment (U-TXN-014)
Mark a cash payment made to the shop. Requires shop confirmation.

**Endpoint:** `POST /dues/:dueId/pay/cash`

**Request Body:**
```json
{
  "amount": 1000.00,
  "notes": "Paid at shop counter, receipt #12345"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "payment": {
      "payment_id": 3,
      "uuid": "uuid",
      "payment_code": "PAY789GHI",
      "amount": 1000.00,
      "payment_type": "PARTIAL",
      "status": "PENDING",
      "created_at": "2025-01-15T11:00:00Z"
    },
    "message": "Cash payment marked. Awaiting shop confirmation."
  },
  "message": "Cash payment recorded successfully"
}
```

---

## 4. Disputes

### 4.1 Get User Disputes
Get list of all disputes filed by the user.

**Endpoint:** `GET /disputes`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 50) |
| status | string | No | - | Dispute status |
| sortBy | string | No | created_at | created_at, status, priority |
| sortOrder | string | No | DESC | ASC, DESC |

**Response:**
```json
{
  "success": true,
  "data": {
    "disputes": [
      {
        "dispute_id": 1,
        "dispute_code": "DSP123ABC",
        "dispute_type": "WRONG_AMOUNT",
        "amount_disputed": 500.00,
        "status": "UNDER_REVIEW",
        "priority": "MEDIUM",
        "resolution": null,
        "created_at": "2025-01-14T15:00:00Z",
        "resolved_at": null,
        "shop_name": "XYZ Store",
        "shop_logo": "https://...",
        "due_code": "DUE123457",
        "due_amount": 3200.00
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1
    }
  },
  "message": "Disputes retrieved successfully"
}
```

---

### 4.2 Get Dispute Details (U-TXN-012)
Get detailed information about a specific dispute.

**Endpoint:** `GET /disputes/:disputeId`

**Response:**
```json
{
  "success": true,
  "data": {
    "dispute": {
      "dispute_id": 1,
      "dispute_code": "DSP123ABC",
      "dispute_type": "WRONG_AMOUNT",
      "amount_disputed": 500.00,
      "description": "The shop charged me ৳500 extra for items I did not purchase...",
      "evidence_files": [
        {
          "file_url": "https://...",
          "file_type": "IMAGE",
          "file_name": "receipt.jpg"
        }
      ],
      "status": "UNDER_REVIEW",
      "priority": "MEDIUM",
      "resolution": null,
      "resolution_notes": null,
      "resolved_at": null,
      "created_at": "2025-01-14T15:00:00Z",
      "updated_at": "2025-01-14T16:30:00Z",
      "related_entity_type": "DUE",
      "related_entity_id": "uuid",
      "shop_id": "uuid",
      "shop_name": "XYZ Store",
      "shop_logo": "https://...",
      "messages": [
        {
          "message_id": 1,
          "sender_type": "USER",
          "message": "The shop charged me ৳500 extra...",
          "attachments": null,
          "created_at": "2025-01-14T15:00:00Z",
          "sender_name": "John Doe"
        },
        {
          "message_id": 2,
          "sender_type": "ADMIN",
          "message": "We are reviewing your case...",
          "attachments": null,
          "created_at": "2025-01-14T16:30:00Z",
          "sender_name": "Support Team"
        }
      ],
      "related_due": {
        "due_code": "DUE123457",
        "total_amount": 3200.00,
        "status": "DISPUTED",
        "due_date": "2025-01-20"
      }
    }
  },
  "message": "Dispute details retrieved successfully"
}
```

---

### 4.3 File Dispute (U-TXN-011)
File a dispute against a transaction.

**Endpoint:** `POST /dues/:dueId/dispute`

**Request Body:**
```json
{
  "dispute_type": "WRONG_AMOUNT",
  "amount_disputed": 500.00,
  "description": "The shop charged me ৳500 extra for items I did not purchase. I have attached the original receipt showing the correct amount.",
  "evidence_files": [
    {
      "file_url": "https://storage.sohojogi.com/disputes/receipt.jpg",
      "file_type": "IMAGE",
      "file_name": "receipt.jpg"
    }
  ]
}
```

**Validation:**
- `dispute_type`: Required (see enum below)
- `amount_disputed`: Optional, positive number
- `description`: Required, 20-2000 characters
- `evidence_files`: Optional, max 5 files

**Response:**
```json
{
  "success": true,
  "data": {
    "dispute": {
      "dispute_id": 2,
      "dispute_code": "DSP456DEF",
      "dispute_type": "WRONG_AMOUNT",
      "status": "OPEN",
      "priority": "MEDIUM",
      "created_at": "2025-01-15T12:00:00Z"
    }
  },
  "message": "Dispute filed successfully"
}
```

---

### 4.4 Add Dispute Message (U-TXN-013)
Add a message to the dispute conversation thread.

**Endpoint:** `POST /disputes/:disputeId/messages`

**Request Body:**
```json
{
  "message": "I found another receipt that proves the overcharge. Please see attached.",
  "attachments": [
    {
      "file_url": "https://storage.sohojogi.com/disputes/receipt2.jpg",
      "file_type": "IMAGE",
      "file_name": "receipt2.jpg"
    }
  ]
}
```

**Validation:**
- `message`: Required, 5-2000 characters
- `attachments`: Optional, max 3 files

**Response:**
```json
{
  "success": true,
  "data": {
    "message": {
      "message_id": 3,
      "message": "I found another receipt...",
      "created_at": "2025-01-15T14:30:00Z"
    }
  },
  "message": "Message added successfully"
}
```

---

## 5. Status Codes & Enums

### Due Statuses
| Status | Description |
|--------|-------------|
| PENDING_APPROVAL | Awaiting user approval |
| ACTIVE | Approved and active |
| PARTIALLY_PAID | Some payment made |
| PAID | Fully paid |
| OVERDUE | Past due date + grace period |
| CANCELLED | Rejected or cancelled |
| DISPUTED | Under dispute |

### Payment Statuses
| Status | Description |
|--------|-------------|
| PENDING | Awaiting confirmation |
| COMPLETED | Successfully processed |
| FAILED | Payment failed |
| REFUNDED | Payment refunded |

### Payment Methods
| Method | Description |
|--------|-------------|
| CASH | Physical cash |
| BKASH | bKash mobile wallet |
| NAGAD | Nagad mobile wallet |
| ROCKET | Rocket mobile banking |
| CARD | Credit/Debit card |
| BANK_TRANSFER | Bank transfer |
| SSL_COMMERZ | SSL Commerz gateway |

### Dispute Types
| Type | Description |
|------|-------------|
| PAYMENT_NOT_RECORDED | Payment made but not recorded |
| WRONG_AMOUNT | Incorrect amount charged |
| FAKE_TRANSACTION | Transaction I didn't make |
| NON_PAYMENT | Customer didn't pay (shop filed) |
| QUALITY_ISSUE | Product/service quality issue |
| ACCOUNT_COMPROMISE | Account security issue |
| OTHER | Other issues |

### Dispute Statuses
| Status | Description |
|--------|-------------|
| OPEN | Newly filed |
| UNDER_REVIEW | Being investigated |
| WAITING_RESPONSE | Awaiting response |
| ESCALATED | Escalated to higher authority |
| RESOLVED | Resolution provided |
| CLOSED | Dispute closed |

### Dispute Resolutions
| Resolution | Description |
|------------|-------------|
| RESOLVED_IN_FAVOR_OF_USER | User wins |
| RESOLVED_IN_FAVOR_OF_SHOP | Shop wins |
| RESOLVED_WITH_SETTLEMENT | Mutual settlement |
| WITHDRAWN | User withdrew dispute |
| NO_ACTION_NEEDED | No action required |

---

## 6. Testing with cURL

### Get Summary Dashboard
```bash
curl -X GET "http://localhost:5000/api/v1/user/transactions/summary" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Active Dues
```bash
curl -X GET "http://localhost:5000/api/v1/user/transactions/dues/active?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Transaction Details
```bash
curl -X GET "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Approve Transaction
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID/approve" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Reject Transaction
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID/reject" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "I did not make this purchase. This is an incorrect transaction."}'
```

### Process Payment (bKash)
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID/pay" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 2500.00,
    "payment_method": "BKASH",
    "transaction_id": "TRX987654321"
  }'
```

### Mark Cash Payment
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID/pay/cash" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000.00,
    "notes": "Paid at shop counter"
  }'
```

### File Dispute
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/dues/YOUR_DUE_UUID/dispute" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dispute_type": "WRONG_AMOUNT",
    "amount_disputed": 500.00,
    "description": "The shop charged me extra for items I did not purchase. This needs to be corrected."
  }'
```

### Add Dispute Message
```bash
curl -X POST "http://localhost:5000/api/v1/user/transactions/disputes/1/messages" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "I have attached additional evidence for my claim."
  }'
```

### Get Analytics
```bash
curl -X GET "http://localhost:5000/api/v1/user/transactions/analytics?period=6months" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Transaction cannot be approved. Current status: ACTIVE"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Transaction not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "An active dispute already exists for this transaction"
}
```

### 422 Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "reason",
      "message": "Rejection reason must be at least 10 characters"
    }
  ]
}
```

---

## Rate Limiting

| Endpoint Type | Rate Limit |
|---------------|------------|
| Read (GET) | 60 requests/hour |
| Write (POST) | 5 requests/hour |

---

## Features Implemented

| Feature ID | Feature Name | Status |
|------------|--------------|--------|
| U-TXN-001 | View Active Dues | ✅ |
| U-TXN-002 | Transaction History | ✅ |
| U-TXN-003 | Transaction Details | ✅ |
| U-TXN-004 | Approve Transaction | ✅ |
| U-TXN-005 | Reject Transaction | ✅ |
| U-TXN-006 | View Due Items | ✅ |
| U-TXN-007 | View Payment History | ✅ |
| U-TXN-008 | Payment Details | ✅ |
| U-TXN-011 | Dispute Transaction | ✅ |
| U-TXN-012 | View Dispute Status | ✅ |
| U-TXN-013 | Add Dispute Message | ✅ |
| U-TXN-014 | Mark Payment (Cash) | ✅ |
| U-TXN-015 | Due Summary Dashboard | ✅ |
| U-TXN-018 | Transaction Analytics | ✅ |
| U-TXN-019 | Pay via SSLCommerz | ✅ |
| U-TXN-020 | Pay via bKash/Nagad | ✅ |
| U-TXN-021 | Partial Payment | ✅ |
