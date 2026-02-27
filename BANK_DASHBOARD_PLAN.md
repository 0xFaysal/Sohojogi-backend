# Bank Dashboard Implementation Plan

## Overview
This document outlines the complete implementation plan for the bank dashboard redesign. The changes include real-time data integration, enhanced application review features, dynamic reporting, loan scheme management, and targeted campaign capabilities.

---

## Current State Analysis

### Database Schema (Relevant Tables)
- `banks` - Bank profile and settings
- `loan_applications` - User loan applications with shop_id reference
- `loans` - Active loans with disbursement and repayment tracking
- `loan_disbursements` - Payment to shops
- `loan_repayments` - User repayments
- `loan_products` - Loan schemes/products
- `emi_schedules` - EMI payment schedules
- `users` - User profiles
- `shops` - Shop profiles
- `credit_scores` - User credit scores
- `documents` - NID and other documents
- `targeted_notifications` - Campaign notifications
- `email_campaigns` - Email campaigns

### Current Frontend Structure
- `BankOverviewTab.jsx` - Dashboard overview
- `BankApplicationsTab.jsx` - Loan applications
- `BankUsersTab.jsx` - User lookup (to be removed)
- `BankReportsTab.jsx` - Static reports
- `BankSettingsTab.jsx` - Settings
- `BankSidebar.jsx` - Navigation
- `BankModals.jsx` - Modal components

---

## Implementation Tasks

### Phase 1: Backend API Development

#### 1.1 Dashboard Statistics API
**File:** `src/modules/bank/dashboard/dashboard.routes.js`

Endpoints:
```
GET /api/v1/bank/dashboard/stats
GET /api/v1/bank/dashboard/monthly-loan-history
GET /api/v1/bank/dashboard/top-borrowers
GET /api/v1/bank/dashboard/disbursement-summary
GET /api/v1/bank/dashboard/repayment-summary
```

Data to fetch:
- Monthly loan disbursements (last 12 months)
- Top 5 loan users (by amount)
- Total loan dispatch amount
- Total loan return/repayment amount
- Pending vs approved applications count
- Overdue EMIs count

#### 1.2 Enhanced Application Details API
**File:** `src/modules/bank/applications/applications.routes.js`

Endpoints:
```
GET /api/v1/bank/applications
GET /api/v1/bank/applications/:id
GET /api/v1/bank/applications/:id/user-details
GET /api/v1/bank/applications/:id/shop-details
GET /api/v1/bank/applications/:id/transaction-history
GET /api/v1/bank/applications/:id/credit-history
POST /api/v1/bank/applications/:id/approve
POST /api/v1/bank/applications/:id/reject
```

Features:
- View user NID images from documents table
- Transaction history (payments, dues)
- Credit score history
- Shop details (name, address, type, verification status)

#### 1.3 Dynamic Reports API
**File:** `src/modules/bank/reports/reports.routes.js`

Endpoints:
```
GET /api/v1/bank/reports/loan-summary
GET /api/v1/bank/reports/disbursement
GET /api/v1/bank/reports/repayment
GET /api/v1/bank/reports/overdue
GET /api/v1/bank/reports/custom
POST /api/v1/bank/reports/generate-pdf
GET /api/v1/bank/reports/download/:reportId
```

Report Types:
- Loan Summary Report (date range)
- Disbursement Report (by shop, date range)
- Repayment Report (by user, date range)
- Overdue EMI Report
- Custom filtered reports

#### 1.4 Loan Schema/Products API
**File:** `src/modules/bank/loan-products/loanProducts.routes.js`

Endpoints:
```
GET /api/v1/bank/loan-products
POST /api/v1/bank/loan-products
PUT /api/v1/bank/loan-products/:id
DELETE /api/v1/bank/loan-products/:id
PATCH /api/v1/bank/loan-products/:id/toggle-active
```

Features:
- CRUD for loan products/schemes
- Set interest rates, tenure options, eligibility criteria
- Toggle active/inactive status
- View in user dashboard

#### 1.5 Campaign Management API
**File:** `src/modules/bank/campaigns/campaigns.routes.js`

Endpoints:
```
GET /api/v1/bank/campaigns
POST /api/v1/bank/campaigns
PUT /api/v1/bank/campaigns/:id
DELETE /api/v1/bank/campaigns/:id
POST /api/v1/bank/campaigns/:id/send
GET /api/v1/bank/campaigns/:id/stats
```

