# AUTH - USER MODULE ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1/user`

**Module:** Authentication - User  
**Description:** User registration, login, OTP verification, and password management

---

## 1. Register User (Complete Registration)

**Endpoint:** `POST /register`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

- **Content-Type:** `multipart/form-data`
- **Fields:**
    - `first_name` (string, required)
    - `last_name` (string, required)
    - `username` (string, required, unique)
    - `email` (string, required, unique)
    - `password` (string, required, min 6 chars)
    - `confirm_password` (string, required, must match password)
    - `phone` (string, required, unique)
    - `date_of_birth` (date, required, format: YYYY-MM-DD)
    - `nid_number` (string, required)
    - `nid_front` (file, required, image/jpeg or image/png)
    - `nid_back` (file, required, image/jpeg or image/png)
    - `present_address` (JSON string, required)

        ```json
        {
            "street": "123 Main St",
            "area": "Area Name",
            "division": "Division ID",
            "district": "District ID",
            "thana": "Thana ID",
            "postal_code": "12345"
        }
        ```

    - `permanent_address` (JSON string, optional)
    - `same_as_present` (boolean, if true permanent address = present address)
    - `terms_accepted` (boolean, required, must be true)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Registration successful. OTP sent to email/phone",
    "data": {
        "user_id": "uuid",
        "email": "user@example.com",
        "phone": "+880123456789",
        "status": "pending_verification"
    }
}
```

---

## 2. Check Availability

**Endpoint:** `POST /check-availability`  
**Authentication:** None  
**Rate Limit:** Strict Limiter (10 req/hour)

### Request

```json
{
    "email": "user@example.com",
    "phone": "+880123456789",
    "username": "username",
    "nid_number": "123456789"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "data": {
        "email": {
            "available": true,
            "message": "Email is available"
        },
        "phone": {
            "available": true,
            "message": "Phone is available"
        },
        "username": {
            "available": true,
            "message": "Username is available"
        },
        "nid_number": {
            "available": true,
            "message": "NID is available"
        }
    }
}
```

---

## 3. Login

**Endpoint:** `POST /login`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

```json
{
    "identifier": "user@example.com",
    "password": "password123",
    "device_info": {
        "device_name": "Chrome on Windows",
        "browser": "Chrome",
        "os": "Windows 10"
    }
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIs...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
        "expires_in": 3600,
        "user": {
            "user_id": "uuid",
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "phone": "+880123456789",
            "profile_image": "url"
        }
    }
}
```

---

## 4. Verify OTP

**Endpoint:** `POST /verify-otp`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

```json
{
    "email": "user@example.com",
    "otp_code": "123456"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP verified successfully",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIs...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
        "expires_in": 3600,
        "user": {
            "user_id": "uuid",
            "status": "active"
        }
    }
}
```

---

## 5. Resend OTP

**Endpoint:** `POST /resend-otp`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

```json
{
    "email": "user@example.com",
    "type": "email"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP resent to email",
    "data": {
        "expires_in": 600
    }
}
```

---

## 6. Refresh Token

**Endpoint:** `POST /refresh-token`  
**Authentication:** None  
**Rate Limit:** General Limiter (100 req/hour)

### Request

```json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Token refreshed successfully",
    "data": {
        "access_token": "eyJhbGciOiJIUzI1NiIs...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
        "expires_in": 3600
    }
}
```

---

## 7. Forgot Password

**Endpoint:** `POST /forgot-password`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

```json
{
    "email": "user@example.com"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset link sent to email",
    "data": {
        "reset_token_expires": 1800
    }
}
```

---

## 8. Reset Password

**Endpoint:** `POST /reset-password`  
**Authentication:** None  
**Rate Limit:** Auth Limiter (5 req/min)

### Request

```json
{
    "token": "reset_token_from_email",
    "new_password": "newpassword123",
    "confirm_password": "newpassword123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Password reset successfully",
    "data": {
        "message": "You can now login with your new password"
    }
}
```

---

## 9. Logout

**Endpoint:** `POST /logout`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Request

```json
{
    "logout_all": false
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Logout successful"
}
```

---

## 10. Change Password

**Endpoint:** `POST /change-password`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Request

```json
{
    "current_password": "oldpassword123",
    "new_password": "newpassword123",
    "confirm_password": "newpassword123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Password changed successfully"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
    "success": false,
    "message": "Validation error",
    "errors": [
        {
            "field": "email",
            "message": "Invalid email format"
        }
    ]
}
```

### 409 Conflict (Email/Phone/Username already exists)

```json
{
    "success": false,
    "message": "Email already registered",
    "code": "EMAIL_EXISTS"
}
```

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Invalid credentials",
    "code": "INVALID_CREDENTIALS"
}
```

### 429 Too Many Requests

```json
{
    "success": false,
    "message": "Too many requests. Please try again later.",
    "retryAfter": 3600
}
```

---

## Postman Collection Setup

**Environment Variables:**

```
BASE_URL: http://localhost:3000/api/v1
USER_TOKEN: {access_token from login}
REFRESH_TOKEN: {refresh_token from login}
```

**Pre-request Script (for all requests):**

```javascript
// Add timestamp to requests
pm.environment.set("timestamp", new Date().toISOString());
```

**Tests Script (for verification):**

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has success flag", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
});
```
