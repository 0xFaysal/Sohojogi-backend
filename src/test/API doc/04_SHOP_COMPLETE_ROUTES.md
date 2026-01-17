# SHOP MODULE - Complete Endpoint Documentation

**Status:** ✅ READY FOR TESTING  
**Total Endpoints:** 16  
**Base URL:** `{{BASE_URL}}/shop`  
**Default Timeout:** 30 seconds

---

## 📋 OVERVIEW

Shop module for Sohojogi merchants to manage their store, issue dues, and handle transactions.

**Rate Limiting:**

- Login: 5 attempts/minute
- OTP: 5 attempts/minute
- General: 100 requests/hour

**Authentication:**

- Access Token: 24 hours
- Refresh Token: 30 days
- OTP Expiry: 5 minutes

---

## 🔑 AUTHENTICATION FLOW

### Shop Login (2-Step Process)

**Step 1:** POST /login → Get OTP  
**Step 2:** POST /verify-otp → Get Access Token

### Token Usage

```
Header: Authorization: Bearer {{SHOP_TOKEN}}
```

---

## 📚 ENDPOINTS

### 1️⃣ Shop Registration (Multipart Form-Data)

**Register a new shop with trade license and TIN documents.**

#### Request

```
POST {{BASE_URL}}/shop/register
Content-Type: multipart/form-data
```

```
Form Data:
- shop_name: My General Store (Text)
- shop_email: shop@example.com (Text)
- shop_phone: 01711111111 (Text)
- password: ShopPassword@123 (Text)
- confirm_password: ShopPassword@123 (Text)
- shop_type_id: 1 (Text)
- owner_username: johndoe123 (Text)
- tin_number: 12345678 (Text)
- trade_license_no: TR123456 (Text)
- terms_accepted: true (Text)
- shop_address: {"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"Shop Area"} (JSON)
- trade_license_doc: (File - PDF/JPG/PNG)
- tin_certificate_doc: (File - PDF/JPG/PNG)
```

#### Response (201 Created)

```json
{
    "success": true,
    "message": "Shop registration successful. Email verification OTP sent.",
    "data": {
        "shop_id": "550e8400-e29b-41d4-a716-446655440000",
        "shop_name": "My General Store",
        "shop_email": "shop@example.com",
        "status": "EMAIL_PENDING",
        "otp_sent": true,
        "next_step": "verify-otp with purpose=REGISTRATION"
    }
}
```

#### Error Responses

**400 Bad Request** - Missing required fields

```json
{
    "success": false,
    "message": "Validation error",
    "errors": {
        "shop_name": "Shop name is required",
        "shop_email": "Shop email is required"
    }
}
```

**409 Conflict** - Shop email/phone already exists

```json
{
    "success": false,
    "message": "Shop email already registered"
}
```

#### Tests

```javascript
pm.test("Shop registration status", function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});

pm.test("OTP sent successfully", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.otp_sent).to.equal(true);
});

pm.test("Shop ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shop_id).to.exist;
    pm.environment.set("SHOP_ID", jsonData.data.shop_id);
});

pm.test("Status is EMAIL_PENDING", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.status).to.equal("EMAIL_PENDING");
});
```

---

### 2️⃣ Check Shop Availability

**Verify if shop email, phone, or trade license is available.**

#### Request

```
POST {{BASE_URL}}/shop/check-availability
Content-Type: application/json
```

```json
{
    "shop_email": "shop@example.com",
    "shop_phone": "01711111111",
    "trade_license_no": "TR123456"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "data": {
        "available": {
            "shop_email": true,
            "shop_phone": false,
            "trade_license_no": true
        }
    }
}
```

#### Tests

```javascript
pm.test("Availability check status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Available object exists", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.available).to.exist;
    pm.expect(jsonData.data.available).to.be.an("object");
});
```

---

### 3️⃣ Shop Login (Step 1)

**Initiate shop authentication with 2FA.**

#### Request

```
POST {{BASE_URL}}/shop/login
Content-Type: application/json
```

