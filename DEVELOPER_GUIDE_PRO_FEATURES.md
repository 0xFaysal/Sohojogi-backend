# Developer Guide: PRO Feature Routes & Implementation

## 🎯 Developer Perspective: How Features Are Gated in Code

---

## 1️⃣ TRENDING PRODUCTS Feature

### Route Definition
**File**: `src/modules/shop/reports/reports.routes.js` (Lines 147-155)

```javascript
/**
 * @route   GET /api/v1/shop/reports/trending
 * @desc    Get trending products and items
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
  '/trending',
  generalLimiter,                           // Rate limiting
  requireFeature('trending_products'),      // ← TIER GATE (PRO+)
  validate(validation.trendingItemsQuery, 'query'),
  reportsController.getTrendingItems        // Handler
);
```

### Middleware Gate (Intercepts Request)
**File**: `src/middlewares/tierMiddleware.js`

```javascript
// When request comes in, middleware does:
const requireFeature = (featureKey) => {
  return async (req, res, next) => {
    // 1. Get current shop's subscription
    const subscription = await getCurrentSubscription(req.shop.id);
    
    // 2. Get the plan's features from database
    const plan = await db.query(
      `SELECT features FROM subscription_plans 
       WHERE id = $1`,
      [subscription.plan_id]
    );
    
    // 3. Check if feature is enabled in plan
    // features is JSONB like:
    // {
    //   "trending_products": true,   ← PRO has this TRUE
    //   "bulk_sms": true,
    //   ...
    // }
    
    if (!plan.rows[0].features[featureKey]) {
      // Feature NOT found in user's plan
      return res.status(403).json({
        success: false,
        error: {
          code: 'FEATURE_NOT_AVAILABLE',
          message: `Feature '${featureKey}' not available in ${subscription.plan_code} plan`,
          current_plan: subscription.plan_code,
          required_plan: 'PRO'
        }
      });
    }
    
    // Feature IS available, proceed
    next();
  };
};
```

### Controller Handler
**File**: `src/modules/shop/reports/reports.controller.js` (Lines 141-150)

```javascript
const getTrendingItems = catchAsync(async (req, res) => {
  const { days, limit } = req.query;
  
  // Controller calls the service
  const result = await reportsService.getTrendingItems(req.shop.id, {
    days: days ? parseInt(days) : 30,
    limit: limit ? parseInt(limit) : 20
  });
  
  successResponse(res, 200, 'Trending items retrieved successfully', result);
});
```

### Service Implementation
**File**: `src/modules/shop/reports/reports.service.js` (Lines 1103-1150)

```javascript
async getTrendingItems(shopId, options = {}) {
  const { days = 30, limit = 20 } = options;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Query 1: Top selling products (from POS)
  const topSellingPos = await db.query(
    `SELECT 
      p.id, p.product_name, p.product_code, p.barcode, p.selling_price,
      SUM(psi.quantity) as quantity_sold,
      SUM(psi.total_price) as revenue,
      COUNT(DISTINCT ps.id) as transaction_count
    FROM pos_sale_items psi
    JOIN pos_sales ps ON ps.id = psi.sale_id
    JOIN products p ON p.id = psi.product_id
    WHERE ps.shop_id = $1 
      AND ps.status = 'COMPLETED' 
      AND ps.created_at >= $2
    GROUP BY p.id
    ORDER BY quantity_sold DESC
    LIMIT $3`,
    [shopId, startDate.toISOString(), limit]
  );

  // Query 2: Top products in dues (credit sales)
  const topInDues = await db.query(
    `SELECT 
      p.id, p.product_name, p.product_code,
      SUM(di.quantity) as quantity_on_credit,
      SUM(di.total_price) as credit_amount,
      COUNT(DISTINCT d.id) as due_count
    FROM due_items di
    JOIN dues d ON d.id = di.due_id
    JOIN products p ON p.id = di.product_id
    WHERE d.shop_id = $1 AND d.created_at >= $2
    GROUP BY p.id
    ORDER BY quantity_on_credit DESC
    LIMIT $3`,
    [shopId, startDate.toISOString(), limit]
  );

  // Query 3: Revenue by category
  const byCategory = await db.query(
    `SELECT 
      pc.id, pc.category_name,
      SUM(psi.total_price) as revenue,
      SUM(psi.quantity) as quantity_sold
    FROM pos_sale_items psi
    ...
    `
  );

  return {
    top_selling_products: topSellingPos.rows,
    top_products_in_dues: topInDues.rows,
    revenue_by_category: byCategory.rows,
    period: {
      days,
      from_date: startDate,
      to_date: new Date()
    }
  };
}
```

