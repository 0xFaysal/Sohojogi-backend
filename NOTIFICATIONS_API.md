# User Notifications API Documentation

## Overview
The User Notifications module handles all notification management for users including in-app notifications, preferences, payment reminders, and security alerts.

**Base URL:** `/api/v1/user/notifications`

**Authentication:** All endpoints require JWT Bearer token

---

## Table of Contents
1. [Summary & Types](#1-summary--types)
2. [Notification List & Details](#2-notification-list--details)
3. [Read Operations](#3-read-operations)
4. [Delete Operations](#4-delete-operations)
5. [Preferences](#5-preferences)
6. [Payment Reminders](#6-payment-reminders)
7. [Security Alerts](#7-security-alerts)
8. [Enums & Types](#8-enums--types)
9. [Testing with cURL](#9-testing-with-curl)

---

## 1. Summary & Types

### 1.1 Get Notification Summary
Get counts and summary of user's notifications.

**Endpoint:** `GET /summary`

**Response:**
```json
{
  "success": true,
  "data": {
    "counts": {
      "total": 156,
      "unread": 12,
      "read": 144,
      "today": 5
    },
    "by_category": {
      "transactions": 45,
      "payments": 38,
      "credit_score": 15,
      "loans": 8,
      "security": 10
    },
    "recent": [
      {
        "notification_id": 156,
        "notification_type": "TRANSACTION_PENDING",
        "title": "New Transaction Pending",
        "is_read": false,
        "created_at": "2025-01-14T10:30:00Z"
      }
    ]
  },
  "message": "Notification summary retrieved successfully"
}
```

---

### 1.2 Get Notification Types
Get all available notification types.

**Endpoint:** `GET /types`

**Response:**
```json
{
  "success": true,
  "data": {
    "types": {
      "TRANSACTION_PENDING": "TRANSACTION_PENDING",
      "TRANSACTION_APPROVED": "TRANSACTION_APPROVED",
      "PAYMENT_REMINDER": "PAYMENT_REMINDER",
      "SCORE_INCREASED": "SCORE_INCREASED",
      "NEW_DEVICE_LOGIN": "NEW_DEVICE_LOGIN"
    }
  },
  "message": "Notification types retrieved"
}
```

---

## 2. Notification List & Details

### 2.1 Get All Notifications (U-NTF-004)
Get paginated list of all notifications.

**Endpoint:** `GET /`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 100) |
| type | string | No | - | Filter by notification type |
| isRead | string | No | - | 'true' or 'false' |
| channel | string | No | - | PUSH, EMAIL, SMS, IN_APP |
| startDate | date | No | - | ISO format |
| endDate | date | No | - | ISO format |
| sortBy | string | No | created_at | created_at, is_read |
| sortOrder | string | No | DESC | ASC, DESC |

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "notification_id": 156,
        "notification_type": "TRANSACTION_PENDING",
        "title": "New Transaction Pending",
        "message": "Rahman Grocery wants to record ৳850. Approve within 24 hours.",
        "data": {
          "due_id": "uuid-here",
          "shop_name": "Rahman Grocery",
          "amount": 850
        },
        "channel": "IN_APP",
        "is_read": false,
        "read_at": null,
        "sent_at": "2025-01-14T10:30:00Z",
        "delivery_status": "DELIVERED",
        "created_at": "2025-01-14T10:30:00Z"
      }
    ],
    "unread_count": 12,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "totalPages": 8
    }
  },
  "message": "Notifications retrieved successfully"
}
```

---

### 2.2 Get Single Notification
Get details of a specific notification. Automatically marks it as read.

**Endpoint:** `GET /:notificationId`

**Response:**
```json
{
  "success": true,
  "data": {
    "notification": {
      "notification_id": 156,
      "notification_type": "TRANSACTION_PENDING",
      "title": "New Transaction Pending",
      "message": "Rahman Grocery wants to record ৳850. Approve within 24 hours.",
      "data": {
        "due_id": "uuid-here",
        "shop_name": "Rahman Grocery",
        "amount": 850,
        "action_url": "/transactions/dues/uuid-here"
      },
      "channel": "IN_APP",
      "is_read": true,
      "read_at": "2025-01-14T11:00:00Z",
      "sent_at": "2025-01-14T10:30:00Z",
      "delivery_status": "DELIVERED",
      "created_at": "2025-01-14T10:30:00Z"
    }
  },
  "message": "Notification retrieved successfully"
}
```

---

## 3. Read Operations

### 3.1 Mark Single Notification as Read
Mark a specific notification as read.

**Endpoint:** `PATCH /:notificationId/read`

**Response:**
```json
{
  "success": true,
  "data": {
    "notification_id": 156,
    "is_read": true,
    "read_at": "2025-01-14T11:00:00Z"
  },
  "message": "Notification marked as read"
}
```

---

### 3.2 Mark Multiple Notifications as Read
Mark multiple notifications as read at once.

**Endpoint:** `PATCH /read`

**Request Body:**
```json
{
  "notification_ids": [155, 156, 157, 158]
}
```

**Validation:**
- `notification_ids`: Required, array of integers, 1-100 items

**Response:**
```json
{
  "success": true,
  "data": {
    "marked_count": 4,
    "notification_ids": [155, 156, 157, 158]
  },
  "message": "4 notifications marked as read"
}
```

---

### 3.3 Mark All Notifications as Read
Mark all notifications (or filtered set) as read.

**Endpoint:** `PATCH /read-all`

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | No | Filter by notification type |
| channel | string | No | Filter by channel |

**Response:**
```json
{
  "success": true,
  "data": {
    "marked_count": 12
  },
  "message": "12 notifications marked as read"
}
```

---

## 4. Delete Operations

### 4.1 Delete Single Notification
Delete a specific notification.

**Endpoint:** `DELETE /:notificationId`

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": true,
    "notification_id": 156
  },
  "message": "Notification deleted successfully"
}
```

---

### 4.2 Delete Multiple Notifications
Delete multiple notifications at once.

**Endpoint:** `DELETE /`

**Request Body:**
```json
{
  "notification_ids": [150, 151, 152]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted_count": 3,
    "notification_ids": [150, 151, 152]
  },
  "message": "3 notifications deleted"
}
```

---

### 4.3 Clear Old Read Notifications
Delete read notifications older than specified days.

**Endpoint:** `DELETE /clear-old`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| days | number | No | 30 | Min: 7, Max: 365 |

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted_count": 45,
    "days_threshold": 30
  },
  "message": "45 old notifications cleared"
}
```

---

## 5. Preferences

### 5.1 Get Notification Preferences (U-NTF-005)
Get user's notification preference settings.

**Endpoint:** `GET /preferences`

**Response:**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "push_enabled": true,
      "email_enabled": true,
      "sms_enabled": true,
      "in_app_enabled": true,
      "categories": {
        "transactions": {
          "push": true,
          "email": true,
          "sms": true,
          "in_app": true
        },
        "payments": {
          "push": true,
          "email": true,
          "sms": true,
          "in_app": true
        },
        "credit_score": {
          "push": true,
          "email": true,
          "sms": false,
          "in_app": true
        },
        "loans": {
          "push": true,
          "email": true,
          "sms": true,
          "in_app": true
        },
        "security": {
          "push": true,
          "email": true,
          "sms": true,
          "in_app": true
        },
        "promotions": {
          "push": false,
          "email": true,
          "sms": false,
          "in_app": true
        },
        "announcements": {
          "push": true,
          "email": true,
          "sms": false,
          "in_app": true
        }
      },
      "quiet_hours": {
        "enabled": false,
        "start": "22:00",
        "end": "08:00"
      },
      "frequency": {
        "payment_reminders": "daily",
        "summary_emails": "weekly"
      }
    }
  },
  "message": "Preferences retrieved successfully"
}
```

---

### 5.2 Update Notification Preferences
Update notification preference settings.

**Endpoint:** `PUT /preferences`

**Request Body:**
```json
{
  "push_enabled": true,
  "email_enabled": true,
  "categories": {
    "promotions": {
      "push": false,
      "email": true,
      "sms": false,
      "in_app": true
    }
  },
  "frequency": {
    "payment_reminders": "daily",
    "summary_emails": "weekly"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "...updated preferences..."
    }
  },
  "message": "Preferences updated successfully"
}
```

---

### 5.3 Toggle Category Notification
Toggle a specific channel for a category.

**Endpoint:** `PATCH /preferences/category`

**Request Body:**
```json
{
  "category": "promotions",
  "channel": "push",
  "enabled": false
}
```

**Validation:**
- `category`: Required (transactions, payments, credit_score, loans, security, promotions, announcements)
- `channel`: Required (push, email, sms, in_app)
- `enabled`: Required, boolean

**Response:**
```json
{
  "success": true,
  "data": {
    "category": "promotions",
    "channel": "push",
    "enabled": false,
    "preferences": {
      "push": false,
      "email": true,
      "sms": false,
      "in_app": true
    }
  },
  "message": "Category notification updated"
}
```

---

### 5.4 Set Quiet Hours
Configure quiet hours during which notifications won't be sent.

**Endpoint:** `PATCH /preferences/quiet-hours`

**Request Body:**
```json
{
  "enabled": true,
  "start_time": "22:00",
  "end_time": "08:00"
}
```

**Validation:**
- `enabled`: Required, boolean
- `start_time`: Required if enabled, HH:MM format
- `end_time`: Required if enabled, HH:MM format

**Response:**
```json
{
  "success": true,
  "data": {
    "quiet_hours": {
      "enabled": true,
      "start": "22:00",
      "end": "08:00"
    }
  },
  "message": "Quiet hours updated"
}
```

---

## 6. Payment Reminders

### 6.1 Get Upcoming Payment Reminders (U-NTF-006)
Get dues that are due soon.

**Endpoint:** `GET /reminders`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| days | number | No | 7 | Days to look ahead (1-30) |

**Response:**
```json
{
  "success": true,
  "data": {
    "reminders": [
      {
        "due_id": "uuid",
        "due_code": "DUE123456",
        "current_balance": 2500.00,
        "due_date": "2025-01-16",
        "grace_period_days": 7,
        "status": "ACTIVE",
        "shop_name": "ABC Grocery",
        "shop_logo": "https://...",
        "days_until_due": 2,
        "urgency": "URGENT"
      },
      {
        "due_id": "uuid2",
        "due_code": "DUE789012",
        "current_balance": 1800.00,
        "due_date": "2025-01-18",
        "grace_period_days": 5,
        "status": "PARTIALLY_PAID",
        "shop_name": "XYZ Pharmacy",
        "shop_logo": "https://...",
        "days_until_due": 4,
        "urgency": "HIGH"
      }
    ],
    "summary": {
      "total_reminders": 5,
      "total_amount": 8500.00,
      "urgent": 1,
      "high": 2
    }
  },
  "message": "Payment reminders retrieved successfully"
}
```

---

## 7. Security Alerts

### 7.1 Get Security Alerts (U-NTF-010)
Get security alerts for the user's account.

**Endpoint:** `GET /security`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | number | No | 1 | Page number |
| limit | number | No | 20 | Items per page (max: 50) |

**Response:**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "alert_id": 45,
        "alert_type": "NEW_DEVICE",
        "severity": "MEDIUM",
        "description": "A new device logged into your account from Dhaka, Bangladesh.",
        "metadata": {
          "device": "Chrome on Windows",
          "location": "Dhaka, BD"
        },
        "ip_address": "103.56.123.45",
        "device_info": "Chrome 120.0 on Windows 11",
        "is_resolved": false,
        "resolved_at": null,
        "created_at": "2025-01-14T09:15:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 10,
      "totalPages": 1
    }
  },
  "message": "Security alerts retrieved successfully"
}
```

---

### 7.2 Acknowledge Security Alert
Mark a security alert as acknowledged/resolved.

**Endpoint:** `PATCH /security/:alertId/acknowledge`

**Response:**
```json
{
  "success": true,
  "data": {
    "alert_id": 45,
    "is_resolved": true,
    "resolved_at": "2025-01-14T12:00:00Z"
  },
  "message": "Security alert acknowledged"
}
```

---

## 8. Enums & Types

### Notification Types
| Type | Description |
|------|-------------|
| TRANSACTION_PENDING | New transaction awaiting approval |
| TRANSACTION_APPROVED | Transaction was approved |
| TRANSACTION_REJECTED | Transaction was rejected |
| TRANSACTION_CREATED | New transaction created |
| PAYMENT_REMINDER | Upcoming payment due |
| PAYMENT_RECEIVED | Payment received |
| PAYMENT_CONFIRMED | Payment was confirmed |
| PAYMENT_OVERDUE | Payment is overdue |
| SCORE_INCREASED | Credit score went up |
| SCORE_DECREASED | Credit score went down |
| TIER_UPGRADED | Credit tier upgraded |
| TIER_DOWNGRADED | Credit tier downgraded |
| LOAN_OFFER | New loan offer available |
| LOAN_APPROVED | Loan application approved |
| LOAN_REJECTED | Loan application rejected |
| LOAN_PAYMENT_DUE | Loan payment due soon |
| NEW_DEVICE_LOGIN | Login from new device |
| PASSWORD_CHANGED | Password was changed |
| ACCOUNT_LOCKED | Account was locked |
| SUSPICIOUS_ACTIVITY | Suspicious activity detected |
| WELCOME | Welcome notification |
| PROFILE_UPDATED | Profile was updated |
| ANNOUNCEMENT | Platform announcement |
| PROMOTIONAL | Promotional offer |

### Channels
| Channel | Description |
|---------|-------------|
| PUSH | Push notification to device |
| EMAIL | Email notification |
| SMS | SMS message |
| IN_APP | In-app notification |

### Delivery Status
| Status | Description |
|--------|-------------|
| PENDING | Not yet sent |
| SENT | Sent to delivery service |
| DELIVERED | Successfully delivered |
| FAILED | Delivery failed |

### Alert Severity
| Severity | Description |
|----------|-------------|
| LOW | Minor concern |
| MEDIUM | Moderate concern |
| HIGH | Serious concern |
| CRITICAL | Immediate attention required |

### Alert Types
| Type | Description |
|------|-------------|
| BRUTE_FORCE | Multiple failed login attempts |
| NEW_DEVICE | Login from new device |
| NEW_LOCATION | Login from new location |
| SUSPICIOUS_TRANSACTION | Unusual transaction pattern |
| ACCOUNT_TAKEOVER | Possible account compromise |
| MULTIPLE_FAILED_OTP | Multiple failed OTP attempts |
| IP_BLACKLISTED | Login from blacklisted IP |
| UNUSUAL_ACTIVITY | Other unusual activity |

### Urgency Levels (Reminders)
| Urgency | Days Until Due |
|---------|----------------|
| URGENT | ≤ 1 day |
| HIGH | 2-3 days |
| MEDIUM | 4-7 days |
| LOW | > 7 days |

---

## 9. Testing with cURL

### Get Notification Summary
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications/summary" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get All Notifications (Unread Only)
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications?isRead=false&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Notifications by Type
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications?type=PAYMENT_REMINDER" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Mark Notification as Read
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/156/read" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Mark Multiple as Read
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/read" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notification_ids": [155, 156, 157]}'
```

