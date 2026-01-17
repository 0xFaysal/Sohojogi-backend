# Sohojogi API Testing Documentation - Complete Setup

**Created:** January 17, 2026  
**Status:** ✅ READY FOR POSTMAN TESTING  
**Total Endpoints Documented:** 77+  
**Total Files:** 11

---

## 🎯 WHAT'S INCLUDED

This comprehensive documentation package contains everything you need to test all Sohojogi backend API endpoints in Postman.

### 📚 Documentation Files (11 Total)

| #   | File                          | Purpose                                 | Endpoints |
| --- | ----------------------------- | --------------------------------------- | --------- |
| 🌟  | **INDEX.md**                  | Complete index & navigation guide       | Reference |
| 🌟  | **00_POSTMAN_SETUP_GUIDE.md** | Postman setup, scripts, checklist       | Setup     |
| 📱  | **01_AUTH_USER.md**           | User registration & authentication      | 10        |
| 👤  | **02_USER_PROFILE.md**        | User profile management                 | 11        |
| 💳  | **03_USER_CREDIT_SCORE.md**   | Credit score system                     | 10        |
| 💰  | **04_USER_TRANSACTIONS.md**   | Transaction management                  | 10        |
| 🏪  | **05_SHOP_PROFILE_DUE.md**    | Shop profile & due management           | 12        |
| 🔐  | **06_ADMIN_MANAGEMENT.md**    | Admin control panel                     | 12        |
| 💬  | **07_COMMON_MODULES.md**      | Chat, notifications, feedback, location | 12        |
| 🧪  | **API_TESTING.md**            | General API testing guide               | Reference |
| 🔒  | **SECURITY_API_TESTING.md**   | Security-focused testing                | Reference |

---

## 🚀 QUICK START (5 MINUTES)

### 1. Open Postman

```
Download: https://www.postman.com/downloads/
```

### 2. Create Environment

- Name: `Sohojogi Development`
- Add variables (see **00_POSTMAN_SETUP_GUIDE.md**)

### 3. Create Collection

Follow folder structure in **00_POSTMAN_SETUP_GUIDE.md**

### 4. Add First Request

Follow **01_AUTH_USER.md** → Register User

### 5. Test!

Send request and verify response

---

## 📖 HOW TO USE THIS DOCUMENTATION

### For Each Module/Endpoint:

1. **Find the file**: Check table above
2. **Read endpoint details**: Path, method, auth, parameters
3. **Copy request format**: Request body/parameters shown
4. **Add to Postman**: Create new request with details
5. **Copy test script**: Provided in each endpoint
6. **Run & verify**: Send request, check response

### Example Flow:

```
01_AUTH_USER.md → Register endpoint
  ↓
Copy request details (POST /user/register)
  ↓
Add multipart/form-data fields
  ↓
Add test script
  ↓
Send request
  ↓
Save token to environment
  ↓
Move to next endpoint
```

---

## 🔐 AUTHENTICATION SETUP

### Step 1: User Registration & Login

1. Use **01_AUTH_USER.md** → Register endpoint
2. Submit registration with user data + NID files
3. Receive OTP
4. Verify OTP using **01_AUTH_USER.md** → Verify OTP
5. Get `access_token` and `refresh_token`
6. Save to environment: `{{USER_TOKEN}}`

### Step 2: Use Token for Protected Endpoints

```
Header: Authorization: Bearer {{USER_TOKEN}}
```

### Step 3: Refresh Token When Expired

```
POST /user/refresh-token
Body: { "refresh_token": "{{USER_REFRESH_TOKEN}}" }
```

---

## 📋 ENDPOINT DOCUMENTATION GUIDE

Each endpoint documentation includes:

```markdown
**Endpoint:** METHOD /path
**Authentication:** Required/None
**Rate Limit:** Limiter Type (requests/time)

### Headers

Authorization: Bearer {token}
Content-Type: application/json

### Request

{ "field": "value" }

### Query Parameters

- param (type, required/optional, description)

### Response (200 OK)

{ success response }

### Error Response

{ error response }

### Pre-request Script

javascript code

### Tests

javascript test code
```

---

## 🧪 TESTING WORKFLOW

### Phase 1: Setup (15 min)

- [ ] Read **00_POSTMAN_SETUP_GUIDE.md**
- [ ] Create Postman environment
- [ ] Create collection with folders
- [ ] Add global pre-request script

