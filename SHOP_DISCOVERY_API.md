# Shop Discovery API Testing Guide

## Overview
This document provides comprehensive testing instructions for the User Shop Discovery module of the SOHOJOGI platform.

## Base URL
```
http://localhost:3000/api/v1/user/shops
```

## Authentication
Most endpoints support optional authentication. When authenticated, additional features are available:
- Favorite status on shops
- Personal relationship data
- Ability to add favorites and write reviews

**Token Format:**
```
Authorization: Bearer <access_token>
```

---

## 📋 Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/categories` | Optional | List all shop categories |
| GET | `/categories/:typeId` | Optional | Shops by category |
| GET | `/` | Optional | Browse all shops |
| GET | `/search` | Optional | Search shops |
| GET | `/nearby` | Optional | Location-based search |
| GET | `/:shopId` | Optional | Shop details |
| GET | `/:shopId/credit-policy` | No | Credit requirements |
| GET | `/:shopId/contact` | No | Contact information |
| GET | `/:shopId/reviews` | No | Shop reviews |
| GET | `/:shopId/relationship` | **Required** | User-shop relationship |
| GET | `/favorites` | **Required** | User's favorites |
| POST | `/:shopId/favorite` | **Required** | Add to favorites |
| PATCH | `/:shopId/favorite` | **Required** | Update favorite |
| DELETE | `/:shopId/favorite` | **Required** | Remove favorite |
| POST | `/:shopId/reviews` | **Required** | Write review |
| PATCH | `/reviews/:reviewId` | **Required** | Update review |
| DELETE | `/reviews/:reviewId` | **Required** | Delete review |

---

## 🏪 Shop Categories

### Get All Categories
Get list of all shop types/categories with shop counts.

**Request:**
```http
GET /api/v1/user/shops/categories
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Categories retrieved successfully",
  "data": {
    "categories": [
      {
        "type_id": 1,
        "type_name": "Grocery Store",
        "description": "Daily groceries and essentials",
        "icon": "grocery-icon",
        "shop_count": "15"
      },
      {
        "type_id": 2,
        "type_name": "Pharmacy",
        "description": "Medicines and healthcare products",
        "icon": "pharmacy-icon",
        "shop_count": "8"
      }
    ]
  }
}
```

