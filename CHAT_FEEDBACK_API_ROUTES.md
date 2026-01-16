# SHOJOGI Chat & Feedback API Documentation

**Last Updated:** January 16, 2026  
**API Version:** v1  
**Base URL:** `http://localhost:5000/api/v1`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Chat Module](#chat-module)
3. [Feedback Module](#feedback-module)
4. [Error Responses](#error-responses)
5. [Testing in Postman](#testing-in-postman)

---

## Authentication

### Bearer Token

All endpoints require authentication via Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### User Types

- **USER** - Regular users
- **SHOP** - Shop owners
- **BANK** - Bank representatives
- **ADMIN** - System administrators

---

## Chat Module

### Base URL: `/api/v1/chat`

All chat endpoints are accessible to all user types (USER, SHOP, BANK, ADMIN).

---

### 1. Start/Get Conversation

**Endpoint:** `POST /conversations`

**Description:** Start a new conversation or get existing conversation with another participant.

**Authentication:** Required (All user types)

**Request Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "target_type": "USER",
  "target_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Valid target_type values:**

- `USER` - Regular user
- `SHOP` - Shop owner
- `BANK` - Bank representative
- `ADMIN` - Administrator

**Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": 1,
      "participant1_type": "USER",
      "participant1_id": "550e8400-e29b-41d4-a716-446655440001",
      "participant2_type": "USER",
      "participant2_id": "550e8400-e29b-41d4-a716-446655440000",
      "last_message_at": null,
      "participant1_unread": 0,
      "participant2_unread": 0,
      "is_active": true,
      "created_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Conversation ready"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/chat/conversations \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "target_type": "USER",
    "target_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

---

### 2. Get All Conversations

**Endpoint:** `GET /conversations`

**Description:** Retrieve all conversations for the authenticated user.

**Authentication:** Required (All user types)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| filterType | string | No | Filter by participant type (USER, SHOP, BANK, ADMIN) |
| hasUnread | boolean | No | Filter conversations with unread messages (true/false) |
| sortBy | string | No | Sort by: last_message_at, created_at, unread (default: last_message_at) |
| sortOrder | string | No | ASC or DESC (default: DESC) |
| page | number | No | Page number (default: 1) |
| limit | number | No | Results per page (default: 20, max: 50) |

**Request Example:**

```
GET /conversations?filterType=USER&page=1&limit=20
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": 1,
        "participant1_type": "USER",
        "participant1_id": "550e8400-e29b-41d4-a716-446655440001",
        "participant2_type": "SHOP",
        "participant2_id": "550e8400-e29b-41d4-a716-446655440000",
        "last_message_at": "2026-01-16T19:41:50.000Z",
        "participant1_unread": 2,
        "participant2_unread": 0,
        "created_at": "2026-01-16T19:40:00.000Z"
      }
    ],
    "total_unread": 2,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  },
  "message": "Conversations retrieved successfully"
}
```

**Example cURL:**

```bash
curl -X GET "http://localhost:5000/api/v1/chat/conversations?page=1&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 3. Get Messages in Conversation

**Endpoint:** `GET /conversations/:conversationId/messages`

**Description:** Retrieve messages from a specific conversation.

**Authentication:** Required (All user types)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| conversationId | number | Yes | Conversation ID |

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | number | No | Page number (default: 1) |
| limit | number | No | Results per page (default: 50, max: 100) |

**Request Example:**

```
GET /conversations/1/messages?page=1&limit=50
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": 1,
        "conversation_id": 1,
        "sender_type": "USER",
        "sender_id": "550e8400-e29b-41d4-a716-446655440001",
        "message_type": "TEXT",
        "message_content": "Hello! How are you?",
        "attachments": null,
        "is_read": true,
        "read_at": "2026-01-16T19:41:50.000Z",
        "created_at": "2026-01-16T19:40:00.000Z"
      }
    ],
    "conversation": {
      "id": 1,
      "participant1_type": "USER",
      "participant1_id": "550e8400-e29b-41d4-a716-446655440001",
      "participant2_type": "SHOP",
      "participant2_id": "550e8400-e29b-41d4-a716-446655440000"
    },
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 10,
      "totalPages": 1
    }
  },
  "message": "Messages retrieved successfully"
}
```

**Example cURL:**

```bash
curl -X GET "http://localhost:5000/api/v1/chat/conversations/1/messages?page=1&limit=50" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 4. Send Message

**Endpoint:** `POST /conversations/:conversationId/messages`

