# BANK MODULE - Authentication & Management

**Status:** ✅ READY FOR TESTING  
**Total Endpoints:** 9  
**Base URL:** `{{BASE_URL}}/bank`  
**Default Timeout:** 30 seconds

---

## 📋 OVERVIEW

Bank module for Sohojogi partner banks to manage their integration with the platform.

**Rate Limiting:**

- Login: 5 attempts/minute
- OTP: 5 attempts/minute (Strict)
- General: 100 requests/hour

**Authentication:**

- Access Token: 24 hours
- Refresh Token: 30 days
- OTP Expiry: 2 minutes (Strictest)

---

## 🔑 AUTHENTICATION FLOW

### Bank Login (2-Step Process)

**Step 1:** POST /login → Get OTP  
**Step 2:** POST /verify-otp → Get Access Token

### Token Usage

```
Header: Authorization: Bearer {{BANK_TOKEN}}
```

---

## 📚 ENDPOINTS

### 1️⃣ Bank Login (Step 1)

**Initiates bank authentication with 2FA.**

#### Request

```
POST {{BASE_URL}}/bank/login
Content-Type: application/json
```

```json
{
    "identifier": "bank@partner.com",
    "password": "BankPassword@123",
    "device_info": {
        "device_id": "bank-device-001",
        "device_name": "Bank Portal - Desktop",
        "device_type": "DESKTOP"
    }
}
```

#### Parameters

| Field                     | Type   | Required | Notes                      |
| ------------------------- | ------ | -------- | -------------------------- |
| `identifier`              | string | Yes      | Email of bank account      |
| `password`                | string | Yes      | Bank account password      |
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
        "bank_id": "550e8400-e29b-41d4-a716-446655440000",
        "identifier": "bank@partner.com",
        "expires_in": 120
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
        "identifier": "Email is required",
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

**429 Too Many Requests** - Rate limited

```json
{
    "success": false,
    "message": "Too many login attempts. Try again in 60 seconds"
}
```

#### Pre-request Script

```javascript
// Set timestamp
pm.environment.set("request_timestamp", new Date().getTime());

// Clear old tokens if needed
if (pm.environment.get("BANK_TOKEN_EXPIRED")) {
    pm.environment.unset("BANK_TOKEN");
}
```

#### Tests

```javascript
pm.test("Login response status", function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});

pm.test("OTP sent successfully", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.otp_sent).to.equal(true);
});

pm.test("Bank ID returned", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.bank_id).to.exist;
    pm.environment.set("BANK_ID", jsonData.data.bank_id);
});

pm.test("OTP expires in correct time", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.expires_in).to.equal(120);
});
```

---

### 2️⃣ Verify OTP (Step 2)

**Complete login with OTP code sent to email.**

#### Request

```
POST {{BASE_URL}}/bank/verify-otp
Content-Type: application/json
```

```json
{
    "identifier": "bank@partner.com",
    "otp_code": "123456",
    "purpose": "LOGIN"
}
```

#### Parameters

| Field        | Type   | Required | Notes                 |
| ------------ | ------ | -------- | --------------------- |
| `identifier` | string | Yes      | Bank email            |
| `otp_code`   | string | Yes      | 6-digit OTP           |
| `purpose`    | string | Yes      | LOGIN or REGISTRATION |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2MjQyNDY1MTgsImV4cCI6MTYyNDMzMjkxOH0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ",
        "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2MjQyNDY1MTgsImV4cCI6MTYyNzA2OTExOH0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ",
        "bank": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "bank_name": "Partner Bank Ltd.",
            "bank_code": "PB001",
            "bank_email": "bank@partner.com",
            "bank_phone": "02-1234567",
            "status": "ACTIVE",
            "created_at": "2024-01-10T08:00:00Z"
        },
        "token_expires_in": 86400,
        "refresh_expires_in": 2592000
    }
}
```

#### Error Responses

**400 Bad Request** - Invalid OTP

```json
{
    "success": false,
    "message": "Invalid OTP code"
}
```

**401 Unauthorized** - OTP expired

```json
{
    "success": false,
    "message": "OTP has expired. Request a new one"
}
```

**429 Too Many Requests** - Too many OTP attempts

```json
{
    "success": false,
    "message": "Too many OTP verification attempts. Try again in 15 minutes"
}
```

#### Pre-request Script

```javascript
// Validate OTP format
const otp = pm.environment.get("test_otp");
if (otp && !/^\d{6}$/.test(otp)) {
    console.error("Invalid OTP format. Must be 6 digits");
}
```

#### Tests

```javascript
pm.test("Verify OTP status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Access token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.access_token).to.exist;
    pm.expect(jsonData.data.access_token).to.be.a("string");
    pm.expect(jsonData.data.access_token.length).to.be.greaterThan(0);
    // Save token
    pm.environment.set("BANK_TOKEN", jsonData.data.access_token);
});

