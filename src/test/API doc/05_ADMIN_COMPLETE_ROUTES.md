# ADMIN MODULE - Complete Endpoint Documentation

**Status:** ✅ READY FOR TESTING  
**Total Endpoints:** 15  
**Base URL:** `{{BASE_URL}}/admin`  
**Default Timeout:** 30 seconds  
**Role:** SUPER_ADMIN / ADMIN / MODERATOR

---

## 📋 OVERVIEW

Admin module for Sohojogi administrators to manage users, shops, banks, and system operations.

**Rate Limiting:**

- Login: 5 attempts/minute (Strictest)
- OTP: 5 attempts/minute (Strictest)
- General: 100 requests/hour

**Authentication:**

- Access Token: 24 hours
- Refresh Token: 30 days
- OTP Expiry: 2 minutes (Strictest)

---

## 🔑 AUTHENTICATION FLOW

### Admin Login (2-Step Process)

**Step 1:** POST /login → Get OTP  
**Step 2:** POST /verify-otp → Get Access Token

### Token Usage

```
Header: Authorization: Bearer {{ADMIN_TOKEN}}
```

---

## 📚 ENDPOINTS

### 1️⃣ Admin Login (Step 1)

**Initiate admin authentication with 2FA (strict rate limiting).**

#### Request

```
POST {{BASE_URL}}/admin/login
Content-Type: application/json
```

```json
{
    "email": "admin@sohojogi.com",
    "password": "AdminPassword@123",
    "device_info": {
        "device_id": "admin-device-001",
        "device_name": "Admin Dashboard",
        "device_type": "DESKTOP"
    }
}
```

#### Parameters

| Field                     | Type   | Required | Notes                      |
| ------------------------- | ------ | -------- | -------------------------- |
| `email`                   | string | Yes      | Admin email address        |
| `password`                | string | Yes      | Admin password             |
| `device_info.device_id`   | string | No       | Unique device identifier   |
| `device_info.device_name` | string | No       | Human-readable device name |
| `device_info.device_type` | string | No       | DESKTOP, MOBILE, TABLET    |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "2FA code sent to your email (2 minute expiry)",
    "data": {
        "otp_sent": true,
        "admin_id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "admin@sohojogi.com",
        "expires_in": 120
    }
}
```

#### Error Responses

**400 Bad Request** - Missing email or password

```json
{
    "success": false,
    "message": "Validation error",
    "errors": {
        "email": "Email is required",
        "password": "Password is required"
    }
}
```

**401 Unauthorized** - Invalid credentials

```json
{
    "success": false,
    "message": "Invalid email or password"
}
```

**429 Too Many Requests** - Rate limited (Strictest)

```json
{
    "success": false,
    "message": "Too many login attempts. Account locked for 30 minutes"
}
```

#### Tests

```javascript
pm.test("Admin login status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("OTP sent successfully", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.otp_sent).to.equal(true);
});

pm.test("Admin ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.admin_id).to.exist;
    pm.environment.set("ADMIN_ID", jsonData.data.admin_id);
});

pm.test("OTP expires in 2 minutes", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.expires_in).to.equal(120);
});
```

---

### 2️⃣ Verify OTP (Step 2)

**Complete admin login with OTP code.**

#### Request

```
POST {{BASE_URL}}/admin/verify-otp
Content-Type: application/json
```

```json
{
    "identifier": "admin@sohojogi.com",
    "otp_code": "123456",
    "purpose": "LOGIN"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "admin": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "email": "admin@sohojogi.com",
            "first_name": "Admin",
            "last_name": "User",
            "role": "SUPER_ADMIN",
            "department": "System Administration",
            "is_active": true,
            "created_at": "2024-01-01T00:00:00Z"
        },
        "permissions": [
            "users.view",
            "users.manage",
            "shops.view",
            "shops.manage",
            "banks.manage",
            "admin.logs",
            "admin.reports"
        ],
        "token_expires_in": 86400,
        "refresh_expires_in": 2592000
    }
}
```

#### Tests

```javascript
pm.test("OTP verification status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Access token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.access_token).to.exist;
    pm.environment.set("ADMIN_TOKEN", jsonData.data.access_token);
});