### Mark All as Read
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/read-all" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Delete Notification
```bash
curl -X DELETE "http://localhost:5000/api/v1/user/notifications/156" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Clear Old Notifications (60 days)
```bash
curl -X DELETE "http://localhost:5000/api/v1/user/notifications/clear-old?days=60" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Preferences
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications/preferences" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update Preferences
```bash
curl -X PUT "http://localhost:5000/api/v1/user/notifications/preferences" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "categories": {
      "promotions": {
        "push": false,
        "email": true
      }
    }
  }'
```

### Toggle Category
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/preferences/category" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "promotions",
    "channel": "push",
    "enabled": false
  }'
```

### Set Quiet Hours
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/preferences/quiet-hours" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "enabled": true,
    "start_time": "22:00",
    "end_time": "08:00"
  }'
```

### Get Payment Reminders
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications/reminders?days=7" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Security Alerts
```bash
curl -X GET "http://localhost:5000/api/v1/user/notifications/security" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Acknowledge Security Alert
```bash
curl -X PATCH "http://localhost:5000/api/v1/user/notifications/security/45/acknowledge" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Error Responses

### 404 Not Found
```json
{
  "success": false,
  "message": "Notification not found"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid category: unknown_category"
}
```

### 422 Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "notification_ids",
      "message": "At least one notification ID is required"
    }
  ]
}
```

---

## Rate Limiting

| Endpoint Type | Rate Limit |
|---------------|------------|
| All endpoints | 60 requests/hour |

---

## Features Implemented

| Feature ID | Feature Name | Status |
|------------|--------------|--------|
| U-NTF-001 | Push Notifications | ✅ (Infrastructure) |
| U-NTF-002 | SMS Notifications | ✅ (Infrastructure) |
| U-NTF-003 | Email Notifications | ✅ (Infrastructure) |
| U-NTF-004 | In-App Notifications | ✅ |
| U-NTF-005 | Notification Settings | ✅ |
| U-NTF-006 | Payment Reminders | ✅ |
| U-NTF-007 | Score Change Alerts | ✅ (Infrastructure) |
| U-NTF-008 | New Offer Alerts | ✅ (Infrastructure) |
| U-NTF-009 | Transaction Alerts | ✅ (Infrastructure) |
| U-NTF-010 | Security Alerts | ✅ |
