# SOHOJOGI API Testing Guide (Postman)

Complete reference for testing all Sohojogi Authentication APIs with latest implementations.

## 🌍 Base Configuration

- **Base URL:** `http://localhost:5000/api/v1`
- **Content-Type:** `application/json` (unless specified otherwise)
- **Default Headers:**
  ```
  Content-Type: application/json
  Authorization: Bearer {access_token}  // For protected routes only
  ```

---

## 📋 Auth Consistency - Overview

✅ **All entities (User, Shop, Admin, Bank) follow a consistent 2-step authentication flow:**

### Standard Login Flow

1. **Step 1 - Login:** `POST /api/v1/{entity}/login`
   - Body: `{ "identifier": "email/phone/username", "password": "password" }`
   - Response: `{ "otp_sent": true, "message": "2FA code sent..." }` *(No tokens)*

2. **Step 2 - Verify OTP:** `POST /api/v1/{entity}/verify-otp`
   - Body: `{ "identifier": "email/phone/username/id", "otp_code": "123456", "purpose": "LOGIN" }`
   - Response: `{ "access_token": "...", "refresh_token": "...", "entity": {...} }`

3. **Resend OTP:** `POST /api/v1/{entity}/resend-otp`
   - Body: `{ "identifier": "...", "purpose": "LOGIN" }`

### Common Protected Routes (All Entities)
- **Change Password:** `POST /api/v1/{entity}/change-password` (Requires auth)
- **Get Profile:** `GET /api/v1/{entity}/me` (Requires auth)
- **Logout:** `POST /api/v1/{entity}/logout` (Requires auth)
- **Refresh Token:** `POST /api/v1/{entity}/refresh-token` (Public)

### Password Reset Flow (All Entities)
1. **Forgot Password:** `POST /api/v1/{entity}/forgot-password`
   - Body: `{ "identifier": "email/phone", "channel": "EMAIL/SMS" }`
2. **Reset Password:** `POST /api/v1/{entity}/reset-password`
   - Body: `{ "identifier": "...", "token": "reset-token", "otp_code": "123456", "new_password": "..." }`

---

## 1. User Module (`/user`)

### A. Public Routes

#### 1. Register User (Multipart Form-Data)

*Handles complete user registration with NID file uploads.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/register`
- **Body:** `form-data`
  - `first_name`: John (Text)
  - `last_name`: Doe (Text)
  - `username`: johndoe123 (Text) - *Unique*
  - `email`: john@example.com (Text) - *Unique*
  - `phone`: 01700000000 (Text) - *Unique*
  - `password`: Password@123 (Text)
  - `confirm_password`: Password@123 (Text)
  - `date_of_birth`: 1990-01-01 (Text)
  - `gender`: MALE (Text) - *Options: MALE, FEMALE, OTHER*
  - `nid_number`: 1234567890 (Text) - *Unique*
  - `present_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"123 St"}` (Text/JSON)
  - `permanent_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"456 Old St"}` (Text/JSON)
  - `same_as_present`: false (Text/Boolean)
  - `terms_accepted`: true (Text/Boolean)
  - `nid_front`: (Select File) - *JPG/PNG*
  - `nid_back`: (Select File) - *JPG/PNG*

**Response (201 Created):**
```json
{
  "message": "Registration successful. OTP sent to your email.",
  "user_id": "uuid-here",
  "otp_sent": true,
  "next_step": "verify-otp with purpose=REGISTRATION"
}
```

#### 2. Check Availability

*Check if unique fields (email, phone, username, nid_number) are already taken.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/check-availability`
- **Body:** `raw (JSON)`

    ```json
    {
      "email": "john@example.com",
      "phone": "01700000000",
      "username": "johndoe123",
      "nid_number": "1234567890"
    }
    ```

**Response (200 OK):**
```json
{
  "available": {
    "email": true,
    "phone": false,
    "username": true,
    "nid_number": true
  }
}
```

#### 3. Login (Step 1)

