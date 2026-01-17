# COMMON MODULE ENDPOINTS

**Base URL:** `http://localhost:3000/api/v1`

**Modules:** Chat, Notifications, Feedback, Location  
**Description:** Common features used across user types

---

## CHAT MODULE

**Base Path:** `/chat`

---

## 1. Get All Conversations

**Endpoint:** `GET /chat/conversations`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `status` (string, optional: active, archived)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Conversations retrieved",
    "data": {
        "conversations": [
            {
                "conversation_id": "uuid",
                "participant": {
                    "id": "uuid",
                    "name": "Shop Name or User Name",
                    "type": "shop",
                    "avatar": "https://..."
                },
                "last_message": "Thank you for the purchase",
                "last_message_time": "2024-01-16T12:00:00Z",
                "unread_count": 3,
                "status": "active"
            }
        ],
        "pagination": {
            "total": 25,
            "page": 1,
            "limit": 10,
            "pages": 3
        }
    }
}
```

---

## 2. Get Conversation Messages

**Endpoint:** `GET /chat/conversations/{conversation_id}/messages`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 20, max: 50)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Messages retrieved",
    "data": {
        "messages": [
            {
                "message_id": "uuid",
                "sender_id": "uuid",
                "sender_name": "John Doe",
                "content": "Hello, how are you?",
                "type": "text",
                "created_at": "2024-01-16T12:00:00Z",
                "is_read": true,
                "attachments": []
            }
        ],
        "pagination": {
            "total": 150,
            "page": 1,
            "limit": 20,
            "pages": 8
        }
    }
}
```

---

## 3. Send Message

**Endpoint:** `POST /chat/conversations/{conversation_id}/messages`  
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
    "content": "Hello, I would like to discuss the order",
    "type": "text"
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Message sent",
    "data": {
        "message_id": "uuid",
        "content": "Hello, I would like to discuss the order",
        "created_at": "2024-01-16T12:00:00Z"
    }
}
```

---

## 4. Mark Messages as Read

**Endpoint:** `PATCH /chat/conversations/{conversation_id}/mark-read`  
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
    "message_ids": ["uuid1", "uuid2"]
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Messages marked as read"
}
```

---

## NOTIFICATIONS MODULE

**Base Path:** `/notifications`

---

## 5. Get User Notifications

**Endpoint:** `GET /notifications`  
**Authentication:** Required (Bearer Token)  
**Rate Limit:** General Limiter (100 req/hour)

### Query Parameters

- `page` (integer, optional, default: 1)
- `limit` (integer, optional, default: 10, max: 50)
- `type` (string, optional: payment, due, system, promotion)
- `status` (string, optional: read, unread)

### Headers

```
Authorization: Bearer {access_token}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Notifications retrieved",
    "data": {
        "notifications": [
            {
                "notification_id": "uuid",
                "type": "due",
                "title": "Payment Due",
                "message": "Your due of 1500 BDT at ABC Shop is due on 2024-02-16",
                "data": {
                    "due_id": "uuid",
                    "amount": 1500,
                    "shop_name": "ABC Shop"
                },
                "is_read": false,
                "created_at": "2024-01-16T12:00:00Z"
            }
        ],
        "unread_count": 5,
        "pagination": {
            "total": 85,
            "page": 1,
            "limit": 10,
            "pages": 9
        }
    }
}
```

---

## 6. Mark Notification as Read

**Endpoint:** `PATCH /notifications/{notification_id}/read`  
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
    "message": "Notification marked as read"
}
```

---

## 7. Update Notification Preferences

**Endpoint:** `PUT /notifications/preferences`  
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
    "email_notifications": true,
    "sms_notifications": true,
    "push_notifications": true,
    "notification_types": {
        "payment_reminders": true,
        "promotions": false,
        "system_alerts": true,
        "transaction_updates": true
    }
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Preferences updated"
}
```

---

## FEEDBACK MODULE

**Base Path:** `/feedback`

---

## 8. Submit Feedback

