# SOHOJOGI User Security Module Testing Guide (Postman)

Complete reference for testing all User Security APIs with Postman.

## 🌍 Base Configuration

- **Base URL:** `http://localhost:5000/api/v1`
- **Content-Type:** `application/json`
- **Default Headers:**
  ```
  Content-Type: application/json
  Authorization: Bearer {access_token}  // For all routes (authentication required)
  ```

---

## 📋 Security Module Overview

**Route Base Path:** `/user/security`  
**Authentication:** Required for ALL routes  
**Features:** 7 unique modules with 15 endpoints

| Feature | Endpoints | Purpose |
|---------|-----------|---------|
| PIN Lock | 5 | Device protection with PIN |
| Login Alerts | 3 | Alert settings & history |
| Privacy Settings | 2 | Profile visibility & data sharing |
| Download Data | 2 | GDPR compliance data export |
| QR Privacy | 3 | QR code settings & regeneration |
| Block Shops | 3 | Block/unblock shops |
| Activity Log | 1 | User activity history |

---

## 1. PIN Lock (U-SEC-003)

### Purpose
Secure transactions with a 4-6 digit PIN. Protects against unauthorized access.

### Features
- PIN validation (4-6 digits, no weak patterns)
- Failed attempt tracking (max 5 attempts)
- Account lockout after 5 failed attempts
- PIN change capability
- PIN removal

### A. Get PIN Settings

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/pin`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "PIN settings retrieved",
  "data": {
    "pinEnabled": false,
    "pinSetAt": null,
    "failedAttempts": 0
  }
}
```

### B. Set PIN

*Creates a new PIN for account protection.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/security/pin`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "pin": "1234"
}
```

**Validation Rules:**
- Must be 4-6 digits
- Cannot be sequential (1234, 4321)
- Cannot be repeated (1111, 2222)
- Cannot be common (0000, 1234, 4321, 5555, 9999, 0123)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "PIN set successfully",
  "data": {
    "message": "PIN set successfully",
    "pinLength": 4
  }
}
```

**Error Cases:**
```json
{
  "success": false,
  "message": "PIN must be 4-6 digits",
  "errors": ["PIN is too simple. Avoid sequential or repeated digits"]
}
```

### C. Verify PIN

*Check if PIN is correct (used for sensitive operations).*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/security/pin/verify`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "pin": "1234"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "PIN verified",
  "data": {
    "verified": true
  }
}
```

**Error Cases:**
```json
{
  "success": false,
  "message": "Invalid PIN. 4 attempts remaining",
  "errors": ["Invalid PIN. 4 attempts remaining"]
}
```

**After 5 Failed Attempts:**
```json
{
  "success": false,
  "message": "PIN locked. Please reset your PIN or contact support",
  "errors": ["PIN locked. Please reset your PIN or contact support"]
}
```

### D. Change PIN

*Update existing PIN.*

- **Method:** `PUT`
- **URL:** `{{base_url}}/user/security/pin`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "currentPin": "1234",
  "newPin": "5678"
}
```

**Validation:**
- Current PIN must be correct
- New PIN must follow same rules as Set PIN
- New PIN must be different from current

**Response (200 OK):**
```json
{
  "success": true,
  "message": "PIN changed successfully",
  "data": {
    "message": "PIN changed successfully",
    "pinLength": 4
  }
}
```

### E. Remove PIN

*Disable PIN protection.*

- **Method:** `DELETE`
- **URL:** `{{base_url}}/user/security/pin`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "pin": "1234"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "PIN removed successfully",
  "data": {
    "message": "PIN removed successfully"
  }
}
```

---

## 2. Login Alerts (U-SEC-005)

### Purpose
Get notified about security events via email, push, or SMS.

### A. Get Login Alert Settings

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/login-alerts`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login alert settings retrieved",
  "data": {
    "loginAlertsEnabled": true,
    "channels": {
      "email": true,
      "push": true,
      "sms": false
    }
  }
}
```

### B. Update Login Alert Settings

*Configure notification channels.*

- **Method:** `PUT`
- **URL:** `{{base_url}}/user/security/login-alerts`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "enabled": true,
  "email": true,
  "push": false,
  "sms": true
}
```

**Note:** At least one setting must be provided

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login alert settings updated",
  "data": {
    "message": "Login alert settings updated",
    "settings": {
      "enabled": true,
      "channels": {
        "email": true,
        "push": false,
        "sms": true
      }
    }
  }
}
```

### C. Get Security Alerts History

*View all security events and anomalies.*

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/alerts?page=1&limit=20&alertType=NEW_DEVICE&severity=HIGH&resolved=false`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 20)
- `alertType` (optional): Filter by type
  - NEW_DEVICE, NEW_LOCATION, SUSPICIOUS_TRANSACTION, ACCOUNT_TAKEOVER, BRUTE_FORCE, MULTIPLE_FAILED_OTP, IP_BLACKLISTED, UNUSUAL_ACTIVITY
