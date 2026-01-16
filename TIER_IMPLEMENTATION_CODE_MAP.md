# Shop Tier System - Code Implementation Map

## Tier Middleware

### File: `src/middlewares/tierMiddleware.js`

**Available Middleware Functions:**

```javascript
// 1. Require minimum tier level
requireTier('PRO')        // Shop must be PRO or ENTERPRISE
requireTier('ENTERPRISE') // Shop must be ENTERPRISE only

// 2. Require specific feature
requireFeature('bulk_sms')            // Check feature exists in plan
requireFeature('advanced_analytics')
requireFeature('trending_products')
requireFeature('export_pdf')
requireFeature('auto_reminders')
requireFeature('api_access')
requireFeature('multi_branch')

// 3. Check and track usage limits
checkUsageLimit('sms_per_month')     // Increment after success
checkUsageLimit('api_calls')
checkUsageLimit('exports')

// 4. Attach info to request
attachPlanLimits        // req.planLimits = {plan_code, max_staff_accounts, max_sms_per_month, ...}
checkTrialStatus        // req.isOnTrial, req.trialDaysRemaining
warnExpiringSubscription // res.set() headers if expiring soon
```

---

## Tier Service

### File: `src/modules/shop/profile/tier/tier.service.js`

**Key Service Methods:**

```javascript
// Get subscription & features
getCurrentSubscription(shopId)       // Returns: subscription with features, days_remaining, usage
getPlans()                           // Returns: all available plans
getPlanByCode('PRO')                 // Returns: specific plan details

// Manage subscriptions
startTrial(shopId, 'PRO')            // Start 14-day trial (one-time)
changePlan(shopId, 'PRO', 'MONTHLY') // Upgrade/downgrade with prorate
cancelSubscription(shopId, reason)   // Cancel now or at period end

// Feature access control
canAccessFeature(shopId, 'bulk_sms')           // Returns: {allowed, limit, used, remaining, reason}
incrementFeatureUsage(shopId, 'sms_per_month', 1)  // Track usage
getFeatureUsage(shopId)              // Returns: all usage stats

// Billing
getPaymentHistory(shopId)            // Returns: payment records
getPlanHistory(shopId)               // Returns: upgrade/downgrade history

// Helper
calculateProrate(currentSub, newPlan, billingCycle)  // Calculate credit for upgrade
```

---

## Routes - Tier Gates Implementation

### 1. Reports Module
**File:** `src/modules/shop/reports/reports.routes.js`

```javascript
// ========================================
// GATED ROUTES - PRO+ ONLY
// ========================================

// Trending Products - PRO+ Feature
router.get('/trending',
  generalLimiter,
  requireFeature('trending_products'),  // ← TIER GATE
  validate(validation.trendingItemsQuery, 'query'),
  reportsController.getTrendingItems
);

// Export Data - PRO+ Feature  
router.get('/export',
  generalLimiter,
  requireFeature('export_pdf'),  // ← TIER GATE
  validate(validation.exportDataQuery, 'query'),
  reportsController.exportData
);

// ========================================
// NON-GATED ROUTES - ALL TIERS
// ========================================

router.get('/dashboard', 
  generalLimiter,
  reportsController.getDashboard  // FREE+ access
);

router.get('/daily',
  generalLimiter,
  validate(validation.dailyReportQuery, 'query'),
  reportsController.getDailyReport  // FREE+ access
);

router.get('/monthly',
  generalLimiter,
  validate(validation.monthlyReportQuery, 'query'),
  reportsController.getMonthlyReport  // FREE+ access
);

router.get('/overdue',
  generalLimiter,
  reportsController.getOverdueReport  // FREE+ access
);

router.get('/collection',
  generalLimiter,
  validate(validation.collectionReportQuery, 'query'),
  reportsController.getCollectionReport  // FREE+ access
);
```

### 2. Communication Module
**File:** `src/modules/shop/communication/communication.routes.js`