pm.test("Refresh token received", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.refresh_token).to.exist;
    pm.environment.set("BANK_REFRESH_TOKEN", jsonData.data.refresh_token);
});

pm.test("Bank data structure valid", function () {
    const jsonData = pm.response.json();
    const bank = jsonData.data.bank;
    pm.expect(bank.id).to.exist;
    pm.expect(bank.bank_name).to.be.a("string");
    pm.expect(bank.status).to.equal("ACTIVE");
});

pm.test("Token expiry times valid", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.token_expires_in).to.equal(86400); // 24 hours
    pm.expect(jsonData.data.refresh_expires_in).to.equal(2592000); // 30 days
});
```

---

### 3️⃣ Resend OTP

**Request new OTP code if previous one expired.**

#### Request

```
POST {{BASE_URL}}/bank/resend-otp
Content-Type: application/json
```

```json
{
    "identifier": "bank@partner.com",
    "purpose": "LOGIN",
    "channel": "EMAIL"
}
```

#### Parameters

| Field        | Type   | Required | Notes                  |
| ------------ | ------ | -------- | ---------------------- |
| `identifier` | string | Yes      | Bank email             |
| `purpose`    | string | Yes      | LOGIN or REGISTRATION  |
| `channel`    | string | No       | EMAIL (default) or SMS |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP resent successfully",
    "data": {
        "sent": true,
        "channel": "EMAIL",
        "sent_to": "ban***@partner.com",
        "expires_in": 120,
        "retry_after": 0
    }
}
```

#### Error Responses

**429 Too Many Requests** - Rate limited

```json
{
    "success": false,
    "message": "Too many OTP requests. Please wait before requesting again",
    "data": {
        "retry_after": 45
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

pm.test("Expiry time correct", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.expires_in).to.equal(120);
});
```

---

### 4️⃣ Forgot Password

**Initiate password reset process via email.**

#### Request

```
POST {{BASE_URL}}/bank/forgot-password
Content-Type: application/json
```

```json
{
    "identifier": "bank@partner.com",
    "channel": "EMAIL"
}
```

#### Parameters

| Field        | Type   | Required | Notes                  |
| ------------ | ------ | -------- | ---------------------- |
| `identifier` | string | Yes      | Bank email             |
| `channel`    | string | No       | EMAIL (default) or SMS |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset code sent to your email",
    "data": {
        "sent": true,
        "reset_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "sent_to": "ban***@partner.com",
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
    pm.environment.set("BANK_RESET_TOKEN", jsonData.data.reset_token);
});
```

---

### 5️⃣ Reset Password

**Complete password reset with OTP verification.**

#### Request

```
POST {{BASE_URL}}/bank/reset-password
Content-Type: application/json
```

```json
{
    "identifier": "bank@partner.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "otp_code": "123456",
    "new_password": "NewBankPassword@456"
}
```

#### Parameters

| Field          | Type   | Required | Notes                                                             |
| -------------- | ------ | -------- | ----------------------------------------------------------------- |
| `identifier`   | string | Yes      | Bank email                                                        |
| `token`        | string | Yes      | Token from forgot-password response                               |
| `otp_code`     | string | Yes      | 6-digit OTP from email                                            |
| `new_password` | string | Yes      | New password (min 8 chars, uppercase, lowercase, number, special) |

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

pm.test("Confirmation message", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("Password reset successfully");
});
```

---

### 6️⃣ Refresh Token

**Get new access token using refresh token.**

#### Request