pm.test("Admin role present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.admin.role).to.be.oneOf([
        "SUPER_ADMIN",
        "ADMIN",
        "MODERATOR",
    ]);
});

pm.test("Permissions array populated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.permissions).to.be.an("array");
    pm.expect(jsonData.data.permissions.length).to.be.greaterThan(0);
});
```

---

### 3️⃣ Resend OTP

**Request new OTP code if previous one expired.**

#### Request

```
POST {{BASE_URL}}/admin/resend-otp
Content-Type: application/json
```

```json
{
    "identifier": "admin@sohojogi.com",
    "purpose": "LOGIN",
    "channel": "EMAIL"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP resent successfully",
    "data": {
        "sent": true,
        "channel": "EMAIL",
        "sent_to": "adm***@sohojogi.com",
        "expires_in": 120,
        "retry_after": 0
    }
}
```

#### Tests

```javascript
pm.test("Resend OTP successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("OTP sent confirmation", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.sent).to.equal(true);
});
```

---

### 4️⃣ Refresh Token

**Get new access token using refresh token.**

#### Request

```
POST {{BASE_URL}}/admin/refresh-token
Content-Type: application/json
```

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Token refreshed successfully",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "token_type": "Bearer",
        "expires_in": 86400
    }
}
```

#### Tests

```javascript
pm.test("Token refresh status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("New access token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.access_token).to.exist;
    pm.environment.set("ADMIN_TOKEN", jsonData.data.access_token);
});
```

---

### 5️⃣ Get Admin Profile (Protected)

**Retrieve current admin profile with permissions.**

#### Request

```
GET {{BASE_URL}}/admin/profile
Authorization: Bearer {{ADMIN_TOKEN}}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Admin profile retrieved successfully",
    "data": {
        "admin": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "email": "admin@sohojogi.com",
            "first_name": "Admin",
            "last_name": "User",
            "phone": "01712345678",
            "role": "SUPER_ADMIN",
            "department": "System Administration",
            "is_active": true,
            "last_login": "2024-01-17T10:30:00Z",
            "login_count": 150,
            "permissions": [
                "users.view",
                "users.manage",
                "users.delete",
                "shops.view",
                "shops.manage",
                "banks.manage",
                "reports.view",
                "system.logs"
            ],
            "two_factor_enabled": true,
            "created_at": "2024-01-01T00:00:00Z",
            "updated_at": "2024-01-17T10:30:00Z"
        }
    }
}
```

#### Tests

```javascript
pm.test("Get admin profile status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Admin details structure", function () {
    const jsonData = pm.response.json();
    const admin = jsonData.data.admin;
    pm.expect(admin.id).to.exist;
    pm.expect(admin.email).to.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    pm.expect(admin.role).to.be.oneOf(["SUPER_ADMIN", "ADMIN", "MODERATOR"]);
});

pm.test("Permissions array present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.admin.permissions).to.be.an("array");
});
```

---

### 6️⃣ Change Password (Protected)

**Change admin account password.**

#### Request

```
POST {{BASE_URL}}/admin/change-password
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "current_password": "AdminPassword@123",
    "new_password": "NewAdminPassword@456"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Password changed successfully"
}
```

#### Tests

```javascript
pm.test("Password change successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Success message present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("Password changed successfully");
});
```

---

### 7️⃣ List All Users (Protected)

**Retrieve list of all users with filtering and pagination.**

#### Request

```
GET {{BASE_URL}}/admin/users?page=1&limit=20&status=ACTIVE&kyc_status=VERIFIED&search=john
Authorization: Bearer {{ADMIN_TOKEN}}
```

#### Query Parameters