**Description:** Send a text message in a conversation.

**Authentication:** Required (All user types)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| conversationId | number | Yes | Conversation ID |

**Request Body:**

```json
{
  "content": "This is my message",
  "type": "TEXT",
  "attachments": null
}
```

**Message Types:**

- `TEXT` - Plain text message (default)
- `IMAGE` - Image message
- `FILE` - File message
- `VOICE` - Voice message
- `SYSTEM` - System message

**Attachments Structure (optional):**

```json
{
  "attachments": [
    {
      "url": "https://example.com/image.jpg",
      "name": "image.jpg",
      "type": "image/jpeg",
      "size": 1024,
      "thumbnail": "https://example.com/thumb.jpg"
    }
  ]
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "message": {
      "id": 123,
      "conversation_id": 1,
      "sender_type": "USER",
      "sender_id": "550e8400-e29b-41d4-a716-446655440001",
      "message_type": "TEXT",
      "message_content": "This is my message",
      "is_read": false,
      "delivery_status": "SENT",
      "created_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Message sent successfully"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/chat/conversations/1/messages \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "content": "This is my message",
    "type": "TEXT"
  }'
```

---

### 5. Send Attachment

**Endpoint:** `POST /conversations/:conversationId/attachments`

**Description:** Send a file attachment in a conversation.

**Authentication:** Required (All user types)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| conversationId | number | Yes | Conversation ID |

**Request Body:**

```json
{
  "file_url": "https://example.com/document.pdf",
  "file_name": "document.pdf",
  "file_type": "application/pdf",
  "file_size": 2048000,
  "thumbnail_url": "https://example.com/thumb.jpg"
}
```

**Constraints:**

- Max file size: 50MB (52,428,800 bytes)
- Max 10 attachments per message
- file_type is required
- file_name is required
- thumbnail_url is optional

**Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "message": {
      "id": 124,
      "conversation_id": 1,
      "sender_type": "USER",
      "sender_id": "550e8400-e29b-41d4-a716-446655440001",
      "message_type": "FILE",
      "message_content": "document.pdf",
      "attachments": [
        {
          "url": "https://example.com/document.pdf",
          "name": "document.pdf",
          "type": "application/pdf",
          "size": 2048000,
          "thumbnail": "https://example.com/thumb.jpg"
        }
      ],
      "created_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Attachment sent successfully"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/chat/conversations/1/attachments \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "file_url": "https://example.com/document.pdf",
    "file_name": "document.pdf",
    "file_type": "application/pdf",
    "file_size": 2048000
  }'
```

---

### 6. Send Typing Indicator

**Endpoint:** `POST /conversations/:conversationId/typing`

**Description:** Notify other participant that user is typing.

**Authentication:** Required (All user types)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| conversationId | number | Yes | Conversation ID |

**Request Body:**

```json
{
  "is_typing": true
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "typing_status": "User is typing..."
  },
  "message": "Typing indicator sent"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/chat/conversations/1/typing \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "is_typing": true
  }'
