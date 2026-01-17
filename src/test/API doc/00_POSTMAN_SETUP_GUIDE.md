# POSTMAN TESTING GUIDE - COMPLETE SETUP

This guide will help you setup Postman to test all Sohojogi API endpoints efficiently.

---

## TABLE OF CONTENTS

1. [Environment Setup](#environment-setup)
2. [Collection Structure](#collection-structure)
3. [Authentication Workflow](#authentication-workflow)
4. [Testing Checklist](#testing-checklist)
5. [Common Issues & Solutions](#common-issues--solutions)

---

## ENVIRONMENT SETUP

### Create Postman Environment

1. **Open Postman** → Click "Environments" → Create New
2. **Name:** `Sohojogi Development`
3. **Add Variables:**

```
Variable Name                | Initial Value                      | Current Value
-----------------------------|-------------------------------------|-------------------------
BASE_URL                      | http://localhost:3000/api/v1       | http://localhost:3000/api/v1
API_KEY                       | your-api-key-here                 | your-api-key-here

--- USER TOKENS ---
USER_TOKEN                    | (will be set after login)         | (will be set after login)
USER_REFRESH_TOKEN            | (will be set after login)         | (will be set after login)
USER_ID                       | (will be set after login)         | (will be set after login)

--- SHOP TOKENS ---
SHOP_TOKEN                    | (will be set after login)         | (will be set after login)
SHOP_REFRESH_TOKEN            | (will be set after login)         | (will be set after login)
SHOP_ID                       | (will be set after login)         | (will be set after login)

--- ADMIN TOKENS ---
ADMIN_TOKEN                   | (will be set after login)         | (will be set after login)
ADMIN_REFRESH_TOKEN           | (will be set after login)         | (will be set after login)
ADMIN_ID                      | (will be set after login)         | (will be set after login)

--- TEST DATA ---
TEST_EMAIL                    | test.user@example.com             | test.user@example.com
TEST_PHONE                    | +880123456789                     | +880123456789
TEST_NID                      | 123456789                         | 123456789
TIMESTAMP                     | (auto-generated)                  | (auto-generated)
```

---

## COLLECTION STRUCTURE

### Folder Organization

```
Sohojogi Backend API
├── 1. AUTH - USER
│   ├── Register User
│   ├── Check Availability
│   ├── Login
│   ├── Verify OTP
│   ├── Resend OTP
│   ├── Refresh Token
│   ├── Forgot Password
│   ├── Reset Password
│   ├── Logout
│   └── Change Password
│
├── 2. AUTH - SHOP
│   ├── Register Shop
│   ├── Login Shop
│   └── Logout Shop
│
├── 3. AUTH - ADMIN
│   ├── Login Admin
│   └── Logout Admin
│
├── 4. USER - PROFILE
│   ├── Get Profile
│   ├── Update Profile
│   ├── Update Username
│   ├── Change Email
│   ├── Change Phone
│   └── Update Address
│
├── 5. USER - CREDIT SCORE
│   ├── Get Score
│   ├── Get Score Breakdown
│   ├── Get History
│   └── Get Tier Benefits
│
├── 6. USER - TRANSACTIONS
│   ├── Get All Transactions
│   ├── Get Transaction Details
│   ├── Make Payment
│   ├── Get Summary
│   └── Get Statement
│
├── 7. SHOP - PROFILE
│   ├── Get Profile
│   ├── Update Profile
│   └── Get Tier
│
├── 8. SHOP - DUE MANAGEMENT
│   ├── Issue Due
│   ├── Get Due
│   ├── Mark as Paid
│   ├── Request Extension
│   └── Get Summary
│
├── 9. ADMIN - MANAGEMENT
│   ├── Get Users
│   ├── Get Shops
│   ├── Approve Shop
│   ├── Suspend User
│   └── Dashboard Stats
│
├── 10. COMMON - CHAT
│   ├── Get Conversations
│   ├── Get Messages
│   └── Send Message
│
├── 11. COMMON - NOTIFICATIONS
│   ├── Get Notifications
│   ├── Mark as Read
│   └── Update Preferences
│
├── 12. COMMON - FEEDBACK
│   ├── Submit Feedback
│   └── Get Status
│
├── 13. LOCATION
│   ├── Get Divisions
│   ├── Get Districts
│   └── Get Thanas
│
└── 14. UTILITIES
    ├── Pre-request Scripts
    └── Tests & Collections
```

---

## AUTHENTICATION WORKFLOW

### Step 1: User Registration & Login Flow

#### 1.1 Register User

**Request:**

```
POST {{BASE_URL}}/user/register
Content-Type: multipart/form-data

Form Data:
- first_name: John
- last_name: Doe
- email: {{TEST_EMAIL}}
- phone: {{TEST_PHONE}}
- password: TestPass@123
- confirm_password: TestPass@123
- username: johndoe
- date_of_birth: 1990-01-15
- nid_number: {{TEST_NID}}
- nid_front: (file)
- nid_back: (file)
- present_address: {"street":"123 Main","area":"Area","division":"div_id","district":"dist_id","thana":"thana_id","postal_code":"12345"}
- same_as_present: true
- terms_accepted: true
```

**Pre-request Script:**

```javascript
// Generate timestamp
pm.environment.set("TIMESTAMP", new Date().toISOString());
```

**Tests:**

```javascript
pm.test("Registration successful", function () {
    pm.expect(pm.response.code).to.equal(200);
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
    // Save for OTP verification
    pm.environment.set("PENDING_USER_EMAIL", jsonData.data.email);
});
```

#### 1.2 Verify OTP

**Request:**

```
POST {{BASE_URL}}/user/verify-otp
Content-Type: application/json

{
  "email": "{{PENDING_USER_EMAIL}}",
  "otp_code": "123456"
}
```

**Tests:**

```javascript
pm.test("OTP verified successfully", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
    // Save tokens
    pm.environment.set("USER_TOKEN", jsonData.data.access_token);
    pm.environment.set("USER_REFRESH_TOKEN", jsonData.data.refresh_token);
    pm.environment.set("USER_ID", jsonData.data.user.user_id);
});
```

#### 1.3 Login User

**Request:**

```
POST {{BASE_URL}}/user/login
Content-Type: application/json

{
  "identifier": "{{TEST_EMAIL}}",
  "password": "TestPass@123",
  "device_info": {
    "device_name": "Postman",
    "browser": "Chrome",
    "os": "Windows"
  }
}
```

**Tests:**

```javascript
pm.test("Login successful", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
    pm.environment.set("USER_TOKEN", jsonData.data.access_token);
    pm.environment.set("USER_REFRESH_TOKEN", jsonData.data.refresh_token);
    pm.environment.set("USER_ID", jsonData.data.user.user_id);
});
```

### Step 2: Shop Registration & Login Flow

Follow same pattern as user but use `/shop/register` and `/shop/login` endpoints.

### Step 3: Admin Login Flow

Use `/admin/login` endpoint with admin credentials.

---

## GLOBAL PRE-REQUEST SCRIPT

Add this to your collection level pre-request script:

```javascript
// 1. Auto-set Authorization header based on token type
if (pm.environment.get("USER_TOKEN")) {
    pm.request.headers.add({
        key: "Authorization",
        value: "Bearer " + pm.environment.get("USER_TOKEN"),
        disabled: false,
    });
}

// 2. Auto-set timestamp
pm.environment.set("TIMESTAMP", new Date().toISOString());

// 3. Set Content-Type if not already set
if (!pm.request.headers.has("Content-Type") && pm.request.body) {
    pm.request.headers.add({
        key: "Content-Type",
        value: "application/json",
    });
}

// 4. Log request info
console.log(
    `[${new Date().toISOString()}] ${pm.request.method} ${pm.request.url}`,
);
```

---

## GLOBAL TEST SCRIPT

Add this to your collection level tests:

```javascript
// 1. Check response time
pm.test("Response time is less than 2 seconds", function () {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

// 2. Check success flag
pm.test("Response has success flag", function () {
    if (pm.response.code !== 204) {
        // Skip for 204 No Content
        var jsonData = pm.response.json();
        pm.expect(jsonData.success).to.be.a("boolean");
    }
});

// 3. Check for required fields
pm.test("Response has required structure", function () {
    if (pm.response.code !== 204) {
        var jsonData = pm.response.json();
        pm.expect(jsonData).to.have.property("success");
        pm.expect(jsonData).to.have.property("message");
    }
});

// 4. Log response summary
var jsonData = pm.response.json();
console.log(`✓ ${pm.request.method} ${pm.request.url.path.join("/")}`);
console.log(`  Status: ${pm.response.code}`);
if (jsonData.message) {
    console.log(`  Message: ${jsonData.message}`);
}
```

---

## TESTING CHECKLIST

### Phase 1: Authentication (Mandatory)

- [ ] User Registration
- [ ] Email/Phone Verification
- [ ] User Login
- [ ] Token Refresh
- [ ] Logout
- [ ] Password Reset Flow

### Phase 2: User Features

- [ ] Get Profile
- [ ] Update Profile
- [ ] Change Email
- [ ] Change Phone
- [ ] Change Password
- [ ] Get Credit Score
- [ ] Get Transactions
- [ ] Make Payment

### Phase 3: Shop Features

- [ ] Shop Registration
- [ ] Shop Login
- [ ] Get Shop Profile
- [ ] Issue Due
- [ ] Get Customer Due
- [ ] Mark Due as Paid
- [ ] Request Extension

### Phase 4: Admin Features

- [ ] Admin Login
- [ ] Get All Users
- [ ] Get All Shops
- [ ] Verify Shop KYC
- [ ] Suspend User
- [ ] Dashboard Stats

### Phase 5: Common Features

- [ ] Chat - Send Message
- [ ] Chat - Get Messages
- [ ] Notifications - Get
- [ ] Notifications - Mark Read
- [ ] Feedback - Submit
- [ ] Location - Get Divisions

### Phase 6: Error Handling

- [ ] Invalid Token (401)
- [ ] Forbidden Access (403)
- [ ] Not Found (404)
- [ ] Bad Request (400)
- [ ] Rate Limited (429)

---

## COMMON ISSUES & SOLUTIONS

### Issue 1: "Invalid Token" Error

**Solution:**

1. Ensure token is not expired
2. Use refresh token to get new token
3. Verify token is set in environment variable
4. Check Authorization header format: `Bearer {token}`

### Issue 2: Rate Limiting (429 Error)

**Solution:**

1. Wait for `retryAfter` seconds
2. Increase delays between requests
3. Use different rate limiter rules for different endpoints
4. Check your rate limit tier

### Issue 3: File Upload Fails

**Solution:**

1. Use `multipart/form-data` content type
2. Select file from system, not paste path
3. Verify file size (usually max 5MB)
4. Ensure file format is supported (jpg, png, pdf, etc)

### Issue 4: CORS Errors

**Solution:**

1. Ensure API server is running
2. Check CORS configuration in backend
3. Verify correct base URL
4. Try disabling SSL certificate verification in Postman

### Issue 5: "Duplicate Email/Phone" Error

**Solution:**

1. Use unique test email/phone for each registration
2. Use timestamp in email: `test+{{TIMESTAMP}}@example.com`
3. Or delete test user from database and re-register

---

## RUNNING COLLECTION IN RUNNER

1. **Click**: Collections → Select Collection → Run
2. **Configure:**
    - Environment: `Sohojogi Development`
    - Iterations: 1
    - Delay between requests: 100ms
3. **Run** and view results
4. **Export** results for reporting

---

## POSTMAN VARIABLES QUICK REFERENCE

```
{{BASE_URL}}              - API base URL
{{USER_TOKEN}}            - User authentication token
{{SHOP_TOKEN}}            - Shop authentication token
{{ADMIN_TOKEN}}           - Admin authentication token
{{USER_ID}}               - Current user ID
{{SHOP_ID}}               - Current shop ID
{{TEST_EMAIL}}            - Test email address
{{TEST_PHONE}}            - Test phone number
{{TIMESTAMP}}             - Current timestamp
```

---

## USEFUL POSTMAN FEATURES

### 1. Create Test Script for Token Refresh

```javascript
// Auto-refresh token if expired
if (pm.environment.get("TOKEN_EXPIRES") < new Date().getTime()) {
    pm.sendRequest(
        {
            url: pm.environment.get("BASE_URL") + "/user/refresh-token",
            method: "POST",
            header: {
                "Content-Type": "application/json",
            },
            body: {
                mode: "raw",
                raw: JSON.stringify({
                    refresh_token: pm.environment.get("USER_REFRESH_TOKEN"),
                }),
            },
        },
        function (err, response) {
            if (response.code === 200) {
                pm.environment.set(
                    "USER_TOKEN",
                    response.json().data.access_token,
                );
            }
        },
    );
}
```

### 2. Create Pre-request Script for Dynamic Data

```javascript
// Generate unique email
pm.environment.set("UNIQUE_EMAIL", `test.${new Date().getTime()}@example.com`);

// Generate random number
pm.environment.set("RANDOM_ID", Math.floor(Math.random() * 10000));
```

### 3. Export Results to Report

```javascript
// In Tests tab - add data for export
pm.environment.set("test_result", {
    status: "passed",
    method: pm.request.method,
    endpoint: pm.request.url,
    response_time: pm.response.responseTime,
});
```

---

## TIPS FOR EFFICIENT TESTING

1. **Use Collections** to group related requests
2. **Use Environments** to manage different configurations (dev, staging, prod)
3. **Use Pre-request Scripts** to automate setup
4. **Use Tests** to validate responses automatically
5. **Use Runner** to execute multiple requests in sequence
6. **Use Monitors** to schedule collection runs
7. **Export Collections** for team sharing
8. **Use Documentation** feature to document your API

---

**Last Updated:** January 17, 2026  
**Version:** 1.0