| Parameter    | Type   | Default    | Options                          |
| ------------ | ------ | ---------- | -------------------------------- |
| `page`       | number | 1          | 1+                               |
| `limit`      | number | 20         | 1-100                            |
| `status`     | string | all        | ACTIVE, INACTIVE, SUSPENDED, all |
| `kyc_status` | string | all        | VERIFIED, PENDING, REJECTED, all |
| `search`     | string | empty      | Search by name/email/phone       |
| `sort_by`    | string | created_at | created_at, email, name, status  |
| `sort_order` | string | desc       | asc, desc                        |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Users retrieved successfully",
    "data": {
        "users": [
            {
                "id": "user-uuid-1",
                "email": "john@example.com",
                "phone": "01700000001",
                "first_name": "John",
                "last_name": "Doe",
                "username": "johndoe123",
                "status": "ACTIVE",
                "kyc_status": "VERIFIED",
                "credit_score": 650,
                "credit_tier": "SILVER",
                "email_verified": true,
                "phone_verified": true,
                "created_at": "2024-01-10T08:00:00Z",
                "last_login": "2024-01-17T10:00:00Z"
            },
            {
                "id": "user-uuid-2",
                "email": "jane@example.com",
                "phone": "01700000002",
                "first_name": "Jane",
                "last_name": "Smith",
                "username": "janesmith456",
                "status": "ACTIVE",
                "kyc_status": "VERIFIED",
                "credit_score": 720,
                "credit_tier": "GOLD",
                "email_verified": true,
                "phone_verified": true,
                "created_at": "2024-01-12T10:00:00Z",
                "last_login": "2024-01-16T15:30:00Z"
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 1500,
            "pages": 75,
            "has_next": true,
            "has_prev": false
        },
        "summary": {
            "total_users": 1500,
            "active_users": 1450,
            "inactive_users": 50,
            "suspended_users": 0,
            "kyc_verified": 1200,
            "kyc_pending": 250,
            "kyc_rejected": 50
        }
    }
}
```

#### Tests

```javascript
pm.test("List users status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Users array populated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.users).to.be.an("array");
});

pm.test("User data structure valid", function () {
    const jsonData = pm.response.json();
    if (jsonData.data.users.length > 0) {
        const user = jsonData.data.users[0];
        pm.expect(user.id).to.exist;
        pm.expect(user.email).to.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        pm.expect(user.status).to.be.oneOf(["ACTIVE", "INACTIVE", "SUSPENDED"]);
    }
});

pm.test("Pagination info present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.pagination.page).to.equal(1);
    pm.expect(jsonData.data.pagination.limit).to.equal(20);
    pm.expect(jsonData.data.pagination.total).to.be.a("number");
});

pm.test("Summary statistics provided", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.summary.total_users).to.be.a("number");
    pm.expect(jsonData.data.summary.kyc_verified).to.be.a("number");
});
```

---

### 8️⃣ Get User Details (Protected)

**Retrieve detailed information about a specific user.**

#### Request

```
GET {{BASE_URL}}/admin/users/{{USER_ID}}
Authorization: Bearer {{ADMIN_TOKEN}}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "User details retrieved successfully",
    "data": {
        "user": {
            "id": "user-uuid-1",
            "email": "john@example.com",
            "phone": "01700000001",
            "first_name": "John",
            "last_name": "Doe",
            "username": "johndoe123",
            "status": "ACTIVE",
            "kyc_status": "VERIFIED",
            "email_verified": true,
            "phone_verified": true,
            "nid_number": "1234567890",
            "date_of_birth": "1990-01-01",
            "gender": "MALE",
            "profile_photo": "/uploads/users/john-profile.jpg",
            "present_address": {
                "division": "Dhaka",
                "district": "Dhaka",
                "thana": "Dhanmondi",
                "detailed_address": "123 Main Street"
            },
            "credit_score": 650,
            "credit_tier": "SILVER",
            "account_age_days": 7,
            "login_count": 15,
            "last_login": "2024-01-17T10:00:00Z",
            "activity": {
                "total_transactions": 5,
                "total_dues_issued": 2,
                "total_dues_paid": 3,
                "total_amount_spent": 250000
            },
            "created_at": "2024-01-10T08:00:00Z",
            "updated_at": "2024-01-17T10:00:00Z"
        }
    }
}
```

#### Tests

```javascript
pm.test("Get user details status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Complete user information present", function () {
    const jsonData = pm.response.json();
    const user = jsonData.data.user;
    pm.expect(user.id).to.exist;
    pm.expect(user.email).to.exist;
    pm.expect(user.credit_score).to.exist;
    pm.expect(user.activity).to.be.an("object");
});
```

---

### 9️⃣ Verify User KYC (Protected)

**Approve or reject user KYC (Know Your Customer) verification.**

#### Request

```
POST {{BASE_URL}}/admin/users/{{USER_ID}}/kyc/verify
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "action": "APPROVE",
    "verified_by_admin": "admin-user-id",
    "notes": "NID verified, documents are valid"
}
```

#### Alternative - Reject KYC

```json
{
    "action": "REJECT",
    "verified_by_admin": "admin-user-id",
    "rejection_reason": "NID image not clear, please resubmit",
    "notes": "Document quality issues"
}
```

#### Parameters

| Field               | Type   | Required    | Notes                            |
| ------------------- | ------ | ----------- | -------------------------------- |
| `action`            | string | Yes         | APPROVE or REJECT                |
| `verified_by_admin` | string | Yes         | Admin ID performing verification |
| `rejection_reason`  | string | Conditional | Required if action is REJECT     |
| `notes`             | string | No          | Additional admin notes           |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "User KYC verified successfully",
    "data": {
        "user": {
            "id": "user-uuid-1",
            "email": "john@example.com",
            "kyc_status": "VERIFIED",
            "verified_at": "2024-01-17T10:40:00Z",
            "verified_by": "admin-user-id"
        }
    }
}
```