### Phase 2: Authentication (20 min)

- [ ] Test User Registration (**01_AUTH_USER.md**)
- [ ] Test OTP Verification
- [ ] Test Login
- [ ] Save tokens to environment

### Phase 3: User Features (30 min)

- [ ] Test Profile Management (**02_USER_PROFILE.md**)
- [ ] Test Credit Score (**03_USER_CREDIT_SCORE.md**)
- [ ] Test Transactions (**04_USER_TRANSACTIONS.md**)

### Phase 4: Shop Features (30 min)

- [ ] Test Shop Profile (**05_SHOP_PROFILE_DUE.md**)
- [ ] Test Due Management

### Phase 5: Admin Features (20 min)

- [ ] Test User Management (**06_ADMIN_MANAGEMENT.md**)
- [ ] Test Shop Management

### Phase 6: Common Features (20 min)

- [ ] Test Chat (**07_COMMON_MODULES.md**)
- [ ] Test Notifications
- [ ] Test Location Data

### Phase 7: Error Testing (20 min)

- [ ] Test 401 (invalid token)
- [ ] Test 403 (forbidden)
- [ ] Test 404 (not found)
- [ ] Test 400 (bad request)
- [ ] Test 429 (rate limit)

**Total Time: ~2.5 hours**

---

## 📊 ENDPOINT SUMMARY

### By User Type

**👤 User Endpoints (31)**

- Auth: 10
- Profile: 11
- Credit Score: 10

**🏪 Shop Endpoints (12)**

- Profile & Due Management: 12

**🔐 Admin Endpoints (12)**

- User & Shop Management: 12

**💬 Common Endpoints (12)**

- Chat, Notifications, Feedback, Location: 12

### By Category

| Category                | Count |
| ----------------------- | ----- |
| Authentication          | 10    |
| Profile Management      | 11    |
| Financial (Credit, Due) | 22    |
| Transaction & Payment   | 10    |
| Admin Controls          | 12    |
| Communication           | 12    |

---

## 🎓 POSTMAN TIPS & TRICKS

### 1. Environment Variables

```javascript
// Use variables instead of hard-coding
{
    {
        BASE_URL;
    }
} // http://localhost:3000/api/v1
{
    {
        USER_TOKEN;
    }
} // Auth token
{
    {
        TIMESTAMP;
    }
} // Current time
{
    {
        UNIQUE_EMAIL;
    }
} // Auto-generated
```

### 2. Pre-request Scripts

```javascript
// Auto-add authorization header
pm.request.headers.add({
    key: "Authorization",
    value: "Bearer " + pm.environment.get("USER_TOKEN"),
});

// Generate unique email
pm.environment.set("UNIQUE_EMAIL", `test.${new Date().getTime()}@example.com`);
```

### 3. Test Scripts

```javascript
// Validate response
pm.test("Response successful", () => {
    pm.expect(pm.response.json().success).to.equal(true);
});

// Save token
pm.environment.set("USER_TOKEN", pm.response.json().data.access_token);
```

### 4. Run Collection

- Click: Collections → Select → Run
- Set iterations & delays
- View results in Runner

### 5. Export Results

- Export collection as JSON
- Share with team
- Import on other machines

---

## ⚠️ COMMON ISSUES & SOLUTIONS

| Issue                   | Solution                                         |
| ----------------------- | ------------------------------------------------ |
| "Invalid Token" (401)   | Re-login to get fresh token, check expiry        |
| "Duplicate Email" (409) | Use unique email: test+{{TIMESTAMP}}@example.com |
| "Rate Limited" (429)    | Add delay between requests (100-500ms)           |
| "CORS Error"            | Verify API is running, check backend CORS config |
| "File Upload Fails"     | Use multipart/form-data, select from filesystem  |
| "Server Error" (500)    | Check server logs, verify database connection    |

---