```javascript
// ========================================
// GATED ROUTES - PRO+ ONLY
// ========================================

// Auto Reminders - PRO+ Feature
router.put('/reminders/settings',
  generalLimiter,
  requireFeature('auto_reminders'),  // ← TIER GATE (PRO+)
  validate(communicationValidation.updateReminderSettings),
  communicationController.updateReminderSettings
);

// Bulk SMS - PRO+ Feature with Usage Limit
router.post('/bulk-sms',
  strictLimiter,
  requireFeature('bulk_sms'),         // ← TIER GATE (PRO+)
  checkUsageLimit('sms_per_month'),   // ← USAGE GATE (50/mo for PRO, ∞ for ENT)
  validate(communicationValidation.sendBulkSMS),
  communicationController.sendBulkSMS
);

// Bulk SMS History - PRO+ Feature
router.get('/bulk-sms/history',
  generalLimiter,
  requireFeature('bulk_sms'),  // ← TIER GATE (PRO+)
  validate(communicationValidation.bulkSMSHistoryQuery),
  communicationController.getBulkSMSHistory
);

// ========================================
// NON-GATED ROUTES - ALL TIERS
// ========================================

router.get('/templates',
  generalLimiter,
  communicationController.getMessageTemplates  // FREE+ access
);

router.post('/templates',
  generalLimiter,
  validate(communicationValidation.createMessageTemplate),
  communicationController.createMessageTemplate  // FREE+ access
);

router.post('/reminders/send',
  strictLimiter,
  validate(communicationValidation.sendCustomerReminder),
  communicationController.sendCustomerReminder  // FREE+ access
);
```

### 3. Tier/Subscription Module
**File:** `src/modules/shop/profile/tier/tier.routes.js`

```javascript
// ========================================
// PUBLIC ROUTES - NO AUTH REQUIRED
// ========================================

router.get('/plans',
  rateLimiter.generalLimiter,
  tierController.getPlans  // Show all available plans
);

router.get('/plans/compare',
  rateLimiter.generalLimiter,
  tierController.getPlanComparison  // Show feature comparison matrix
);

// ========================================
// AUTHENTICATED ROUTES - SHOP ONLY
// ========================================

// Get current subscription info
router.get('/',
  rateLimiter.generalLimiter,
  tierController.getCurrentSubscription
);

// Start trial (one-time per plan)
router.post('/trial',
  rateLimiter.strictLimiter,
  validate(tierValidation.startTrial, 'body'),
  tierController.startTrial
);

// Upgrade to higher plan
router.post('/upgrade',
  rateLimiter.strictLimiter,
  validate(tierValidation.upgradePlan, 'body'),
  tierController.upgradePlan
);

// Downgrade to lower plan
router.post('/downgrade',
  rateLimiter.strictLimiter,
  validate(tierValidation.downgradePlan, 'body'),
  tierController.downgradePlan
);

// Cancel subscription
router.post('/cancel',
  rateLimiter.strictLimiter,
  validate(tierValidation.cancelSubscription, 'body'),
  tierController.cancelSubscription
);

// Resume cancelled subscription
router.post('/resume',
  rateLimiter.generalLimiter,
  tierController.resumeSubscription
);

// Check feature access
router.get('/features/:featureKey',
  rateLimiter.generalLimiter,
  validate(tierValidation.featureKeyParam, 'params'),
  tierController.checkFeatureAccess
);

// Get usage stats
router.get('/usage',
  rateLimiter.generalLimiter,
  tierController.getFeatureUsage
);

// Payment history
router.get('/payments',
  rateLimiter.generalLimiter,
  validate(tierValidation.paginationQuery, 'query'),
  tierController.getPaymentHistory
);

// Plan change history
router.get('/history',
  rateLimiter.generalLimiter,
  tierController.getPlanHistory
);

// Toggle auto-renewal
router.patch('/auto-renew',
  rateLimiter.generalLimiter,
  validate(tierValidation.toggleAutoRenew, 'body'),
  tierController.toggleAutoRenew
);

// Change billing cycle
router.patch('/billing-cycle',
  rateLimiter.generalLimiter,
  validate(tierValidation.updateBillingCycle, 'body'),
  tierController.updateBillingCycle
);
```

---

## How Routes Map to Tiers

### Tier Gate Logic Flow

```
REQUEST → Router Middleware Stack
    ↓
1. Authenticate Shop (authenticateShop)
    ↓
2. Check Tier Gate (requireFeature/requireTier)
    ├─ If GATED & No Access → 403 Error (suggest upgrade)
    └─ If GATED & Has Access → Continue
    ↓
3. Check Usage Limit (checkUsageLimit)
    ├─ If Limited & Quota Exceeded → 403 Error (quota full)
    └─ If Limited & Quota Available → Continue
    ↓
4. Validate Input (validate middleware)
    ├─ If Invalid → 400 Error
    └─ If Valid → Continue
    ↓
5. Execute Controller
    └─ Return Response
```

---

## Feature Groups & Their Tier Gates