```json
{
    "identifier": "shop@example.com",
    "password": "ShopPassword@123",
    "device_info": {
        "device_id": "shop-device-001",
        "device_name": "Shop POS Terminal",
        "device_type": "DESKTOP"
    }
}
```

#### Parameters

| Field                     | Type   | Required | Notes                      |
| ------------------------- | ------ | -------- | -------------------------- |
| `identifier`              | string | Yes      | Shop email or phone        |
| `password`                | string | Yes      | Shop password              |
| `device_info.device_id`   | string | No       | Unique device identifier   |
| `device_info.device_name` | string | No       | Human-readable device name |
| `device_info.device_type` | string | No       | DESKTOP, MOBILE, TABLET    |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "2FA code sent to your email",
    "data": {
        "otp_sent": true,
        "shop_id": "550e8400-e29b-41d4-a716-446655440000",
        "identifier": "shop@example.com",
        "expires_in": 300
    }
}
```

#### Error Responses

**401 Unauthorized** - Invalid credentials

```json
{
    "success": false,
    "message": "Invalid email or password"
}
```

**403 Forbidden** - Shop not approved

```json
{
    "success": false,
    "message": "Your shop is not approved yet. Please wait for admin approval"
}
```

**429 Too Many Requests** - Rate limited

```json
{
    "success": false,
    "message": "Too many login attempts. Try again in 60 seconds"
}
```

#### Tests

```javascript
pm.test("Login response status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("OTP sent successfully", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.otp_sent).to.equal(true);
});

pm.test("Shop ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shop_id).to.exist;
    pm.environment.set("SHOP_ID", jsonData.data.shop_id);
});

pm.test("OTP expires in 5 minutes", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.expires_in).to.equal(300);
});
```

---

### 4️⃣ Verify OTP (Step 2)

**Complete shop login with OTP code.**

#### Request

```
POST {{BASE_URL}}/shop/verify-otp
Content-Type: application/json
```

```json
{
    "identifier": "shop@example.com",
    "otp_code": "123456",
    "purpose": "LOGIN"
}
```

#### Parameters

| Field        | Type   | Required | Notes                 |
| ------------ | ------ | -------- | --------------------- |
| `identifier` | string | Yes      | Shop email/phone      |
| `otp_code`   | string | Yes      | 6-digit OTP           |
| `purpose`    | string | Yes      | LOGIN or REGISTRATION |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "shop": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "shop_name": "My General Store",
            "shop_email": "shop@example.com",
            "shop_phone": "01711111111",
            "status": "ACTIVE",
            "owner_username": "johndoe123",
            "created_at": "2024-01-10T08:00:00Z"
        },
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
    pm.environment.set("SHOP_TOKEN", jsonData.data.access_token);
});

pm.test("Refresh token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.refresh_token).to.exist;
    pm.environment.set("SHOP_REFRESH_TOKEN", jsonData.data.refresh_token);
});

pm.test("Shop data valid", function () {
    const jsonData = pm.response.json();
    const shop = jsonData.data.shop;
    pm.expect(shop.id).to.exist;
    pm.expect(shop.shop_name).to.be.a("string");
    pm.expect(shop.status).to.equal("ACTIVE");
});
```

---

### 5️⃣ Resend OTP

**Request new OTP code.**

#### Request

```
POST {{BASE_URL}}/shop/resend-otp
Content-Type: application/json
```