- `severity` (optional): LOW, MEDIUM, HIGH, CRITICAL
- `resolved` (optional): true or false

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Security alerts retrieved",
  "data": {
    "alerts": [
      {
        "alertId": 1,
        "type": "NEW_DEVICE",
        "severity": "MEDIUM",
        "description": "New trusted device added: My iPhone",
        "metadata": {
          "deviceName": "My iPhone",
          "deviceType": "MOBILE"
        },
        "ipAddress": "192.168.1.1",
        "deviceInfo": {
          "browser": "Chrome",
          "os": "iOS",
          "device": "Mobile"
        },
        "isResolved": false,
        "resolvedAt": null,
        "notifiedAt": "2025-01-16T10:30:00Z",
        "createdAt": "2025-01-16T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalAlerts": 25,
      "hasMore": true
    }
  }
}
```

---

## 3. Privacy Settings (U-SEC-006)

### Purpose
Control who can see your profile information and data sharing preferences.

### A. Get Privacy Settings

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/privacy`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Privacy settings retrieved",
  "data": {
    "profileVisibility": "PUBLIC",
    "visibility": {
      "showCreditScore": false,
      "showTransactionHistory": false,
      "allowShopSearch": true,
      "showInLeaderboard": true
    },
    "dataSharing": {
      "analytics": true,
      "partners": false
    }
  }
}
```

### B. Update Privacy Settings

*Configure profile visibility and data sharing.*

- **Method:** `PUT`
- **URL:** `{{base_url}}/user/security/privacy`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "profileVisibility": "SHOPS_ONLY",
  "showCreditScore": true,
  "showTransactionHistory": false,
  "allowShopSearch": true,
  "showInLeaderboard": false,
  "dataSharing": {
    "analytics": false,
    "partners": false
  }
}
```

**Profile Visibility Options:**
- `PUBLIC`: Visible to all users
- `PRIVATE`: Only visible to your contacts
- `SHOPS_ONLY`: Only visible to shops you transact with

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Privacy settings updated",
  "data": {
    "message": "Privacy settings updated",
    "settings": {
      "profile_visibility": "SHOPS_ONLY",
      "show_credit_score": true,
      "show_transaction_history": false,
      "allow_shop_search": true,
      "show_in_leaderboard": false,
      "data_sharing_analytics": false,
      "data_sharing_partners": false
    }
  }
}
```

---

## 4. Download Data (U-SEC-007)

### Purpose
Export your personal data for GDPR compliance. Includes profile, transactions, credit history, etc.

### A. Request Data Download

*Initiate data export request (limited to 1 per 24 hours).*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/security/data/download`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "dataTypes": ["PROFILE", "TRANSACTIONS", "CREDIT_HISTORY", "DEVICES"]
}
```

**Valid Data Types:**
- PROFILE: Personal information
- TRANSACTIONS: Transaction history
- CREDIT_HISTORY: Credit score changes
- PAYMENTS: Payment history
- DEVICES: Device information
- ACTIVITY: Activity logs

**Omit `dataTypes` to export everything**

**Response (202 Accepted):**
```json
{
  "success": true,
  "message": "Data download request submitted",
  "data": {
    "message": "Data download request submitted",
    "requestId": "DATA-ABC123XYZ",
    "dataTypes": ["PROFILE", "TRANSACTIONS", "CREDIT_HISTORY", "DEVICES"],
    "estimatedDelivery": "24-48 hours",
    "note": "You will receive an email with download link when ready"
  }
}
```

**Error Cases:**
```json
{
  "success": false,
  "message": "Data download already requested. Please wait 24 hours",
  "errors": ["Data download already requested. Please wait 24 hours before requesting again"]
}
```

### B. Get Data Download Status

*Check status of previous download requests.*

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/data/download`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Data download status retrieved",
  "data": {
    "requests": [
      {
        "requestId": "DATA-ABC123XYZ",
        "dataTypes": ["PROFILE", "TRANSACTIONS", "CREDIT_HISTORY"],
        "status": "READY",
        "downloadUrl": "https://cdn.sohojogi.com/downloads/data-abc123.zip",
        "expiresAt": "2025-01-23T10:30:00Z",
        "requestedAt": "2025-01-16T10:30:00Z"
      },
      {
        "requestId": "DATA-DEF456LMN",
        "dataTypes": ["PROFILE", "DEVICES"],
        "status": "PENDING",
        "downloadUrl": null,
        "expiresAt": null,
        "requestedAt": "2025-01-15T14:00:00Z"
      }
    ]
  }
}
```

**Status Values:**
- PENDING: Being processed
- READY: Available for download
- EXPIRED: Download link expired (request new one)
- FAILED: Processing error

---

## 5. QR Privacy (U-SEC-008)

### Purpose
Manage QR code visibility settings and regenerate code when needed.

### A. Get QR Settings

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/qr`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "QR settings retrieved",
  "data": {
    "qrCode": "QR-ABC123XYZ789ABCDEF",
    "qrEnabled": true,
    "displaySettings": {
      "showName": true,
      "showPhone": false,
      "showPhoto": true
    },
    "requirePin": false,
    "regeneratedAt": "2024-12-01T10:00:00Z"
  }
}
```

### B. Update QR Settings

*Configure what information is displayed in QR code.*

- **Method:** `PUT`
- **URL:** `{{base_url}}/user/security/qr`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "enabled": true,
  "showName": true,
  "showPhone": false,
  "showPhoto": true,
  "requirePin": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "QR settings updated",
  "data": {
    "message": "QR settings updated",
    "settings": {
      "qr_enabled": true,
      "qr_show_name": true,
      "qr_show_phone": false,
      "qr_show_photo": true,
      "qr_require_pin": true
    }
  }
}
```

