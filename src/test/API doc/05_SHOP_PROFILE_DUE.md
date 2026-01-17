# SHOP - PROFILE & DUE MANAGEMENT ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1/shop`

**Module:** Shop Profile & Due Management  
**Description:** Shop account management, customer due tracking, and credit operations

---

## SHOP PROFILE SECTION

---

## 1. Get Shop Profile

**Endpoint:** `GET /profile`  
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
    "message": "Shop profile retrieved",
    "data": {
        "shop_id": "uuid",
        "shop_name": "ABC Shop",
        "owner_name": "John Doe",
        "email": "shop@example.com",
        "phone": "+880123456789",
        "category": "grocery",
        "business_type": "retail",
        "verification_status": "verified",
        "tier": "gold",
        "location": {
            "street": "123 Main St",
            "area": "Area Name",
            "division": "Dhaka",
            "district": "Dhaka",
            "thana": "Gulshan",
            "postal_code": "1212"
        },
        "operating_hours": {
            "monday": "09:00-21:00",
            "tuesday": "09:00-21:00",
            "wednesday": "09:00-21:00",
            "thursday": "09:00-21:00",
            "friday": "09:00-21:00",
            "saturday": "09:00-21:00",
            "sunday": "Closed"
        },
        "logo_url": "https://...",
        "banner_url": "https://...",
        "description": "Quality products at affordable prices",
        "created_at": "2024-01-01T00:00:00Z",
        "verified_at": "2024-01-05T00:00:00Z"
    }
}
```

---

## 2. Update Shop Profile

**Endpoint:** `PATCH /profile`  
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
    "shop_name": "ABC Shop Updated",
    "description": "Updated description",
    "phone": "+880123456789",
    "operating_hours": {
        "monday": "08:00-22:00",
        "tuesday": "08:00-22:00"
    }
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop profile updated successfully",
    "data": {
        "shop_id": "uuid",
        "shop_name": "ABC Shop Updated",
        "updated_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 3. Upload Shop Logo

**Endpoint:** `POST /logo`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: multipart/form-data
```

### Request

- **logo** (file, required, image/jpeg or image/png, max 5MB)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Logo uploaded successfully",
    "data": {
        "logo_url": "https://..."
    }
}
```

---

## 4. Get Shop Tier Details

**Endpoint:** `GET /profile/tier`  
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
    "message": "Tier details retrieved",
    "data": {
        "current_tier": "gold",
        "tier_level": 2,
        "features": [
            {
                "name": "Customer Limit",
                "value": "1000",
                "included": true
            },
            {
                "name": "Credit Limit per Customer",
                "value": "50000 BDT",
                "included": true
            },
            {
                "name": "Analytics Dashboard",
                "value": "Advanced",
                "included": true
            },
            {
                "name": "Priority Support",
                "value": "24/7",
                "included": true
            }
        ],
        "upgrade_available": true,
        "next_tier": "platinum",
        "upgrade_cost": 5000,
        "upgrade_benefits": [
            {
                "name": "Customer Limit",
                "value": "5000",
                "new": true
            }
        ]
    }
}
```

---

## DUE MANAGEMENT SECTION

---

## 5. Issue Due to Customer