```
POST {{BASE_URL}}/bank/refresh-token
Content-Type: application/json
```

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2MjQyNDY1MTgsImV4cCI6MTYyNzA2OTExOH0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ"
}
```

#### Parameters

| Field           | Type   | Required | Notes                          |
| --------------- | ------ | -------- | ------------------------------ |
| `refresh_token` | string | Yes      | Valid refresh token from login |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Token refreshed successfully",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE2MjQyNDY1MTgsImV4cCI6MTYyNDMzMjkxOH0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ",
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
    pm.environment.set("BANK_TOKEN", jsonData.data.access_token);
});

pm.test("Token type is Bearer", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.token_type).to.equal("Bearer");
});
```

---

### 7️⃣ Get Bank Profile (Protected)

**Retrieve current bank profile. Requires authentication.**

#### Request

```
GET {{BASE_URL}}/bank/profile
Authorization: Bearer {{BANK_TOKEN}}
```

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Bank profile retrieved successfully",
    "data": {
        "bank": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "bank_name": "Partner Bank Ltd.",
            "bank_code": "PB001",
            "bank_email": "bank@partner.com",
            "bank_phone": "02-1234567",
            "website": "www.partnerbank.com",
            "logo_url": "/uploads/banks/pb001-logo.png",
            "description": "Leading partner bank for Sohojogi",
            "status": "ACTIVE",
            "verified": true,
            "loan_config": {
                "min_loan_amount": 10000,
                "max_loan_amount": 5000000,
                "interest_rate": 12.5,
                "processing_fee": 500,
                "late_payment_fee": 100,
                "min_credit_score": 300
            },
            "created_at": "2024-01-10T08:00:00Z",
            "updated_at": "2024-01-17T10:30:00Z"
        }
    }
}
```

#### Error Responses

**401 Unauthorized** - Invalid token

```json
{
    "success": false,
    "message": "Unauthorized. Invalid or expired token"
}
```

#### Pre-request Script

```javascript
// Ensure token exists
if (!pm.environment.get("BANK_TOKEN")) {
    console.error("Bank token not found. Please login first.");
}

// Add authorization header
pm.request.headers.add({
    key: "Authorization",
    value: "Bearer " + pm.environment.get("BANK_TOKEN"),
});
```

#### Tests

```javascript
pm.test("Get profile status", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Bank details structure", function () {
    const jsonData = pm.response.json();
    const bank = jsonData.data.bank;
    pm.expect(bank.id).to.exist;
    pm.expect(bank.bank_name).to.be.a("string");
    pm.expect(bank.bank_email).to.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
});

pm.test("Loan configuration present", function () {
    const jsonData = pm.response.json();
    const config = jsonData.data.bank.loan_config;
    pm.expect(config.min_loan_amount).to.be.a("number");
    pm.expect(config.interest_rate).to.be.a("number");
});
```

---

### 8️⃣ Change Password (Protected)

**Change bank account password. Requires authentication.**

#### Request

```
POST {{BASE_URL}}/bank/change-password
Authorization: Bearer {{BANK_TOKEN}}
Content-Type: application/json
```

```json
{
    "current_password": "BankPassword@123",
    "new_password": "NewBankPassword@456"
}
```

#### Parameters

| Field              | Type   | Required | Notes                                    |
| ------------------ | ------ | -------- | ---------------------------------------- |
| `current_password` | string | Yes      | Current password for verification        |
| `new_password`     | string | Yes      | New password (min 8 chars, requirements) |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Password changed successfully"
}
```

#### Error Responses

**400 Bad Request** - Current password incorrect

```json
{
    "success": false,
    "message": "Current password is incorrect"
}
```

**422 Unprocessable Entity** - Password doesn't meet requirements

```json
{
    "success": false,
    "message": "Password must contain uppercase, lowercase, number, and special character",
    "errors": {
        "new_password": "Password requirements not met"
    }
}
```

#### Tests

```javascript
pm.test("Change password response", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Success message", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("Password changed successfully");
});
```

---

### 9️⃣ Logout (Protected)

**Logout and invalidate current session. Requires authentication.**

#### Request

```
POST {{BASE_URL}}/bank/logout
Authorization: Bearer {{BANK_TOKEN}}
Content-Type: application/json
```

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Parameters

| Field           | Type   | Required | Notes               |
| --------------- | ------ | -------- | ------------------- |
| `refresh_token` | string | Yes      | Token to invalidate |

#### Response (200 OK)

```json
{
    "success": true,
    "message": "Logged out successfully"
}
```

#### Pre-request Script

```javascript
// Prepare logout
pm.environment.set("pre_logout_token", pm.environment.get("BANK_TOKEN"));
```

