# SOHOJOGI API Testing Guide (Postman)

This guide provides a comprehensive reference for testing the Sohojogi Authentication APIs using Postman.

## 🌍 Base Configuration

- **Base URL:** `http://localhost:5000/api/v1`
- **Content-Type:** `application/json` (unless specified otherwise)

---

## 1. Auth Consistency - Overview

Every entity (`User`, `Shop`, `Admin`, `Bank`) now follows the same consistent 2-step Login flow and standardized route naming.

1.  **Step 1:** `POST /api/v1/{entity}/login`
    *   Body: `{ "identifier": "...", "password": "..." }`
    *   Response: `{ "message": "2FA code sent", "requires_2fa": true }` (No Tokens)
2.  **Step 2:** `POST /api/v1/{entity}/verify-otp`
    *   Body: `{ "identifier": "...", "otp": "...", "purpose": "LOGIN" }` (Purpose is optional for some, but recommended)
    *   Response: `{ "message": "Login successful", "access_token": "...", ... }`
3.  **Resend:** `POST /api/v1/{entity}/resend-otp`

---

## 2. User Module (`/user`)

#### 1. Register User

### A. Public Routes

#### 1. Register User (Multipart Form-Data)

*Handles file uploads for NID.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/register`
- **Body:** `form-data`
  - `first_name`: John (Text)
  - `last_name`: Doe (Text)
  - `username`: johndoe123 (Text)
  - `email`: <john@example.com> (Text)
  - `phone`: 01700000000 (Text)
  - `password`: Password@123 (Text)
  - `confirm_password`: Password@123 (Text)
  - `date_of_birth`: 1990-01-01 (Text)
  - `gender`: MALE (Text)
  - `nid_number`: 1234567890 (Text)
  - `present_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"123 St"}` (Text/JSON String)
  - `permanent_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"456 Old St"}` (Text/JSON String)
  - `same_as_present`: false (Text/Boolean)
  - `terms_accepted`: true (Text/Boolean)
  - `nid_front`: (Select File)
  - `nid_back`: (Select File)

#### 2. Check Availability

*Check if unique fields are taken.*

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

#### 3. Login

- **Method:** `POST`
- **URL:** `{{base_url}}/user/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com", 
      "password": "Password@123",
      "device_info": {
        "device_id": "unique-device-id",
        "device_name": "Postman",
        "device_type": "DESKTOP"
      }
    }
    ```

    *Response: 200 OK. `{ "otp_sent": true, "user_id": "...", "message": "2FA code sent..." }`*
    *NEXT STEP: Call `/auth/verify-otp` with `role: "USER"`, `purpose: "LOGIN"`, and the received OTP.*

#### 4. Verify OTP

- **Method:** `POST`
- **URL:** `{{base_url}}/user/verify-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "user-uuid-or-email",
      "otp_code": "123456",
      "purpose": "REGISTRATION" 
    }
    ```

#### 5. Resend OTP

- **Method:** `POST`
- **URL:** `{{base_url}}/user/resend-otp`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "user-uuid-or-email",
      "purpose": "REGISTRATION",
      "channel": "EMAIL"
    }
    ```

#### 6. Refresh Token

- **Method:** `POST`
- **URL:** `{{base_url}}/user/refresh`
- **Body:** `raw (JSON)`


- **Method:** `POST`
- **URL:** `{{base_url}}/user/refresh`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "your_refresh_token_here"
    }
    ```

#### 7. Forgot Password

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

    *Response: Success message (OTP sent to email).*

#### 8. Reset Password

*Complete password reset with OTP and reset token.*

- **Method:** `POST`
- **URL:** `{{base_url}}/user/reset-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "john@example.com",
      "token": "reset-token-received-in-email-link",
      "otp_code": "123456",
      "new_password": "NewPassword@123"
    }
    ```

### B. Protected Routes

*Requires Header: `Authorization: Bearer <access_token>`*

#### 9. Get Profile (Me)

- **Method:** `GET`
- **URL:** `{{base_url}}/user/me`

#### 10. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/user/change-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword@123",
      "new_password": "NewPassword@123"
    }
    ```

#### 11. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/user/logout`
- **Body:** `raw (JSON)`

    ```json
    {
      "refresh_token": "token_to_invalidate"
    }
    ```

---

## 2. Shop Module (`/shop`)

### A. Public Routes