#### Tests

```javascript
pm.test("KYC verification status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("KYC status updated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.user.kyc_status).to.be.oneOf([
        "VERIFIED",
        "REJECTED",
    ]);
});

pm.test("Verification timestamp present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.user.verified_at).to.exist;
});
```

---

### 1️⃣0️⃣ Suspend User (Protected)

**Suspend a user account (restrict access).**

#### Request

```
POST {{BASE_URL}}/admin/users/{{USER_ID}}/suspend
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "reason": "SUSPICIOUS_ACTIVITY",
    "notes": "Multiple failed login attempts detected",
    "suspension_duration_days": 7
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "User suspended successfully",
    "data": {
        "user": {
            "id": "user-uuid-1",
            "email": "john@example.com",
            "status": "SUSPENDED",
            "suspension_reason": "SUSPICIOUS_ACTIVITY",
            "suspended_at": "2024-01-17T10:45:00Z",
            "suspended_until": "2024-01-24T10:45:00Z",
            "can_appeal": true
        }
    }
}
```

#### Tests

```javascript
pm.test("User suspension successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Status updated to SUSPENDED", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.user.status).to.equal("SUSPENDED");
});
```

---

### 1️⃣1️⃣ List Pending Shops (Protected)

**Retrieve list of shops pending approval.**

#### Request

```
GET {{BASE_URL}}/admin/shops/pending?page=1&limit=20&status=EMAIL_VERIFIED
Authorization: Bearer {{ADMIN_TOKEN}}
```

#### Query Parameters

| Parameter | Type   | Default        |
| --------- | ------ | -------------- |
| `page`    | number | 1              |
| `limit`   | number | 20             |
| `status`  | string | EMAIL_VERIFIED |
| `sort_by` | string | created_at     |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Pending shops retrieved successfully",
    "data": {
        "shops": [
            {
                "id": "shop-uuid-1",
                "shop_name": "General Store A",
                "shop_email": "shop@example.com",
                "shop_phone": "01711111111",
                "status": "EMAIL_VERIFIED",
                "owner": {
                    "id": "user-uuid-1",
                    "username": "johndoe123",
                    "first_name": "John",
                    "last_name": "Doe"
                },
                "location": {
                    "division": "Dhaka",
                    "district": "Dhaka",
                    "thana": "Dhanmondi"
                },
                "tin_number": "12345678",
                "trade_license_no": "TR123456",
                "shop_type": "General Store",
                "submitted_at": "2024-01-17T08:00:00Z",
                "documents_status": "VERIFIED"
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 15,
            "pages": 1
        }
    }
}
```

#### Tests

```javascript
pm.test("Pending shops list status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Shops array populated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shops).to.be.an("array");
});
```

---

### 1️⃣2️⃣ Approve/Reject Shop (Protected)

**Approve or reject a shop registration.**

#### Request

```
POST {{BASE_URL}}/admin/shops/{{SHOP_ID}}/approve
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "action": "APPROVE",
    "approved_by_admin": "admin-user-id",
    "initial_tier": "SILVER",
    "credit_limit": 500000,
    "notes": "Documents verified and approved"
}
```

#### Alternative - Reject Shop

```json
{
    "action": "REJECT",
    "approved_by_admin": "admin-user-id",
    "rejection_reason": "Invalid trade license number",
    "notes": "Documents do not match requirements"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop approved successfully",
    "data": {
        "shop": {
            "id": "shop-uuid-1",
            "shop_name": "General Store A",
            "status": "ACTIVE",
            "tier": "SILVER",
            "credit_limit": 500000,
            "approved_at": "2024-01-17T10:50:00Z",
            "approved_by": "admin-user-id"
        }
    }
}
```

#### Tests

```javascript
pm.test("Shop approval status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Shop status updated to ACTIVE", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shop.status).to.equal("ACTIVE");
});