```

---

### 7. Block Participant

**Endpoint:** `POST /block`

**Description:** Block a participant from starting conversations or sending messages.

**Authentication:** Required (All user types)

**Request Body:**

```json
{
  "target_type": "USER",
  "target_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Valid target_type values:**

- `USER`
- `SHOP`
- `BANK`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "blocked": {
      "blocker_type": "USER",
      "blocker_id": "550e8400-e29b-41d4-a716-446655440001",
      "blocked_type": "USER",
      "blocked_id": "550e8400-e29b-41d4-a716-446655440000",
      "created_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Participant blocked successfully"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/chat/block \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "target_type": "USER",
    "target_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

---

### 8. Unblock Participant

**Endpoint:** `DELETE /block`

**Description:** Unblock a previously blocked participant.

**Authentication:** Required (All user types)

**Request Body:**

```json
{
  "target_type": "USER",
  "target_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "unblocked": true
  },
  "message": "Participant unblocked successfully"
}
```

**Example cURL:**

```bash
curl -X DELETE http://localhost:5000/api/v1/chat/block \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "target_type": "USER",
    "target_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

---

### 9. Get Blocked List

**Endpoint:** `GET /blocked`

**Description:** Get list of all blocked participants.

**Authentication:** Required (All user types)

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "blocked_list": [
      {
        "id": 1,
        "blocked_type": "USER",
        "blocked_id": "550e8400-e29b-41d4-a716-446655440000",
        "reason": null,
        "created_at": "2026-01-16T19:41:50.000Z"
      },
      {
        "id": 2,
        "blocked_type": "SHOP",
        "blocked_id": "550e8400-e29b-41d4-a716-446655440002",
        "reason": "Spam messages",
        "created_at": "2026-01-16T19:42:00.000Z"
      }
    ]
  },
  "message": "Blocked list retrieved"
}
```

**Example cURL:**

```bash
curl -X GET http://localhost:5000/api/v1/chat/blocked \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

## Feedback Module

### Base URL: `/api/v1/feedback`

**Access:**

- **Submit Feedback:** USER, SHOP, BANK
- **View & Manage:** ADMIN only

---

### 1. Submit Feedback

**Endpoint:** `POST /`

**Description:** Submit feedback about the platform.

**Authentication:** Required (USER, SHOP, BANK only)

**Request Body:**

```json
{
  "category": "BUG_REPORT",
  "rating": 4,
  "title": "Login issue on mobile",
  "description": "When I try to login using Chrome on mobile, it keeps showing error 401. I've tried clearing cache but still the same issue. Please help.",
  "app_version": "1.0.2",
  "device_info": {
    "platform": "Android",
    "os_version": "12",
    "device_model": "Samsung Galaxy A12",
    "screen_size": "6.5 inches"
  }
}
```

**Categories:**

- `BUG_REPORT` - Report a bug
- `FEATURE_REQUEST` - Request new feature
- `GENERAL` - General feedback
- `USABILITY` - Usability issue
- `PERFORMANCE` - Performance issue
- `SUGGESTION` - Suggestion/Idea
- `COMPLAINT` - Complaint
- `APPRECIATION` - Praise/Appreciation

**Rating:** 1-5 (optional)

**Constraints:**

- Title: 3-200 characters (required)
- Description: 10-5000 characters (required)

**Response (201 Created):**

```json
{
  "success": true,
  "data": {
    "feedback": {
      "id": 1,
      "category": "BUG_REPORT",
      "rating": 4,
      "title": "Login issue on mobile",
      "description": "When I try to login using Chrome on mobile...",
      "status": "PENDING",
      "created_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Feedback submitted successfully"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/feedback \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "category": "BUG_REPORT",
    "rating": 4,
    "title": "Login issue on mobile",
    "description": "When I try to login using Chrome on mobile, it keeps showing error 401. I'\''ve tried clearing cache but still the same issue."
  }'
```

---

### 2. Get Own Feedback History

**Endpoint:** `GET /my`

**Description:** Get all feedback submitted by the authenticated user.

**Authentication:** Required (USER, SHOP, BANK only)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | number | No | Page number (default: 1) |
| limit | number | No | Results per page (default: 20, max: 50) |

**Request Example:**

```
GET /my?page=1&limit=20
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "feedbacks": [
      {
        "id": 1,
        "category": "BUG_REPORT",
        "rating": 4,
        "title": "Login issue on mobile",
        "description": "When I try to login using Chrome on mobile...",
        "status": "RESPONDED",
        "admin_response": "Thank you for reporting. We've fixed this issue in v1.0.3. Please update.",
        "responded_at": "2026-01-16T20:00:00.000Z",
        "created_at": "2026-01-16T19:41:50.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1
    }
  },
  "message": "Feedback history retrieved"
}
```

**Example cURL:**

```bash
curl -X GET "http://localhost:5000/api/v1/feedback/my?page=1&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 3. Get Feedback Statistics (ADMIN ONLY)

**Endpoint:** `GET /admin/stats`

**Description:** Get feedback statistics dashboard.

**Authentication:** Required (ADMIN only)

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "stats": {
      "by_status": {
        "pending": 5,
        "reviewed": 3,
        "responded": 12,
        "resolved": 8,
        "dismissed": 2
      },
      "average_rating": 4.2,
      "by_category": {
        "bug_report": 8,
        "feature_request": 5,
        "general": 4,
        "usability": 2,
        "performance": 1,
        "suggestion": 3,
        "complaint": 2,
        "appreciation": 3
      },
      "by_submitter_type": {
        "user": 18,
        "shop": 7,
        "bank": 3
      },
      "recent_7_days": 12
    }
  },
  "message": "Feedback statistics retrieved"
}
```

**Example cURL:**

```bash
curl -X GET http://localhost:5000/api/v1/feedback/admin/stats \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 4. Get All Feedback (ADMIN ONLY)

**Endpoint:** `GET /admin`

**Description:** Get all feedback with filtering and sorting options.

**Authentication:** Required (ADMIN only)

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category | string | No | Filter by category (BUG_REPORT, FEATURE_REQUEST, etc.) |
| status | string | No | Filter by status (PENDING, REVIEWED, RESPONDED, RESOLVED, DISMISSED) |
| rating | number | No | Filter by rating (1-5) |
| submitterType | string | No | Filter by submitter type (USER, SHOP, BANK) |
| sortBy | string | No | Sort by: created_at, rating, status, category (default: created_at) |
| sortOrder | string | No | ASC or DESC (default: DESC) |
| page | number | No | Page number (default: 1) |
| limit | number | No | Results per page (default: 20, max: 100) |

**Request Example:**

```
GET /admin?category=BUG_REPORT&status=PENDING&sortBy=created_at&sortOrder=DESC&page=1&limit=20
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "feedbacks": [
      {
        "id": 1,
        "submitter_type": "USER",
        "submitter_id": "550e8400-e29b-41d4-a716-446655440001",
        "submitter_name": "John Doe",
        "category": "BUG_REPORT",
        "rating": 4,
        "title": "Login issue on mobile",
        "description": "When I try to login using Chrome on mobile...",
        "status": "PENDING",
        "admin_response": null,
        "responded_by": null,
        "responded_at": null,
        "app_version": "1.0.2",
        "device_info": {
          "platform": "Android",
          "os_version": "12"
        },
        "created_at": "2026-01-16T19:41:50.000Z"
      }
    ],
    "stats": {
      "by_status": {
        "pending": 5,
        "reviewed": 3
      }
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 28,
      "totalPages": 2
    }
  },
  "message": "All feedback retrieved"
}
```

**Example cURL:**

```bash
curl -X GET "http://localhost:5000/api/v1/feedback/admin?category=BUG_REPORT&status=PENDING&page=1&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 5. Get Feedback Details (ADMIN ONLY)

**Endpoint:** `GET /admin/:feedbackId`

**Description:** Get detailed information about a specific feedback.

**Authentication:** Required (ADMIN only)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| feedbackId | number | Yes | Feedback ID |

**Request Example:**

```
GET /admin/1
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "feedback": {
      "id": 1,
      "submitter_type": "USER",
      "submitter_id": "550e8400-e29b-41d4-a716-446655440001",
      "submitter_name": "John Doe",
      "category": "BUG_REPORT",
      "rating": 4,
      "title": "Login issue on mobile",
      "description": "When I try to login using Chrome on mobile, it keeps showing error 401. I've tried clearing cache but still the same issue. Please help.",
      "status": "PENDING",
      "admin_response": null,
      "responded_by": null,
      "responded_at": null,
      "app_version": "1.0.2",
      "device_info": {
        "platform": "Android",
        "os_version": "12",
        "device_model": "Samsung Galaxy A12",
        "screen_size": "6.5 inches"
      },
      "created_at": "2026-01-16T19:41:50.000Z",
      "updated_at": "2026-01-16T19:41:50.000Z"
    }
  },
  "message": "Feedback details retrieved"
}
```

**Example cURL:**

```bash
curl -X GET http://localhost:5000/api/v1/feedback/admin/1 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### 6. Respond to Feedback (ADMIN ONLY)