#### 1. Register Shop (Multipart Form-Data)

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/register`
- **Body:** `form-data`
  - `shop_name`: My General Store (Text)
  - `business_email`: <shop@example.com> (Text)
  - `business_phone`: 01711111111 (Text)
  - `password`: ShopPass@123 (Text)
  - `shop_type_id`: 1 (Text)
  - `shop_address`: `{"division_id":1,"district_id":1,"thana_id":1,"detailed_address":"Shop Area"}` (Text/JSON String)
  - `owner_username`: johndoe123 (Text) *(Existing User)*
  - `tin_number`: 12345678 (Text)
  - `trade_license_number`: TR123456 (Text)
  - `terms_accepted`: true (Text/Boolean)
  - `trade_license_doc`: (Select File)
  - `tin_certificate_doc`: (Select File)

#### 2. Check Shop Status

*Check registration/approval status.*

- **Method:** `GET`
- **URL:** `{{base_url}}/shop/status/:shopId`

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
        "device_name": "Postman"
      }
    }
    ```

    *Response: `requires_2fa: true`, `shop_id`: "UUID", `message`: "2FA code sent..."*

#### 4. Verify 2FA (Step 2)

*Complete login with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/verify-2fa`
- **Body:** `raw (JSON)`

    ```json
    {
      "shop_id": "shop-uuid-from-login-response",
      "otp_code": "123456"
    }
    ```

    *Response: `access_token`, `refresh_token`, `shop` profile.*

#### 5. Forgot Password

- **Method:** `POST`
- **URL:** `{{base_url}}/shop/forgot-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "identifier": "shop@example.com"
    }
    ```

#### 6. Reset Password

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

### B. Protected Routes (Shop)

*Requires Header: `Authorization: Bearer <shop_access_token>`*

#### 7. Get Shop Profile

- **Method:** `GET`
- **URL:** `{{base_url}}/shop/me`

---

## 3. Admin Module (`/admin`)

### A. Public Routes

#### 1. Admin Login (Step 1)

*Validate credentials and initiate 2FA.*

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "email": "admin@sohojogi.com",
      "password": "AdminPass@123",
      "device_info": {}
    }
    ```

    *Response: `requires_2fa: true`, `admin_id`: "UUID", `message`: "2FA code sent..."*

#### 2. Verify 2FA (Step 2)

*Complete login with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/verify-2fa`
- **Body:** `raw (JSON)`

    ```json
    {
      "admin_id": "admin-uuid-from-login-response",
      "otp_code": "123456"
    }
    ```

    *Response: `access_token`, `refresh_token`, `admin` profile.*

### B. Protected Admin Routes

*Requires Header: `Authorization: Bearer <admin_access_token>`*

#### 3. Get Dashboard Stats

- **Method:** `GET`
- **URL:** `{{base_url}}/admin/dashboard`

#### 4. Change Password

- **Method:** `POST`
- **URL:** `{{base_url}}/admin/change-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "current_password": "OldPassword",
      "new_password": "NewPassword"
    }
    ```

---

## 4. Bank Module (`/bank`)

### A. Public Routes

#### 1. Bank Login (Step 1)

*Validate credentials and initiate 2FA.*

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/login`
- **Body:** `raw (JSON)`

    ```json
    {
      "email": "bank@partner.com",
      "password": "BankPass@123",
      "device_info": {}
    }
    ```

    *Response: `requires_2fa: true`, `bank_id`: "UUID", `message`: "2FA code sent..."*

#### 2. Verify 2FA (Step 2)

*Complete login with OTP.*

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/verify-2fa`
- **Body:** `raw (JSON)`

    ```json
    {
      "bank_id": "bank-uuid-from-login-response",
      "otp_code": "123456"
    }
    ```

    *Response: `access_token`, `refresh_token`, `bank` profile.*

#### 3. Forgot Password

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/forgot-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "email": "bank@partner.com"
    }
    ```

#### 4. Reset Password

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/reset-password`
- **Body:** `raw (JSON)`

    ```json
    {
      "token": "reset-token",
      "otp_code": "123456",
      "new_password": "NewBankPass@123"
    }
    ```

    *(Note: Bank service might infer email from token/otp or require it)*

### B. Protected Bank Routes

*Requires Header: `Authorization: Bearer <bank_access_token>`*

#### 5. Logout

- **Method:** `POST`
- **URL:** `{{base_url}}/bank/logout`
