# POST /api/v1/auth/validate - Token Validation Endpoint

## Overview

This endpoint validates access tokens for **ALL user types** (USER, SHOP, BANK, ADMIN) and returns user information if the token is valid.

## Endpoint Details

**URL:** `POST /api/v1/auth/validate`  
**Access:** Public (but requires valid token in Authorization header)  
**Rate Limit:** 100 requests/hour (generalLimiter)

## Request

### Headers (Required)

```
Authorization: Bearer {accessToken}
```

### Body

```json
{}
```

**Note:** No body parameters required. Send empty object or no body.

## Response

### Success Response (200 OK)

```json
{
    "success": true,
    "statusCode": 200,
    "message": "Token is valid",
    "data": {
        "user": {
            "id": "uuid-string",
            "email": "user@example.com",
            "name": "John Doe",
            "role": "USER"
        }
    }
}
```

### Response Data by User Type

#### 1. USER (Regular User)

```json
{
    "user": {
        "id": "uuid",
        "email": "user@example.com",
        "name": "John Doe",
        "role": "USER",
        "username": "johndoe",
        "phone": "01712345678",
        "profile_photo": "https://..."
    }
}
```

#### 2. SHOP (Shop Owner/Staff)

```json
{
    "user": {
        "id": "uuid",
        "email": "shop@example.com",
        "name": "My Shop Name",
        "role": "SHOP",
        "shop_code": "SHOP123",
        "phone": "01712345678",
        "owner_id": "owner-uuid",
        "profile_photo": "https://..."
    }
}
```

#### 3. BANK (Bank User)

```json
{
    "user": {
        "id": "uuid",
        "email": "bank@example.com",
        "name": "Bank Employee Name",
        "role": "BANK",
        "phone": "01712345678",
        "bank_id": "bank-uuid",
        "bank_name": "Dutch-Bangla Bank",
        "bank_code": "DBBL"
    }
}
```

#### 4. ADMIN (Platform Administrator)

```json
{
    "user": {
        "id": "uuid",
        "email": "admin@sohojogi.com",
        "name": "Admin Name",
        "role": "SUPER_ADMIN",
        "username": "admin",
        "permissions": ["users:write", "shops:approve", "*"]
    }
}
```

## Error Responses

### 401 Unauthorized - Missing Token

```json
{
    "success": false,
    "statusCode": 401,
    "message": "Access token required in Authorization header"
}
```

### 401 Unauthorized - Invalid Token

```json
{
    "success": false,
    "statusCode": 401,
    "message": "Invalid access token"
}
```

### 401 Unauthorized - Expired Token

```json
{
    "success": false,
    "statusCode": 401,
    "message": "Access token expired"
}
```

### 401 Unauthorized - User Not Found

```json
{
    "success": false,
    "statusCode": 401,
    "message": "User not found"
}
```

### 403 Forbidden - Account Inactive

```json
{
    "success": false,
    "statusCode": 403,
    "message": "Account is not active"
}
```

### 429 Too Many Requests - Rate Limit Exceeded

```json
{
    "success": false,
    "statusCode": 429,
    "message": "Too many requests. Please try again later.",
    "retryAfter": 3600
}
```

## Usage Examples

### JavaScript/Axios

```javascript
const axios = require("axios");

const validateToken = async (accessToken) => {
    try {
        const response = await axios.post(
            "https://api.sohojogi.com/api/v1/auth/validate",
            {},
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        );

        console.log("User:", response.data.data.user);
        return response.data.data.user;
    } catch (error) {
        console.error("Token validation failed:", error.response.data.message);
        throw error;
    }
};
```

### JavaScript/Fetch

```javascript
const validateToken = async (accessToken) => {
    const response = await fetch(
        "https://api.sohojogi.com/api/v1/auth/validate",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
        },
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message);
    }

    return data.data.user;
};
```

### cURL

```bash
curl -X POST https://api.sohojogi.com/api/v1/auth/validate \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Implementation Details

### Files Created

1. **auth.validation.js** - Joi validation schema (rejects any body params)
2. **auth.service.js** - Business logic for token validation
3. **auth.controller.js** - HTTP request handler
4. **auth.routes.js** - Route definition
5. **index.js** - Module exports

### Flow

1. Client sends POST request with `Authorization: Bearer {token}` header
2. Route middleware validates request (no body params allowed)
3. Controller extracts token from header
4. Service verifies token using `TokenService.verifyAccessToken()`
5. Service queries database based on user type (USER/SHOP/BANK/ADMIN)
6. Service validates user exists and account is ACTIVE
7. Service returns formatted user object
8. Controller sends success response

### Security Features

- ✅ Rate limiting (100 req/hour)
- ✅ Token expiration checking
- ✅ Database validation (user existence)
- ✅ Account status checking (ACTIVE only)
- ✅ No sensitive data in logs
- ✅ Proper error handling
- ✅ Type-safe user role handling

### Database Queries by User Type

**USER:**

```sql
SELECT id, email, CONCAT(first_name, ' ', last_name) as name,
       first_name, last_name, username, phone, status, profile_photo
FROM users WHERE id = $1
```

**SHOP:**

```sql
SELECT id, shop_name as name, business_email as email,
       shop_code, business_phone as phone, owner_id, status, logo_url as profile_photo
FROM shops WHERE id = $1
```

**BANK:**

```sql
SELECT bu.id, bu.email, bu.full_name as name, bu.phone, bu.status,
       b.bank_name, b.id as bank_id, b.bank_code
FROM bank_users bu
JOIN banks b ON bu.bank_id = b.id
WHERE bu.id = $1
```

**ADMIN:**

```sql
SELECT id, email, CONCAT(first_name, ' ', last_name) as name,
       first_name, last_name, username, role, permissions, status
FROM admins WHERE id = $1
```

## Use Cases

### Frontend App Initialization

When app loads, validate stored token to:

- Verify user is still logged in
- Get fresh user data
- Handle expired tokens gracefully

### API Gateway Pattern

Use as middleware check before routing to specific services

### Session Management

Periodically validate token to detect:

- Account deactivation
- Permission changes
- Token tampering

### Multi-tenant Applications

Identify user type and route to appropriate dashboard:

- USER → User Dashboard
- SHOP → Shop POS/Management
- BANK → Loan Management
- ADMIN → Platform Administration

## Notes

- Token must be valid JWT signed with server's secret
- Default token expiry: 3 hours (configurable)
- All user types use same endpoint
- Response format is consistent across user types
- Only `role` field changes based on user type
