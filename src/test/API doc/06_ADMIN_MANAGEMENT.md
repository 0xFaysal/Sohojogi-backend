# ADMIN - USER & SHOP MANAGEMENT ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1/admin`

**Module:** Admin User & Shop Management  
**Description:** Admin control panel for user and shop management

---

## AUTHENTICATION

All admin endpoints require:

- **Authorization:** Bearer Token (Admin access token)
- **Role:** ADMIN or SUPER_ADMIN

---

## USER MANAGEMENT SECTION

---

## 1. Get All Users

**Endpoint:** `GET /users`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `status` (string, optional: active, inactive, suspended, blocked)
- `kyc_status` (string, optional: pending, verified, rejected)
- `search` (string, optional, search by name/email/phone)
- `sort_by` (string, optional: created_at, credit_score)
- `order` (string, optional: asc, desc)

### Headers

```
Authorization: Bearer {admin_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Users retrieved",
    "data": {
        "users": [
            {
                "user_id": "uuid",
                "first_name": "John",
                "last_name": "Doe",
                "email": "john@example.com",
                "phone": "+880123456789",
                "status": "active",
                "kyc_status": "verified",
                "credit_score": 750,
                "created_at": "2024-01-01T00:00:00Z",
                "last_login": "2024-01-16T12:00:00Z"
            }
        ],
        "pagination": {
            "total": 1250,
            "page": 1,
            "limit": 10,
            "pages": 125
        }
    }
}
```

---

## 2. Get User Details

**Endpoint:** `GET /users/{user_id}`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "User details retrieved",
    "data": {
        "user_id": "uuid",
        "first_name": "John",
        "last_name": "Doe",
        "email": "john@example.com",
        "phone": "+880123456789",
        "username": "johndoe",
        "status": "active",
        "kyc_status": "verified",
        "credit_score": 750,
        "total_transactions": 120,
        "total_due": 5000,
        "created_at": "2024-01-01T00:00:00Z",
        "nid_number": "masked_nid",
        "profile_image": "https://...",
        "address": {
            "division": "Dhaka",
            "district": "Dhaka"
        }
    }
}
```

---

## 3. Suspend User Account

**Endpoint:** `POST /users/{user_id}/suspend`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "reason": "Suspicious activity",
    "duration_days": 30
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "User suspended successfully",
    "data": {
        "user_id": "uuid",
        "status": "suspended",
        "suspension_reason": "Suspicious activity",
        "suspended_until": "2024-02-15T12:00:00Z"
    }
}
```

---

## 4. Unsuspend User

**Endpoint:** `POST /users/{user_id}/unsuspend`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "User unsuspended successfully",
    "data": {
        "user_id": "uuid",
        "status": "active"
    }
}
```

---

## 5. Verify User KYC

**Endpoint:** `POST /users/{user_id}/kyc/verify`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "verified": true,
    "notes": "Documents verified successfully"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "User KYC verified",
    "data": {
        "user_id": "uuid",
        "kyc_status": "verified",
        "verified_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 6. Reset User Password (Admin)

**Endpoint:** `POST /users/{user_id}/reset-password`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "temporary_password": "TempPass@123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset successful",
    "data": {
        "user_id": "uuid",
        "temporary_password": "TempPass@123",
        "message": "Password reset link sent to user email"
    }
}
```

---

## SHOP MANAGEMENT SECTION

---

## 7. Get All Shops

**Endpoint:** `GET /shops`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `status` (string, optional: active, inactive, suspended, pending)
- `verification_status` (string, optional: pending, verified, rejected)
- `tier` (string, optional: basic, gold, platinum)

### Headers

```
Authorization: Bearer {admin_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Shops retrieved",
    "data": {
        "shops": [
            {
                "shop_id": "uuid",
                "shop_name": "ABC Shop",
                "owner_name": "Owner Name",
                "email": "shop@example.com",
                "phone": "+880123456789",
                "status": "active",
                "verification_status": "verified",
                "tier": "gold",
                "total_customers": 250,
                "created_at": "2024-01-01T00:00:00Z",
                "verified_at": "2024-01-05T00:00:00Z"
            }
        ],
        "pagination": {
            "total": 450,
            "page": 1,
            "limit": 10,
            "pages": 45
        }
    }
}
```

---

## 8. Approve Shop Registration

**Endpoint:** `POST /shops/{shop_id}/approve`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "approved": true,
    "notes": "Documents verified"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop approved successfully",
    "data": {
        "shop_id": "uuid",
        "verification_status": "verified",
        "approved_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 9. Suspend Shop

**Endpoint:** `POST /shops/{shop_id}/suspend`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "reason": "Violation of terms",
    "duration_days": 30
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop suspended successfully",
    "data": {
        "shop_id": "uuid",
        "status": "suspended",
        "suspension_reason": "Violation of terms",
        "suspended_until": "2024-02-15T12:00:00Z"
    }
}
```

---

## 10. Upgrade Shop Tier

**Endpoint:** `POST /shops/{shop_id}/upgrade-tier`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "new_tier": "platinum",
    "activation_date": "2024-01-16"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop tier upgraded",
    "data": {
        "shop_id": "uuid",
        "previous_tier": "gold",
        "new_tier": "platinum",
        "upgraded_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 11. Get Admin Dashboard Stats

**Endpoint:** `GET /dashboard/stats`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Dashboard stats retrieved",
    "data": {
        "users": {
            "total": 5250,
            "active": 4800,
            "suspended": 300,
            "new_today": 45,
            "new_this_month": 680
        },
        "shops": {
            "total": 450,
            "active": 420,
            "suspended": 20,
            "pending_verification": 10,
            "new_today": 5,
            "new_this_month": 65
        },
        "transactions": {
            "total_today": 1250,
            "total_value_today": 250000,
            "total_this_month": 28500,
            "total_value_this_month": 5250000
        },
        "revenue": {
            "total_this_month": 125000,
            "total_this_year": 1250000,
            "pending_settlement": 50000
        }
    }
}
```

---

## 12. Generate Admin Report

**Endpoint:** `POST /reports/generate`  
**Authentication:** Required (Admin Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

### Request

```json
{
    "report_type": "user_activity",
    "start_date": "2024-01-01",
    "end_date": "2024-01-31",
    "format": "pdf"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Report generated",
    "data": {
        "report_id": "uuid",
        "report_type": "user_activity",
        "generated_at": "2024-01-16T12:00:00Z",
        "report_url": "https://..."
    }
}
```

---

## Error Responses

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Unauthorized. Admin access required.",
    "code": "UNAUTHORIZED"
}
```

### 403 Forbidden

```json
{
    "success": false,
    "message": "You don't have permission to perform this action",
    "code": "FORBIDDEN"
}
```

### 404 Not Found

```json
{
    "success": false,
    "message": "User not found",
    "code": "NOT_FOUND"
}
```

---

## Postman Collection Tips

**Environment Variables:**

```
ADMIN_TOKEN: {admin_access_token}
ADMIN_BASE_URL: http://localhost:3000/api/v1/admin
```

**Pre-request Script:**

```javascript
pm.request.headers.add({
    key: "Authorization",
    value: "Bearer " + pm.environment.get("ADMIN_TOKEN"),
});
```

**Tests Script:**

```javascript
pm.test("Admin response structure is valid", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property("success");
    pm.expect(jsonData).to.have.property("message");
    pm.expect(jsonData).to.have.property("data");
});
```
