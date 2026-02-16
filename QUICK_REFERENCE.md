# 🚀 Token Validation Endpoint - Quick Reference

## Endpoint

```
POST /api/v1/auth/validate
```

## Request

```http
POST /api/v1/auth/validate HTTP/1.1
Host: api.sohojogi.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{}
```

## Response (Success)

```json
{
    "success": true,
    "statusCode": 200,
    "message": "Token is valid",
    "data": {
        "user": {
            "id": "uuid",
            "email": "user@example.com",
            "name": "John Doe",
            "role": "USER"
        }
    }
}
```

## User Roles

- `USER` - Regular users
- `SHOP` - Shop owners/staff
- `BANK` - Bank users
- `ADMIN` / `SUPER_ADMIN` - Platform administrators

## Status Codes

- `200` - Token valid, user data returned
- `401` - Token missing/invalid/expired or user not found
- `403` - Account not active
- `429` - Rate limit exceeded (100 req/hour)

## Quick Test (cURL)

```bash
curl -X POST http://localhost:3000/api/v1/auth/validate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Quick Test (JavaScript)

```javascript
const response = await fetch("/api/v1/auth/validate", {
    method: "POST",
    headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
});

const {user} = (await response.json()).data;
console.log("User:", user);
```

## Files Location

```
src/modules/auth/common/
├── auth.validation.js  - Joi schema
├── auth.service.js     - Business logic
├── auth.controller.js  - HTTP handler
├── auth.routes.js      - Route definition
└── index.js            - Module exports
```

## Implementation Details

- ✅ Validates JWT token
- ✅ Queries database based on user type
- ✅ Checks account status (ACTIVE)
- ✅ Returns role-specific user data
- ✅ Rate limited (100 req/hour)
- ✅ Secure error handling
- ✅ Works for all user types (USER/SHOP/BANK/ADMIN)

## Common Use Cases

1. **App Initialization** - Validate token on app load
2. **Protected Routes** - Guard routes requiring authentication
3. **User Info Retrieval** - Get current user data from token
4. **Session Check** - Verify token still valid before API calls
5. **Multi-tenant Routing** - Route users based on role

## Error Messages

| Error                   | Reason                       | Action                    |
| ----------------------- | ---------------------------- | ------------------------- |
| "Access token required" | Missing Authorization header | Add token to header       |
| "Invalid access token"  | Token malformed/tampered     | Clear token, re-login     |
| "Access token expired"  | Token TTL exceeded           | Refresh token or re-login |
| "User not found"        | User deleted from database   | Clear token, re-login     |
| "Account is not active" | User/account suspended       | Contact support           |

## Security Notes

- Token is **NOT** included in response
- No sensitive data logged
- Rate limiting prevents abuse
- Database queries are parameterized (SQL injection safe)
- Only active accounts can validate tokens
- Token expiry enforced (default: 3 hours)

## Documentation Files

- `API_DOCUMENTATION_AUTH_VALIDATE.md` - Full API documentation
- `IMPLEMENTATION_SUMMARY_AUTH_VALIDATE.md` - Implementation details
- `FRONTEND_INTEGRATION_EXAMPLES.js` - Frontend code examples
- `QUICK_REFERENCE.md` - This file

## Support

For questions or issues, check the comprehensive documentation files above.

---

✅ **Status:** Production Ready
📅 **Created:** January 21, 2026
🔧 **Maintainer:** Backend Development Team