```json
{
    "identifier": "shop@example.com",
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
        "sent_to": "sho***@example.com",
        "expires_in": 300,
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

### 6️⃣ Forgot Password

**Initiate password reset process.**

#### Request

```
POST {{BASE_URL}}/shop/forgot-password
Content-Type: application/json
```

```json
{
    "identifier": "shop@example.com",
    "channel": "EMAIL"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset code sent to your email",
    "data": {
        "sent": true,
        "reset_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "sent_to": "sho***@example.com",
        "expires_in": 1800
    }
}
```

#### Tests

```javascript
pm.test("Forgot password response", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Reset token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.reset_token).to.exist;
    pm.environment.set("SHOP_RESET_TOKEN", jsonData.data.reset_token);
});
```

---

### 7️⃣ Reset Password

**Complete password reset with OTP.**

#### Request

```
POST {{BASE_URL}}/shop/reset-password
Content-Type: application/json
```

```json
{
    "identifier": "shop@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "otp_code": "123456",
    "new_password": "NewShopPassword@456"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset successfully"
}
```

#### Tests

```javascript
pm.test("Password reset successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});
```

---

### 8️⃣ Refresh Token

**Get new access token using refresh token.**

#### Request

```
POST {{BASE_URL}}/shop/refresh-token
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
    pm.environment.set("SHOP_TOKEN", jsonData.data.access_token);
});
```

---

### 9️⃣ Get Shop Profile (Protected)

**Retrieve complete shop profile. Requires authentication.**

#### Request

```
GET {{BASE_URL}}/shop/profile
Authorization: Bearer {{SHOP_TOKEN}}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop profile retrieved successfully",
    "data": {
        "shop": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "shop_name": "My General Store",
            "shop_email": "shop@example.com",
            "shop_phone": "01711111111",
            "status": "ACTIVE",
            "shop_type": {
                "id": 1,
                "name": "General Store"
            },
            "owner": {
                "id": "user-uuid",
                "username": "johndoe123",
                "first_name": "John",
                "last_name": "Doe"
            },
            "location": {
                "division": "Dhaka",
                "district": "Dhaka",
                "thana": "Dhanmondi",
                "detailed_address": "Shop Area"
            },
            "tin_number": "12345678",
            "trade_license_no": "TR123456",
            "logo_url": "/uploads/shops/shop-logo.png",
            "tier": "SILVER",
            "credit_limit": 500000,
            "verification": {
                "email_verified": true,
                "documents_verified": true,
                "kyc_verified": true
            },
            "stats": {
                "total_customers": 150,
                "active_dues": 25,
                "total_dues_issued": 450,
                "total_amount_issued": 2500000
            },
            "created_at": "2024-01-10T08:00:00Z",
            "updated_at": "2024-01-17T10:30:00Z"
        }
    }
}
```

#### Tests

```javascript
pm.test("Get profile status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Shop profile structure", function () {
    const jsonData = pm.response.json();
    const shop = jsonData.data.shop;
    pm.expect(shop.id).to.exist;
    pm.expect(shop.shop_name).to.be.a("string");
    pm.expect(shop.status).to.equal("ACTIVE");
    pm.expect(shop.owner).to.be.an("object");
    pm.expect(shop.location).to.be.an("object");
});