*Validate credentials and initiate 2FA.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "password": "Password@123",
      "device_info": {
        "device_id": "unique-device-id",
        "device_name": "My Device",
        "device_type": "DESKTOP"
      }
    }
    ```
    
    **Note:** `identifier` can be email, phone, or username

**Response (200 OK):**
```json
{
  "otp_sent": true,
  "user_id": "uuid-here",
  "message": "2FA code sent to your email"
}
```

#### 4. Verify OTP (Step 2)

*Complete login with OTP code.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/verify-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "otp_code": "123456",
      "purpose": "LOGIN"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid-here",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "phone": "01700000000"
  }
}
```

#### 5. Resend OTP

*Request a new OTP code.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/resend-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "purpose": "LOGIN",
      "channel": "EMAIL"
    }
    ```

**Response (200 OK):**
```json
{
  "sent": true,
  "message": "OTP resent successfully",
  "expires_in": 300
}
```

#### 6. Forgot Password

*Initiate password reset process.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/forgot-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "channel": "EMAIL"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Password reset OTP sent to your email",
  "reset_token": "token-string-here"
}
```

#### 7. Reset Password

*Complete password reset with OTP and reset token.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/reset-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "token": "reset-token-from-forgot-password",
      "otp_code": "123456",
      "new_password": "NewPassword@123"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Password reset successfully"
}
```

#### 8. Refresh Token

*Get a new access token using refresh token.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/refresh-token`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer"
}
```

### B. Protected Routes (User)

*Requires Header: `Authorization: Bearer <access_token>`*

#### 9. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/user/change-password`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword@123",
      "new_password": "NewPassword@123"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Password changed successfully"
}
```

#### 10. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/user/logout`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

---

## 2. Shop Module (`/shop`)

### A. Public Routes

#### 1. Register Shop (Multipart Form-Data)

*Register a new shop (requires existing user as owner).*

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/register`
- **Body:** `form-data`
  - `shop_name`: My General Store (Text)
  - `shop_email`: shop@example.com (Text) - *Unique*
  - `shop_phone`: 01711111111 (Text) - *Unique*
  - `password`: ShopPass@123 (Text)
  - `confirm_password`: ShopPass@123 (Text)
  - `shop_type_id`: 1 (Text) - *From shop_types table*
  - `shop_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"Shop Area"}` (Text/JSON)
  - `owner_username`: johndoe123 (Text) - *Existing user's username*
  - `tin_number`: 12345678 (Text)
  - `trade_license_no`: TR123456 (Text) - *Unique*
  - `terms_accepted`: true (Text/Boolean)
  - `trade_license_doc`: (Select File) - *PDF/JPG/PNG*
  - `tin_certificate_doc`: (Select File) - *PDF/JPG/PNG*

**Response (201 Created):**
```json
{
  "message": "Shop registration successful. Email verification OTP sent.",
  "shop_id": "uuid-here",
  "otp_sent": true,
  "next_step": "verify-otp with purpose=REGISTRATION"
}
```

#### 2. Check Shop Status

*Check registration/approval status of a shop.*

- **Method:** `GET`
- **URL:** `{{base_url}}/shop/status/:shop_id`
- **Params:** `shop_id` - Shop UUID from registration response

**Response (200 OK):**
```json
{
  "shop_id": "uuid-here",
  "status": "EMAIL_VERIFIED",
  "message": "Shop is awaiting approval by admin"
}
```

#### 3. Shop Login (Step 1)

*Validate credentials and initiate 2FA.*

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com",
      "password": "ShopPass@123",
      "device_info": {
        "device_id": "test-device",
        "device_name": "Shop POS",
        "device_type": "DESKTOP"
      }
    }
    ```

**Response (200 OK):**
```json
{
  "otp_sent": true,
  "shop_id": "uuid-here",
  "message": "2FA code sent to your email"
}
```

#### 4. Verify OTP (Step 2)

*Complete login or registration email verification with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/verify-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com",
      "otp_code": "123456",
      "purpose": "LOGIN"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "shop": {
    "id": "uuid-here",
    "shop_name": "My General Store",
    "shop_email": "shop@example.com",
    "status": "ACTIVE"
  }
}
```

#### 5. Resend OTP

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/resend-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com",
      "purpose": "LOGIN",
      "channel": "EMAIL"
    }
    ```