### C. Regenerate QR Code

*Create a new QR code (useful if compromised).*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/security/qr/regenerate`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)` (empty)

```json
{}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "QR code regenerated",
  "data": {
    "message": "QR code regenerated successfully",
    "qrCode": "QR-NEW789DEF456GHI012",
    "regeneratedAt": "2025-01-16T10:30:00Z"
  }
}
```

---

## 6. Block Shops (U-SEC-009)

### Purpose
Block or unblock shops from viewing your data or contacting you.

### A. Get Blocked Shops

*List all blocked shops with pagination.*

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/blocked-shops?page=1&limit=20`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Blocked shops retrieved",
  "data": {
    "blockedShops": [
      {
        "shopId": 1,
        "shopName": "Electronics Store",
        "shopLogo": "/uploads/shop-logo-1.jpg",
        "shopType": "Electronics",
        "phone": "01700000001"
      },
      {
        "shopId": 2,
        "shopName": "Grocery Hub",
        "shopLogo": "/uploads/shop-logo-2.jpg",
        "shopType": "Grocery",
        "phone": "01700000002"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalBlocked": 2,
      "hasMore": false
    }
  }
}
```

### B. Block a Shop

*Add shop to block list.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/security/blocked-shops`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)`

```json
{
  "shopId": 1,
  "reason": "Unwanted contact"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Shop blocked successfully",
  "data": {
    "message": "Shop blocked successfully",
    "shop": {
      "shopId": 1,
      "shopName": "Electronics Store"
    }
  }
}
```

**Error Cases:**
```json
{
  "success": false,
  "message": "Shop not found",
  "errors": ["Shop not found"]
}
```

### C. Unblock a Shop

*Remove shop from block list.*

- **Method:** `DELETE`
- **URL:** `{{base_url}}/user/security/blocked-shops/1`
- **Headers:** `Authorization: Bearer {{user_token}}`
- **Body:** `raw (JSON)` (empty)

```json
{}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Shop unblocked successfully",
  "data": {
    "message": "Shop unblocked successfully",
    "shopId": 1
  }
}
```

---

## 7. Activity Log (U-SEC-010)

### Purpose
View complete audit trail of all security activities and account changes.

### Get Activity Log

*View user activity history with filtering options.*

