# Shop Subscription Tier System - Features & Routes Matrix

## Overview
The shop subscription system has 3 tiers with different feature access levels:
- 🆓 **FREE** (৳0/month) - Basic features, all shops start here
- 🔷 **PRO** (৳199/month) - Advanced analytics & communication (14-day trial)
- 🔶 **ENTERPRISE** (৳499/month) - Complete feature set (30-day trial)

---

## Feature Access by Tier

### Core Features (All Tiers - FREE+)
| Feature | API Endpoint | Module | Tier |
|---------|------------|--------|------|
| Digital Khata (Due Register) | All dues endpoints | shop/due | ✓ FREE |
| QR Code Verification | POST /verify-qr | shop/customers | ✓ FREE |
| View Credit Scores | GET /customers/:id | shop/customers | ✓ FREE |
| Basic Statistics | GET /reports/dashboard | shop/reports | ✓ FREE |
| Manual Entry | POST /dues/add | shop/due | ✓ FREE |
| Basic Reports | GET /reports/daily | shop/reports | ✓ FREE |
| Email Support | N/A | Support | ✓ FREE |

### PRO+ Features (PRO & ENTERPRISE)
| Feature | API Endpoint | Module | Limits | Tier |
|---------|------------|--------|--------|------|
| Advanced Analytics | GET /reports/monthly | shop/reports | N/A | PRO+ |
| Trending Products | GET /reports/trending | shop/reports | ❌ **GATED** | PRO+ |
| Area Demand Insights | GET /reports/demand | shop/reports | N/A | PRO+ |
| Sales Insights | GET /reports/collection | shop/reports | N/A | PRO+ |
| Demand Forecasting | GET /reports/forecast | shop/reports | N/A | PRO+ |
| Export PDF | GET /reports/export?format=pdf | shop/reports | ❌ **GATED** | PRO+ |
| Export Excel | GET /reports/export?format=excel | shop/reports | ❌ **GATED** | PRO+ |
| Auto Payment Reminders | PUT /communication/reminders/settings | shop/communication | ❌ **GATED** | PRO+ |
| Bulk SMS | POST /communication/bulk-sms | shop/communication | 50/month (PRO), ∞ (ENT) | ❌ **GATED** |
| Chat Support | N/A | Support | N/A | PRO+ |
| Priority Support | N/A | Support | N/A | PRO+ |
| Staff Accounts | Manage staff | shop/auth | 3 (PRO), ∞ (ENT) | PRO+ |

### ENTERPRISE-Only Features
| Feature | API Endpoint | Module | Tier |
|---------|------------|--------|------|
| Multi-Branch Management | POST /branch/add | shop/profile | ENTERPRISE |
| API Access | GET /api-keys | shop/auth | ENTERPRISE |
| Custom Reports | POST /reports/custom | shop/reports | ENTERPRISE |
| Dedicated Account Manager | N/A | Support | ENTERPRISE |
| Unlimited Everything | N/A | N/A | ENTERPRISE |
| Competitor Trends | GET /reports/competitor-trends | shop/reports | ENTERPRISE |
| Custom Integrations | N/A | shop/auth | ENTERPRISE |
| White-Label Reports | GET /reports/export?white_label=true | shop/reports | ENTERPRISE |
| Multi-Location Analytics | GET /reports/multi-location | shop/reports | ENTERPRISE |
| Early Access to New Features | N/A | N/A | ENTERPRISE |

---

## Tier-Gated Routes (Implemented)

### Reports Module (`/api/v1/shop/reports`)
```javascript
// Middleware: requireFeature('trending_products')
GET /reports/trending          ✗ FREE | ✓ PRO+ | Usage: Unlimited

// Middleware: requireFeature('export_pdf')
GET /reports/export            ✗ FREE | ✓ PRO+ | Usage: Unlimited per month
```

**Code Reference:**
```javascript
// reports.routes.js
router.get('/trending', 
  requireFeature('trending_products'),  // PRO+ only
  reportsController.getTrendingItems
);

router.get('/export',
  requireFeature('export_pdf'),         // PRO+ only
  reportsController.exportData
);
```