**Endpoint:** `POST /admin/:feedbackId/respond`

**Description:** Send a response to user feedback and update status.

**Authentication:** Required (ADMIN only)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| feedbackId | number | Yes | Feedback ID |

**Request Body:**

```json
{
  "response": "Thank you for reporting this issue. We've identified the problem and deployed a fix in v1.0.3. Please update the app and try again. If you still face issues, please contact support.",
  "status": "RESPONDED"
}
```

**Valid Status Values:**

- `REVIEWED` - Marked as reviewed
- `RESPONDED` - Response sent (default)
- `RESOLVED` - Issue resolved
- `DISMISSED` - Feedback dismissed

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "feedback": {
      "id": 1,
      "title": "Login issue on mobile",
      "status": "RESPONDED",
      "admin_response": "Thank you for reporting this issue. We've identified the problem...",
      "responded_by": "550e8400-e29b-41d4-a716-446655440099",
      "responded_at": "2026-01-16T20:00:00.000Z",
      "updated_at": "2026-01-16T20:00:00.000Z"
    }
  },
  "message": "Feedback responded successfully"
}
```

**Example cURL:**

```bash
curl -X POST http://localhost:5000/api/v1/feedback/admin/1/respond \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{
    "response": "Thank you for reporting this issue. We have fixed it in the latest version.",
    "status": "RESPONDED"
  }'