Campaign Channels:
- In-app notifications (targeted_notifications table)
- Email campaigns (email_campaigns table)
- SMS (future)

Target Filters:
- Credit score range
- Loan history
- Location
- Account age

---

### Phase 2: Frontend Implementation

#### 2.1 Overview Dashboard Redesign
**File:** `src/components/dashboard/bank/BankOverviewTab.jsx`

Components:
- Monthly Loan History Chart (line/bar chart)
- Top 5 Borrowers Card
- Loan Dispatch Summary Card
- Loan Return Summary Card
- Quick Stats (pending, approved, rejected)

#### 2.2 Applications Tab Enhancement
**File:** `src/components/dashboard/bank/BankApplicationsTab.jsx`

New Features:
- Enhanced user details modal with:
  - NID image viewer (front/back)
  - Transaction history table
  - Credit score history timeline
  - Shop details section
- Approve/Reject with notes
- Filter by status, date range

#### 2.3 Remove User Lookup Tab
- Remove `BankUsersTab.jsx` component
- Update `BankSidebar.jsx` navigation
- Update `page.jsx` to remove tab

#### 2.4 Reports Tab Redesign
**File:** `src/components/dashboard/bank/BankReportsTab.jsx`

Features:
- Dynamic report builder
- Date range picker
- Filter options (by shop, user, status)
- Generate PDF button
- Download reports list
- Remove Risk Management section

#### 2.5 Settings Tab Restrictions
**File:** `src/components/dashboard/bank/BankSettingsTab.jsx`

Changes:
- Remove password change option
- Remove email change option
- Remove bank info edit fields
- Keep only:
  - Theme preference (light/dark)
  - Language preference
  - Notification preferences

#### 2.6 New: Loan Schema Tab
**File:** `src/components/dashboard/bank/BankLoanSchemesTab.jsx` (NEW)

Features:
- List all loan products
- Create new loan scheme modal
- Edit/Delete existing schemes
- Toggle active status
- Preview how users see it

#### 2.7 New: Campaign/Message Tab
**File:** `src/components/dashboard/bank/BankCampaignsTab.jsx` (NEW)

Features:
- Campaign list with stats
- Create campaign wizard
- Target audience builder
- Message/Email content editor
- Schedule or send immediately
- View campaign analytics

---

### Phase 3: User Dashboard Integration

#### 3.1 Loan Schemes Display
**File:** `src/app/dashboard/user/loan-schemes/page.jsx` (NEW)

Features:
- View all available loan schemes from banks
- Filter by amount, interest rate, tenure
- Apply for loan button
- Scheme comparison

---

## Database Migrations Needed

### Migration: Add bank_campaigns table
```sql
CREATE TABLE bank_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    campaign_name VARCHAR(200) NOT NULL,
    campaign_type VARCHAR(20) NOT NULL CHECK (campaign_type IN ('NOTIFICATION', 'EMAIL', 'SMS')),
    subject VARCHAR(200),
    content TEXT NOT NULL,
    target_filters JSONB DEFAULT '{}',
    recipient_count INTEGER DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    status VARCHAR(15) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCHEDULED', 'SENDING', 'COMPLETED', 'CANCELLED')),
    scheduled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_bank_campaigns_bank ON bank_campaigns(bank_id);
CREATE INDEX idx_bank_campaigns_status ON bank_campaigns(status);
```

### Migration: Add loan_products table modifications
The `loan_products` table already exists. May need to add:
- `is_featured` boolean column
- `display_order` integer column

---

## File Structure After Implementation