**Endpoint:** `POST /due/issue`  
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
    "customer_id": "uuid",
    "amount": 1500,
    "due_date": "2024-02-16",
    "description": "Monthly purchases",
    "items": [
        {
            "product_id": "uuid",
            "name": "Product Name",
            "quantity": 5,
            "unit_price": 300
        }
    ]
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Due issued successfully",
    "data": {
        "due_id": "uuid",
        "customer_id": "uuid",
        "customer_name": "John Doe",
        "amount": 1500,
        "due_date": "2024-02-16",
        "status": "pending",
        "created_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 6. Get Customer Due

**Endpoint:** `GET /due/{customer_id}`  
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
    "message": "Customer due retrieved",
    "data": {
        "customer_id": "uuid",
        "customer_name": "John Doe",
        "phone": "+880123456789",
        "total_due": 5000,
        "dues": [
            {
                "due_id": "uuid",
                "amount": 1500,
                "due_date": "2024-02-16",
                "status": "pending",
                "days_overdue": 5,
                "created_at": "2024-01-16T12:00:00Z"
            }
        ],
        "credit_limit": 10000,
        "available_credit": 5000,
        "credit_score": 750
    }
}
```

---

## 7. Mark Due as Paid

**Endpoint:** `POST /due/{due_id}/mark-paid`  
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
    "amount_paid": 1500,
    "payment_method": "cash",
    "reference": "TXN-12345"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Due marked as paid",
    "data": {
        "due_id": "uuid",
        "status": "completed",
        "paid_date": "2024-01-16T12:00:00Z",
        "payment_reference": "TXN-12345"
    }
}
```

---

## 8. Get Due Summary

**Endpoint:** `GET /due/summary`  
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
    "message": "Due summary retrieved",
    "data": {
        "total_pending_dues": 75000,
        "total_overdue_amount": 15000,
        "overdue_days": {
            "0-7_days": 5000,
            "7-30_days": 7000,
            "30-60_days": 2000,
            "60+_days": 1000
        },
        "total_customers_with_due": 45,
        "default_customers": 3,
        "collection_rate": 85.5,
        "summary": {
            "total_dues": 300000,
            "total_paid": 225000,
            "total_pending": 75000
        }
    }
}
```

---

## 9. Request Due Extension (Customer)

**Endpoint:** `POST /due/{due_id}/extend`  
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
    "extension_days": 15,
    "reason": "Personal financial constraints"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Extension request submitted",
    "data": {
        "extension_id": "uuid",
        "due_id": "uuid",
        "current_due_date": "2024-02-16",
        "requested_new_due_date": "2024-03-02",
        "status": "pending",
        "created_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 10. Approve Due Extension

**Endpoint:** `POST /due/{extension_id}/approve`  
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
    "approved_new_due_date": "2024-03-02"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Extension approved",
    "data": {
        "extension_id": "uuid",
        "status": "approved",
        "new_due_date": "2024-03-02",
        "approved_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 11. Set Customer Credit Limit

**Endpoint:** `POST /customer/{customer_id}/credit-limit`  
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
    "credit_limit": 50000,
    "reason": "Good payment history"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Credit limit updated",
    "data": {
        "customer_id": "uuid",
        "new_credit_limit": 50000,
        "previous_limit": 10000,
        "effective_from": "2024-01-16T12:00:00Z"
    }
}
```

---

## 12. Send Payment Reminder

**Endpoint:** `POST /due/{due_id}/remind`  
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
    "method": "sms",
    "message": "Please pay your due of 1500 BDT by 2024-02-16"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Reminder sent successfully",
    "data": {
        "reminder_id": "uuid",
        "due_id": "uuid",
        "sent_to": "+880123456789",
        "sent_at": "2024-01-16T12:00:00Z"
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

### 403 Forbidden

```json
{
    "success": false,
    "message": "Customer limit exceeded",
    "code": "CUSTOMER_LIMIT_EXCEEDED"
}
```

### 404 Not Found

```json
{
    "success": false,
    "message": "Due not found",
    "code": "NOT_FOUND"
}
```

### 400 Bad Request

```json
{
    "success": false,
    "message": "Invalid amount",
    "code": "INVALID_AMOUNT"
}
```

---

## Postman Collection Tips

**Pre-request Script:**

```javascript
// Add authentication
pm.request.headers.add({
    key: "Authorization",
    value: "Bearer " + pm.environment.get("SHOP_TOKEN"),
});
```

**Tests Script:**

```javascript
pm.test("Due data structure is valid", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data).to.have.property("due_id");
    pm.expect(jsonData.data).to.have.property("amount");
});
```