**Endpoint:** `POST /feedback`  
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
    "type": "bug_report",
    "category": "payment",
    "subject": "Payment gateway timeout",
    "message": "The payment gateway is timing out during checkout",
    "rating": 2,
    "attachments": []
}
```

### Response (200 OK)

```json
{
    "success": true,
    "message": "Feedback submitted successfully",
    "data": {
        "feedback_id": "uuid",
        "status": "new",
        "created_at": "2024-01-16T12:00:00Z",
        "reference_number": "FB-20240116-001"
    }
}
```

---

## 9. Get Feedback Status

**Endpoint:** `GET /feedback/{feedback_id}`  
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
    "message": "Feedback status retrieved",
    "data": {
        "feedback_id": "uuid",
        "type": "bug_report",
        "status": "in_progress",
        "subject": "Payment gateway timeout",
        "created_at": "2024-01-16T12:00:00Z",
        "updated_at": "2024-01-16T14:00:00Z",
        "response": "We are investigating this issue. Expected resolution: 48 hours"
    }
}
```

---

## LOCATION MODULE

**Base Path:** `/location`

---

## 10. Get Divisions

**Endpoint:** `GET /location/divisions`  
**Authentication:** None  
**Rate Limit:** General Limiter (100 req/hour)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Divisions retrieved",
    "data": {
        "divisions": [
            {
                "division_id": "uuid",
                "name": "Dhaka",
                "code": "DHA",
                "region": "Central"
            },
            {
                "division_id": "uuid",
                "name": "Chattagram",
                "code": "CHA",
                "region": "Southeast"
            }
        ]
    }
}
```

---

## 11. Get Districts by Division

**Endpoint:** `GET /location/divisions/{division_id}/districts`  
**Authentication:** None  
**Rate Limit:** General Limiter (100 req/hour)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Districts retrieved",
    "data": {
        "districts": [
            {
                "district_id": "uuid",
                "division_id": "uuid",
                "name": "Dhaka",
                "code": "DHA"
            },
            {
                "district_id": "uuid",
                "division_id": "uuid",
                "name": "Narayanganj",
                "code": "NAR"
            }
        ]
    }
}
```

---

## 12. Get Thanas by District

**Endpoint:** `GET /location/districts/{district_id}/thanas`  
**Authentication:** None  
**Rate Limit:** General Limiter (100 req/hour)

### Response (200 OK)

```json
{
    "success": true,
    "message": "Thanas retrieved",
    "data": {
        "thanas": [
            {
                "thana_id": "uuid",
                "district_id": "uuid",
                "name": "Gulshan",
                "code": "GUL"
            },
            {
                "thana_id": "uuid",
                "district_id": "uuid",
                "name": "Banani",
                "code": "BAN"
            }
        ]
    }
}
```

---

## Error Responses

### 401 Unauthorized

```json
{
    "success": false,
    "message": "Unauthorized. Please login first.",
    "code": "UNAUTHORIZED"
}
```

### 404 Not Found

```json
{
    "success": false,
    "message": "Conversation not found",
    "code": "NOT_FOUND"
}
```

---

## WebSocket Events (Real-time Chat)

### Connect to Socket

```
URL: ws://localhost:3000
Headers: Authorization: Bearer {access_token}
```

### Emit Events

```javascript
// Send message
socket.emit("send_message", {
    conversation_id: "uuid",
    content: "Hello",
    type: "text",
});

// Typing indicator
socket.emit("typing", {
    conversation_id: "uuid",
});

// Stop typing
socket.emit("stop_typing", {
    conversation_id: "uuid",
});
```

### Listen Events

```javascript
// Receive message
socket.on("message_received", (data) => {
    console.log("New message:", data);
});

// User typing
socket.on("user_typing", (data) => {
    console.log("User is typing:", data);
});

// Notification received
socket.on("notification", (data) => {
    console.log("New notification:", data);
});
```

---

## Postman Collection Tips

**Tests Script:**

```javascript
pm.test("Response structure is valid", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
    pm.expect(jsonData.data).to.exist;
});
```