### Communication Module (`/api/v1/shop/communication`)
```javascript
// Middleware: requireFeature('auto_reminders')
PUT /communication/reminders/settings   ✗ FREE | ✓ PRO+ | N/A

// Middleware: requireFeature('bulk_sms') + checkUsageLimit('sms_per_month')
POST /communication/bulk-sms            ✗ FREE | ✓ PRO+ | Usage: 50/month (PRO), ∞ (ENT)

// Middleware: requireFeature('bulk_sms')
GET /communication/bulk-sms/history    ✗ FREE | ✓ PRO+ | N/A
```

**Code Reference:**
```javascript
// communication.routes.js
router.put('/reminders/settings',
  requireFeature('auto_reminders'),     // PRO+ only
  updateReminderSettings
);

router.post('/bulk-sms',
  requireFeature('bulk_sms'),           // PRO+ only
  checkUsageLimit('sms_per_month'),     // Check quota
  sendBulkSMS
);

router.get('/bulk-sms/history',
  requireFeature('bulk_sms'),           // PRO+ only
  getBulkSMSHistory
);
```

---

## Subscription Management Routes (`/api/v1/shop/subscription`)

All subscription management endpoints are available in a dedicated tier module:

| Endpoint | Method | Auth Required | Description |
|----------|--------|---------------|-------------|
| /subscription/plans | GET | No | Get all available plans (public) |
| /subscription/plans/compare | GET | No | Feature comparison matrix (public) |
| /subscription | GET | Yes | Get current subscription status |
| /subscription/trial | POST | Yes | Start 14/30 day trial (one-time) |
| /subscription/upgrade | POST | Yes | Upgrade to higher plan |
| /subscription/downgrade | POST | Yes | Schedule downgrade |
| /subscription/cancel | POST | Yes | Cancel subscription |
| /subscription/resume | POST | Yes | Resume before period end |
| /subscription/usage | GET | Yes | Get feature usage stats |
| /subscription/features/:key | GET | Yes | Check access to specific feature |
| /subscription/payments | GET | Yes | Payment history |
| /subscription/history | GET | Yes | Plan change history |
| /subscription/auto-renew | PATCH | Yes | Toggle auto-renewal |
| /subscription/billing-cycle | PATCH | Yes | Change billing preference |

---

## Feature Request Flow

When a user tries to access a restricted feature:

1. **Middleware Check**: `requireFeature('feature_key')` intercepts request
2. **Current Plan Lookup**: Fetches shop's current subscription
3. **Feature Check**: Verifies feature is in plan's JSONB `features` object
4. **Decision**:
   - ✓ **Allowed**: Request proceeds
   - ✗ **Denied**: Returns 403 with upgrade URL
   
**Sample Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "FEATURE_NOT_AVAILABLE",
    "message": "Feature 'bulk_sms' requires PRO plan or higher",
    "feature": "bulk_sms",
    "current_plan": "FREE",
    "upgrade_url": "/api/v1/shop/subscription/plans"
  }
}
```

---

## Usage Limits Tracking

Features with monthly/periodic limits are tracked in `tier_feature_usage` table:

| Feature | FREE | PRO | ENTERPRISE |
|---------|------|-----|-----------|
| SMS per month | 0 | 50 | ∞ (Unlimited) |
| Exports per month | 0 | ∞ | ∞ |
| API calls per month | 0 | 0 | ∞ |
| Staff accounts | 0 | 3 | ∞ |

**Usage Increment Mechanism:**
```javascript
// In routes using checkUsageLimit middleware
POST /communication/bulk-sms
  ├─ Check: Is SMS limit available?
  ├─ If Yes → Proceed with SMS send
  ├─ After Success → Increment usage count
  └─ If No → Return 403 with limit info