```

---

### 7. Delete Feedback (ADMIN ONLY)

**Endpoint:** `DELETE /admin/:feedbackId`

**Description:** Delete a feedback record.

**Authentication:** Required (ADMIN only)

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| feedbackId | number | Yes | Feedback ID |

**Request Example:**

```
DELETE /admin/1
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "deleted": true
  },
  "message": "Feedback deleted successfully"
}
```

**Example cURL:**

```bash
curl -X DELETE http://localhost:5000/api/v1/feedback/admin/1 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

## Error Responses

### Common Error Codes

**400 Bad Request:**

```json
{
  "success": false,
  "message": "Invalid request parameters",
  "errors": [
    {
      "field": "content",
      "message": "Message content cannot be empty"
    }
  ]
}
```

**401 Unauthorized:**

```json
{
  "success": false,
  "message": "Access token required"
}
```

**403 Forbidden:**

```json
{
  "success": false,
  "message": "You do not have permission to perform this action"
}
```

**404 Not Found:**

```json
{
  "success": false,
  "message": "Conversation not found"
}
```

**429 Too Many Requests:**

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

**500 Internal Server Error:**

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Testing in Postman

### 1. Import Collection

1. Create a new Postman Collection: "SHOJOGI Chat & Feedback"
2. Add folders:
   - Chat
   - Feedback

### 2. Set Environment Variables

Create a Postman Environment with these variables:

```
{
  "base_url": "http://localhost:5000/api/v1",
  "user_token": "eyJhbGciOiJIUzI1NiIs...",
  "shop_token": "eyJhbGciOiJIUzI1NiIs...",
  "admin_token": "eyJhbGciOiJIUzI1NiIs...",
  "user_id": "550e8400-e29b-41d4-a716-446655440001",
  "shop_id": "550e8400-e29b-41d4-a716-446655440000",
  "conversation_id": "1",
  "feedback_id": "1"
}
```

### 3. Authorization Header

For each request, set Authorization header:

```
Authorization: Bearer {{user_token}}
```

Or manually with your token:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Request Flow for Chat Testing

1. **Start Conversation** - POST `/chat/conversations`
2. **Get Conversations** - GET `/chat/conversations`
3. **Send Message** - POST `/chat/conversations/{{conversation_id}}/messages`
4. **Get Messages** - GET `/chat/conversations/{{conversation_id}}/messages`
5. **Send Typing** - POST `/chat/conversations/{{conversation_id}}/typing`
6. **Block User** - POST `/chat/block`
7. **Get Blocked List** - GET `/chat/blocked`
8. **Unblock User** - DELETE `/chat/block`

### 5. Request Flow for Feedback Testing

1. **Submit Feedback** - POST `/feedback`
2. **Get My Feedback** - GET `/feedback/my`
3. **Get All Feedback** (Admin) - GET `/feedback/admin`
4. **Get Feedback Stats** (Admin) - GET `/feedback/admin/stats`
5. **Get Feedback Details** (Admin) - GET `/feedback/admin/1`
6. **Respond to Feedback** (Admin) - POST `/feedback/admin/1/respond`
7. **Delete Feedback** (Admin) - DELETE `/feedback/admin/1`

### 6. Tips for Testing

- **Rate Limiting:** Messages have general limits, blocks have strict limits
- **Socket.io:** Real-time events are sent via Socket.io (not HTTP)
- **Validation:** All inputs are validated with Joi schemas
- **Authentication:** Must include valid Bearer token for all endpoints
- **Pagination:** Use page and limit parameters for large datasets
- **Timestamps:** All timestamps are in ISO 8601 format with timezone

---

## Sample Test Data

### User Token (Replace with actual)

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMSIsInR5cGUiOiJVU0VSIn0.xxx
```

### Sample Conversation IDs

- Conversation 1: Between USER and SHOP
- Conversation 2: Between USER and USER
- Conversation 3: Between SHOP and ADMIN

### Sample Feedback Categories

- BUG_REPORT
- FEATURE_REQUEST
- GENERAL
- USABILITY
- PERFORMANCE
- SUGGESTION
- COMPLAINT
- APPRECIATION

---

**Last Updated:** January 16, 2026  
**Version:** 1.0  
**Maintained by:** SHOJOGI Development Team