- **Method:** `GET`
- **URL:** `{{base_url}}/user/security/activity?page=1&limit=20&activityType=PIN&startDate=2025-01-01&endDate=2025-01-31`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page, max 100 (default: 20)
- `activityType` (optional): Filter by action type (e.g., "PIN", "PRIVACY", "DEVICE")
- `startDate` (optional): ISO date format (YYYY-MM-DD)
- `endDate` (optional): ISO date format (YYYY-MM-DD)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Activity log retrieved",
  "data": {
    "activities": [
      {
        "activityId": 101,
        "action": "SET_PIN",
        "actionDescription": "Security PIN set",
        "entityType": "security",
        "entityId": null,
        "details": {},
        "ipAddress": "192.168.1.1",
        "device": {
          "browser": "Chrome",
          "os": "Windows",
          "device": "Desktop"
        },
        "timestamp": "2025-01-16T10:30:00Z"
      },
      {
        "activityId": 102,
        "action": "UPDATE_PRIVACY",
        "actionDescription": "Privacy settings updated",
        "entityType": "security",
        "entityId": null,
        "details": {
          "profileVisibility": "SHOPS_ONLY",
          "showCreditScore": true
        },
        "ipAddress": "192.168.1.1",
        "device": {
          "browser": "Firefox",
          "os": "macOS",
          "device": "Desktop"
        },
        "timestamp": "2025-01-15T14:00:00Z"
      },
      {
        "activityId": 103,
        "action": "BLOCK_SHOP",
        "actionDescription": "Shop blocked",
        "entityType": "shop",
        "entityId": 1,
        "details": {
          "shopName": "Electronics Store",
          "reason": "Unwanted contact"
        },
        "ipAddress": "192.168.1.1",
        "device": {
          "browser": "Chrome",
          "os": "iOS",
          "device": "Mobile"
        },
        "timestamp": "2025-01-14T09:15:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalActivities": 45,
      "hasMore": true
    }
  }
}
```

**Common Actions:**
- SET_PIN, REMOVE_PIN - PIN management
- UPDATE_LOGIN_ALERTS - Alert settings changed
- UPDATE_PRIVACY - Privacy settings changed
- DATA_DOWNLOAD_REQUEST - Data export requested
- UPDATE_QR_SETTINGS, REGENERATE_QR - QR code changes
- BLOCK_SHOP, UNBLOCK_SHOP - Shop blocking/unblocking

---

## 📊 Security Module Testing Checklist

### PIN Lock (U-SEC-003)
- [ ] Get PIN settings - Returns false initially
- [ ] Set PIN - Validates 4-6 digits, rejects weak patterns
- [ ] Verify PIN - Correct PIN returns verified: true
- [ ] Verify PIN with wrong code - Shows remaining attempts
- [ ] Verify PIN 5 times wrong - Account gets locked
- [ ] Change PIN - Updates PIN successfully
- [ ] Remove PIN - Requires correct current PIN

### Login Alerts (U-SEC-005)
- [ ] Get alert settings - Returns default channels
- [ ] Update alert settings - Saves email/push/SMS preferences
- [ ] Get security alerts - Returns paginated alerts with filters
- [ ] Filter by alertType - Returns only matching types
- [ ] Filter by severity - Returns specific severity level
- [ ] Filter by date range - Returns activities in range

### Privacy Settings (U-SEC-006)
- [ ] Get privacy settings - Returns current visibility and data sharing
- [ ] Update visibility - PUBLIC, PRIVATE, SHOPS_ONLY work
- [ ] Toggle data indicators - Credit score, transaction history
- [ ] Toggle data sharing - Analytics and partners
- [ ] Update with partial data - At least one field required

### Download Data (U-SEC-007)
- [ ] Request download - Creates request with ID
- [ ] Request with specific types - Includes only selected types
- [ ] Request twice within 24h - Second request blocked
- [ ] Get download status - Shows PENDING/READY/EXPIRED/FAILED
- [ ] Access download link - File expires after 7 days

### QR Privacy (U-SEC-008)
- [ ] Get QR settings - Returns QR code and display settings
- [ ] Update display settings - Toggles name, phone, photo visibility
- [ ] Update PIN requirement - Enables/disables QR PIN
- [ ] Regenerate QR code - Creates new code with timestamp
- [ ] New code replaces old - Old code becomes invalid

### Block Shops (U-SEC-009)
- [ ] Get blocked shops - Returns paginated list
- [ ] Block shop - Adds to block list with metadata
- [ ] Block non-existent shop - Returns 404
- [ ] Block already blocked shop - Handles gracefully
- [ ] Unblock shop - Removes from block list
- [ ] Pagination works - Limit and page parameters work

### Activity Log (U-SEC-010)
- [ ] Get activity log - Returns paginated history
- [ ] Filter by activity type - Returns matching actions
- [ ] Filter by date range - Returns activities in window
- [ ] Device info parsing - Browser, OS, device type captured
- [ ] Timestamps are ISO format - All dates are ISO 8601
- [ ] Pagination works - page and limit parameters functional

---

## ⚙️ Postman Environment Setup

### 1. Create Environment Variables

Create a Postman environment with these variables:

```
base_url: http://localhost:5000/api/v1
user_token: (populated after user login)
user_id: (populated after user login)
blocked_shop_id: 1
```

### 2. Setup Pre-Request Scripts

For endpoints that modify state, add tracking:

```javascript
// For PIN operations
if (pm.response.code === 200 && pm.request.url.includes('pin')) {
    console.log("PIN operation completed");
}