pm.test("Shop statistics present", function () {
    const jsonData = pm.response.json();
    const stats = jsonData.data.shop.stats;
    pm.expect(stats.total_customers).to.be.a("number");
    pm.expect(stats.active_dues).to.be.a("number");
});
```

---

### 🔟 Update Shop Profile (Protected)

**Update shop name, description, or contact info.**

#### Request

```
PATCH {{BASE_URL}}/shop/profile
Authorization: Bearer {{SHOP_TOKEN}}
Content-Type: application/json
```

```json
{
    "shop_name": "Updated Store Name",
    "description": "New shop description",
    "shop_phone": "01712222222"
}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop profile updated successfully",
    "data": {
        "shop": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "shop_name": "Updated Store Name",
            "shop_phone": "01712222222",
            "description": "New shop description",
            "updated_at": "2024-01-17T10:35:00Z"
        }
    }
}
```

#### Tests

```javascript
pm.test("Profile update successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Shop name updated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.shop.shop_name).to.equal("Updated Store Name");
});
```

---

### 1️⃣1️⃣ Issue Due (Protected)

**Issue a due to a customer.**

#### Request

```
POST {{BASE_URL}}/shop/due/issue
Authorization: Bearer {{SHOP_TOKEN}}
Content-Type: application/json
```

```json
{
    "customer_identifier": "customer@example.com",
    "items": [
        {
            "product_name": "Rice 50kg",
            "quantity": 2,
            "unit_price": 50000,
            "description": "Premium Basmati Rice"
        },
        {
            "product_name": "Oil 5L",
            "quantity": 1,
            "unit_price": 15000,
            "description": "Pure Soybean Oil"
        }
    ],
    "total_amount": 115000,
    "due_date": "2024-02-17",
    "description": "Weekly grocery purchase",
    "notes": "Regular customer - 10% discount applied"
}
```

#### Parameters

| Field                 | Type   | Required | Notes                         |
| --------------------- | ------ | -------- | ----------------------------- |
| `customer_identifier` | string | Yes      | Customer email/phone/username |
| `items`               | array  | Yes      | Array of purchased items      |
| `total_amount`        | number | Yes      | Total due amount              |
| `due_date`            | date   | Yes      | Payment due date (YYYY-MM-DD) |
| `description`         | string | No       | Transaction description       |
| `notes`               | string | No       | Additional notes              |

#### Response (201 Created)

```json
{
    "success": true,
    "message": "Due issued successfully",
    "data": {
        "due": {
            "id": "due-uuid-12345",
            "transaction_id": "trans-uuid-12345",
            "shop_id": "shop-uuid",
            "customer_id": "customer-uuid",
            "customer_name": "Ahmed Ali",
            "total_amount": 115000,
            "status": "PENDING",
            "due_date": "2024-02-17",
            "issued_date": "2024-01-17",
            "items": [
                {
                    "product_name": "Rice 50kg",
                    "quantity": 2,
                    "unit_price": 50000,
                    "total": 100000
                },
                {
                    "product_name": "Oil 5L",
                    "quantity": 1,
                    "unit_price": 15000,
                    "total": 15000
                }
            ],
            "created_at": "2024-01-17T10:40:00Z"
        }
    }
}
```

#### Error Responses

**404 Not Found** - Customer not found

```json
{
    "success": false,
    "message": "Customer not found"
}
```

**400 Bad Request** - Customer credit limit exceeded

```json
{
    "success": false,
    "message": "Customer credit limit exceeded. Cannot issue more due."
}
```

#### Tests

```javascript
pm.test("Due issued status", function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});

pm.test("Due ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.id).to.exist;
    pm.environment.set("DUE_ID", jsonData.data.due.id);
});

pm.test("Due status is PENDING", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.status).to.equal("PENDING");
});

pm.test("Amount matches request", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.total_amount).to.equal(115000);
});

pm.test("Items array populated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.items).to.be.an("array");
    pm.expect(jsonData.data.due.items.length).to.equal(2);
});
```

---

### 1️⃣2️⃣ Get Customer Due (Protected)

**Retrieve specific customer's due details.**

#### Request

```
GET {{BASE_URL}}/shop/due/{{CUSTOMER_ID}}
Authorization: Bearer {{SHOP_TOKEN}}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Customer due retrieved successfully",
    "data": {
        "customer": {
            "id": "customer-uuid",
            "name": "Ahmed Ali",
            "email": "customer@example.com",
            "phone": "01800000000"
        },
        "dues": [
            {
                "id": "due-uuid-12345",
                "amount": 115000,
                "status": "PENDING",
                "issued_date": "2024-01-17",
                "due_date": "2024-02-17",
                "days_remaining": 31,
                "is_overdue": false
            },
            {
                "id": "due-uuid-12346",
                "amount": 50000,
                "status": "PARTIALLY_PAID",
                "issued_date": "2024-01-10",
                "due_date": "2024-02-10",
                "remaining_amount": 30000,
                "paid_amount": 20000
            }
        ],
        "summary": {
            "total_dues": 2,
            "total_pending": 145000,
            "overdue_amount": 0,
            "credit_used": 145000,
            "credit_limit": 500000,
            "credit_available": 355000
        }
    }
}
```

#### Tests

```javascript
pm.test("Get customer due status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Customer information present", function () {
    const jsonData = pm.response.json();
    const customer = jsonData.data.customer;
    pm.expect(customer.id).to.exist;
    pm.expect(customer.name).to.be.a("string");
});

pm.test("Dues array populated", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.dues).to.be.an("array");
});

