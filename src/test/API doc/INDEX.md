# SOHOJOGI API TESTING DOCUMENTATION INDEX

**Updated:** January 17, 2026  
**Version:** 2.0  
**Purpose:** Complete Postman API testing guide for all Sohojogi backend endpoints

---

## 📋 DOCUMENTATION OVERVIEW

This folder contains comprehensive API testing documentation organized by module. Each file includes:

- Detailed endpoint specifications
- Request/Response examples
- Authentication requirements
- Query parameters
- Error handling
- Postman setup instructions

---

## 📁 FILE STRUCTURE & QUICK LINKS

### **00_POSTMAN_SETUP_GUIDE.md** ⭐ START HERE

- **Purpose:** Complete Postman configuration and setup
- **Includes:**
    - Environment variables setup
    - Collection folder structure
    - Authentication workflow (step-by-step)
    - Pre-request and Test scripts
    - Common issues & solutions
    - Testing checklist
- **Key Sections:**
    - Collection Structure
    - Authentication Workflow
    - Global Pre-request Script
    - Global Test Script
    - Testing Checklist (5 phases)

---

### **01_AUTH_USER.md**

- **Base URL:** `http://localhost:3000/api/v1/user`
- **Module:** User Authentication
- **Endpoints (10):**
    1. Register User (multipart/form-data with file upload)
    2. Check Availability (email, phone, username, NID)
    3. Login (email/phone/username)
    4. Verify OTP
    5. Resend OTP
    6. Refresh Token
    7. Forgot Password
    8. Reset Password
    9. Logout
    10. Change Password

- **Key Features:**
    - Complete registration flow with NID file upload
    - OTP verification process
    - Token management
    - Password recovery

---

### **02_USER_PROFILE.md**

- **Base URL:** `http://localhost:3000/api/v1/user/profile`
- **Module:** User Profile Management
- **Endpoints (11):**
    1. Get User Profile
    2. Update Profile (basic info)
    3. Update Username
    4. Request Email Change (with OTP)
    5. Verify Email Change
    6. Request Phone Change (with OTP)
    7. Verify Phone Change
    8. Update Profile Picture
    9. Update Address
    10. Get Saved Addresses
    11. Delete Account

- **Key Features:**
    - Profile information management
    - Email/Phone change with OTP verification
    - Profile picture upload
    - Address management
    - Account deletion

---

### **03_USER_CREDIT_SCORE.md**

- **Base URL:** `http://localhost:3000/api/v1/user/credit-score`
- **Module:** Credit Score System
- **Endpoints (10):**
    1. Get User Credit Score
    2. Get Score Breakdown (5 factors with weights)
    3. Get Score History (paginated)
    4. Get Score Factors (detailed breakdown)
    5. Get Tier Benefits (current & next tier)
    6. Get Credit Limit Recommendation
    7. Get Peer Comparison (percentile ranking)
    8. Get Score Improvement Tips
    9. Get Default/Delinquency Status
    10. Get Score Transparency Report

- **Key Features:**
    - Real-time credit score calculation
    - Score factor breakdown with weights
    - Historical score tracking
    - Tier benefits system
    - Peer comparison analytics
    - Improvement recommendations

---

### **04_USER_TRANSACTIONS.md**

- **Base URL:** `http://localhost:3000/api/v1/user/transactions`
- **Module:** Transaction Management
- **Endpoints (10):**
    1. Get All Transactions (with filters)
    2. Get Transaction Details
    3. Make Payment
    4. Get Transaction Summary
    5. Get Monthly Statement
    6. Request Due Extension
    7. Get Transaction Receipts
    8. Export Transaction History (CSV/PDF/XLSX)
    9. Dispute Transaction
    10. Get Payment Methods

- **Key Features:**
    - Transaction history with filters
    - Payment processing
    - Monthly statements
    - Due extension management
    - Transaction disputes
    - Multiple payment methods support

---

### **05_SHOP_PROFILE_DUE.md**