### Analytics Features
```javascript
// reports.routes.js

GET /reports/dashboard       // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/daily          // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/monthly        // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/weekly         // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/yearly         // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/overdue        // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/collection     // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
GET /reports/customers      // ✓ FREE | ✓ PRO | ✓ ENT (No gate)

GET /reports/trending       // ✗ FREE | ✓ PRO | ✓ ENT (requireFeature('trending_products'))
GET /reports/export         // ✗ FREE | ✓ PRO | ✓ ENT (requireFeature('export_pdf'))
```

### Communication Features
```javascript
// communication.routes.js

GET /templates              // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
POST /templates             // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
PUT /templates/:id          // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
DELETE /templates/:id       // ✓ FREE | ✓ PRO | ✓ ENT (No gate)

GET /reminders/settings     // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
POST /reminders/send        // ✓ FREE | ✓ PRO | ✓ ENT (No gate)
PUT /reminders/settings     // ✗ FREE | ✓ PRO | ✓ ENT (requireFeature('auto_reminders'))

POST /bulk-sms              // ✗ FREE | ✓ PRO | ✓ ENT (requireFeature('bulk_sms') + checkUsageLimit('sms_per_month'))
GET /bulk-sms/history       // ✗ FREE | ✓ PRO | ✓ ENT (requireFeature('bulk_sms'))
```

### Subscription Management
```javascript
// tier/tier.routes.js

GET /subscription/plans              // ✓ All (Public, no auth)
GET /subscription/plans/compare      // ✓ All (Public, no auth)

GET /subscription                    // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
POST /subscription/trial             // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
POST /subscription/upgrade           // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
POST /subscription/downgrade         // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
POST /subscription/cancel            // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
POST /subscription/resume            // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
GET /subscription/usage              // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
GET /subscription/features/:key      // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
GET /subscription/payments           // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
GET /subscription/history            // ✓ FREE | ✓ PRO | ✓ ENT (Auth required)
```

---

## Error Responses

### When Feature Not Accessible
```javascript
// Example: POST /communication/bulk-sms with FREE plan

RESPONSE 403:
{
  "success": false,
  "error": {
    "code": "FEATURE_NOT_AVAILABLE",
    "message": "Feature 'bulk_sms' requires PRO plan or higher. Your current plan: FREE",
    "feature": "bulk_sms",
    "current_plan": "FREE",
    "required_plan": "PRO",
    "upgrade_url": "/api/v1/shop/subscription/plans"
  }
}
```

### When Usage Limit Exceeded
```javascript
// Example: 51st SMS in PRO plan (50 limit)

RESPONSE 403:
{
  "success": false,
  "error": {
    "code": "USAGE_LIMIT_REACHED",
    "message": "Usage limit reached for 'sms_per_month'",
    "feature": "sms_per_month",
    "limit": 50,
    "used": 50,
    "remaining": 0,
    "upgrade_url": "/api/v1/shop/subscription/plans"
  }
}
```

---

## Summary Structure

```
src/
├── middlewares/
│   └── tierMiddleware.js
│       ├── requireTier(minTier)                    ← Check tier level
│       ├── requireFeature(featureKey)              ← Check feature access
│       ├── checkUsageLimit(featureKey)             ← Track usage
│       ├── attachPlanLimits                        ← Attach limits to request
│       ├── checkTrialStatus                        ← Check if on trial
│       └── warnExpiringSubscription                ← Add warning headers
│
├── modules/shop/
│   ├── reports/
│   │   └── reports.routes.js
│   │       ├── GET /trending (requireFeature)
│   │       └── GET /export (requireFeature)
│   │
│   ├── communication/
│   │   └── communication.routes.js
│   │       ├── PUT /reminders/settings (requireFeature)
│   │       ├── POST /bulk-sms (requireFeature + checkUsageLimit)
│   │       └── GET /bulk-sms/history (requireFeature)
│   │
│   └── profile/tier/
│       ├── tier.service.js
│       │   ├── getCurrentSubscription()
│       │   ├── startTrial()
│       │   ├── changePlan()
│       │   ├── canAccessFeature()
│       │   ├── incrementFeatureUsage()
│       │   └── getPaymentHistory()
│       │
│       ├── tier.routes.js
│       │   ├── GET /subscription/plans
│       │   ├── GET /subscription
│       │   ├── POST /subscription/trial
│       │   ├── POST /subscription/upgrade
│       │   ├── POST /subscription/downgrade
│       │   ├── POST /subscription/cancel
│       │   ├── GET /subscription/usage
│       │   ├── GET /subscription/features/:key
│       │   ├── GET /subscription/payments
│       │   └── GET /subscription/history
│       │
│       ├── tier.controller.js
│       └── tier.validation.js
│
└── app.js
    └── app.use(`/api/v1/shop/subscription`, shopTierRoutes)
```