### Get Shops by Category
```http
GET /api/v1/user/shops/categories/1?page=1&limit=10
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page (default: 20, max: 100) |

---

## 🔍 Browse & Search Shops

### Browse Partner Shops (U-SHP-001)
Get paginated list of approved shops with optional filters.

**Request:**
```http
GET /api/v1/user/shops?page=1&limit=10&shopTypeId=1&minRating=4&sortBy=rating&sortOrder=DESC
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page (default: 20, max: 100) |
| shopTypeId | integer | No | Filter by shop type/category |
| divisionId | integer | No | Filter by division |
| districtId | integer | No | Filter by district |
| thanaId | integer | No | Filter by thana |
| minRating | number | No | Minimum average rating (1-5) |
| sortBy | string | No | Sort field: `created_at`, `shop_name`, `rating`, `review_count` |
| sortOrder | string | No | Sort direction: `ASC`, `DESC` (default: DESC) |

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Shops retrieved successfully",
  "data": {
    "shops": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "shop_code": "SHP001",
        "shop_name": "Rahman Grocery Store",
        "shop_phone": "01712345678",
        "shop_email": "rahman@store.com",
        "shop_logo": "/uploads/shops/logo1.jpg",
        "qr_code": "qr_550e8400...",
        "shop_type_id": 1,
        "shop_type": "Grocery Store",
        "shop_type_icon": "grocery-icon",
        "detailed_address": "123, Main Road, Mohakhali",
        "division_name": "Dhaka",
        "division_name_bn": "ঢাকা",
        "district_name": "Dhaka",
        "district_name_bn": "ঢাকা",
        "thana_name": "Gulshan",
        "thana_name_bn": "গুলশান",
        "latitude": "23.7808",
        "longitude": "90.4217",
        "avg_rating": "4.5",
        "review_count": "42",
        "created_at": "2024-01-15T10:30:00.000Z",
        "is_favorited": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 156,
      "totalPages": 16,
      "hasMore": true
    }
  }
}
```

### Search Shops (U-SHP-002)
Search shops by name, code, or type.

**Request:**
```http
GET /api/v1/user/shops/search?query=grocery&page=1&limit=10
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | **Yes** | Search term (min 2 characters) |
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page (default: 20) |
| shopTypeId | integer | No | Filter by shop type |
| divisionId | integer | No | Filter by division |
| districtId | integer | No | Filter by district |
| minRating | number | No | Minimum rating |
| sortBy | string | No | Default: `rating` |
| sortOrder | string | No | Default: `DESC` |

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Search results retrieved successfully",
  "data": {
    "query": "grocery",
    "shops": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 23,
      "totalPages": 3,
      "hasMore": true
    }
  }
}
```

### Nearby Shops (U-SHP-011)
Find shops within a specified radius using GPS coordinates.

**Request:**
```http
GET /api/v1/user/shops/nearby?latitude=23.7808&longitude=90.4217&radius=5&shopTypeId=1
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| latitude | number | **Yes** | User's latitude (-90 to 90) |
| longitude | number | **Yes** | User's longitude (-180 to 180) |
| radius | number | No | Search radius in km (default: 5, max: 50) |
| page | integer | No | Page number |
| limit | integer | No | Items per page |
| shopTypeId | integer | No | Filter by shop type |
| minRating | number | No | Minimum rating |

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Nearby shops retrieved successfully",
  "data": {
    "shops": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "shop_name": "Rahman Grocery Store",
        "distance_km": "0.82",
        ...
      }
    ],
    "center": {
      "latitude": 23.7808,
      "longitude": 90.4217
    },
    "radius_km": 5,
    "pagination": {
      "page": 1,
      "limit": 20
    }
  }
}
```

---

## 🏬 Shop Details

### Get Shop Details (U-SHP-004)
Get complete information about a specific shop.

**Request:**
```http
GET /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Shop details retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "shop_code": "SHP001",
    "shop_name": "Rahman Grocery Store",
    "shop_phone": "01712345678",
    "shop_email": "rahman@store.com",
    "shop_logo": "/uploads/shops/logo1.jpg",
    "qr_code": "qr_550e8400...",
    "tin_number": "123456789012",
    "trade_license_no": "TL-2024-001",
    "member_since": "2024-01-15T10:30:00.000Z",
    "shop_type_id": 1,
    "shop_type": "Grocery Store",
    "shop_type_description": "Daily groceries and essentials",
    "shop_type_icon": "grocery-icon",
    "detailed_address": "123, Main Road, Mohakhali",
    "latitude": "23.7808",
    "longitude": "90.4217",
    "division_id": 1,
    "division_name": "Dhaka",
    "division_name_bn": "ঢাকা",
    "district_id": 1,
    "district_name": "Dhaka",
    "district_name_bn": "ঢাকা",
    "thana_id": 5,
    "thana_name": "Gulshan",
    "thana_name_bn": "গুলশান",
    "postal_code": "1212",
    "post_office_name": "Gulshan",
    "avg_rating": "4.5",
    "review_count": 42,
    "positive_reviews": 38,
    "negative_reviews": 2,
    "total_customers": 156,
    "total_transactions": 1240,
    "is_favorited": true,
    "user_nickname": "My Regular Shop",
    "user_notes": "Best for vegetables",
    "working_hours": [
      {
        "day_of_week": "SUNDAY",
        "is_open": true,
        "open_time": "09:00:00",
        "close_time": "21:00:00",
        "break_start": "13:00:00",
        "break_end": "14:00:00"
      }
    ]
  }
}
```

### Get Shop Credit Policy (U-SHP-010)
Get shop's credit/due requirements and late fee rules.

**Request:**
```http
GET /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/credit-policy
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Credit policy retrieved successfully",
  "data": {
    "due_days": 7,
    "max_due_amount": 5000.00,
    "min_credit_score": 400,
    "partial_payment_allowed": true,
    "auto_reminder": true,
    "reminder_days_before": 1,
    "late_fee": {
      "name": "Standard Late Fee",
      "type": "PERCENTAGE",
      "value": 2.5,
      "grace_period_days": 3,
      "max_amount": 500,
      "apply_after_days": 1
    }
  }
}
```

### Get Shop Contact Info (U-SHP-009)
```http
GET /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/contact
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Contact info retrieved successfully",
  "data": {
    "shop_id": "550e8400-e29b-41d4-a716-446655440000",
    "shop_name": "Rahman Grocery Store",
    "phone": "01712345678",
    "email": "rahman@store.com",
    "address": {
      "detailed": "123, Main Road, Mohakhali",
      "thana": "Gulshan",
      "district": "Dhaka",
      "division": "Dhaka",
      "postal_code": "1212"
    },
    "location": {
      "latitude": "23.7808",
      "longitude": "90.4217"
    },
    "working_hours": [...]
  }
}
```

---

## ⭐ Favorites Management (U-SHP-006)

### Get User's Favorites
**Requires Authentication**

```http
GET /api/v1/user/shops/favorites?page=1&limit=20
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Favorite shops retrieved successfully",
  "data": {
    "favorites": [
      {
        "saved_id": 1,
        "nickname": "My Regular Shop",
        "notes": "Best for vegetables",
        "is_favorite": true,
        "saved_at": "2024-02-01T08:30:00.000Z",
        "shop_id": "550e8400-e29b-41d4-a716-446655440000",
        "shop_code": "SHP001",
        "shop_name": "Rahman Grocery Store",
        "shop_phone": "01712345678",
        "shop_logo": "/uploads/shops/logo1.jpg",
        "shop_type": "Grocery Store",
        "detailed_address": "123, Main Road, Mohakhali",
        "district_name": "Dhaka",
        "thana_name": "Gulshan",
        "avg_rating": "4.5",
        "review_count": "42"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

### Add to Favorites
**Requires Authentication**

```http
POST /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/favorite
Authorization: Bearer <token>
Content-Type: application/json

{
  "nickname": "My Regular Shop",
  "notes": "Best for vegetables"
}
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| nickname | string | No | Custom name (max 50 chars) |
| notes | string | No | Personal notes (max 500 chars) |

**Response:**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Shop added to favorites",
  "data": {
    "saved_id": 1,
    "shop_id": "550e8400-e29b-41d4-a716-446655440000",
    "shop_name": "Rahman Grocery Store",
    "nickname": "My Regular Shop",
    "notes": "Best for vegetables",
    "created_at": "2024-02-15T10:30:00.000Z"
  }
}
```

### Update Favorite
**Requires Authentication**

```http
PATCH /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/favorite
Authorization: Bearer <token>
Content-Type: application/json

{
  "nickname": "Daily Groceries",
  "notes": "Updated notes"
}
```

### Remove from Favorites
**Requires Authentication**

```http
DELETE /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/favorite
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Shop removed from favorites",
  "data": null
}
```

---

## ⭐ Reviews (U-SHP-007, U-SHP-008)

### Get Shop Reviews (U-SHP-008)
Public endpoint - no authentication required.

```http
GET /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/reviews?page=1&limit=10&minRating=3&sortBy=created_at&sortOrder=DESC
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | integer | No | Page number |
| limit | integer | No | Items per page |
| minRating | number | No | Filter minimum rating |
| maxRating | number | No | Filter maximum rating |
| sortBy | string | No | Sort by: `created_at`, `rating` |
| sortOrder | string | No | Sort direction: `ASC`, `DESC` |

**Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Reviews retrieved successfully",
  "data": {
    "reviews": [
      {
        "review_id": 1,
        "rating": "4.5",
        "review_text": "Great shop with quality products. The owner is very friendly.",
        "is_anonymous": false,
        "response_text": "Thank you for your kind words!",
        "responded_at": "2024-02-16T14:00:00.000Z",
        "created_at": "2024-02-15T10:30:00.000Z",
        "reviewer_name": "Mohammad R.",
        "reviewer_photo": "/uploads/users/photo1.jpg"
      },
      {
        "review_id": 2,
        "rating": "5.0",
        "review_text": "Best grocery store in the area!",
        "is_anonymous": true,
        "response_text": null,
        "responded_at": null,
        "created_at": "2024-02-14T08:15:00.000Z",
        "reviewer_name": null,
        "reviewer_photo": null
      }
    ],
    "rating_distribution": [
      { "rating": "5.0", "count": "25" },
      { "rating": "4.0", "count": "12" },
      { "rating": "3.0", "count": "3" },
      { "rating": "2.0", "count": "1" },
      { "rating": "1.0", "count": "1" }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "totalPages": 5
    }
  }
}
```

### Create Review (U-SHP-007)
**Requires Authentication**

```http
POST /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 4.5,
  "review_text": "Great shop with quality products. The owner is very friendly and always gives fair prices.",
  "is_anonymous": false,
  "due_id": null
}
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| rating | number | **Yes** | Rating 1-5 (supports decimals) |
| review_text | string | No | Review content (max 2000 chars) |
| is_anonymous | boolean | No | Hide reviewer identity (default: false) |
| due_id | integer | No | Link review to specific transaction |

**Response:**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Review submitted successfully",
  "data": {
    "review_id": 43,
    "rating": "4.5",
    "review_text": "Great shop with quality products...",
    "is_anonymous": false,
    "status": "PUBLISHED",
    "created_at": "2024-02-15T10:30:00.000Z",
    "shop_id": "550e8400-e29b-41d4-a716-446655440000",
    "has_transaction_history": true
  }
}
```

### Update Review
**Requires Authentication** - Only the review owner can update.

```http
PATCH /api/v1/user/shops/reviews/43
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5.0,
  "review_text": "Updated my review - this shop keeps getting better!"
}
```

### Delete Review
**Requires Authentication** - Only the review owner can delete.

```http
DELETE /api/v1/user/shops/reviews/43
Authorization: Bearer <token>
```

---

## 🤝 User-Shop Relationship

### Get Relationship Status
**Requires Authentication** - View user's transaction history with a shop.

```http
GET /api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/relationship
Authorization: Bearer <token>
```

**Response (Existing Customer):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Relationship retrieved successfully",
  "data": {
    "relation_id": 1,
    "custom_credit_limit": "10000.00",
    "total_due_given": "45000.00",
    "total_due_paid": "42500.00",
    "current_due_balance": "2500.00",
    "transaction_count": 28,
    "average_payment_days": "4.50",
    "last_transaction_date": "2024-02-14T16:30:00.000Z",
    "shop_rating_for_user": "4.5",
    "is_blocked": false,
    "blocked_reason": null,
    "customer_since": "2023-06-15T09:00:00.000Z"
  }
}
```

**Response (No Relationship):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Relationship retrieved successfully",
  "data": {
    "is_customer": false,
    "message": "No transaction history with this shop"
  }
}
```

---

## 🚫 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Search query must be at least 2 characters"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "statusCode": 401,
  "message": "Access token required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "statusCode": 404,
  "message": "Shop not found or not approved"
}
```

### 409 Conflict
```json
{
  "success": false,
  "statusCode": 409,
  "message": "Shop already in favorites"
}
```

### 429 Too Many Requests
```json
{
  "success": false,
  "statusCode": 429,
  "message": "Too many requests, please try again later"
}
```

---

## 🧪 Testing with cURL

### Browse Shops (Public)
```bash
curl -X GET "http://localhost:3000/api/v1/user/shops?page=1&limit=5" \
  -H "Content-Type: application/json"
```

### Search Shops (Public)
```bash
curl -X GET "http://localhost:3000/api/v1/user/shops/search?query=grocery" \
  -H "Content-Type: application/json"
```

### Get Shop Details (Authenticated)
```bash
curl -X GET "http://localhost:3000/api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Add to Favorites
```bash
curl -X POST "http://localhost:3000/api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/favorite" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nickname": "My Shop", "notes": "Great prices"}'
```

### Create Review
```bash
curl -X POST "http://localhost:3000/api/v1/user/shops/550e8400-e29b-41d4-a716-446655440000/reviews" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating": 4.5, "review_text": "Great experience!"}'
```

---

## 📊 Rate Limits

| Endpoint Type | Limit |
|---------------|-------|
| Standard Routes | 60 requests/hour |
| Create Review | 5 requests/hour (strict) |

---

## 📝 Notes

1. **Optional Authentication**: Most browse/search endpoints work without authentication but return additional data (favorite status) when authenticated.

2. **UUID Format**: All shop IDs are UUID v4 format (e.g., `550e8400-e29b-41d4-a716-446655440000`).

3. **Haversine Formula**: Nearby shops feature uses the Haversine formula for accurate distance calculation on Earth's surface.

4. **Review Uniqueness**: Users can submit one general review per shop, OR one review per completed transaction (due_id).

5. **Rating Distribution**: The reviews endpoint includes a rating distribution summary for visualization.

6. **Working Hours**: Shop details include a 7-day working hours schedule with support for breaks.

---

**Last Updated:** February 2024
**API Version:** v1
**Module:** Shop Discovery (U-SHP-*)