- **Base URL:** `http://localhost:3000/api/v1/shop`
- **Module:** Shop Profile & Due Management
- **Endpoints (12):**

    **Profile Section:**
    1. Get Shop Profile
    2. Update Shop Profile
    3. Upload Shop Logo
    4. Get Shop Tier Details

    **Due Management Section:** 5. Issue Due to Customer 6. Get Customer Due 7. Mark Due as Paid 8. Get Due Summary 9. Request Due Extension (Customer) 10. Approve Due Extension (Shop) 11. Set Customer Credit Limit 12. Send Payment Reminder

- **Key Features:**
    - Shop account management
    - Tier system
    - Customer due tracking
    - Credit limit management
    - Payment reminders
    - Extension request workflow

---

### **06_ADMIN_MANAGEMENT.md**

- **Base URL:** `http://localhost:3000/api/v1/admin`
- **Module:** Admin Control Panel
- **Endpoints (12):**

    **User Management:**
    1. Get All Users (with filters)
    2. Get User Details
    3. Suspend User Account
    4. Unsuspend User
    5. Verify User KYC
    6. Reset User Password

    **Shop Management:** 7. Get All Shops (with filters) 8. Approve Shop Registration 9. Suspend Shop 10. Upgrade Shop Tier 11. Get Admin Dashboard Stats 12. Generate Admin Report

- **Key Features:**
    - User management (suspend/unsuspend)
    - KYC verification
    - Shop approval workflow
    - Tier management
    - Dashboard analytics
    - Report generation

---

### **07_COMMON_MODULES.md**

- **Base URL:** `http://localhost:3000/api/v1`
- **Modules:** Chat, Notifications, Feedback, Location
- **Endpoints (12):**

    **Chat Section (4 endpoints):**
    1. Get All Conversations
    2. Get Conversation Messages
    3. Send Message
    4. Mark Messages as Read

    **Notifications Section (3 endpoints):** 5. Get User Notifications 6. Mark Notification as Read 7. Update Notification Preferences

    **Feedback Section (2 endpoints):** 8. Submit Feedback 9. Get Feedback Status

    **Location Section (3 endpoints):** 10. Get Divisions 11. Get Districts by Division 12. Get Thanas by District

- **Key Features:**
    - Real-time chat system
    - Multi-channel notifications
    - Feedback tracking
    - Hierarchical location data
    - WebSocket support for chat

---

### **API_TESTING.md**

- **Purpose:** Comprehensive API testing documentation
- **Includes:**
    - Detailed endpoint matrix
    - Response schemas
    - Error codes reference
    - Integration testing guide

---

### **SECURITY_API_TESTING.md**

- **Purpose:** Security-focused API testing
- **Includes:**
    - Authentication security tests
    - Authorization tests
    - Data validation tests
    - Rate limiting tests
    - SQL injection prevention tests

---

## 🚀 QUICK START GUIDE

### Step 1: Setup Postman Environment

1. Read: **00_POSTMAN_SETUP_GUIDE.md**
2. Create environment with variables:
    - `BASE_URL`: http://localhost:3000/api/v1
    - `USER_TOKEN`, `SHOP_TOKEN`, `ADMIN_TOKEN`: (will be set dynamically)

### Step 2: Create Collections

Organize requests into folders matching module structure:

```
Collection: Sohojogi Backend API
├── 01. AUTH - USER
├── 02. USER - PROFILE
├── 03. USER - CREDIT SCORE
├── 04. USER - TRANSACTIONS
├── 05. SHOP - PROFILE & DUE
├── 06. ADMIN - MANAGEMENT
├── 07. COMMON - MODULES
└── Documentation
```

### Step 3: Follow Authentication Flow

1. Register user → `01_AUTH_USER.md` → Register endpoint
2. Verify OTP → `01_AUTH_USER.md` → Verify OTP endpoint
3. Get tokens → Use refresh token endpoint for new tokens
4. Test other endpoints with obtained token

### Step 4: Run Tests

- Use Postman Collection Runner
- Execute requests in sequence
- Review test results
- Export results for reporting

---

## 📊 ENDPOINT SUMMARY BY MODULE