#### 6. Forgot Password

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/forgot-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com",
      "channel": "EMAIL"
    }
    ```

#### 7. Reset Password

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/reset-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com",
      "token": "reset-token",
      "otp_code": "123456",
      "new_password": "NewShopPass@123"
    }
    ```

#### 8. Refresh Token

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/refresh-token`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

### B. Protected Routes (Shop)

*Requires Header: `Authorization: Bearer <access_token>`*

#### 9. Get Shop Profile

- **Method:** `GET`
- **URL:** `{{base_url}}/shop/me`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "shop": {
    "id": "uuid-here",
    "shop_name": "My General Store",
    "shop_email": "shop@example.com",
    "shop_phone": "01711111111",
    "status": "ACTIVE",
    "owner_id": "user-uuid"
  }
}
```

#### 10. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/change-password`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword@123",
      "new_password": "NewPassword@123"
    }
    ```

#### 11. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/logout`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

---

## 3. Bank Module (`/bank`)

### A. Public Routes

#### 1. Bank Login (Step 1)

*Validate credentials and initiate 2FA (Strict rate limiting).*

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "bank@partner.com",
      "password": "BankPass@123",
      "device_info": {
        "device_id": "bank-device-1",
        "device_name": "Bank Portal"
      }
    }
    ```

**Response (200 OK):**
```json
{
  "otp_sent": true,
  "bank_id": "uuid-here",
  "message": "2FA code sent to your email (2 minute expiry)"
}
```

#### 2. Verify OTP (Step 2)

*Complete login with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/verify-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "bank@partner.com",
      "otp_code": "123456",
      "purpose": "LOGIN"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "bank": {
    "id": "uuid-here",
    "bank_name": "Partner Bank",
    "bank_email": "bank@partner.com",
    "bank_code": "PB001"
  }
}
```

#### 3. Resend OTP

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/resend-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "bank@partner.com",
      "purpose": "LOGIN",
      "channel": "EMAIL"
    }
    ```

#### 4. Forgot Password

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/forgot-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "bank@partner.com",
      "channel": "EMAIL"
    }
    ```

#### 5. Reset Password

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/reset-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "bank@partner.com",
      "token": "reset-token",
      "otp_code": "123456",
      "new_password": "NewBankPass@123"
    }
    ```

#### 6. Refresh Token

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/refresh-token`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

### B. Protected Routes (Bank)

*Requires Header: `Authorization: Bearer <access_token>`*

#### 7. Get Bank Profile

- **Method:** `GET`
- **URL:** `{{base_url}}/bank/me`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "bank": {
    "id": "uuid-here",
    "bank_name": "Partner Bank",
    "bank_email": "bank@partner.com",
    "bank_phone": "02-1234567",
    "bank_code": "PB001",
    "status": "ACTIVE"
  }
}
```

#### 8. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/change-password`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword@123",
      "new_password": "NewPassword@123"
    }
    ```

#### 9. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/logout`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

---

## 4. Admin Module (`/admin`)

### A. Public Routes (Strictest Rate Limiting)

#### 1. Admin Login (Step 1)

*Validate credentials and initiate 2FA with 2-minute OTP expiry.*

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "email": "admin@sohojogi.com",
      "password": "AdminPass@123",
      "device_info": {
        "device_id": "admin-device",
        "device_name": "Admin Dashboard"
      }
    }
    ```

**Response (200 OK):**
```json
{
  "otp_sent": true,
  "admin_id": "uuid-here",
  "message": "2FA code sent to your email (2 minute expiry)"
}
```

#### 2. Verify OTP (Step 2)

*Complete login with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/verify-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "admin@sohojogi.com",
      "otp_code": "123456",
      "purpose": "LOGIN"
    }
    ```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "admin": {
    "id": "uuid-here",
    "email": "admin@sohojogi.com",
    "role": "SUPER_ADMIN",
    "first_name": "Admin",
    "last_name": "User"
  }
}
```

#### 3. Resend OTP

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/resend-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "admin@sohojogi.com",
      "purpose": "LOGIN",
      "channel": "EMAIL"
    }
    ```