#### Tests

```javascript
pm.test("Logout successful", function () {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Tokens should be cleared", function () {
    // Clear environment tokens after logout
    pm.environment.unset("BANK_TOKEN");
    pm.environment.unset("BANK_REFRESH_TOKEN");
});

pm.test("Confirmation message", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("Logged out successfully");
});
```

---

## ✅ TESTING CHECKLIST

### Phase 1: Authentication

- [ ] Bank Login - Credentials accepted, OTP sent
- [ ] Resend OTP - Works with rate limiting
- [ ] Verify OTP - OTP code accepted, tokens received
- [ ] Refresh Token - New access token generated

### Phase 2: Password Management

- [ ] Forgot Password - Reset code sent to email
- [ ] Reset Password - Password changed with OTP

### Phase 3: Account

- [ ] Get Profile - Bank details retrieved with loan config
- [ ] Change Password - Password updated successfully

### Phase 4: Session Management

- [ ] Logout - Session terminated, tokens invalid
- [ ] Token Expiry - Tokens expire at correct times
- [ ] Rate Limiting - Login/OTP attempts limited

### Phase 5: Error Handling

- [ ] 401 Unauthorized - Invalid tokens rejected
- [ ] 400 Bad Request - Invalid data rejected
- [ ] 429 Rate Limited - Too many attempts blocked
- [ ] 422 Validation - Password requirements enforced

---

## 🔒 SECURITY NOTES

✅ **Security Features:**

- 2FA (Two-Factor Authentication) on all logins
- OTP sent via email (2-minute expiry)
- Strict rate limiting (5 requests/minute for login)
- Password must include uppercase, lowercase, number, special char
- Access token: 24 hours
- Refresh token: 30 days
- HTTPS required in production

⚠️ **Best Practices:**

- Store tokens securely (HttpOnly cookies recommended)
- Never expose tokens in logs or frontend
- Refresh token before expiry
- Revoke tokens on logout
- Device tracking for security audit
- Monitor failed login attempts

---

## 📊 POSTMAN ENVIRONMENT SETUP

### Required Variables

```
BANK_TOKEN = (empty - populated after login)
BANK_REFRESH_TOKEN = (empty - populated after login)
BANK_ID = (empty - populated after login)
BANK_RESET_TOKEN = (empty - populated after forgot-password)
```

### Global Pre-request Script

```javascript
// Add to collection pre-request script
if (
    pm.request.url.toString().includes("/bank/") &&
    !pm.request.url.toString().includes("/login") &&
    !pm.request.url.toString().includes("/verify-otp") &&
    !pm.request.url.toString().includes("/resend-otp") &&
    !pm.request.url.toString().includes("/forgot-password") &&
    !pm.request.url.toString().includes("/reset-password") &&
    !pm.request.url.toString().includes("/refresh-token")
) {
    // This is a protected route
    const token = pm.environment.get("BANK_TOKEN");
    if (!token) {
        console.error("Bank token required for this endpoint");
    }
}
```

---

## 🎯 TESTING ORDER

**Recommended Order for Complete Flow:**

1. **Login** → Sends OTP
2. **Verify OTP** → Get tokens (save BANK_TOKEN, BANK_REFRESH_TOKEN)
3. **Get Profile** → Verify bank data
4. **Change Password** → Update password
5. **Logout** → Invalidate tokens

**Alternative Flows:**

- **Forgot Password Flow:** Forgot Password → Reset Password → Login → Verify OTP
- **Token Refresh Flow:** Login → Verify OTP → Wait/Simulate Expiry → Refresh Token

---

## 📝 SAMPLE TEST DATA

```json
{
    "bank_login": {
        "email": "bank@partner.com",
        "password": "BankPassword@123"
    },
    "bank_profile": {
        "bank_name": "Partner Bank Ltd.",
        "bank_code": "PB001",
        "interest_rate": 12.5,
        "max_loan": 5000000
    }
}
```

---

## 🔗 RELATED DOCUMENTATION

- See **INDEX.md** for complete navigation
- See **00_POSTMAN_SETUP_GUIDE.md** for environment setup
- See **API_TESTING.md** for general API testing
- See **SECURITY_API_TESTING.md** for security scenarios

---

**Version:** 1.0  
**Status:** ✅ Ready for Testing  
**Last Updated:** January 17, 2026