| Module                 | File                    | Total Endpoints | Auth Required |
| ---------------------- | ----------------------- | --------------- | ------------- |
| **User Auth**          | 01_AUTH_USER.md         | 10              | Partial       |
| **User Profile**       | 02_USER_PROFILE.md      | 11              | Yes           |
| **Credit Score**       | 03_USER_CREDIT_SCORE.md | 10              | Yes           |
| **Transactions**       | 04_USER_TRANSACTIONS.md | 10              | Yes           |
| **Shop Profile & Due** | 05_SHOP_PROFILE_DUE.md  | 12              | Yes           |
| **Admin Management**   | 06_ADMIN_MANAGEMENT.md  | 12              | Yes (Admin)   |
| **Common Modules**     | 07_COMMON_MODULES.md    | 12              | Mixed         |
| **TOTAL**              |                         | **77+**         |               |

---

## 🔐 AUTHENTICATION REFERENCE

### Token Types

1. **User Token**
    - Use for: User profile, transactions, credit score endpoints
    - Expires: 1 hour (3600 seconds)
    - Refresh using: `/user/refresh-token`

2. **Shop Token**
    - Use for: Shop profile, due management endpoints
    - Expires: 1 hour
    - Refresh using: `/shop/refresh-token`

3. **Admin Token**
    - Use for: Admin management endpoints
    - Expires: 2 hours (role-based)
    - Refresh using: `/admin/refresh-token`

### Authorization Header Format

```
Authorization: Bearer {token}
```

---

## 🧪 TESTING WORKFLOW

### Phase 1: Authentication (Must Complete First)

- [ ] User Registration
- [ ] OTP Verification
- [ ] User Login
- [ ] Token Refresh
- [ ] Logout

### Phase 2: User Features

- [ ] Profile Management
- [ ] Credit Score Viewing
- [ ] Transaction History
- [ ] Payment Processing

### Phase 3: Shop Features

- [ ] Shop Registration
- [ ] Due Issuance
- [ ] Due Management
- [ ] Customer Verification

### Phase 4: Admin Features

- [ ] User Management
- [ ] Shop Approval
- [ ] Dashboard Stats
- [ ] Report Generation

### Phase 5: Common Features

- [ ] Chat Messaging
- [ ] Notifications
- [ ] Feedback Submission
- [ ] Location Data

### Phase 6: Error Scenarios

- [ ] Invalid Token (401)
- [ ] Forbidden Access (403)
- [ ] Not Found (404)
- [ ] Bad Request (400)
- [ ] Rate Limiting (429)

---

## 📝 ERROR RESPONSE REFERENCE

### Common HTTP Status Codes

| Code | Meaning           | When to Expect                         |
| ---- | ----------------- | -------------------------------------- |
| 200  | OK                | Request successful                     |
| 201  | Created           | Resource created successfully          |
| 204  | No Content        | Success with no response body          |
| 400  | Bad Request       | Invalid input/validation error         |
| 401  | Unauthorized      | Invalid or missing token               |
| 403  | Forbidden         | Access denied/insufficient permissions |
| 404  | Not Found         | Resource doesn't exist                 |
| 409  | Conflict          | Resource already exists (duplicate)    |
| 429  | Too Many Requests | Rate limit exceeded                    |
| 500  | Server Error      | Backend error                          |

---

## 💡 TIPS FOR TESTING

### 1. Use Environment Variables

```javascript
// Instead of hard-coding values
// Use: {{BASE_URL}}, {{USER_TOKEN}}, {{TEST_EMAIL}}
```

### 2. Create Helpful Pre-request Scripts

```javascript
// Auto-generate unique email
pm.environment.set("UNIQUE_EMAIL", `test.${new Date().getTime()}@example.com`);

// Set timestamp
pm.environment.set("TIMESTAMP", new Date().toISOString());
```

### 3. Write Validation Tests

```javascript
pm.test("Response status is 200", () => {
    pm.expect(pm.response.code).to.equal(200);
});

pm.test("Success flag is true", () => {
    pm.expect(pm.response.json().success).to.equal(true);
});
```

### 4. Export Results

- Use Postman Runner to execute collection
- Export results as JSON for documentation
- Generate HTML reports for stakeholders

### 5. Use Mock Data

- Create realistic test data
- Use test email: test+{timestamp}@example.com
- Use test phone: +880123456789

---

## 🔗 RATE LIMITING GUIDE

Different endpoints have different rate limits:

