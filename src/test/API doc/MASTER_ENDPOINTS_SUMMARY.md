# 📊 MASTER ENDPOINTS SUMMARY - ALL USERS

**Complete Reference for All 77+ Endpoints**  
**Status:** ✅ Ready for Postman Testing  
**Last Updated:** January 17, 2026

---

## 🎯 QUICK NAVIGATION

### By User Type

| User Type     | File                                         | Endpoints | Status |
| ------------- | -------------------------------------------- | --------- | ------ |
| 👤 **USER**   | [01_AUTH_USER.md](#user-endpoints)           | 10        | ✅     |
| 👤 **USER**   | [02_USER_PROFILE.md](#user-endpoints)        | 11        | ✅     |
| 👤 **USER**   | [03_USER_CREDIT_SCORE.md](#user-endpoints)   | 10        | ✅     |
| 👤 **USER**   | [04_USER_TRANSACTIONS.md](#user-endpoints)   | 10        | ✅     |
| 🏪 **SHOP**   | [05_SHOP_PROFILE_DUE.md](#shop-endpoints)    | 12        | ✅     |
| 🏦 **BANK**   | [03_BANK_AUTHENTICATION.md](#bank-endpoints) | 9         | ✅     |
| 🔐 **ADMIN**  | [06_ADMIN_MANAGEMENT.md](#admin-endpoints)   | 12        | ✅     |
| 💬 **COMMON** | [07_COMMON_MODULES.md](#common-endpoints)    | 12        | ✅     |

---

## 👤 USER ENDPOINTS (41 Total)

### USER - Authentication (01_AUTH_USER.md)

| #   | Endpoint                   | Method | Auth | Description                                  |
| --- | -------------------------- | ------ | ---- | -------------------------------------------- |
| 1   | `/user/register`           | POST   | ❌   | Register new user (multipart with NID files) |
| 2   | `/user/check-availability` | POST   | ❌   | Check email/phone/username/NID availability  |
| 3   | `/user/login`              | POST   | ❌   | Login with credentials (Step 1)              |
| 4   | `/user/verify-otp`         | POST   | ❌   | Verify OTP and get tokens (Step 2)           |
| 5   | `/user/resend-otp`         | POST   | ❌   | Request new OTP code                         |
| 6   | `/user/refresh-token`      | POST   | ❌   | Get new access token with refresh token      |
| 7   | `/user/forgot-password`    | POST   | ❌   | Initiate password reset                      |
| 8   | `/user/reset-password`     | POST   | ❌   | Complete password reset with OTP             |
| 9   | `/user/change-password`    | POST   | ✅   | Change password (authenticated)              |
| 10  | `/user/logout`             | POST   | ✅   | Logout and invalidate tokens                 |

### USER - Profile Management (02_USER_PROFILE.md)

| #   | Endpoint                     | Method | Auth | Description                         |
| --- | ---------------------------- | ------ | ---- | ----------------------------------- |
| 11  | `/user/profile`              | GET    | ✅   | Get full user profile               |
| 12  | `/user/profile`              | PATCH  | ✅   | Update basic profile info           |
| 13  | `/user/profile/username`     | PATCH  | ✅   | Update username (requires password) |
| 14  | `/user/profile/email/change` | POST   | ✅   | Request email change (sends OTP)    |
| 15  | `/user/profile/email/verify` | POST   | ✅   | Verify email change with OTP        |
| 16  | `/user/profile/phone/change` | POST   | ✅   | Request phone change (sends OTP)    |
| 17  | `/user/profile/phone/verify` | POST   | ✅   | Verify phone change with OTP        |
| 18  | `/user/profile/address`      | PUT    | ✅   | Update present/permanent address    |
| 19  | `/user/profile/preferences`  | GET    | ✅   | Get notification preferences        |
| 20  | `/user/profile/preferences`  | PATCH  | ✅   | Update notification preferences     |
| 21  | `/user/profile/delete`       | POST   | ✅   | Delete account (2-step process)     |

### USER - Credit Score (03_USER_CREDIT_SCORE.md)

| #   | Endpoint                                 | Method | Auth | Description                            |
| --- | ---------------------------------------- | ------ | ---- | -------------------------------------- |
| 22  | `/user/credit/score`                     | GET    | ✅   | Get current credit score & tier        |
| 23  | `/user/credit/score/breakdown`           | GET    | ✅   | Get score factor breakdown (5 factors) |
| 24  | `/user/credit/score/history`             | GET    | ✅   | Get score history with pagination      |
| 25  | `/user/credit/score/factors`             | GET    | ✅   | Get detailed factor analysis           |
| 26  | `/user/credit/score/tier-benefits`       | GET    | ✅   | Get current & next tier benefits       |
| 27  | `/user/credit/score/recommended-limit`   | GET    | ✅   | Get credit limit recommendations       |
| 28  | `/user/credit/score/peer-comparison`     | GET    | ✅   | Compare score with peers               |
| 29  | `/user/credit/score/improvement-tips`    | GET    | ✅   | Get actionable improvement tips        |
| 30  | `/user/credit/score/delinquency-status`  | GET    | ✅   | Get default tracking status            |
| 31  | `/user/credit/score/transparency-report` | GET    | ✅   | Get algorithm methodology              |

### USER - Transactions (04_USER_TRANSACTIONS.md)

| #   | Endpoint                             | Method | Auth | Description                            |
| --- | ------------------------------------ | ------ | ---- | -------------------------------------- |
| 32  | `/user/transactions`                 | GET    | ✅   | Get all user transactions (paginated)  |
| 33  | `/user/transactions/{id}`            | GET    | ✅   | Get transaction details                |
| 34  | `/user/transactions/payment`         | POST   | ✅   | Make payment for due                   |
| 35  | `/user/transactions/summary`         | GET    | ✅   | Get transaction summary by period      |
| 36  | `/user/transactions/statement`       | GET    | ✅   | Get monthly statement (pdf/csv/json)   |
| 37  | `/user/transactions/{id}/extend`     | POST   | ✅   | Request due extension                  |
| 38  | `/user/transactions/{id}/receipt`    | GET    | ✅   | Get digital receipt                    |
| 39  | `/user/transactions/export`          | GET    | ✅   | Export transactions (multiple formats) |
| 40  | `/user/transactions/{id}/dispute`    | POST   | ✅   | Dispute transaction                    |
| 41  | `/user/transactions/payment-methods` | GET    | ✅   | Get available payment methods          |

---

## 🏪 SHOP ENDPOINTS (12 Total)

### SHOP - Profile & Due Management (05_SHOP_PROFILE_DUE.md)

| #   | Endpoint                  | Method | Auth | Description                              |
| --- | ------------------------- | ------ | ---- | ---------------------------------------- |
| 1   | `/shop/register`          | POST   | ❌   | Register new shop (multipart with files) |
| 2   | `/shop/login`             | POST   | ❌   | Login with credentials (Step 1)          |
| 3   | `/shop/verify-otp`        | POST   | ❌   | Verify OTP and get tokens (Step 2)       |
| 4   | `/shop/resend-otp`        | POST   | ❌   | Request new OTP                          |
| 5   | `/shop/forgot-password`   | POST   | ❌   | Initiate password reset                  |
| 6   | `/shop/reset-password`    | POST   | ❌   | Complete password reset                  |
| 7   | `/shop/refresh-token`     | POST   | ❌   | Get new access token                     |
| 8   | `/shop/profile`           | GET    | ✅   | Get shop profile                         |
| 9   | `/shop/profile`           | PATCH  | ✅   | Update shop profile                      |
| 10  | `/shop/due/issue`         | POST   | ✅   | Issue due to customer                    |
| 11  | `/shop/due/{customer_id}` | GET    | ✅   | Get customer due details                 |
| 12  | `/shop/change-password`   | POST   | ✅   | Change shop password                     |

---

## 🏦 BANK ENDPOINTS (9 Total)

### BANK - Authentication & Profile (03_BANK_AUTHENTICATION.md)

| #   | Endpoint                | Method | Auth | Description                        |
| --- | ----------------------- | ------ | ---- | ---------------------------------- |
| 1   | `/bank/login`           | POST   | ❌   | Login with credentials (Step 1)    |
| 2   | `/bank/verify-otp`      | POST   | ❌   | Verify OTP and get tokens (Step 2) |
| 3   | `/bank/resend-otp`      | POST   | ❌   | Request new OTP                    |
| 4   | `/bank/forgot-password` | POST   | ❌   | Initiate password reset            |
| 5   | `/bank/reset-password`  | POST   | ❌   | Complete password reset            |
| 6   | `/bank/refresh-token`   | POST   | ❌   | Get new access token               |
| 7   | `/bank/profile`         | GET    | ✅   | Get bank profile with loan config  |
| 8   | `/bank/change-password` | POST   | ✅   | Change bank password               |
| 9   | `/bank/logout`          | POST   | ✅   | Logout and invalidate tokens       |

---

## 🔐 ADMIN ENDPOINTS (12 Total)

### ADMIN - Management (06_ADMIN_MANAGEMENT.md)

| #   | Endpoint                       | Method | Auth | Description                         |
| --- | ------------------------------ | ------ | ---- | ----------------------------------- |
| 1   | `/admin/login`                 | POST   | ❌   | Login with credentials (Step 1)     |
| 2   | `/admin/verify-otp`            | POST   | ❌   | Verify OTP and get tokens (Step 2)  |
| 3   | `/admin/resend-otp`            | POST   | ❌   | Request new OTP                     |
| 4   | `/admin/refresh-token`         | POST   | ❌   | Get new access token                |
| 5   | `/admin/profile`               | GET    | ✅   | Get admin profile                   |
| 6   | `/admin/change-password`       | POST   | ✅   | Change admin password               |
| 7   | `/admin/users`                 | GET    | ✅   | List all users (paginated/filtered) |
| 8   | `/admin/users/{id}/kyc/verify` | POST   | ✅   | Verify user KYC                     |
| 9   | `/admin/shops/pending`         | GET    | ✅   | Get pending shops                   |
| 10  | `/admin/shops/{id}/approve`    | POST   | ✅   | Approve/reject shop                 |
| 11  | `/admin/dashboard`             | GET    | ✅   | Get dashboard statistics            |
| 12  | `/admin/logout`                | POST   | ✅   | Logout and invalidate tokens        |

---

## 💬 COMMON ENDPOINTS (12 Total)

### COMMON - Chat, Notifications, Feedback, Location (07_COMMON_MODULES.md)

| #   | Endpoint                             | Method | Auth | Description                            |
| --- | ------------------------------------ | ------ | ---- | -------------------------------------- |
| 1   | `/chat/conversations`                | GET    | ✅   | Get all conversations (paginated)      |
| 2   | `/chat/conversations/{id}/messages`  | GET    | ✅   | Get messages in conversation           |
| 3   | `/chat/conversations/{id}/messages`  | POST   | ✅   | Send message                           |
| 4   | `/chat/conversations/{id}/mark-read` | PATCH  | ✅   | Mark conversation as read              |
| 5   | `/notifications`                     | GET    | ✅   | Get notifications (paginated/filtered) |
| 6   | `/notifications/{id}/read`           | PATCH  | ✅   | Mark notification as read              |
| 7   | `/notifications/preferences`         | PUT    | ✅   | Update notification preferences        |
| 8   | `/feedback`                          | POST   | ✅   | Submit feedback/bug report             |
| 9   | `/feedback/{id}`                     | GET    | ✅   | Get feedback status                    |
| 10  | `/location/divisions`                | GET    | ✅   | Get all divisions                      |
| 11  | `/location/divisions/{id}/districts` | GET    | ✅   | Get districts in division              |
| 12  | `/location/districts/{id}/thanas`    | GET    | ✅   | Get thanas in district                 |

---

## 📊 ENDPOINT STATISTICS

### By User Type

```
USER:   41 endpoints (53%)
SHOP:   12 endpoints (16%)
BANK:    9 endpoints (12%)
ADMIN:  12 endpoints (16%)
COMMON: 12 endpoints (16%)
─────────────────────────
TOTAL:  77+ endpoints
```

### By Authentication

```
Public (❌):      27 endpoints (35%)
Protected (✅):   50 endpoints (65%)
```

### By HTTP Method

```
GET:    27 endpoints
POST:   37 endpoints
PATCH:  10 endpoints
PUT:     3 endpoints
DELETE:  2 endpoints
```

---

## 🔐 AUTHENTICATION SUMMARY

### For Each User Type

#### 👤 USER

- **Registration:** Required (2FA)
- **Login Flow:** Email/Phone/Username → OTP → Tokens
- **OTP Expiry:** 5 minutes
- **Access Token:** 24 hours
- **Refresh Token:** 30 days
- **Rate Limiting:** 5 attempts/minute

#### 🏪 SHOP

- **Registration:** Required (2FA)
- **Login Flow:** Email → OTP → Tokens
- **OTP Expiry:** 5 minutes
- **Access Token:** 24 hours
- **Refresh Token:** 30 days
- **Rate Limiting:** 5 attempts/minute

#### 🏦 BANK

- **Registration:** Pre-created by admin
- **Login Flow:** Email → OTP → Tokens
- **OTP Expiry:** 2 minutes (Strictest)
- **Access Token:** 24 hours
- **Refresh Token:** 30 days
- **Rate Limiting:** 5 attempts/minute (Strict)

#### 🔐 ADMIN

- **Registration:** Pre-created by super admin
- **Login Flow:** Email → OTP → Tokens
- **OTP Expiry:** 2 minutes (Strictest)
- **Access Token:** 24 hours
- **Refresh Token:** 30 days
- **Rate Limiting:** 5 attempts/minute (Strictest)

---

## 🎯 TESTING WORKFLOW

### Complete Test Order

1. **👤 USER Setup**
    - Register → Login → Verify OTP → Get Tokens
    - Test Profile, Credit Score, Transactions

2. **🏪 SHOP Setup**
    - Register → Login → Verify OTP → Get Tokens
    - Test Shop Profile & Due Management

3. **🏦 BANK Setup**
    - Login → Verify OTP → Get Tokens
    - Test Bank Profile

4. **🔐 ADMIN Setup**
    - Login → Verify OTP → Get Tokens
    - Test User Management, Shop Approval

5. **💬 COMMON Features**
    - Chat, Notifications, Feedback
    - Location Data

---

## 📁 DOCUMENTATION MAP

### Primary Files

```
01_AUTH_USER.md              → User Authentication (10 endpoints)
02_USER_PROFILE.md           → User Profile Management (11 endpoints)
03_USER_CREDIT_SCORE.md      → Credit Score System (10 endpoints)
04_USER_TRANSACTIONS.md      → Transaction Management (10 endpoints)
05_SHOP_PROFILE_DUE.md       → Shop Management (12 endpoints)
03_BANK_AUTHENTICATION.md    → Bank Auth & Profile (9 endpoints)
06_ADMIN_MANAGEMENT.md       → Admin Management (12 endpoints)
07_COMMON_MODULES.md         → Common Features (12 endpoints)
```

### Reference Files

```
00_POSTMAN_SETUP_GUIDE.md    → Environment setup & scripts
INDEX.md                     → Complete navigation index
README.md                    → Quick start guide
API_TESTING.md               → General testing guide
SECURITY_API_TESTING.md      → Security testing guide
```

---

## ✅ TESTING CHECKLIST

### USER (41 Endpoints)

- [ ] All auth endpoints (10/10)
- [ ] All profile endpoints (11/11)
- [ ] All credit score endpoints (10/10)
- [ ] All transaction endpoints (10/10)

### SHOP (12 Endpoints)

- [ ] All shop endpoints (12/12)

### BANK (9 Endpoints)

- [ ] All bank endpoints (9/9)

### ADMIN (12 Endpoints)

- [ ] All admin endpoints (12/12)

### COMMON (12 Endpoints)

- [ ] All common endpoints (12/12)

### Error Scenarios

- [ ] 401 Unauthorized
- [ ] 403 Forbidden
- [ ] 400 Bad Request
- [ ] 429 Rate Limited
- [ ] 500 Server Error

---

## 🚀 QUICK START

### Step 1: Read Files in Order

1. `00_POSTMAN_SETUP_GUIDE.md` → Setup Postman
2. `01_AUTH_USER.md` → Start with User
3. `03_BANK_AUTHENTICATION.md` → Test Bank
4. `05_SHOP_PROFILE_DUE.md` → Test Shop
5. `06_ADMIN_MANAGEMENT.md` → Test Admin
6. `07_COMMON_MODULES.md` → Test Common

### Step 2: Create Postman Collection

```
Collection: Sohojogi Backend API
├── 1. USER (41 endpoints)
│   ├── Auth (10)
│   ├── Profile (11)
│   ├── Credit Score (10)
│   └── Transactions (10)
├── 2. SHOP (12 endpoints)
├── 3. BANK (9 endpoints)
├── 4. ADMIN (12 endpoints)
└── 5. COMMON (12 endpoints)
```

### Step 3: Test Each Endpoint

- Follow request format from documentation
- Use provided test scripts
- Verify responses match documentation

### Step 4: Export & Share

- Export collection as JSON
- Share with team
- Use for CI/CD automation

---

## 🔗 RELATED DOCUMENTATION

- **Setup Guide:** [00_POSTMAN_SETUP_GUIDE.md](00_POSTMAN_SETUP_GUIDE.md)
- **Complete Index:** [INDEX.md](INDEX.md)
- **Quick Start:** [README.md](README.md)
- **General Testing:** [API_TESTING.md](API_TESTING.md)
- **Security Testing:** [SECURITY_API_TESTING.md](SECURITY_API_TESTING.md)

---

## 📞 SUPPORT

### For Setup Issues:

→ Read `00_POSTMAN_SETUP_GUIDE.md`

### For Endpoint Issues:

→ Check specific module documentation

### For Authentication:

→ Review `01_AUTH_USER.md` → `03_BANK_AUTHENTICATION.md`

### For Error Handling:

→ Check `API_TESTING.md` error section

---

**Version:** 2.0  
**Total Endpoints:** 77+  
**Status:** ✅ COMPLETE  
**Last Updated:** January 17, 2026