```

---

## Trial System

Each shop can use ONE trial period per subscription upgrade path:

| Plan | Trial Duration | Can Use Trial | Repeat |
|------|----------------|---------------|--------|
| PRO | 14 days | Yes (one-time) | No - only per plan |
| ENTERPRISE | 30 days | Yes (one-time) | No - only per plan |

**Trial Status Check:**
```javascript
// Middleware: checkTrialStatus
Automatically attaches to request:
req.isOnTrial: boolean
req.trialDaysRemaining: number
```

---

## Plan Hierarchy & Upgrades

```
FREE (Level 0)
    ↓ UPGRADE (with payment)
PRO (Level 1)  ← 14-day trial available
    ↓ UPGRADE (with payment)
ENTERPRISE (Level 2)  ← 30-day trial available

DOWNGRADE DIRECTION (opposite):
ENTERPRISE → PRO → FREE (effective at period end or immediately)
```

**Prorating Logic:**
When upgrading mid-billing-cycle, unused days are credited toward new plan.

---

## How to Gate New Features

To add a feature gate to a new route:

```javascript
const { requireFeature } = require('../../../middlewares/tierMiddleware');

// In routes file:
router.post('/new-feature',
  rateLimiter,
  requireFeature('new_feature_key'),  // Add this line
  validate(schema),
  controller.handler
);

// The feature_key must exist in subscription_plans.features JSONB:
{
  "new_feature_key": true/false
}
```

---

## Database Schema

### subscription_plans (Master Table)
```sql
id, plan_name, plan_code (FREE|PRO|ENTERPRISE), 
price_monthly, price_yearly, max_customers, max_staff_accounts, 
max_sms_per_month, features (JSONB with all feature flags)
```

### shop_subscriptions (Current State)
```sql
id, shop_id, plan_id, status (TRIAL|ACTIVE|EXPIRED|CANCELLED|GRACE),
start_date, end_date, trial_end_date, auto_renew
```

### tier_feature_usage (Usage Tracking)
```sql
id, shop_id, feature_key, usage_count, reset_period (MONTHLY, etc)
```

### subscription_payments (Billing History)
```sql
id, shop_id, plan_id, amount, transaction_id, status (COMPLETED|FAILED)
```

### tier_upgrade_history (Audit Log)
```sql
id, shop_id, from_plan_id, to_plan_id, change_type (UPGRADE|DOWNGRADE|TRIAL_START),
effective_date, initiated_by (SHOP|ADMIN|SYSTEM)
```

---

## Summary Table

```
┌─────────────┬──────────┬──────────┬──────────────────┐
│   Feature   │   FREE   │   PRO    │   ENTERPRISE     │
├─────────────┼──────────┼──────────┼──────────────────┤
│ Digital Due │    ✓     │    ✓     │        ✓         │
│ QR Verify   │    ✓     │    ✓     │        ✓         │
│ Trending    │    ✗     │  ✓ GATE  │        ✓         │
│ Export      │    ✗     │  ✓ GATE  │        ✓         │
│ Auto SMS    │    ✗     │  ✓ GATE  │        ✓         │
│ Bulk SMS    │    ✗     │ ✓ 50/mo  │    ✓ UNLIMITED   │
│ Multi-Br    │    ✗     │    ✗     │        ✓         │
│ API Access  │    ✗     │    ✗     │        ✓         │
│ Staff Acc   │ 0 accs   │ 3 accs   │   UNLIMITED      │
│ Support     │  Email   │ Priority │     Dedicated    │
└─────────────┴──────────┴──────────┴──────────────────┘
```

---

## Testing Tier Access

```bash
# 1. Get available plans
curl GET /api/v1/shop/subscription/plans

# 2. Get current subscription
curl GET /api/v1/shop/subscription (requires auth)

# 3. Try restricted feature (will fail for FREE tier)
curl POST /api/v1/shop/communication/bulk-sms (requires PRO+)

# 4. Start trial
curl POST /api/v1/shop/subscription/trial \
  -H "Content-Type: application/json" \
  -d '{"plan_code": "PRO"}'

# 5. Upgrade plan
curl POST /api/v1/shop/subscription/upgrade \
  -H "Content-Type: application/json" \
  -d '{"plan_code": "PRO", "billing_cycle": "MONTHLY"}'
```