pm.test("Credit limit assigned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shop.credit_limit).to.be.a("number");
    pm.expect(jsonData.data.shop.credit_limit).to.be.greaterThan(0);
});
```

---

### 1️⃣3️⃣ Get Dashboard Statistics (Protected)

**Retrieve admin dashboard overview statistics.**

#### Request

```
GET {{BASE_URL}}/admin/dashboard?date_range=7d
Authorization: Bearer {{ADMIN_TOKEN}}
```

#### Query Parameters

| Parameter    | Type   | Default | Options                |
| ------------ | ------ | ------- | ---------------------- |
| `date_range` | string | 30d     | 1d, 7d, 30d, 90d, 365d |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Dashboard statistics retrieved",
    "data": {
        "overview": {
            "total_users": 1500,
            "active_users": 1450,
            "total_shops": 250,
            "active_shops": 240,
            "total_banks": 5,
            "active_banks": 5
        },
        "pending_actions": {
            "pending_kyc_verifications": 50,
            "pending_shop_approvals": 15,
            "pending_complaints": 8,
            "pending_disputes": 5
        },
        "financial_summary": {
            "total_dues_issued": 45000000,
            "total_dues_collected": 38250000,
            "collection_rate": 85.0,
            "overdue_amount": 2100000,
            "active_dues": 4650000
        },
        "recent_activity": {
            "new_users_today": 12,
            "new_shops_today": 3,
            "transactions_today": 156,
            "amount_transacted_today": 5200000
        },
        "system_health": {
            "uptime_percentage": 99.98,
            "api_response_time_ms": 85,
            "database_connections": 42,
            "active_sessions": 324
        }
    }
}
```

#### Tests

```javascript
pm.test("Dashboard statistics status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Overview section present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.overview).to.exist;
    pm.expect(jsonData.data.overview.total_users).to.be.a("number");
});

pm.test("Pending actions tracked", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.pending_actions).to.be.an("object");
    pm.expect(jsonData.data.pending_actions.pending_kyc_verifications).to.be.a(
        "number",
    );
});

pm.test("Financial metrics available", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.financial_summary.collection_rate).to.be.a(
        "number",
    );
});

pm.test("System health metrics present", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.system_health.uptime_percentage).to.be.a("number");
    pm.expect(
        jsonData.data.system_health.uptime_percentage,
    ).to.be.lessThanOrEqual(100);
});
```

---

### 1️⃣4️⃣ Generate Report (Protected)

**Generate admin reports (users, shops, transactions, etc.).**

#### Request

```
POST {{BASE_URL}}/admin/reports/generate
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "report_type": "USER_ACTIVITY",
    "date_from": "2024-01-01",
    "date_to": "2024-01-31",
    "format": "PDF",
    "filters": {
        "status": "ACTIVE",
        "kyc_status": "VERIFIED"
    }
}
```

#### Parameters

