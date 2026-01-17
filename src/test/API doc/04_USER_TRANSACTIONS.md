# USER - TRANSACTIONS MODULE ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1/user/transactions`

**Module:** User Transactions  
**Description:** Transaction history, payment records, and due management

---

## 1. Get All Transactions

**Endpoint:** `GET /`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `status` (string, optional: pending, completed, failed, cancelled)
- `type` (string, optional: due, payment, refund)
- `shop_id` (string, optional)
- `start_date` (date, optional, format: YYYY-MM-DD)
- `end_date` (date, optional, format: YYYY-MM-DD)
- `sort_by` (string, optional: date, amount, default: date)
- `order` (string, optional: asc, desc, default: desc)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Transactions retrieved",
    "data": {
        "transactions": [
            {
                "transaction_id": "uuid",
                "type": "due",
                "amount": 1500,
                "currency": "BDT",
                "status": "pending",
                "shop_id": "shop_uuid",
                "shop_name": "ABC Shop",
                "created_at": "2024-01-16T12:00:00Z",
                "due_date": "2024-02-16T00:00:00Z",
                "description": "Monthly goods purchase"
            }
        ],
        "pagination": {
            "total": 145,
            "page": 1,
            "limit": 10,
            "pages": 15
        }
    }
}
```

---

## 2. Get Transaction Details

**Endpoint:** `GET /{transaction_id}`  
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
    "message": "Transaction details retrieved",
    "data": {
        "transaction_id": "uuid",
        "type": "due",
        "amount": 1500,
        "currency": "BDT",
        "status": "pending",
        "shop_id": "shop_uuid",
        "shop_name": "ABC Shop",
        "created_at": "2024-01-16T12:00:00Z",
        "due_date": "2024-02-16T00:00:00Z",
        "description": "Monthly goods purchase",
        "items": [
            {
                "product_id": "uuid",
                "name": "Product Name",
                "quantity": 5,
                "unit_price": 300,
                "subtotal": 1500
            }
        ]
    }
}
```

---

## 3. Make Payment

**Endpoint:** `POST /payment`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "transaction_id": "uuid",
    "amount": 1500,
    "payment_method": "card",
    "payment_gateway": "stripe",
    "reference": "TXN-12345"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Payment successful",
    "data": {
        "payment_id": "uuid",
        "transaction_id": "uuid",
        "amount": 1500,
        "status": "completed",
        "payment_method": "card",
        "receipt_url": "https://...",
        "transaction_date": "2024-01-16T12:00:00Z"
    }
}
```

---

## 4. Get Transaction Summary

**Endpoint:** `GET /summary`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `period` (string, optional: week, month, year, all, default: month)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Transaction summary retrieved",
    "data": {
        "period": "month",
        "total_transactions": 25,
        "total_amount": 15000,
        "total_paid": 10000,
        "total_pending": 5000,
        "average_transaction": 600,
        "transactions_by_status": {
            "completed": 20,
            "pending": 5,
            "failed": 0,
            "cancelled": 0
        },
        "transactions_by_type": {
            "due": 20,
            "payment": 5,
            "refund": 0
        }
    }
}
```

---

## 5. Get Monthly Statement

**Endpoint:** `GET /statement`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `month` (integer, required: 1-12)
- `year` (integer, required)
- `format` (string, optional: json, pdf, csv, default: json)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Statement retrieved",
    "data": {
        "statement": {
            "period": "January 2024",
            "generated_date": "2024-01-31T23:59:59Z",
            "opening_balance": 0,
            "total_dues": 15000,
            "total_payments": 10000,
            "closing_balance": 5000,
            "transactions": [
                {
                    "date": "2024-01-05",
                    "description": "Purchase at ABC Shop",
                    "amount": 1500,
                    "type": "due",
                    "balance": 1500
                }
            ],
            "statement_url": "https://..."
        }
    }
}
```

---

## 6. Request Due Extension

**Endpoint:** `POST /{transaction_id}/extend`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "new_due_date": "2024-03-16",
    "reason": "Personal reasons"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Extension request submitted",
    "data": {
        "extension_id": "uuid",
        "transaction_id": "uuid",
        "requested_date": "2024-01-16T12:00:00Z",
        "requested_new_due_date": "2024-03-16",
        "status": "pending",
        "approval_date": null,
        "approved_new_due_date": null
    }
}
```

---

## 7. Get Transaction Receipts

**Endpoint:** `GET /{transaction_id}/receipt`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `format` (string, optional: pdf, html, json, default: json)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Receipt retrieved",
    "data": {
        "receipt_id": "uuid",
        "transaction_id": "uuid",
        "shop_name": "ABC Shop",
        "amount": 1500,
        "date": "2024-01-16T12:00:00Z",
        "payment_method": "cash",
        "items": [
            {
                "name": "Product",
                "quantity": 1,
                "price": 1500
            }
        ],
        "receipt_url": "https://..."
    }
}
```

---

## 8. Export Transaction History

**Endpoint:** `GET /export`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `format` (string, required: csv, pdf, xlsx)
- `start_date` (date, optional, format: YYYY-MM-DD)
- `end_date` (date, optional, format: YYYY-MM-DD)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK - File Download)

```
File downloaded: transactions_export.csv
```

---

## 9. Dispute Transaction

**Endpoint:** `POST /{transaction_id}/dispute`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "reason": "Incorrect amount",
    "description": "The amount charged is more than the agreed price",
    "evidence": "receipt_image_url"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Dispute filed successfully",
    "data": {
        "dispute_id": "uuid",
        "transaction_id": "uuid",
        "status": "open",
        "created_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 10. Get Payment Methods

**Endpoint:** `GET /payment-methods`  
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
    "message": "Payment methods retrieved",
    "data": {
        "available_methods": [
            {
                "method": "card",
                "label": "Credit/Debit Card",
                "providers": ["stripe", "paypal"],
                "available": true
            },
            {
                "method": "mobile_money",
                "label": "Mobile Money",
                "providers": ["bkash", "nagad", "rocket"],
                "available": true
            },
            {
                "method": "bank_transfer",
                "label": "Bank Transfer",
                "providers": ["bank"],
                "available": true
            },
            {
                "method": "cash",
                "label": "Cash Payment",
                "providers": ["direct"],
                "available": true
            }
        ]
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
    "message": "Transaction not found",
    "code": "NOT_FOUND"
}
```

### 400 Bad Request

```json
{
    "success": false,
    "message": "Invalid payment amount",
    "code": "INVALID_AMOUNT"
}
```

---

## Postman Collection Tips

**Pre-request Script:**

```javascript
// Add timestamp
pm.environment.set("request_time", new Date().toISOString());
```

**Tests Script:**

```javascript
pm.test("Transaction data structure is valid", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.transactions).to.be.an("array");
    pm.expect(jsonData.data.pagination).to.have.all.keys(
        "total",
        "page",
        "limit",
        "pages",
    );
});
```