pm.test("Summary statistics correct", function () {
    const jsonData = pm.response.json();
    const summary = jsonData.data.summary;
    pm.expect(summary.total_dues).to.be.a("number");
    pm.expect(summary.credit_used).to.be.a("number");
    pm.expect(summary.credit_limit).to.be.a("number");
});
```

---

### 1️⃣3️⃣ Mark Due as Paid (Protected)

**Record payment for a due.**

#### Request

```
POST {{BASE_URL}}/shop/due/{{DUE_ID}}/mark-paid
Authorization: Bearer {{SHOP_TOKEN}}
Content-Type: application/json
```

```json
{
    "paid_amount": 115000,
    "payment_date": "2024-01-20",
    "payment_method": "CASH",
    "reference_number": "PAY-001-2024",
    "notes": "Paid in full"
}
```

#### Parameters

| Field              | Type   | Required | Notes                                      |
| ------------------ | ------ | -------- | ------------------------------------------ |
| `paid_amount`      | number | Yes      | Amount paid                                |
| `payment_date`     | date   | No       | Date of payment                            |
| `payment_method`   | string | No       | CASH, CHECK, BANK_TRANSFER, MOBILE_BANKING |
| `reference_number` | string | No       | Payment reference/receipt number           |
| `notes`            | string | No       | Additional notes                           |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Payment recorded successfully",
    "data": {
        "due": {
            "id": "due-uuid-12345",
            "status": "PAID",
            "total_amount": 115000,
            "paid_amount": 115000,
            "remaining_amount": 0,
            "paid_date": "2024-01-20",
            "payment_history": [
                {
                    "date": "2024-01-20",
                    "amount": 115000,
                    "method": "CASH",
                    "reference": "PAY-001-2024"
                }
            ]
        }
    }
}
```

#### Tests

```javascript
pm.test("Payment mark successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Due status updated to PAID", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.status).to.equal("PAID");
});

pm.test("Remaining amount is zero", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.due.remaining_amount).to.equal(0);
});
```

---

### 1️⃣4️⃣ Get Shop Due Summary (Protected)

**Get overall shop dues statistics and summary.**

#### Request

```
GET {{BASE_URL}}/shop/due/summary?status=all&limit=50&page=1
Authorization: Bearer {{SHOP_TOKEN}}
```

#### Query Parameters

| Parameter    | Type   | Default  | Options                                     |
| ------------ | ------ | -------- | ------------------------------------------- |
| `status`     | string | all      | pending, partially_paid, paid, overdue, all |
| `limit`      | number | 20       | 1-100                                       |
| `page`       | number | 1        | 1+                                          |
| `sort_by`    | string | due_date | due_date, amount, issued_date               |
| `sort_order` | string | asc      | asc, desc                                   |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Shop due summary retrieved",
    "data": {
        "summary": {
            "total_dues_issued": 450,
            "active_dues": 25,
            "total_amount_pending": 2500000,
            "total_amount_overdue": 150000,
            "total_customers": 150,
            "average_due_amount": 100000,
            "collection_rate": 85.5
        },
        "status_breakdown": {
            "pending": {
                "count": 15,
                "total_amount": 1500000
            },
            "partially_paid": {
                "count": 8,
                "total_amount": 800000
            },
            "overdue": {
                "count": 2,
                "total_amount": 150000
            },
            "paid": {
                "count": 425,
                "total_amount": 42500000
            }
        },
        "recent_dues": [
            {
                "id": "due-uuid-1",
                "customer_name": "Ahmed Ali",
                "amount": 115000,
                "status": "PENDING",
                "issued_date": "2024-01-17",
                "due_date": "2024-02-17"
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 50,
            "total": 450,
            "pages": 9
        }
    }
}
```

#### Tests

```javascript
pm.test("Summary retrieval status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Summary statistics present", function () {
    const jsonData = pm.response.json();
    const summary = jsonData.data.summary;
    pm.expect(summary.total_dues_issued).to.be.a("number");
    pm.expect(summary.active_dues).to.be.a("number");
    pm.expect(summary.collection_rate).to.be.a("number");
});