// For blocking shops
if (pm.response.code === 201 && pm.request.url.includes('blocked-shops')) {
    const jsonData = pm.response.json();
    pm.environment.set("blocked_shop_id", jsonData.data.shop.shopId);
}
```

### 3. Testing Flow

**Recommended order to test:**

1. **PIN Setup**
   - Set PIN (creates PIN)
   - Verify PIN (tests correct PIN)
   - Get PIN settings (verify state)

2. **Privacy Settings**
   - Get privacy settings (baseline)
   - Update privacy (change values)
   - Get privacy settings (verify changes)

3. **QR Management**
   - Get QR settings
   - Update QR display
   - Regenerate QR code
   - Get QR settings (verify new code)

4. **Shop Blocking**
   - Get blocked shops (should be empty)
   - Block a shop
   - Get blocked shops (should show blocked shop)
   - Unblock shop
   - Get blocked shops (empty again)

5. **Login Alerts**
   - Get alert settings
   - Update alert settings (toggle channels)
   - Get alert settings (verify changes)
   - Get security alerts history

6. **Activity Log**
   - Get activity log (see all actions)
   - Filter by type (PIN)
   - Filter by date range

7. **Data Download**
   - Request data download (specific types)
   - Get download status (check for PENDING/READY)
   - Wait and check again (should eventually be READY)

---

## 🔒 Security Notes

- **Authentication Required:** ALL endpoints require Bearer token
- **Rate Limiting:** 
  - Standard endpoints: 100 requests/15 minutes
  - Strict endpoints (PIN, block): 30 requests/15 minutes
- **Data Retention:**
  - Activity logs: 90 days
  - Download links: 7 days expiry
  - Download requests: Limited to 1 per 24 hours
- **PIN Security:**
  - Stored as bcrypt hash (not reversible)
  - Weak patterns detected before hashing
  - Lockout after 5 failed attempts
- **Audit Trail:** All security operations logged with IP and device info

---

## 📝 Common Testing Scenarios

### Scenario 1: Complete PIN Setup & Verification
```
1. POST /pin (set PIN "5678")
2. GET /pin (verify enabled)
3. POST /pin/verify (verify with "5678")
4. PUT /pin (change to "9012")
5. DELETE /pin (remove with "9012")
6. GET /pin (verify disabled)
```

### Scenario 2: Privacy Configuration
```
1. GET /privacy (see defaults)
2. PUT /privacy (set PRIVATE visibility, disable score)
3. GET /privacy (confirm changes)
4. PUT /privacy (update data sharing)
5. GET /privacy (confirm data sharing disabled)
```

### Scenario 3: Shop Management
```
1. GET /blocked-shops (empty initially)
2. POST /blocked-shops (block shop 1)
3. GET /blocked-shops (see blocked shop)
4. POST /blocked-shops (block shop 2)
5. GET /blocked-shops?limit=1 (test pagination)
6. DELETE /blocked-shops/1 (unblock)
7. GET /blocked-shops (only shop 2 remains)
```

### Scenario 4: Data Download Request
```
1. POST /data/download (request specific types)
2. GET /data/download (see PENDING)
3. Wait for backend processing
4. GET /data/download (check for READY status)
5. POST /data/download (attempt second request - should fail)
```

### Scenario 5: Complete Audit Trail
```
1. Execute multiple operations (PIN, privacy, blocking)
2. GET /activity (see all operations)
3. GET /activity?activityType=BLOCK_SHOP (filter results)
4. GET /activity?startDate=2025-01-01&endDate=2025-01-31 (date range)
5. Verify pagination with limit=5
```

---

## 🐛 Debugging Tips

### Enable Postman Console
1. View → Show Postman Console
2. See request/response details
3. Check headers and body formatting

### Test Individual Components
- Always test GET endpoint first (retrieve current state)
- Then test POST/PUT (modify state)
- Then test GET again (verify changes)

### Common Issues

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Ensure Bearer token is valid and not expired |
| 400 Bad Request | Check JSON format and required fields |
| 422 Unprocessable Entity | Review validation rules (PIN patterns, field lengths) |
| 429 Too Many Requests | Wait for rate limit reset (15 minutes) |
| 404 Not Found | Verify resource exists (shop ID, etc.) |

---

## 📞 API Support

For questions about security endpoints:
- Check error messages carefully (they indicate what's wrong)
- Review validation rules before submitting
- Use Postman console to debug requests
- Test in order (GET → POST → GET) to track state changes