- **Auth Limiter**: 5 requests/min (login, register)
- **Strict Limiter**: 10 requests/hour (sensitive operations)
- **OTP Limiter**: 5 requests/min (OTP verification)
- **General Limiter**: 100 requests/hour (standard endpoints)

**Solution:** Add delays in pre-request script:

```javascript
pm.environment.set("request_delay", 100); // ms
```

---

## 📞 SUPPORT & TROUBLESHOOTING

### Issue: "Invalid Token" (401 Error)

**Solution:**

1. Login again to get fresh token
2. Verify token not expired (1 hour)
3. Use refresh token endpoint

### Issue: "Duplicate Email" (409 Error)

**Solution:**

1. Use unique test email: test+{{TIMESTAMP}}@example.com
2. Or delete test account and re-register

### Issue: "Rate Limited" (429 Error)

**Solution:**

1. Wait specified seconds (`retryAfter`)
2. Add delay between requests
3. Check your rate limit tier

### Issue: "CORS Error"

**Solution:**

1. Verify API server is running
2. Check CORS config in backend
3. Use correct base URL

---

## 📌 POSTMAN VARIABLES REFERENCE

```
SYSTEM VARIABLES:
{{BASE_URL}}              - API base URL
{{TIMESTAMP}}             - Current timestamp
{{$randomInt}}            - Random integer

AUTHENTICATION:
{{USER_TOKEN}}            - User access token
{{USER_REFRESH_TOKEN}}    - User refresh token
{{SHOP_TOKEN}}            - Shop access token
{{ADMIN_TOKEN}}           - Admin access token

IDENTIFIERS:
{{USER_ID}}               - Current user ID
{{SHOP_ID}}               - Current shop ID
{{TEST_EMAIL}}            - Test email
{{TEST_PHONE}}            - Test phone
{{TEST_NID}}              - Test NID number

GENERATED DATA:
{{UNIQUE_EMAIL}}          - Unique email (auto-generated)
{{RANDOM_ID}}             - Random ID
{{CONVERSATION_ID}}       - Active conversation ID
```

---

## 🎯 TESTING BEST PRACTICES

1. ✅ Test in sequence (auth first, then other modules)
2. ✅ Use environment variables instead of hard-coded values
3. ✅ Write tests for each request
4. ✅ Use pre-request scripts for setup
5. ✅ Group related requests in folders
6. ✅ Document custom scripts and variables
7. ✅ Export collection for team sharing
8. ✅ Keep test data organized and reusable
9. ✅ Test error scenarios (401, 403, 404, etc.)
10. ✅ Monitor response times and performance

---

## 📱 POSTMAN COLLECTION EXPORT

All documentation is designed for easy import into Postman:

1. **Manual Creation:**
    - Create collection structure as shown
    - Add requests following endpoint documentation
    - Use provided request/response examples

2. **Import from JSON:**
    - Export collection as JSON
    - Import in another Postman instance
    - Share with team

---

## 🔄 WORKFLOW FOR EACH MODULE

1. **Read** the documentation file (e.g., 01_AUTH_USER.md)
2. **Create** Postman requests following examples
3. **Add** pre-request script (if needed)
4. **Add** test script for validation
5. **Execute** request and verify response
6. **Save** variables (tokens, IDs) to environment
7. **Document** any custom configurations
8. **Test** error scenarios

---

## 📖 ADDITIONAL RESOURCES

- **Postman Official Documentation**: https://learning.postman.com
- **API Testing Best Practices**: See 00_POSTMAN_SETUP_GUIDE.md
- **Security Testing**: See SECURITY_API_TESTING.md
- **Integration Testing**: See API_TESTING.md

---

## ✅ COMPLETION CHECKLIST

Before considering API testing complete:

- [ ] All 77+ endpoints documented
- [ ] Environment variables configured
- [ ] Authentication flow tested
- [ ] Each module tested independently
- [ ] Error scenarios validated
- [ ] Performance monitored
- [ ] Collection exported and shared
- [ ] Documentation updated
- [ ] Team trained on process
- [ ] Ready for integration testing

---

**Last Updated:** January 17, 2026  
**Status:** Complete & Ready for Testing  
**Next Step:** Start with 00_POSTMAN_SETUP_GUIDE.md