```
Sohojogi-backend/src/modules/bank/
├── users/                    # Existing - keep for application context
├── dashboard/               # NEW
│   ├── dashboard.routes.js
│   ├── dashboard.controller.js
│   ├── dashboard.service.js
│   └── dashboard.validation.js
├── applications/            # NEW
│   ├── applications.routes.js
│   ├── applications.controller.js
│   ├── applications.service.js
│   └── applications.validation.js
├── reports/                 # NEW
│   ├── reports.routes.js
│   ├── reports.controller.js
│   ├── reports.service.js
│   └── reports.validation.js
├── loan-products/           # NEW
│   ├── loanProducts.routes.js
│   ├── loanProducts.controller.js
│   ├── loanProducts.service.js
│   └── loanProducts.validation.js
└── campaigns/               # NEW
    ├── campaigns.routes.js
    ├── campaigns.controller.js
    ├── campaigns.service.js
    └── campaigns.validation.js

Sohojogi-frontend/src/components/dashboard/bank/
├── BankApplicationsTab.jsx   # Modified
├── BankCampaignsTab.jsx     # NEW
├── BankLoanSchemesTab.jsx   # NEW
├── BankMobileNav.jsx        # Modified (new tabs)
├── BankModals.jsx           # Modified
├── BankOverviewTab.jsx      # Modified
├── BankReportsTab.jsx       # Modified
├── BankSettingsTab.jsx      # Modified
├── BankSidebar.jsx          # Modified (remove users, add new tabs)
├── BankUsersTab.jsx         # DELETED
└── index.js                 # Modified
```

---

## API Response Structures

### Dashboard Stats Response
```json
{
    "success": true,
    "data": {
        "overview": {
            "total_applications": 150,
            "pending_applications": 25,
            "approved_applications": 100,
            "rejected_applications": 25,
            "total_disbursed": 5000000,
            "total_repaid": 3500000,
            "active_loans": 85
        },
        "monthly_history": [
            { "month": "2026-01", "disbursed": 500000, "repaid": 300000 },
            { "month": "2026-02", "disbursed": 600000, "repaid": 450000 }
        ],
        "top_borrowers": [
            { "user_id": "...", "name": "John Doe", "total_amount": 100000, "loans_count": 3 }
        ]
    }
}
```

### Application Details Response
```json
{
    "success": true,
    "data": {
        "application": {
            "id": 1,
            "application_code": "LA-20260227-001",
            "status": "UNDER_REVIEW",
            "requested_amount": 50000,
            "approved_amount": null
        },
        "user": {
            "id": "...",
            "name": "John Doe",
            "phone": "+880...",
            "credit_score": 650,
            "tier": "GOOD",
            "nid_front_url": "https://...",
            "nid_back_url": "https://..."
        },
        "shop": {
            "id": "...",
            "shop_name": "ABC Store",
            "shop_type": "Grocery",
            "address": "...",
            "is_verified": true
        },
        "transaction_history": [...],
        "credit_history": [...]
    }
}
```

---

## Implementation Order

1. **Phase 1A - Core Backend APIs** (Priority: High)
   - Dashboard statistics API
   - Application details API with user/shop data

2. **Phase 1B - Supporting Backend APIs** (Priority: Medium)
   - Reports API with PDF generation
   - Loan products CRUD API

3. **Phase 1C - Campaign Backend** (Priority: Medium-Low)
   - Campaign management API
   - Notification/Email integration

4. **Phase 2A - Core Frontend** (Priority: High)
   - Overview tab with charts and real data
   - Applications tab with enhanced details
   - Remove User Lookup tab

5. **Phase 2B - Supporting Frontend** (Priority: Medium)
   - Reports tab with dynamic features
   - Settings tab restrictions
   - Loan schemes tab

6. **Phase 2C - Campaign Frontend** (Priority: Medium-Low)
   - Campaign management tab

7. **Phase 3 - User Integration** (Priority: Low)
   - User dashboard loan schemes page

---

## Dependencies

### NPM Packages Needed (Backend)
- `pdfkit` or `puppeteer` - PDF generation
- Already have: `express`, `joi`, `pg`

### NPM Packages Needed (Frontend)
- `recharts` or `chart.js` - Charts/graphs (may already exist)
- `react-datepicker` - Date range picker
- `file-saver` - PDF download

---

## Notes

1. All queries should use the existing `pool` from database config
2. Follow existing code patterns for routes/controllers/services
3. Use existing authentication middleware (`bankAuth`)
4. Use existing validation middleware pattern
5. Follow existing API response format (`ApiResponse`)
6. Implement proper error handling with `ApiError`

---

## Testing Checklist

- [ ] Dashboard loads with real data
- [ ] Monthly loan chart displays correctly
- [ ] Top borrowers show accurate data
- [ ] Applications show user NID images
- [ ] Applications show shop details
- [ ] Reports generate PDFs correctly
- [ ] Settings only show allowed options
- [ ] Loan schemes CRUD works
- [ ] Campaigns create and send
- [ ] User dashboard shows loan schemes

---

*Created: February 27, 2026*
*Author: Development Team*