pm.test("Status breakdown available", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.status_breakdown).to.be.an("object");
    pm.expect(jsonData.data.status_breakdown.pending).to.exist;
    pm.expect(jsonData.data.status_breakdown.paid).to.exist;
});
```

---

### 1️⃣5️⃣ Change Password (Protected)

**Change shop account password.**

#### Request

```
POST {{BASE_URL}}/shop/change-password
Authorization: Bearer {{SHOP_TOKEN}}
Content-Type: application/json
```

```json
{
    "current_password": "ShopPassword@123",
    "new_password": "NewShopPassword@456"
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
```

---

### 1️⃣6️⃣ Logout (Protected)

**Logout and invalidate session.**

#### Request

```
POST {{BASE_URL}}/shop/logout
Authorization: Bearer {{SHOP_TOKEN}}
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

pm.test("Clear tokens after logout", function () {
    pm.environment.unset("SHOP_TOKEN");
    pm.environment.unset("SHOP_REFRESH_TOKEN");
});
```

---

## ✅ TESTING CHECKLIST

### Phase 1: Registration & Setup

- [ ] Check Availability - Verify availability of shop details
- [ ] Shop Registration - Register with documents
- [ ] Verify OTP - Complete registration

### Phase 2: Authentication

- [ ] Shop Login - Credentials accepted, OTP sent
- [ ] Resend OTP - Works with rate limiting
- [ ] Verify OTP - OTP accepted, tokens received
- [ ] Refresh Token - New access token generated

### Phase 3: Password Management

- [ ] Forgot Password - Reset code sent
- [ ] Reset Password - Password changed with OTP

### Phase 4: Profile Management

- [ ] Get Profile - Shop details retrieved
- [ ] Update Profile - Profile updated successfully

### Phase 5: Due Management

- [ ] Issue Due - Due created for customer
- [ ] Get Customer Due - Customer dues retrieved
- [ ] Mark Due Paid - Payment recorded
- [ ] Get Due Summary - Statistics retrieved

### Phase 6: Account Management

- [ ] Change Password - Password updated
- [ ] Logout - Session terminated

### Phase 7: Error Handling

- [ ] 401 Unauthorized - Invalid tokens rejected
- [ ] 400 Bad Request - Invalid data rejected
- [ ] 429 Rate Limited - Too many attempts blocked
- [ ] 404 Not Found - Customer not found error

---

## 🔒 SECURITY NOTES

✅ **Security Features:**

- 2FA on all logins
- OTP: 5-minute expiry
- Strict rate limiting
- Password requirements enforced
- Access token: 24 hours
- HTTPS required in production

⚠️ **Best Practices:**

- Store tokens securely
- Never expose tokens in logs
- Refresh before expiry
- Revoke on logout
- Monitor failed attempts

---

## 📊 POSTMAN ENVIRONMENT

### Required Variables

```
SHOP_TOKEN = (populated after login)
SHOP_REFRESH_TOKEN = (populated after login)
SHOP_ID = (populated after login)
CUSTOMER_ID = (populated from customer data)
DUE_ID = (populated after issuing due)
```

---

**Version:** 1.0  
**Status:** ✅ Ready for Testing  
**Last Updated:** January 17, 2026✅ **Security Features:**

- 2FA on all logins
- OTP: 5-minute expiry
- Strict rate limiting
- Password requirements enforced
- Access token: 24 hours
- HTTPS required in production

⚠️ **Best Practices:**

- Store tokens securely
- Never expose tokens in logs
- Refresh before expiry
- Revoke on logout
- Monitor failed attempts

---


### Required Variables

```
SHOP_TOKEN = (populated after login)
SHOP_REFRESH_TOKEN = (populated after login)
SHOP_ID = (populated after login)
CUSTOMER_ID = (populated from customer data)
DUE_ID = (populated after issuing due)
```

---

**Version:** 1.0  
**Status:** ✅ Ready for Testing  
**Last Updated:** January 17, 2026