| Field         | Type   | Required | Options                                                       |
| ------------- | ------ | -------- | ------------------------------------------------------------- |
| `report_type` | string | Yes      | USER_ACTIVITY, SHOP_PERFORMANCE, FINANCIAL, DISPUTE, SECURITY |
| `date_from`   | date   | Yes      | Start date (YYYY-MM-DD)                                       |
| `date_to`     | date   | Yes      | End date (YYYY-MM-DD)                                         |
| `format`      | string | No       | PDF, CSV, EXCEL, JSON                                         |
| `filters`     | object | No       | Additional filtering criteria                                 |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Report generation started",
    "data": {
        "report_id": "report-uuid-12345",
        "report_type": "USER_ACTIVITY",
        "status": "PROCESSING",
        "created_at": "2024-01-17T10:55:00Z",
        "estimated_completion": "2024-01-17T11:05:00Z"
    }
}
```

#### Tests

```javascript
pm.test("Report generation started", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Report ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.report_id).to.exist;
    pm.environment.set("REPORT_ID", jsonData.data.report_id);
});

pm.test("Status is PROCESSING", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.status).to.equal("PROCESSING");
});
```

---

### 1️⃣5️⃣ Logout (Protected)

**Logout and invalidate admin session.**

#### Request

```
POST {{BASE_URL}}/admin/logout
Authorization: Bearer {{ADMIN_TOKEN}}
Content-Type: application/json
```

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Logged out successfully"
}
```

#### Tests

```javascript
pm.test("Logout successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Clear admin tokens", function () {
    pm.environment.unset("ADMIN_TOKEN");
    pm.environment.unset("ADMIN_REFRESH_TOKEN");
});
```

---

## ✅ TESTING CHECKLIST

### Phase 1: Authentication

- [ ] Admin Login - Credentials accepted, OTP sent
- [ ] Resend OTP - OTP resent successfully
- [ ] Verify OTP - OTP code accepted, tokens received
- [ ] Refresh Token - New access token generated

### Phase 2: Profile Management

- [ ] Get Profile - Admin details retrieved
- [ ] Change Password - Password updated successfully

### Phase 3: User Management

- [ ] List Users - Users retrieved with filters
- [ ] Get User Details - User information displayed
- [ ] Verify KYC - User KYC approved/rejected
- [ ] Suspend User - User account suspended

### Phase 4: Shop Management

- [ ] List Pending Shops - Pending shops retrieved
- [ ] Approve Shop - Shop approved with tier/limit
- [ ] Reject Shop - Shop rejected with reason

### Phase 5: Reports & Dashboard

- [ ] Get Dashboard - Statistics retrieved
- [ ] Generate Report - Report generation started

### Phase 6: Account Management

- [ ] Logout - Session terminated
- [ ] Token Expiry - Tokens expire at correct times
- [ ] Rate Limiting - Strict limits enforced

### Phase 7: Error Handling

- [ ] 401 Unauthorized - Invalid tokens rejected
- [ ] 403 Forbidden - Insufficient permissions
- [ ] 400 Bad Request - Invalid data rejected
- [ ] 429 Rate Limited - Strictest rate limiting
- [ ] 500 Server Error - Error handled gracefully

---

## 🔐 SECURITY NOTES

✅ **Security Features:**

- Strictest 2FA (2-minute OTP expiry)
- Strictest rate limiting (5 attempts/minute)
- Role-based access control (SUPER_ADMIN, ADMIN, MODERATOR)
- Comprehensive audit logging
- Permission-based authorization
- Session management with device tracking

⚠️ **Best Practices:**

- Store tokens securely in HttpOnly cookies
- Log all admin actions for audit trail
- Enforce strong password requirements
- Enable 2FA for all admin accounts
- Monitor failed login attempts
- Review access logs regularly
- Implement principle of least privilege

---

## 📊 POSTMAN ENVIRONMENT

### Required Variables

```
ADMIN_TOKEN = (populated after login)
ADMIN_REFRESH_TOKEN = (populated after login)
ADMIN_ID = (populated after login)
USER_ID = (populated from user list)
SHOP_ID = (populated from shop list)
REPORT_ID = (populated after report generation)
```

---

**Version:** 1.0  
**Status:** ✅ Ready for Testing  
**Last Updated:** January 17, 2026