### Complete Request Flow (Trending Products)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CLIENT (Frontend) Sends Request                          │
│    GET /api/v1/shop/reports/trending?days=30&limit=20     │
│    Headers: Authorization: Bearer token                     │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 2. ROUTE MIDDLEWARE CHAIN (reports.routes.js)              │
│                                                              │
│   Middleware 1: generalLimiter                              │
│   ├─ Check: Request rate (5 req/min)                        │
│   ├─ If exceeded → 429 response (STOP)                      │
│   └─ If OK → Continue ✅                                    │
│                                                              │
│   Middleware 2: requireFeature('trending_products')         │
│   ├─ Get: subscription from DB (user's current plan)        │
│   ├─ Get: plan features (JSONB)                             │
│   ├─ Check: features.trending_products == true?             │
│   ├─ If FALSE → 403 response (STOP) ❌                      │
│   │   Response:                                              │
│   │   {                                                      │
│   │     "error": "Feature not available in FREE plan"        │
│   │     "required_plan": "PRO"                              │
│   │   }                                                      │
│   └─ If TRUE → Continue ✅                                  │
│                                                              │
│   Middleware 3: validate(schema, 'query')                   │
│   ├─ Check: days is number (0-365)                          │
│   ├─ Check: limit is number (1-100)                         │
│   ├─ If invalid → 400 response (STOP) ❌                    │
│   └─ If valid → Continue ✅                                 │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 3. CONTROLLER (reports.controller.js)                      │
│                                                              │
│   getTrendingItems(req, res)                                │
│   ├─ Extract: days=30, limit=20 from req.query              │
│   ├─ Extract: shopId from req.shop.id                       │
│   └─ Call: reportsService.getTrendingItems(shopId, opts)    │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 4. SERVICE (reports.service.js)                             │
│                                                              │
│   getTrendingItems(shopId, options)                         │
│   ├─ Calculate: startDate = today - 30 days                 │
│   ├─ Query 1: Top selling products from POS                 │
│   │   SELECT SUM(quantity) FROM pos_sale_items              │
│   │   WHERE shop_id = ? AND created_at >= startDate         │
│   │   ORDER BY quantity_sold DESC LIMIT 20                  │
│   │                                                          │
│   ├─ Query 2: Top products in credit dues                   │
│   │   SELECT SUM(quantity) FROM due_items                   │
│   │   WHERE shop_id = ? AND created_at >= startDate         │
│   │                                                          │
│   └─ Query 3: Revenue by category                           │
│       SELECT category, SUM(revenue) ...                     │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 5. DATABASE QUERIES (PostgreSQL)                            │
│                                                              │
│   QUERY 1 Results:                                           │
│   [                                                          │
│     {product_name: "Rice", quantity_sold: 150, revenue: 15000}
│     {product_name: "Oil", quantity_sold: 120, revenue: 9600}
│     {product_name: "Sugar", quantity_sold: 90, revenue: 7200}
│   ]                                                          │
│                                                              │
│   QUERY 2 Results:                                           │
│   [                                                          │
│     {product_name: "Flour", quantity_on_credit: 50}         │
│   ]                                                          │
│                                                              │
│   QUERY 3 Results:                                           │
│   [                                                          │
│     {category: "Staples", revenue: 31800}                    │
│     {category: "Spices", revenue: 2400}                      │
│   ]                                                          │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 6. SERVICE RETURNS FORMATTED DATA                           │
│                                                              │
│   {                                                          │
│     top_selling_products: [...],                            │
│     top_products_in_dues: [...],                            │
│     revenue_by_category: [...],                             │
│     period: {days: 30, from: date, to: date}                │
│   }                                                          │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│ 7. RESPONSE SENT TO CLIENT                                  │
│                                                              │
│   HTTP 200 OK                                               │
│   {                                                          │
│     "success": true,                                        │
│     "message": "Trending items retrieved successfully",     │
│     "data": {                                               │
│       "top_selling_products": [                             │
│         {                                                   │
│           "id": "prod_1",                                   │
│           "product_name": "Rice",                           │
│           "quantity_sold": 150,                             │
│           "revenue": 15000,                                 │
│           "transaction_count": 45                           │
│         },                                                  │
│         ...                                                 │
│       ],                                                    │
│       "top_products_in_dues": [...],                        │
│       "revenue_by_category": [...]                          │
│     }                                                       │
│   }                                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 2️⃣ BULK SMS Feature (with Usage Limit)

### Route Definition
**File**: `src/modules/shop/communication/communication.routes.js` (Lines 124-132)

```javascript
/**
 * @route   POST /api/shop/communication/bulk-sms
 * @desc    Send bulk SMS to customers
 * @access  Shop (authenticated) - PRO/ENTERPRISE only
 * @feature S-COM-004
 */
router.post(
  '/bulk-sms',
  strictLimiter,                           // Stricter rate limiting
  requireFeature('bulk_sms'),               // ← TIER GATE (PRO+)
  checkUsageLimit('sms_per_month'),         // ← USAGE LIMIT GATE (50 for PRO)
  validate(communicationValidation.sendBulkSMS),
  communicationController.sendBulkSMS       // Handler
);
```

### Two Gates Here!

**Gate 1: Feature Gate**
```javascript
requireFeature('bulk_sms')
// Checks: Does plan have bulk_sms = true?
// Database: SELECT features FROM subscription_plans WHERE id = ?
// FREE:  features.bulk_sms = false ❌
// PRO:   features.bulk_sms = true ✅
// ENT:   features.bulk_sms = true ✅
```

**Gate 2: Usage Limit Gate**
```javascript
checkUsageLimit('sms_per_month')
// Checks: Has user exceeded SMS quota this month?
// Database: SELECT used FROM tier_feature_usage 
//           WHERE shop_id = ? AND feature = 'sms_per_month'
// FREE:  limit = 0, used = 0/0 (always failed)
// PRO:   limit = 50, used = 47/50 ✅ (can send 3 more)
// PRO:   limit = 50, used = 50/50 ❌ (quota full)
// ENT:   limit = -1 (unlimited), used = 1000/∞ ✅
```

### Controller Handler
**File**: `src/modules/shop/communication/communication.controller.js` (Lines 75-80)

```javascript
const sendBulkSMS = catchAsync(async (req, res) => {
  // At this point, both gates have passed:
  // 1. Feature is available in plan
  // 2. User has quota remaining
  
  const result = await communicationService.sendBulkSMS(req.shop.id, req.body);
  
  res.status(201).json(
    successResponse('Bulk SMS queued successfully', result)
  );
});
```

### Service Implementation
**File**: `src/modules/shop/communication/communication.service.js` (Lines 289-370)

```javascript
async sendBulkSMS(shopId, bulkData) {
  const {
    customer_ids = [],      // Specific customers
    filter_type,            // ALL, WITH_DUE, OVERDUE, NO_DUE, NEW_CUSTOMERS
    template_id,            // Pre-made template
    custom_message,         // Custom message text
    schedule_at = null      // Optional scheduling
  } = bulkData;

  // Get message content
  let messageBody = custom_message;
  
  if (template_id && !custom_message) {
    // Load from template
    const template = await db.query(
      `SELECT * FROM shop_message_templates WHERE id = $1 AND shop_id = $2`,
      [template_id, shopId]
    );
    messageBody = template.rows[0].body_template;
  }

  if (!messageBody) {
    throw new ApiError(400, 'Message content is required');
  }

  // Get recipients
  let recipients = [];

  if (customer_ids.length > 0) {
    // Specific customers list
    const customersResult = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.phone
       FROM users u
       JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
       WHERE u.id = ANY($2) AND u.phone IS NOT NULL`,
      [shopId, customer_ids]
    );
    recipients = customersResult.rows;
  } else if (filter_type) {
    // Smart filtering
    let filterCondition = '';
    
    switch (filter_type) {
      case 'ALL':
        filterCondition = 'AND sc.is_blocked = false';
        break;
      case 'WITH_DUE':
        filterCondition = 'AND sc.current_due_balance > 0';
        break;
      case 'OVERDUE':
        filterCondition = `AND EXISTS (
          SELECT 1 FROM dues d 
          WHERE d.user_id = u.id 
            AND d.shop_id = $1 
            AND d.status = 'OVERDUE'
        )`;
        break;
      case 'NO_DUE':
        filterCondition = 'AND sc.current_due_balance = 0';
        break;
      case 'NEW_CUSTOMERS':
        filterCondition = `AND sc.created_at >= NOW() - INTERVAL '30 days'`;
        break;
    }

    const customersResult = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.phone
       FROM users u
       JOIN shop_customers sc ON sc.user_id = u.id AND sc.shop_id = $1
       WHERE u.phone IS NOT NULL ${filterCondition}`,
      [shopId]
    );
    recipients = customersResult.rows;
  }

  if (recipients.length === 0) {
    throw new ApiError(400, 'No recipients found');
  }

  // Get shop info
  const shopInfo = await db.query(
    `SELECT shop_name, shop_phone FROM shops WHERE id = $1`,
    [shopId]
  );

  // Queue SMS notifications
  const queuedNotifications = [];
  // ... send via SMS provider (Twilio, AWS SNS, etc.)

  return {
    status: 'QUEUED',
    recipients_count: recipients.length,
    message_preview: messageBody.substring(0, 100),
    scheduled_at: schedule_at || 'IMMEDIATE'
  };
}
```

### Complete Request Flow (Bulk SMS)

```
┌──────────────────────────────────────────────────────┐
│ 1. CLIENT REQUEST                                     │
│    POST /api/shop/communication/bulk-sms             │
│    Body: {                                            │
│      filter_type: "WITH_DUE",                         │
│      custom_message: "Your due is pending..."         │
│    }                                                  │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 2. MIDDLEWARE: strictLimiter                         │
│    Check: 1 req/sec per shop                         │
│    If exceeded → 429 (STOP) ❌                        │
│    If OK → Continue ✅                                │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 3. MIDDLEWARE: requireFeature('bulk_sms')            │
│                                                      │
│    Database Query:                                   │
│    SELECT features FROM subscription_plans           │
│    WHERE id = (user's plan_id)                       │
│                                                      │
│    If PRO user:                                      │
│    features.bulk_sms = true ✅ Continue              │
│                                                      │
│    If FREE user:                                     │
│    features.bulk_sms = false ❌ STOP                 │
│    Response 403:                                     │
│    {                                                 │
│      "error": "Feature not available in FREE plan"   │
│      "required_plan": "PRO"                          │
│    }                                                 │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 4. MIDDLEWARE: checkUsageLimit('sms_per_month')     │
│                                                      │
│    Database Query:                                   │
│    SELECT used, limit FROM tier_feature_usage        │
│    WHERE shop_id = ? AND feature = 'sms_per_month'   │
│                                                      │
│    If PRO user this month:                           │
│    limit = 50, used = 47                             │
│    Remaining = 50 - 47 = 3                           │
│    3 > 0 ✅ Continue                                 │
│                                                      │
│    If PRO user (quota full):                         │
│    limit = 50, used = 50                             │
│    Remaining = 50 - 50 = 0                           │
│    0 < 1 ❌ STOP                                     │
│    Response 403:                                     │
│    {                                                 │
│      "error": "Usage limit reached",                 │
│      "feature": "sms_per_month",                     │
│      "limit": 50,                                    │
│      "used": 50,                                     │
│      "remaining": 0                                  │
│    }                                                 │
│                                                      │
│    If ENTERPRISE user:                               │
│    limit = -1 (unlimited), used = 1000               │
│    ✅ Continue (always OK)                           │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 5. MIDDLEWARE: validate(schema)                      │
│    Check: filter_type is valid                       │
│    Check: message length < 160 chars                 │
│    If invalid → 400 (STOP) ❌                        │
│    If valid → Continue ✅                            │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 6. CONTROLLER: sendBulkSMS()                         │
│                                                      │
│    All gates passed! ✅                               │
│    Call: communicationService.sendBulkSMS()          │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 7. SERVICE: sendBulkSMS()                            │
│                                                      │
│    Query: Find customers WITH_DUE                    │
│    SELECT users WHERE current_due_balance > 0       │
│    Result: 15 customers found                        │
│                                                      │
│    Queue: Send SMS to 15 customers                   │
│    INSERT INTO sms_queue (15 records)                │
│                                                      │
│    Update usage:                                     │
│    UPDATE tier_feature_usage                         │
│    SET used = used + 15                              │
│    WHERE shop_id = ? AND feature = 'sms_per_month'   │
│    Result: used = 47 + 15 = 62                       │
│    BUT WAIT! Limit is 50!                            │
│    Actual sent: 50 - 47 = 3 SMS only                 │
└──────────────┬───────────────────────────────────────┘
               │
┌──────────────▼───────────────────────────────────────┐
│ 8. RESPONSE (200 OK)                                 │
│                                                      │
│   {                                                  │
│     "success": true,                                 │
│     "message": "Bulk SMS queued successfully",       │
│     "data": {                                        │
│       "status": "QUEUED",                            │
│       "recipients_count": 3,                         │
│       "message_preview": "Your due is pending...",   │
│       "usage": {                                     │
│         "sent": 3,                                   │
│         "total_limit": 50,                           │
│         "used_this_month": 50,                       │
│         "remaining": 0                               │
│       }                                              │
│     }                                                │
│   }                                                  │
└──────────────────────────────────────────────────────┘
```

---

## 3️⃣ AUTO REMINDERS Feature

### Route Definition
**File**: `src/modules/shop/communication/communication.routes.js` (Lines 91-99)

```javascript
/**
 * @route   PUT /api/shop/communication/reminders/settings
 * @desc    Update auto reminder settings
 * @access  Shop (authenticated) - PRO+ for auto reminders
 * @feature S-COM-005
 */
router.put(
  '/reminders/settings',
  generalLimiter,
  requireFeature('auto_reminders'),         // ← TIER GATE (PRO+)
  validate(communicationValidation.updateReminderSettings),
  communicationController.updateReminderSettings
);
```

### Controller Handler
**File**: `src/modules/shop/communication/communication.controller.js` (Lines 65-69)

```javascript
const updateReminderSettings = catchAsync(async (req, res) => {
  const result = await communicationService.updateReminderSettings(req.shop.id, req.body);
  res.json(
    successResponse('Reminder settings updated successfully', result)
  );
});
```

---

## 4️⃣ EXPORT PDF Feature

### Route Definition
**File**: `src/modules/shop/reports/reports.routes.js` (Lines 161-169)

```javascript
/**
 * @route   GET /api/v1/shop/reports/export
 * @desc    Export data as CSV or JSON
 * @access  Private (Shop - PRO/ENTERPRISE only)
 */
router.get(
  '/export',
  generalLimiter,
  requireFeature('export_pdf'),              // ← TIER GATE (PRO+)
  validate(validation.exportDataQuery, 'query'),
  reportsController.exportData
);
```

---

## 📊 Summary: All Gated Routes

| Feature | Route | Method | Gate Type | Tier Access | File |
|---------|-------|--------|-----------|------------|------|
| Trending Products | `/reports/trending` | GET | requireFeature | PRO+ | reports.routes.js:149 |
| Export PDF | `/reports/export` | GET | requireFeature | PRO+ | reports.routes.js:162 |
| Auto Reminders | `/communication/reminders/settings` | PUT | requireFeature | PRO+ | communication.routes.js:95 |
| Bulk SMS | `/communication/bulk-sms` | POST | requireFeature + checkUsageLimit | PRO+ (50/mo) | communication.routes.js:126-127 |
| Bulk SMS History | `/communication/bulk-sms/history` | GET | requireFeature | PRO+ | communication.routes.js:141 |

---

## 🔑 Key Code Files

### 1. Middleware (Feature Gates)
**File**: `src/middlewares/tierMiddleware.js`

```javascript
// 8 middleware functions:
requireTier('PRO')                    // Min tier level
requireFeature('bulk_sms')            // Feature flag check
checkUsageLimit('sms_per_month')      // Quota enforcement
attachPlanLimits                      // Add limits to request
checkTrialStatus                      // Check if on trial
warnExpiringSubscription              // Add warning header
requirePlan('PRO', 'ENTERPRISE')      // Exact plan match
withFeature(key)                      // Decorator pattern
```

### 2. Route Files (with Gates Applied)
- `src/modules/shop/reports/reports.routes.js` - 2 gates
- `src/modules/shop/communication/communication.routes.js` - 3 gates
- `src/modules/shop/profile/tier/tier.routes.js` - Subscription management (14 endpoints)

### 3. Tier Management
- `src/modules/shop/profile/tier/tier.service.js` - Core tier logic
- `src/modules/shop/profile/tier/tier.controller.js` - API handlers
- `src/modules/shop/profile/tier/tier.routes.js` - Subscription endpoints

### 4. Feature Implementation
- `src/modules/shop/reports/reports.service.js` - Report generation
- `src/modules/shop/communication/communication.service.js` - SMS/reminders

---

## 🎯 How It Works (Developer View)

```javascript
// STEP 1: Route has gate
router.get('/trending',
  requireFeature('trending_products'),  // ← Gate
  controller
);

// STEP 2: Middleware executes
const middleware = (req, res, next) => {
  // Query DB: Get user's current plan
  // Query DB: Get plan features
  // Check: plan.features.trending_products === true?
  // YES → next() (continue to controller)
  // NO → res.status(403).json({error}) (send error)
};

// STEP 3: If gate passes, controller executes
const controller = (req, res) => {
  // Safe to query trending data
  // User is PRO+
};
```

---

## 🚀 Testing Feature Gates (Developer)

### Test: FREE user tries Trending Products

```bash
# Request
curl -X GET http://localhost:3000/api/v1/shop/reports/trending \
  -H "Authorization: Bearer token_of_free_user"

# Response: 403 Forbidden
{
  "success": false,
  "error": {
    "code": "FEATURE_NOT_AVAILABLE",
    "message": "Feature 'trending_products' not available in FREE plan",
    "current_plan": "FREE",
    "required_plan": "PRO"
  }
}
```

### Test: PRO user tries Trending Products

```bash
# Request (same endpoint)
curl -X GET http://localhost:3000/api/v1/shop/reports/trending \
  -H "Authorization: Bearer token_of_pro_user"

# Response: 200 OK
{
  "success": true,
  "message": "Trending items retrieved successfully",
  "data": {
    "top_selling_products": [...],
    "top_products_in_dues": [...],
    "revenue_by_category": [...]
  }
}
```

### Test: PRO user with quota exceeded tries SMS

```bash
# PRO: 50 SMS/month, already used 50
curl -X POST http://localhost:3000/api/shop/communication/bulk-sms \
  -H "Authorization: Bearer token_of_pro_user_quota_full"
  -H "Content-Type: application/json"
  -d '{"filter_type":"ALL","custom_message":"Hello"}'

# Response: 403 Quota Exceeded
{
  "success": false,
  "error": {
    "code": "USAGE_LIMIT_REACHED",
    "message": "Usage limit reached for 'sms_per_month'",
    "limit": 50,
    "used": 50,
    "remaining": 0
  }
}
```

### Test: ENTERPRISE user tries SMS (unlimited)

```bash
# ENTERPRISE: unlimited SMS
curl -X POST http://localhost:3000/api/shop/communication/bulk-sms \
  -H "Authorization: Bearer token_of_enterprise_user"
  -H "Content-Type: application/json"
  -d '{"filter_type":"ALL","custom_message":"Hello"}'

# Response: 201 Created (always works, no limit)
{
  "success": true,
  "message": "Bulk SMS queued successfully",
  "data": {
    "status": "QUEUED",
    "recipients_count": 150,
    "usage": {
      "used": 1000,
      "limit": -1,  // -1 = unlimited
      "remaining": "unlimited"
    }
  }
}
```