#### 4. Refresh Token

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/refresh-token`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

### B. Protected Routes (Admin)

*Requires Header: `Authorization: Bearer <access_token>`*

#### 5. Get Admin Profile

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/me`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "admin": {
    "id": "uuid-here",
    "email": "admin@sohojogi.com",
    "first_name": "Admin",
    "last_name": "User",
    "role": "SUPER_ADMIN",
    "is_active": true,
    "last_login": "2024-01-13T10:30:00Z"
  }
}
```

#### 6. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/change-password`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword@123",
      "new_password": "NewPassword@123"
    }
    ```

#### 7. Get Audit Logs

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/audit-logs?page=1&limit=50`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "logs": [
    {
      "event_type": "LOGIN",
      "ip_address": "192.168.1.1",
      "details": "Successful login",
      "created_at": "2024-01-13T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

#### 8. Get Dashboard Stats

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/dashboard`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "stats": {
    "total_users": 1500,
    "active_shops": 250,
    "pending_shops": 15,
    "active_banks": 5,
    "pending_dues": 300,
    "total_pending_amount": 5000000,
    "pending_loans": 45
  }
}
```

#### 9. Get Admin Sessions

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/sessions`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "sessions": [
    {
      "id": "session-uuid",
      "device_name": "Admin Dashboard",
      "ip_address": "192.168.1.1",
      "last_activity": "2024-01-13T10:30:00Z",
      "is_active": true
    }
  ]
}
```

#### 10. Revoke Session

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/sessions/:session_id/revoke`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "message": "Session revoked successfully"
}
```

#### 11. Get Pending Shops

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/shops/pending?page=1&limit=20`
- **Headers:** `Authorization: Bearer <access_token>`

**Response (200 OK):**
```json
{
  "shops": [
    {
      "id": "shop-uuid",
      "shop_name": "My Store",
      "shop_email": "shop@example.com",
      "shop_phone": "01711111111",
      "status": "EMAIL_VERIFIED",
      "created_at": "2024-01-12T10:00:00Z",
      "owner_first_name": "John",
      "owner_last_name": "Doe"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "pages": 1
  }
}
```

#### 12. Approve/Reject Shop

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/shops/:shop_id/approve`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "action": "APPROVE",
      "rejection_reason": null
    }
    ```
    
    **Note:** For rejection, set `action` to `"REJECT"` and provide `rejection_reason`

**Response (200 OK):**
```json
{
  "message": "Shop approved successfully",
  "shop": {
    "id": "shop-uuid",
    "status": "ACTIVE"
  }
}
```

#### 13. Create Bank

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/banks`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "bank_name": "Partner Bank Ltd.",
      "bank_code": "PB001",
      "bank_email": "bank@partner.com",
      "bank_phone": "02-1234567",
      "password": "InitialPass@123",
      "website": "www.partnerbank.com",
      "description": "Official partner bank",
      "min_loan_amount": 10000,
      "max_loan_amount": 5000000,
      "interest_rate": 12.5,
      "processing_fee": 500,
      "late_payment_fee": 100,
      "min_credit_score": 300
    }
    ```

**Response (201 Created):**
```json
{
  "message": "Bank created successfully",
  "bank": {
    "id": "bank-uuid",
    "bank_name": "Partner Bank Ltd.",
    "bank_code": "PB001",
    "bank_email": "bank@partner.com",
    "status": "ACTIVE",
    "created_at": "2024-01-13T10:30:00Z"
  }
}
```

#### 14. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/logout`
- **Headers:** `Authorization: Bearer <access_token>`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```

---

## 📊 Testing Checklist

### User Module
- [ ] Register with file uploads
- [ ] Check availability
- [ ] Login → Verify OTP
- [ ] Resend OTP
- [ ] Forgot Password → Reset Password
- [ ] Refresh Token
- [ ] Get Profile
- [ ] Change Password
- [ ] Logout

### Shop Module
- [ ] Register Shop with files
- [ ] Check Status
- [ ] Login → Verify OTP
- [ ] Resend OTP
- [ ] Forgot Password → Reset Password
- [ ] Refresh Token
- [ ] Get Profile
- [ ] Change Password
- [ ] Logout

### Bank Module
- [ ] Login → Verify OTP
- [ ] Resend OTP
- [ ] Forgot Password → Reset Password
- [ ] Refresh Token
- [ ] Get Profile
- [ ] Change Password
- [ ] Logout

### Admin Module
- [ ] Login → Verify OTP
- [ ] Resend OTP
- [ ] Refresh Token
- [ ] Get Profile
- [ ] Change Password
- [ ] Audit Logs
- [ ] Dashboard Stats
- [ ] Sessions Management
- [ ] Pending Shops
- [ ] Approve/Reject Shop
- [ ] Create Bank
- [ ] Logout

---

## ⚙️ Postman Setup

### 1. Create Environment Variables

Create a new Postman environment with these variables:

```
base_url: http://localhost:5000/api/v1
user_token: (populated after user login)
shop_token: (populated after shop login)
bank_token: (populated after bank login)
admin_token: (populated after admin login)
user_refresh: (populated after login)
shop_refresh: (populated after login)
bank_refresh: (populated after login)
admin_refresh: (populated after login)
```

### 2. Use Post-Request Scripts

After each login endpoint, add a test script to extract and store tokens:

```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("user_token", jsonData.access_token);
    pm.environment.set("user_refresh", jsonData.refresh_token);
}
```

### 3. Common Headers

For all protected routes, set:

```
Authorization: Bearer {{user_token}}
```

---

## 🔒 Security Notes

- **OTP Expiry:** 2 minutes (Admin), 3 minutes (Bank), 5 minutes (Shop/User)
- **Rate Limiting:** Strict limits on login and OTP attempts
- **HTTPS:** Use in production
- **Tokens:** Store securely (HttpOnly cookies recommended)
- **Device Info:** Optional but recommended for security audit trails

---

## 6. User Profile Module (`/api/v1/user/profile`)

> **Route Structure:** Profile is a separate top-level route (not under `/user`)
> - Profile endpoints: `GET/PATCH /api/v1/user/profile`
> - Session management moved here: `/api/v1/user/profile/sessions/*`

*All profile endpoints require authentication: `Authorization: Bearer {{user_token}}`*

### A. Profile Management

#### 1. Get Full Profile

- **Method:** `GET`
- **URL:** `{{base_url}}/user/profile`
- **Headers:** `Authorization: Bearer {{user_token}}`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "johndoe",
      "email": "john@example.com",
      "phone": "01712345678",
      "first_name": "John",
      "last_name": "Doe",
      "full_name": "John Doe",
      "gender": "MALE",
      "date_of_birth": "1990-01-01",
      "profile_photo": "/uploads/profile/abc.jpg",
      "verification": {
        "email_verified": true,
        "phone_verified": true,
        "nid_verified": false
      },
      "present_address": {
        "id": 1,
        "division": { "id": 1, "name": "Dhaka" },
        "district": { "id": 1, "name": "Dhaka" },
        "thana": { "id": 1, "name": "Dhanmondi" },
        "detailed_address": "123 Main Street"
      },
      "permanent_address": null
    },
    "preferences": {
      "language": "en",
      "currency": "BDT",
      "notification_email": true,
      "notification_sms": true,
      "dark_mode": false
    }
  }
}
```

#### 2. Update Basic Profile

- **Method:** `PATCH`
- **URL:** `{{base_url}}/user/profile`
- **Body:** `raw (JSON)`

```json
{
  "first_name": "John",
  "last_name": "Smith",
  "gender": "MALE",
  "date_of_birth": "1990-05-15"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "first_name": "John",
      "last_name": "Smith",
      "gender": "MALE",
      "date_of_birth": "1990-05-15"
    }
  }
}
```

#### 3. Update Username

*Requires password verification. Rate limited: 10/hour.*

- **Method:** `PATCH`
- **URL:** `{{base_url}}/user/profile/username`
- **Body:** `raw (JSON)`

```json
{
  "username": "newusername",
  "password": "CurrentPassword@123"
}
```

### B. Email Change (2-Step)

#### 1. Request Email Change

*Sends OTP to NEW email. Rate limited: 10/hour.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/email/change`
- **Body:**

```json
{
  "new_email": "newemail@example.com",
  "password": "CurrentPassword@123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification code sent to your new email address",
  "data": {
    "new_email": "newemail@example.com",
    "expires_in": 600
  }
}
```

#### 2. Verify Email Change

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/email/verify`
- **Body:**

```json
{
  "otp_code": "123456",
  "new_email": "newemail@example.com"
}
```

### C. Phone Change (2-Step)

#### 1. Request Phone Change

*Sends OTP to NEW phone via SMS. Rate limited: 10/hour.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/phone/change`
- **Body:**

```json
{
  "new_phone": "01812345678",
  "password": "CurrentPassword@123"
}
```

#### 2. Verify Phone Change

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/phone/verify`
- **Body:**

```json
{
  "otp_code": "123456",
  "new_phone": "01812345678"
}
```

### D. Address Management

#### Update Address (Present/Permanent)

- **Method:** `PUT`
- **URL:** `{{base_url}}/user/profile/address`
- **Body:**

```json
{
  "address_type": "PRESENT",
  "division_id": 1,
  "district_id": 1,
  "thana_id": 1,
  "post_office_id": null,
  "detailed_address": "123 New Street, Block A"
}
```

**Note:** `address_type` can be `PRESENT` or `PERMANENT`

### E. Preferences

#### 1. Get Preferences

- **Method:** `GET`
- **URL:** `{{base_url}}/user/profile/preferences`

#### 2. Update Preferences

- **Method:** `PATCH`
- **URL:** `{{base_url}}/user/profile/preferences`
- **Body:**

```json
{
  "language": "bn",
  "currency": "BDT",
  "notification_email": true,
  "notification_sms": false,
  "notification_push": true,
  "notification_due_reminder": true,
  "notification_payment_confirm": true,
  "notification_score_update": false,
  "notification_promotional": false,
  "dark_mode": true
}
```

### F. Profile Photo

#### 1. Remove Profile Photo

- **Method:** `DELETE`
- **URL:** `{{base_url}}/user/profile/photo`

### G. Account Deactivation

*Deactivated accounts can be reactivated by logging in.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/deactivate`
- **Body:**

```json
{
  "password": "CurrentPassword@123",
  "reason": "Taking a break from the platform"
}
```

### H. Account Deletion (2-Step)

#### 1. Request Account Deletion

*Checks for active dues/loans. Sends OTP for confirmation.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/delete/request`
- **Body:**

```json
{
  "password": "CurrentPassword@123",
  "reason": "No longer needed",
  "confirmation": "DELETE MY ACCOUNT"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification code sent to your email.",
  "data": {
    "warning": "This action is irreversible. Your data will be permanently deleted after 30 days.",
    "expires_in": 600
  }
}
```

#### 2. Confirm Account Deletion

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/delete/confirm`
- **Body:**

```json
{
  "otp_code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account scheduled for deletion",
  "data": {
    "deletion_date": "2025-02-19T...",
    "note": "You can cancel this by logging in before the deletion date."
  }
}
```

### I. Login History

#### Get Login History

- **Method:** `GET`
- **URL:** `{{base_url}}/user/profile/login-history?page=1&limit=20&success_only=false`

**Response:**
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "id": 1,
        "identifier": "john@example.com",
        "ip_address": "192.168.1.1",
        "success": true,
        "device_info": {
          "device": "Desktop",
          "os": "Windows",
          "browser": "Chrome"
        },
        "created_at": "2025-01-20T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

### J. Device Management

#### 1. Get Devices

- **Method:** `GET`
- **URL:** `{{base_url}}/user/profile/devices`

#### 2. Trust a Device

- **Method:** `PATCH`
- **URL:** `{{base_url}}/user/profile/devices/:deviceId/trust`

#### 3. Remove a Device

- **Method:** `DELETE`
- **URL:** `{{base_url}}/user/profile/devices/:deviceId`

### K. Session Management

#### 1. Get Active Sessions

- **Method:** `GET`
- **URL:** `{{base_url}}/user/profile/sessions`

#### 2. Revoke Specific Session

- **Method:** `DELETE`
- **URL:** `{{base_url}}/user/profile/sessions/:sessionId`

#### 3. Revoke All Sessions

*Requires password. Optionally keeps current session active.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/profile/sessions/revoke-all`
- **Body:**

```json
{
  "password": "CurrentPassword@123",
  "keep_current": true
}
```

---

## Profile Module Testing Checklist

- [ ] Get Profile - Returns full user data with addresses and preferences
- [ ] Update Profile - Updates first_name, last_name, gender, date_of_birth
- [ ] Update Username - Requires password, checks uniqueness
- [ ] Email Change Flow:
  - [ ] Request sends OTP to new email
  - [ ] Verify updates email, resets email_verified
- [ ] Phone Change Flow:
  - [ ] Request sends OTP to new phone
  - [ ] Verify updates phone, resets phone_verified
- [ ] Update Address - PRESENT and PERMANENT types
- [ ] Get/Update Preferences - All notification settings work
- [ ] Deactivate Account - Password required, all sessions terminated
- [ ] Account Deletion:
  - [ ] Blocked if active dues/loans exist
  - [ ] Request sends OTP
  - [ ] Confirm schedules 30-day deletion
- [ ] Login History - Pagination works
- [ ] Device Management - List, trust, remove
- [ ] Session Management - List, revoke single, revoke all

---

## 7. User Credit Score Module (`/api/v1/user/credit`)

> **Purpose:** Manage credit scores, view factors, and dispute scores  
> - Score ranges: 300 (POOR) to 999 (EXCELLENT)  
> - Factors: Payment History (30%), Due Pattern (25%), Consistency (20%), Account Age (15%), Transaction Freq (10%)

### A. User Credit Score Queries

#### 1. Get Current Credit Score

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/score`
- **Headers:** `Authorization: Bearer {{user_token}}`

#### 2. Get Score Breakdown

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/score/breakdown`

#### 3. Get Score History

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/history?limit=20`

#### 4. Get Tier Benefits

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/tier-benefits`

#### 5. Dispute Score

- **Method:** `POST`
- **URL:** `{{base_url}}/user/credit/dispute`

### B. Admin Credit Score Management

#### 6. List Users by Score

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/admin/users?tier=POOR`

#### 7. Recalculate Score

- **Method:** `POST`
- **URL:** `{{base_url}}/user/credit/admin/recalculate/{{user_id}}`

#### 8. Adjust Score

- **Method:** `POST`
- **URL:** `{{base_url}}/user/credit/admin/adjust/{{user_id}}`

#### 9. Get Audit Log

- **Method:** `GET`
- **URL:** `{{base_url}}/user/credit/admin/audit-log`

#### 10. Resolve Dispute

- **Method:** `POST`
- **URL:** `{{base_url}}/user/credit/admin/disputes/{{dispute_id}}/resolve`

---

## Credit Score Module Testing Checklist

- [ ] Get Current Score - Returns score with tier
- [ ] Get Score Breakdown - Shows all 5 factors
- [ ] Get Score History - Pagination works
- [ ] Get Tier Benefits - Returns correct benefits
- [ ] Dispute Score - Creates new dispute
- [ ] Admin: List Users - Filter by tier works
- [ ] Admin: Recalculate - Triggers calculation
- [ ] Admin: Adjust Score - Updates score
- [ ] Admin: Audit Log - Shows changes
- [ ] Admin: Resolve Dispute - Applies adjustment

---