## 📝 POSTMAN COLLECTION STRUCTURE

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
├── 2. USER - PROFILE
│   ├── Get Profile
│   ├── Update Profile
│   ├── Update Username
│   ├── Change Email
│   ├── Change Phone
│   ├── Update Address
│   ├── Upload Picture
│   └── Delete Account
│
├── 3. USER - CREDIT SCORE
│   ├── Get Score
│   ├── Score Breakdown
│   ├── Score History
│   ├── Score Factors
│   ├── Tier Benefits
│   ├── Improvement Tips
│   └── Peer Comparison
│
├── 4. USER - TRANSACTIONS
│   ├── Get Transactions
│   ├── Payment Details
│   ├── Make Payment
│   ├── Get Statement
│   ├── Request Extension
│   └── Export History
│
├── 5. SHOP - PROFILE & DUE
│   ├── Get Profile
│   ├── Update Profile
│   ├── Issue Due
│   ├── Get Due
│   ├── Mark Paid
│   ├── Get Summary
│   └── Manage Extensions
│
├── 6. ADMIN - MANAGEMENT
│   ├── Get Users
│   ├── User Operations
│   ├── Get Shops
│   ├── Shop Operations
│   ├── Dashboard Stats
│   └── Generate Reports
│
├── 7. COMMON - MODULES
│   ├── Chat
│   ├── Notifications
│   ├── Feedback
│   └── Location
│
└── 📚 Documentation & Guides
```

---

## ✅ VALIDATION CHECKLIST

Before starting Postman testing, verify:

- [ ] Postman installed
- [ ] API server running (localhost:3000)
- [ ] Database connected
- [ ] All documentation files available
- [ ] Network connection stable
- [ ] Read **00_POSTMAN_SETUP_GUIDE.md**
- [ ] Environment variables ready

---

## 🎯 TESTING OBJECTIVES

**Primary:**

- ✅ Verify all 77+ endpoints work
- ✅ Test complete user workflows
- ✅ Validate error handling
- ✅ Check authentication/authorization

**Secondary:**

- ✅ Performance baseline (response times)
- ✅ Rate limiting verification
- ✅ File upload testing
- ✅ Real-time features (chat, notifications)

---

## 📞 SUPPORT

### For Postman Help:

1. Read **00_POSTMAN_SETUP_GUIDE.md** - Troubleshooting section
2. Check **API_TESTING.md** or **SECURITY_API_TESTING.md**
3. Review endpoint-specific documentation

### For API Issues:

1. Check response error message
2. Verify request format matches documentation
3. Check authentication/authorization
4. Review server logs

---

## 🔗 NAVIGATION GUIDE

**Start Here:**
→ **INDEX.md** (complete index & reference)

**Setup First:**
→ **00_POSTMAN_SETUP_GUIDE.md** (environment & scripts)

**Test by Module:**
→ **01_AUTH_USER.md** → **02_USER_PROFILE.md** → ... → **07_COMMON_MODULES.md**

**Reference:**
→ **API_TESTING.md** or **SECURITY_API_TESTING.md**

---

## 📈 PROGRESS TRACKING

Track your testing progress:

| **Module**     | **Status**   | **Endpoints** | **Completed** |
| -------------- | ------------ | ------------- | ------------- |
| Auth - User    | 📋 Ready     | 10            | 0/10          |
| User - Profile | 📋 Ready     | 11            | 0/11          |
| Credit Score   | 📋 Ready     | 10            | 0/10          |
| Transactions   | 📋 Ready     | 10            | 0/10          |
| Shop           | 📋 Ready     | 12            | 0/12          |
| Admin          | 📋 Ready     | 12            | 0/12          |
| Common         | 📋 Ready     | 12            | 0/12          |
| **TOTAL**      | **📋 Ready** | **77+**       | **0/77**      |

---

## 🎉 NEXT STEPS

1. **Read** → Open **INDEX.md** for complete reference
2. **Setup** → Follow **00_POSTMAN_SETUP_GUIDE.md**
3. **Test** → Start with **01_AUTH_USER.md**
4. **Verify** → Check responses match documentation
5. **Document** → Save results for team

---

## 📌 KEY FILES AT A GLANCE

| File                          | Use When                                        |
| ----------------------------- | ----------------------------------------------- |
| **INDEX.md**                  | Need overview or want to find specific endpoint |
| **00_POSTMAN_SETUP_GUIDE.md** | Setting up Postman for first time               |
| **01_AUTH_USER.md**           | Testing user registration/login                 |
| **02-07\_\*.md**              | Testing specific modules                        |
| **API_TESTING.md**            | Need general API testing guidance               |
| **SECURITY_API_TESTING.md**   | Testing security aspects                        |

---

**Version:** 2.0  
**Status:** ✅ Complete & Ready  
**Last Updated:** January 17, 2026

**Start with INDEX.md →**
