# USER - PROFILE MODULE ENDPOINTS

**Base URL:** `http://localhost:5001/api/v1/user/profile`

**Module:** User Profile Management  
**Description:** Comprehensive user profile management including personal info, addresses, preferences, photos, devices, sessions, and account management

---

## Table of Contents

1. [Get User Profile](#1-get-user-profile)
2. [Update Profile](#2-update-profile)
3. [Update Username](#3-update-username)
4. [Request Email Change](#4-request-email-change)
5. [Verify Email Change](#5-verify-email-change)
6. [Request Phone Change](#6-request-phone-change)
7. [Verify Phone Change](#7-verify-phone-change)
8. [Update Address](#8-update-address)
9. [Get Preferences](#9-get-preferences)
10. [Update Preferences](#10-update-preferences)
11. [Update Profile Photo](#11-update-profile-photo)
12. [Update Cover Photo](#12-update-cover-photo)
13. [Remove Profile Photo](#13-remove-profile-photo)
14. [Deactivate Account](#14-deactivate-account)
15. [Request Account Deletion](#15-request-account-deletion)
16. [Confirm Account Deletion](#16-confirm-account-deletion)
17. [Get Login History](#17-get-login-history)
18. [Get User Devices](#18-get-user-devices)
19. [Trust Device](#19-trust-device)
20. [Remove Device](#20-remove-device)
21. [Get Active Sessions](#21-get-active-sessions)
22. [Revoke Session](#22-revoke-session)
23. [Revoke All Sessions](#23-revoke-all-sessions)

---

## 1. Get User Profile

**Endpoint:** `GET /`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Profile retrieved successfully",
    "data": {
        "user": {
            "id": "uuid",
            "username": "johndoe",
            "email": "john@example.com",
            "phone": "+880123456789",
            "first_name": "John",
            "last_name": "Doe",
            "full_name": "John Doe",
            "gender": "male",
            "date_of_birth": "1990-01-15",
            "profile_photo": "/uploads/profile/photo-1705430400000-123456789.jpg",
            "cover_photo": "/uploads/profile/cover-1705430400000-987654321.jpg",
            "status": "ACTIVE",
            "referral_code": "JOHN123",
            "verification": {
                "email_verified": true,
                "phone_verified": true,
                "nid_verified": true
            }
        }
    }
}
```

---

## 2. Update Profile

**Endpoint:** `PATCH /`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "first_name": "John",
    "last_name": "Doe",
    "gender": "male",
    "date_of_birth": "1990-01-15"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Profile updated successfully",
    "data": {
        "user": {
            "id": "uuid",
            "first_name": "John",
            "last_name": "Doe",
            "gender": "male",
            "date_of_birth": "1990-01-15"
        }
    }
}
```

---

## 3. Update Username

**Endpoint:** `PATCH /username`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "username": "newusername",
    "password": "currentpassword123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Username updated successfully",
    "data": {
        "username": "newusername"
    }
}
```

---

## 4. Request Email Change

**Endpoint:** `POST /email/change`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "new_email": "newemail@example.com",
    "password": "currentpassword123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP sent to new email",
    "data": {
        "new_email": "newemail@example.com",
        "expires_in": 600
    }
}
```

---

## 5. Verify Email Change

**Endpoint:** `POST /email/verify`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** OTP Limiter (5 req/min)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "otp_code": "123456",
    "new_email": "newemail@example.com"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Email changed successfully",
    "data": {
        "new_email": "newemail@example.com"
    }
}
```

---

## 6. Request Phone Change

**Endpoint:** `POST /phone/change`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "new_phone": "+880987654321",
    "password": "currentpassword123"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "OTP sent to new phone",
    "data": {
        "new_phone": "+880987654321",
        "expires_in": 600
    }
}
```

---

## 7. Verify Phone Change

**Endpoint:** `POST /phone/verify`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** OTP Limiter (5 req/min)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "otp_code": "123456",
    "new_phone": "+880987654321"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Phone changed successfully",
    "data": {
        "new_phone": "+880987654321"
    }
}
```

---

## 8. Update Address

**Endpoint:** `PUT /address`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "address_type": "present",
    "division_id": "division-uuid",
    "district_id": "district-uuid",
    "thana_id": "thana-uuid",
    "detailed_address": "123 New Street"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Address updated successfully",
    "data": {
        "address_id": "addr-uuid"
    }
}
```

---

## 9. Get Preferences

**Endpoint:** `GET /preferences`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Preferences retrieved successfully",
    "data": {
        "preferences": {
            "language": "en",
            "currency": "BDT",
            "timezone": "Asia/Dhaka",
            "theme": "light",
            "notification_email": true,
            "notification_sms": true,
            "notification_push": true
        }
    }
}
```

---

## 10. Update Preferences

**Endpoint:** `PATCH /preferences`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "language": "en",
    "currency": "BDT",
    "timezone": "Asia/Dhaka",
    "theme": "dark",
    "notification_email": true,
    "notification_sms": false,
    "notification_push": true
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Preferences updated successfully",
    "data": {
        "preferences": {
            "language": "en",
            "currency": "BDT",
            "timezone": "Asia/Dhaka",
            "theme": "dark",
            "notification_email": true,
            "notification_sms": false,
            "notification_push": true
        }
    }
}
```

---

## 11. Update Profile Photo

**Endpoint:** `POST /photo`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: multipart/form-data
```

### Request

- **profile_photo** (file, required, JPEG/PNG/WebP/GIF, max 5MB)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Profile photo updated successfully",
    "data": {
        "profile_photo": "/uploads/profile/profile-1705430400000-123456789.jpg"
    }
}
```

---

## 12. Update Cover Photo

**Endpoint:** `POST /cover`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: multipart/form-data
```

### Request

- **cover_photo** (file, required, JPEG/PNG/WebP/GIF, max 5MB)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Cover photo updated successfully",
    "data": {
        "cover_photo": "/uploads/profile/cover-1705430400000-987654321.jpg"
    }
}
```

---

## 13. Remove Profile Photo

**Endpoint:** `DELETE /photo`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Profile photo removed successfully"
}
```

---

## 14. Deactivate Account

**Endpoint:** `POST /deactivate`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "password": "currentpassword123",
    "reason": "Taking a break"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Account deactivated successfully"
}
```

---

## 15. Request Account Deletion

**Endpoint:** `POST /delete/request`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "password": "currentpassword123",
    "reason": "No longer needed"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Account deletion OTP sent to your email",
    "data": {
        "warning": "Your account will be permanently deleted after OTP verification",
        "expires_in": 600
    }
}
```

---

## 16. Confirm Account Deletion

**Endpoint:** `POST /delete/confirm`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** OTP Limiter (5 req/min)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "otp_code": "123456"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Account deleted successfully",
    "data": {
        "deletion_date": "2024-01-17T12:00:00Z",
        "note": "Your account and all associated data have been permanently deleted"
    }
}
```

---

## 17. Get Login History

**Endpoint:** `GET /login-history`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Query Parameters

- **page** (optional, default: 1) - Page number
- **limit** (optional, default: 20) - Records per page
- **success_only** (optional, default: false) - Filter only successful logins

### Response (200 OK)

```json
{
    "success": true,
    "message": "Login history retrieved successfully",
    "data": {
        "logins": [
            {
                "id": "uuid",
                "ip_address": "192.168.1.1",
                "user_agent": "Mozilla/5.0...",
                "device_info": {
                    "device_name": "My Phone",
                    "device_type": "mobile"
                },
                "created_at": "2024-01-17T10:30:00Z",
                "success": true
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 45
        }
    }
}
```

---

## 18. Get User Devices

**Endpoint:** `GET /devices`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Devices retrieved successfully",
    "data": {
        "devices": [
            {
                "id": "uuid",
                "device_name": "My Phone",
                "device_type": "mobile",
                "device_token": "token123...",
                "is_trusted": false,
                "last_seen": "2024-01-17T10:30:00Z",
                "created_at": "2024-01-15T08:00:00Z"
            }
        ]
    }
}
```

---

## 19. Trust Device

**Endpoint:** `PATCH /devices/:deviceId/trust`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### URL Parameters

- **deviceId** (required) - UUID of the device

### Response (200 OK)

```json
{
    "success": true,
    "message": "Device trusted successfully"
}
```

---

## 20. Remove Device

**Endpoint:** `DELETE /devices/:deviceId`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### URL Parameters

- **deviceId** (required) - UUID of the device

### Response (200 OK)

```json
{
    "success": true,
    "message": "Device removed successfully"
}
```

---

## 21. Get Active Sessions

**Endpoint:** `GET /sessions`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Sessions retrieved successfully",
    "data": {
        "sessions": [
            {
                "id": "uuid",
                "device_info": {
                    "device_type": "mobile",
                    "device_name": "My Phone"
                },
                "ip_address": "192.168.1.1",
                "user_agent": "Mozilla/5.0...",
                "created_at": "2024-01-17T08:00:00Z",
                "last_activity": "2024-01-17T10:30:00Z",
                "expires_at": "2024-01-24T08:00:00Z"
            }
        ]
    }
}
```

---

## 22. Revoke Session

**Endpoint:** `DELETE /sessions/:sessionId`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Headers

```
Authorization: Bearer {access_token}
```

### URL Parameters

- **sessionId** (required) - UUID of the session

### Response (200 OK)

```json
{
    "success": true,
    "message": "Session revoked successfully"
}
```

---

## 23. Revoke All Sessions

**Endpoint:** `POST /sessions/revoke-all`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** Strict Limiter (10 req/hour)

### Headers

```
Authorization: Bearer {access_token}
Content-Type: application/json
```

### Request

```json
{
    "password": "currentpassword123",
    "keep_current": true
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "All sessions revoked successfully",
    "data": {
        "sessions_revoked": 5
    }
}
```

---

## Error Responses

### 400 Bad Request

```json
{
    "success": false,
    "message": "Invalid request data",
    "code": "BAD_REQUEST"
}
```

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Unauthorized. Please login first.",
    "code": "UNAUTHORIZED"
}
```

### 403 Forbidden

```json
{
    "success": false,
    "message": "Invalid password",
    "code": "INVALID_PASSWORD"
}
```

### 404 Not Found

```json
{
    "success": false,
    "message": "User profile not found",
    "code": "NOT_FOUND"
}
```

### 409 Conflict

```json
{
    "success": false,
    "message": "Email already in use",
    "code": "CONFLICT"
}
```

### 429 Too Many Requests

```json
{
    "success": false,
    "message": "Too many requests. Please try again later.",
    "code": "RATE_LIMIT_EXCEEDED"
}
```

---

## Postman Setup

**Pre-request Script:**

```javascript
pm.request.headers.add({
    key: "Authorization",
    value: "Bearer " + pm.environment.get("ACCESS_TOKEN"),
    disabled: false,
});
```

**Test Script:**

```javascript
pm.test("Response is successful", function () {
    pm.expect(pm.response.json().success).to.equal(true);
});
```
