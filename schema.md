# SHOJOGI Database Schema Design

## Project: Decentralized Credit Scoring & Micro-Finance Platform

## Database: PostgreSQL 16+

## Version: 1.1

## Last Updated: December 2024

---

## PostgreSQL Features Used

### Core Data Types

| Type | Usage |
|------|-------|
| `SERIAL` | Auto-incrementing 4-byte integer for PKs |
| `BIGSERIAL` | Auto-incrementing 8-byte integer for high-volume logs |
| `UUID` | Public-facing identifiers (users, shops, banks, dues, payments, loans) |
| `TIMESTAMPTZ` | All timestamp fields (timezone-aware) |
| `JSONB` | Structured data (permissions, config, API responses) |
| `INET` | IP address storage (native PostgreSQL type) |
| `DECIMAL(p,s)` | Financial amounts (exact precision) |

### Constraint Features

- ✅ **CHECK constraints** - Fully enforced data validation
- ✅ **VARCHAR with CHECK** - Type-safe value constraints (replacing MySQL ENUMs)
- ✅ **BETWEEN** - Range validation for scores, ratings, percentages
- ✅ **Foreign Keys** - Referential integrity always enforced

### Performance Features

- ✅ **JSONB Indexing** - GIN indexes on JSON columns
- ✅ **Partial Indexes** - Conditional indexing support
- ✅ **UUID Generation** - `gen_random_uuid()` built-in

### Triggers Required

- `updated_at` columns require trigger for auto-update:

```sql
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

# Table of Contents

1. [User & Authentication Tables](#1-user--authentication-tables)
2. [Shop Tables](#2-shop-tables)
3. [Bank Tables](#3-bank-tables)
4. [Transaction & Due Tables](#4-transaction--due-tables)
5. [Credit Score Tables](#5-credit-score-tables)
6. [Loan Tables](#6-loan-tables)
7. [Product & POS Tables](#7-product--pos-tables)
8. [Admin & System Tables](#8-admin--system-tables)
9. [Communication Tables](#9-communication-tables)
10. [System Configuration Tables](#10-system-configuration-tables)

---

# 1. User & Authentication Tables

## Table: users ✅

| Attribute Name | Constraints |
|----------------|-------------|
| id (PK) | UUID DEFAULT gen_random_uuid() PRIMARY KEY |
| username | VARCHAR(50), UNIQUE, NOT NULL |
| username | VARCHAR(50), UNIQUE, NOT NULL |
| email | VARCHAR(100), UNIQUE, NOT NULL |
| password_hash | VARCHAR(255), NOT NULL |
| phone | VARCHAR(15), UNIQUE, NOT NULL |
| first_name | VARCHAR(50), NOT NULL |
| last_name | VARCHAR(50), NOT NULL |
| gender | VARCHAR(10) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')), NOT NULL |
| date_of_birth | DATE, NOT NULL, CHECK (date_of_birth <= CURRENT_DATE - INTERVAL '18 years') |
| present_address_id (FK → addresses) | INT, NOT NULL |
| permanent_address_id (FK → addresses) | INT, NOT NULL |
| nid_number | VARCHAR(17), UNIQUE, NOT NULL |
| profile_photo | VARCHAR(255), NULL |
| qr_code | VARCHAR(255), UNIQUE, NOT NULL |
| status | VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'BANNED', 'DEACTIVATED')) |
| email_verified | BOOLEAN, DEFAULT FALSE |
| phone_verified | BOOLEAN, DEFAULT FALSE |
| nid_verified | BOOLEAN, DEFAULT FALSE |
| terms_accepted_at | TIMESTAMPTZ, NULL |
| failed_login_attempts | INT, DEFAULT 0 |
| lockout_until | TIMESTAMPTZ, NULL |
| last_login | TIMESTAMPTZ, NULL |
| last_login_ip | INET, NULL |
| deleted_at | TIMESTAMPTZ, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: divisions ✅

| Attribute Name | Constraints |
|----------------|-------------|
| division_id (PK) | SERIAL PRIMARY KEY |
| division_name | VARCHAR(50), UNIQUE, NOT NULL |
| division_name_bn | VARCHAR(50), NOT NULL |
| division_code | VARCHAR(10), UNIQUE, NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: districts ✅

| Attribute Name | Constraints |
|----------------|-------------|
| district_id (PK) | SERIAL PRIMARY KEY |
| division_id (FK → divisions) | INT, NOT NULL |
| district_name | VARCHAR(50), NOT NULL |
| district_name_bn | VARCHAR(50), NOT NULL |
| district_code | VARCHAR(10), UNIQUE, NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: thanas ✅

| Attribute Name | Constraints |
|----------------|-------------|
| thana_id (PK) | SERIAL PRIMARY KEY |
| district_id (FK → districts) | INT, NOT NULL |
| thana_name | VARCHAR(50), NOT NULL |
| thana_name_bn | VARCHAR(50), NOT NULL |
| thana_code | VARCHAR(10), NULL |
| thana_type | VARCHAR(20) CHECK (thana_type IN ('THANA', 'UPAZILA', 'CITY_CORPORATION', 'MUNICIPALITY')), NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: post_offices ✅

| Attribute Name | Constraints |
|----------------|-------------|
| post_office_id (PK) | SERIAL PRIMARY KEY |
| thana_id (FK → thanas) | INT, NOT NULL |
| post_office_name | VARCHAR(100), NOT NULL |
| post_office_name_bn | VARCHAR(100), NULL |
| postal_code | VARCHAR(10), UNIQUE, NOT NULL |
| post_office_type | VARCHAR(5) DEFAULT 'BPO' CHECK (post_office_type IN ('GPO', 'HPO', 'SPO', 'BPO', 'EPO')) |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: addresses ✅

| Attribute Name | Constraints |
|----------------|-------------|
| address_id (PK) | SERIAL PRIMARY KEY |
| entity_type | VARCHAR(20) CHECK (entity_type IN ('USER_PRESENT', 'USER_PERMANENT', 'SHOP', 'BANK_HEAD_OFFICE', 'BANK_BRANCH')), NOT NULL |
| entity_id | INT, NOT NULL |
| division_id (FK → divisions) | INT, NOT NULL |
| district_id (FK → districts) | INT, NOT NULL |
| thana_id (FK → thanas) | INT, NOT NULL |
| post_office_id (FK → post_offices) | INT, NULL |
| detailed_address | TEXT, NOT NULL |
| latitude | DECIMAL(10,8), NULL |
| longitude | DECIMAL(11,8), NULL |
| accuracy | DECIMAL(10,2), NULL |
| location_timestamp | TIMESTAMPTZ NULL |
| is_verified | BOOLEAN, DEFAULT FALSE |
| verified_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: user_documents

| Attribute Name | Constraints |
|----------------|-------------|
| document_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| document_type | VARCHAR(15) CHECK (document_type IN ('NID_FRONT', 'NID_BACK', 'PROFILE_PHOTO')), NOT NULL |
| file_path | VARCHAR(255), NOT NULL |
| file_size | INT, NOT NULL |
| mime_type | VARCHAR(50), NOT NULL |
| verification_status | VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')) |
| verified_by (FK → admins) | INT, NULL |
| verified_at | TIMESTAMPTZ NULL |
| rejection_reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: user_sessions ✅

| Attribute Name | Constraints |
|----------------|-------------|
| session_id (PK) | VARCHAR(255), NOT NULL |
| user_id (FK → users) | UUID, NOT NULL |
| device_info | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| remember_me | BOOLEAN, DEFAULT FALSE |
| expires_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| last_activity | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: otp_verifications ✅

| Attribute Name | Constraints |
|----------------|-------------|
| otp_id (PK) | SERIAL PRIMARY KEY |
| entity_type | VARCHAR(10) CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'MODERATOR')), NOT NULL |
| entity_id | INT, NOT NULL |
| otp_code | VARCHAR(6), NOT NULL |
| otp_type | VARCHAR(20) CHECK (otp_type IN ('EMAIL_VERIFY', 'PHONE_VERIFY', 'LOGIN_2FA', 'PASSWORD_RESET')), NOT NULL |
| sent_to | VARCHAR(100), NOT NULL |
| is_used | BOOLEAN, DEFAULT FALSE |
| expires_at | TIMESTAMPTZ NOT NULL |
| attempts | INT, DEFAULT 0 |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: password_resets ✅

| Attribute Name | Constraints |
|----------------|-------------|
| reset_id (PK) | SERIAL PRIMARY KEY |
| entity_type | VARCHAR(10) CHECK (entity_type IN ('USER', 'SHOP', 'BANK')), NOT NULL |
| entity_id | INT, NOT NULL |
| token | VARCHAR(255), UNIQUE, NOT NULL |
| expires_at | TIMESTAMPTZ NOT NULL |
| is_used | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: user_bank_accounts

| Attribute Name | Constraints |
|----------------|-------------|
| account_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| account_type | VARCHAR(10) CHECK (account_type IN ('BANK', 'BKASH', 'NAGAD', 'ROCKET')), NOT NULL |
| account_holder_name | VARCHAR(100), NOT NULL |
| account_number | VARCHAR(50), NOT NULL |
| bank_name | VARCHAR(100), NULL |
| branch_name | VARCHAR(100), NULL |
| routing_number | VARCHAR(9), NULL |
| is_primary | BOOLEAN, DEFAULT FALSE |
| is_verified | BOOLEAN, DEFAULT FALSE |
| verified_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (user_id, account_type, account_number) |

---

## Table: user_devices

| Attribute Name | Constraints |
|----------------|-------------|
| device_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| device_name | VARCHAR(100), NOT NULL |
| device_type | VARCHAR(10) CHECK (device_type IN ('MOBILE', 'TABLET', 'DESKTOP', 'OTHER')), NOT NULL |
| device_os | VARCHAR(50), NULL |
| device_token | VARCHAR(255), NULL |
| push_token | VARCHAR(255), NULL |
| browser | VARCHAR(50), NULL |
| ip_address | INET NULL |
| is_trusted | BOOLEAN, DEFAULT FALSE |
| last_active_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: user_preferences ✅

| Attribute Name | Constraints |
|----------------|-------------|
| preference_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | UUID, UNIQUE, NOT NULL |
| language | VARCHAR(5), DEFAULT 'bn' |
| currency | CHAR(3), DEFAULT 'BDT' |
| notification_email | BOOLEAN, DEFAULT TRUE |
| notification_sms | BOOLEAN, DEFAULT FALSE |
| notification_push | BOOLEAN, DEFAULT TRUE |
| notification_due_reminder | BOOLEAN, DEFAULT TRUE |
| notification_payment_confirm | BOOLEAN, DEFAULT TRUE |
| notification_score_update | BOOLEAN, DEFAULT TRUE |
| notification_loan_updates | BOOLEAN, DEFAULT TRUE |
| notification_promotional | BOOLEAN, DEFAULT FALSE |
| dark_mode | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: saved_shops

| Attribute Name | Constraints |
|----------------|-------------|
| saved_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| nickname | VARCHAR(50), NULL |
| notes | TEXT, NULL |
| is_favorite | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (user_id, shop_id) |

---

# 2. Shop Tables

## Table: shop_types ✅

| Attribute Name | Constraints |
|----------------|-------------|
| type_id (PK) | SERIAL PRIMARY KEY |
| type_name | VARCHAR(50), UNIQUE, NOT NULL |
| description | TEXT, NULL |
| icon | VARCHAR(100), NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shops

| Attribute Name | Constraints |
|----------------|-------------|
| id | UUID DEFAULT gen_random_uuid(), PRIMARY KEY |
| shop_code | VARCHAR(20), UNIQUE, NOT NULL |
| owner_id (FK → users) | UUID, NOT NULL |
| shop_name | VARCHAR(100), NOT NULL |
| shop_email | VARCHAR(100), UNIQUE, NOT NULL |
| password_hash | VARCHAR(255), NOT NULL |
| shop_phone | VARCHAR(15), UNIQUE, NOT NULL |
| shop_type_id (FK → shop_types) | INT, NOT NULL |
| address_id (FK → addresses) | INT, NOT NULL |
| tin_number | VARCHAR(12), UNIQUE, NOT NULL |
| trade_license_no | VARCHAR(50), UNIQUE, NOT NULL |
| shop_logo | VARCHAR(255), NULL |
| qr_code | VARCHAR(255), UNIQUE, NOT NULL |
| status | VARCHAR(20) DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'EMAIL_VERIFIED', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'CLOSED')) |
| rejection_reason | TEXT, NULL |
| approved_by (FK → admins) | INT, NULL |
| approved_at | TIMESTAMPTZ NULL |
| email_verified | BOOLEAN, DEFAULT FALSE |
| failed_login_attempts | INT, DEFAULT 0 |
| lockout_until | TIMESTAMPTZ NULL |
| last_login | TIMESTAMPTZ NULL |
| last_login_ip | INET NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_documents

| Attribute Name | Constraints |
|----------------|-------------|
| document_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| document_type | VARCHAR(20) CHECK (document_type IN ('TIN_CERTIFICATE', 'TRADE_LICENSE', 'SHOP_PHOTO', 'OWNER_NID')), NOT NULL |
| file_path | VARCHAR(255), NOT NULL |
| file_size | INT, NOT NULL |
| mime_type | VARCHAR(50), NOT NULL |
| verification_status | VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')) |
| verified_by (FK → admins) | INT, NULL |
| verified_at | TIMESTAMPTZ NULL |
| rejection_reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: subscription_plans

| Attribute Name | Constraints |
|----------------|-------------|
| plan_id (PK) | SERIAL PRIMARY KEY |
| plan_name | VARCHAR(50), UNIQUE, NOT NULL |
| plan_code | VARCHAR(15) CHECK (plan_code IN ('FREE', 'PRO', 'ENTERPRISE')), UNIQUE, NOT NULL |
| price_monthly | DECIMAL(10,2), NOT NULL |
| price_yearly | DECIMAL(10,2), NULL |
| max_customers | INT, NOT NULL |
| max_products | INT, NULL |
| features | JSONB, NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_subscriptions

| Attribute Name | Constraints |
|----------------|-------------|
| subscription_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| plan_id (FK → subscription_plans) | INT, NOT NULL |
| billing_cycle | VARCHAR(10) DEFAULT 'MONTHLY' CHECK (billing_cycle IN ('MONTHLY', 'YEARLY')) |
| start_date | DATE, NOT NULL |
| end_date | DATE, NOT NULL |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CANCELLED', 'SUSPENDED')) |
| auto_renew | BOOLEAN, DEFAULT TRUE |
| payment_method | VARCHAR(50), NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_customers ✅

| Attribute Name | Constraints |
|----------------|-------------|
| relation_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | UUID, NOT NULL |
| user_id (FK → users) | UUID, NOT NULL |
| custom_credit_limit | DECIMAL(10,2), NULL |
| total_due_given | DECIMAL(12,2), DEFAULT 0.00 |
| total_due_paid | DECIMAL(12,2), DEFAULT 0.00 |
| current_due_balance | DECIMAL(10,2), DEFAULT 0.00 |
| transaction_count | INT, DEFAULT 0 |
| average_payment_days | DECIMAL(5,2), NULL |
| last_transaction_date | TIMESTAMPTZ NULL |
| shop_rating_for_user | DECIMAL(2,1), NULL, CHECK (shop_rating_for_user BETWEEN 1.0 AND 5.0) |
| notes | TEXT, NULL |
| is_blocked | BOOLEAN, DEFAULT FALSE |
| blocked_reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, user_id) |

---

## Table: shop_sessions

| Attribute Name | Constraints |
|----------------|-------------|
| session_id (PK) | VARCHAR(255), NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| device_info | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| remember_me | BOOLEAN, DEFAULT FALSE |
| expires_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| last_activity | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_settings

| Attribute Name | Constraints |
|----------------|-------------|
| setting_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, UNIQUE, NOT NULL |
| default_due_days | INT, DEFAULT 7 |
| max_due_amount | DECIMAL(10,2), DEFAULT 5000.00 |
| auto_reminder_enabled | BOOLEAN, DEFAULT TRUE |
| reminder_days_before | INT, DEFAULT 1 |
| allow_partial_payment | BOOLEAN, DEFAULT TRUE |
| min_credit_score_required | INT, DEFAULT 400 |
| notification_email | BOOLEAN, DEFAULT TRUE |
| notification_sms | BOOLEAN, DEFAULT FALSE |
| notification_push | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_staff

| Attribute Name | Constraints |
|----------------|-------------|
| staff_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| user_id (FK → users) | INT, NULL |
| staff_name | VARCHAR(100), NOT NULL |
| staff_email | VARCHAR(100), NOT NULL |
| password_hash | VARCHAR(255), NOT NULL |
| staff_phone | VARCHAR(15), NULL |
| role | VARCHAR(10) DEFAULT 'STAFF' CHECK (role IN ('MANAGER', 'CASHIER', 'STAFF')) |
| permissions | JSONB, NOT NULL |
| can_create_due | BOOLEAN, DEFAULT TRUE |
| can_receive_payment | BOOLEAN, DEFAULT TRUE |
| can_view_reports | BOOLEAN, DEFAULT FALSE |
| can_manage_inventory | BOOLEAN, DEFAULT FALSE |
| max_due_amount | DECIMAL(10,2), NULL |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')) |
| last_login | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, staff_email) |

---

## Table: shop_staff_sessions

| Attribute Name | Constraints |
|----------------|-------------|
| session_id (PK) | VARCHAR(255), NOT NULL |
| staff_id (FK → shop_staff) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| device_info | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| expires_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| last_activity | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_working_hours

| Attribute Name | Constraints |
|----------------|-------------|
| hours_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| day_of_week | VARCHAR(10) CHECK (day_of_week IN ('SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY')), NOT NULL |
| is_open | BOOLEAN, DEFAULT TRUE |
| open_time | TIME, NULL |
| close_time | TIME, NULL |
| break_start | TIME, NULL |
| break_end | TIME, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, day_of_week) |

---

## Table: late_fee_rules

| Attribute Name | Constraints |
|----------------|-------------|
| rule_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| rule_name | VARCHAR(100), NOT NULL |
| fee_type | VARCHAR(20) CHECK (fee_type IN ('FIXED', 'PERCENTAGE', 'DAILY_FIXED', 'DAILY_PERCENTAGE')), NOT NULL |
| fee_value | DECIMAL(10,2), NOT NULL |
| grace_period_days | INT, DEFAULT 0 |
| max_fee_amount | DECIMAL(10,2), NULL |
| max_fee_percentage | DECIMAL(5,2), NULL |
| apply_after_days | INT, DEFAULT 1 |
| is_compound | BOOLEAN, DEFAULT FALSE |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 3. Bank Tables

## Table: banks

| Attribute Name | Constraints |
|----------------|-------------|
| bank_id (PK) | SERIAL PRIMARY KEY |
| uuid | UUID DEFAULT gen_random_uuid(), UNIQUE, NOT NULL |
| bank_code | VARCHAR(20), UNIQUE, NOT NULL |
| bank_name | VARCHAR(100), UNIQUE, NOT NULL |
| bank_short_code | VARCHAR(10), UNIQUE, NOT NULL |
| bank_email | VARCHAR(100), UNIQUE, NOT NULL |
| password_hash | VARCHAR(255), NOT NULL |
| bank_phone | VARCHAR(15), NOT NULL |
| hotline_number | VARCHAR(15), NULL |
| website_url | VARCHAR(255), NULL |
| head_office_address_id (FK → addresses) | INT, NOT NULL |
| bank_license_no | VARCHAR(50), UNIQUE, NOT NULL |
| license_issue_date | DATE, NOT NULL |
| license_expiry_date | DATE, NOT NULL |
| regulatory_authority | VARCHAR(100), DEFAULT 'Bangladesh Bank' |
| swift_code | VARCHAR(11), NULL |
| routing_number | VARCHAR(9), NOT NULL |
| bank_logo | VARCHAR(255), NULL |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'INACTIVE')) |
| email_verified | BOOLEAN, DEFAULT FALSE |
| failed_login_attempts | INT, DEFAULT 0 |
| lockout_until | TIMESTAMPTZ NULL |
| last_login | TIMESTAMPTZ NULL |
| last_login_ip | INET NULL |
| created_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_contacts

| Attribute Name | Constraints |
|----------------|-------------|
| contact_id (PK) | SERIAL PRIMARY KEY |
| bank_id (FK → banks) | INT, NOT NULL |
| contact_name | VARCHAR(100), NOT NULL |
| contact_email | VARCHAR(100), NOT NULL |
| contact_phone | VARCHAR(15), NOT NULL |
| designation | VARCHAR(100), NOT NULL |
| is_primary | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_documents

| Attribute Name | Constraints |
|----------------|-------------|
| document_id (PK) | SERIAL PRIMARY KEY |
| bank_id (FK → banks) | INT, NOT NULL |
| document_type | VARCHAR(20) CHECK (document_type IN ('BANK_LICENSE', 'AGREEMENT', 'LOGO', 'OTHER')), NOT NULL |
| document_name | VARCHAR(100), NOT NULL |
| file_path | VARCHAR(255), NOT NULL |
| file_size | INT, NOT NULL |
| mime_type | VARCHAR(50), NOT NULL |
| uploaded_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: loan_products

| Attribute Name | Constraints |
|----------------|-------------|
| product_id (PK) | SERIAL PRIMARY KEY |
| bank_id (FK → banks) | INT, NOT NULL |
| product_name | VARCHAR(100), NOT NULL |
| product_code | VARCHAR(20), UNIQUE, NOT NULL |
| description | TEXT, NULL |
| min_amount | DECIMAL(12,2), NOT NULL |
| max_amount | DECIMAL(12,2), NOT NULL |
| interest_rate | DECIMAL(5,2), NOT NULL |
| interest_type | VARCHAR(10) DEFAULT 'FLAT' CHECK (interest_type IN ('FLAT', 'REDUCING')) |
| min_tenure_months | INT, NOT NULL |
| max_tenure_months | INT, NOT NULL |
| processing_fee_percent | DECIMAL(4,2), DEFAULT 0.00 |
| processing_fee_fixed | DECIMAL(10,2), DEFAULT 0.00 |
| min_credit_score | INT, NOT NULL, CHECK (min_credit_score BETWEEN 300 AND 850) |
| min_age | INT, DEFAULT 18 |
| max_age | INT, DEFAULT 60 |
| required_documents | JSONB, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_sessions

| Attribute Name | Constraints |
|----------------|-------------|
| session_id (PK) | VARCHAR(255), NOT NULL |
| bank_id (FK → banks) | INT, NOT NULL |
| device_info | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| expires_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| last_activity | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_settings

| Attribute Name | Constraints |
|----------------|-------------|
| setting_id (PK) | SERIAL PRIMARY KEY |
| bank_id (FK → banks) | INT, UNIQUE, NOT NULL |
| default_min_loan | DECIMAL(12,2), DEFAULT 3000.00 |
| default_max_loan | DECIMAL(12,2), DEFAULT 50000.00 |
| default_interest_rate | DECIMAL(5,2), DEFAULT 15.00 |
| default_tenure_months | INT, DEFAULT 12 |
| default_min_credit_score | INT, DEFAULT 500 |
| auto_approve_enabled | BOOLEAN, DEFAULT FALSE |
| auto_approve_max_amount | DECIMAL(12,2), NULL |
| auto_approve_min_score | INT, NULL |
| notification_email | BOOLEAN, DEFAULT TRUE |
| notification_sms | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_branches

| Attribute Name | Constraints |
|----------------|-------------|
| branch_id (PK) | SERIAL PRIMARY KEY |
| bank_id (FK → banks) | INT, NOT NULL |
| branch_code | VARCHAR(20), UNIQUE, NOT NULL |
| branch_name | VARCHAR(100), NOT NULL |
| address_id (FK → addresses) | INT, NOT NULL |
| branch_phone | VARCHAR(15), NULL |
| branch_email | VARCHAR(100), NULL |
| branch_manager | VARCHAR(100), NULL |
| routing_number | VARCHAR(9), NULL |
| is_main_branch | BOOLEAN, DEFAULT FALSE |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'CLOSED')) |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 4. Transaction & Due Tables

## Table: dues (Baki Transactions) ✅

| Attribute Name | Constraints |
|----------------|-------------|
| id | UUID DEFAULT gen_random_uuid(), PRIMARY KEY |
| due_code | VARCHAR(20), UNIQUE, NOT NULL |
| shop_id (FK → shops) | UUID, NOT NULL |
| user_id (FK → users) | UUID, NOT NULL |
| original_amount | DECIMAL(10,2), NOT NULL |
| current_balance | DECIMAL(10,2), NOT NULL |
| late_fee | DECIMAL(10,2), DEFAULT 0.00 |
| total_amount | DECIMAL(10,2), NOT NULL |
| description | TEXT, NULL |
| due_date | DATE, NOT NULL |
| grace_period_days | INT, DEFAULT 3 |
| status | VARCHAR(20) DEFAULT 'PENDING_APPROVAL' CHECK (status IN ('PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED', 'DISPUTED')) |
| user_approved | BOOLEAN, DEFAULT FALSE |
| user_approved_at | TIMESTAMPTZ NULL |
| user_rejection_reason | TEXT, NULL |
| is_overdue | BOOLEAN, DEFAULT FALSE |
| overdue_days | INT, DEFAULT 0 |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| paid_at | TIMESTAMPTZ NULL |

---

## Table: due_items

| Attribute Name | Constraints |
|----------------|-------------|
| item_id (PK) | SERIAL PRIMARY KEY |
| due_id (FK → dues) | INT, NOT NULL |
| product_id (FK → products) | INT, NULL |
| item_name | VARCHAR(100), NOT NULL |
| quantity | DECIMAL(10,2), NOT NULL |
| unit_price | DECIMAL(10,2), NOT NULL |
| total_price | DECIMAL(10,2), NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: payments

| Attribute Name | Constraints |
|----------------|-------------|
| payment_id (PK) | SERIAL PRIMARY KEY |
| uuid | UUID DEFAULT gen_random_uuid(), UNIQUE, NOT NULL |
| payment_code | VARCHAR(20), UNIQUE, NOT NULL |
| due_id (FK → dues) | INT, NOT NULL |
| user_id (FK → users) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| amount | DECIMAL(10,2), NOT NULL |
| payment_method | VARCHAR(15) CHECK (payment_method IN ('CASH', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER', 'SSL_COMMERZ')), NOT NULL |
| payment_type | VARCHAR(10) CHECK (payment_type IN ('FULL', 'PARTIAL')), NOT NULL |
| transaction_id | VARCHAR(100), NULL |
| gateway_response | JSONB, NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')) |
| marked_by | VARCHAR(10) CHECK (marked_by IN ('SHOP', 'USER', 'SYSTEM')), NOT NULL |
| verified_at | TIMESTAMPTZ NULL |
| receipt_number | VARCHAR(50), NULL |
| notes | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: payment_receipts

| Attribute Name | Constraints |
|----------------|-------------|
| receipt_id (PK) | SERIAL PRIMARY KEY |
| payment_id (FK → payments) | INT, NOT NULL |
| receipt_number | VARCHAR(50), UNIQUE, NOT NULL |
| receipt_data | JSONB, NOT NULL |
| file_path | VARCHAR(255), NULL |
| sent_to_email | BOOLEAN, DEFAULT FALSE |
| sent_to_sms | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: shop_bank_accounts

| Attribute Name | Constraints |
|----------------|-------------|
| account_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| account_type | VARCHAR(10) CHECK (account_type IN ('BANK', 'BKASH', 'NAGAD', 'ROCKET')), NOT NULL |
| account_holder_name | VARCHAR(100), NOT NULL |
| account_number | VARCHAR(50), NOT NULL |
| bank_name | VARCHAR(100), NULL |
| branch_name | VARCHAR(100), NULL |
| routing_number | VARCHAR(9), NULL |
| is_primary | BOOLEAN, DEFAULT FALSE |
| is_verified | BOOLEAN, DEFAULT FALSE |
| verified_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, account_type, account_number) |

---

## Table: shop_settlements

| Attribute Name | Constraints |
|----------------|-------------|
| settlement_id (PK) | SERIAL PRIMARY KEY |
| settlement_code | VARCHAR(20), UNIQUE, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| shop_bank_account_id (FK → shop_bank_accounts) | INT, NOT NULL |
| total_amount | DECIMAL(12,2), NOT NULL |
| platform_fee | DECIMAL(10,2), NOT NULL |
| net_amount | DECIMAL(12,2), NOT NULL |
| payment_count | INT, NOT NULL |
| settlement_period_start | DATE, NOT NULL |
| settlement_period_end | DATE, NOT NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')) |
| transaction_reference | VARCHAR(100), NULL |
| processed_at | TIMESTAMPTZ NULL |
| failure_reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: settlement_items

| Attribute Name | Constraints |
|----------------|-------------|
| item_id (PK) | SERIAL PRIMARY KEY |
| settlement_id (FK → shop_settlements) | INT, NOT NULL |
| payment_id (FK → payments) | INT, NOT NULL |
| amount | DECIMAL(10,2), NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: transaction_logs

| Attribute Name | Constraints |
|----------------|-------------|
| log_id (PK) | BIGSERIAL PRIMARY KEY |
| entity_type | VARCHAR(15) CHECK (entity_type IN ('DUE', 'PAYMENT', 'LOAN', 'SETTLEMENT')), NOT NULL |
| entity_id | INT, NOT NULL |
| action | VARCHAR(50), NOT NULL |
| old_status | VARCHAR(50), NULL |
| new_status | VARCHAR(50), NULL |
| old_amount | DECIMAL(12,2), NULL |
| new_amount | DECIMAL(12,2), NULL |
| changed_by_type | VARCHAR(10) CHECK (changed_by_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')), NOT NULL |
| changed_by_id | INT, NULL |
| ip_address | INET NULL |
| description | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 5. Credit Score Tables

## Table: credit_scores

| Attribute Name | Constraints |
|----------------|-------------|
| score_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, UNIQUE, NOT NULL |
| current_score | INT, NOT NULL, CHECK (current_score BETWEEN 300 AND 850) |
| previous_score | INT, NULL |
| score_tier | VARCHAR(15) CHECK (score_tier IN ('POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT')), NOT NULL |
| credit_limit | DECIMAL(12,2), NOT NULL |
| used_credit | DECIMAL(12,2), DEFAULT 0.00 |
| available_credit | DECIMAL(12,2), NOT NULL |
| total_transactions | INT, DEFAULT 0 |
| on_time_payments | INT, DEFAULT 0 |
| late_payments | INT, DEFAULT 0 |
| defaults | INT, DEFAULT 0 |
| oldest_account_date | DATE, NULL |
| last_calculated_at | TIMESTAMPTZ NOT NULL |
| next_calculation_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: credit_score_factors

| Attribute Name | Constraints |
|----------------|-------------|
| factor_id (PK) | SERIAL PRIMARY KEY |
| factor_name | VARCHAR(50), UNIQUE, NOT NULL |
| factor_code | VARCHAR(20), UNIQUE, NOT NULL |
| weight_percentage | DECIMAL(5,2), NOT NULL |
| description | TEXT, NULL |
| calculation_formula | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: user_credit_factors

| Attribute Name | Constraints |
|----------------|-------------|
| record_id (PK) | SERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| factor_id (FK → credit_score_factors) | INT, NOT NULL |
| factor_score | DECIMAL(5,2), NOT NULL |
| weighted_score | DECIMAL(5,2), NOT NULL |
| raw_value | DECIMAL(12,2), NULL |
| calculated_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: credit_score_history

| Attribute Name | Constraints |
|----------------|-------------|
| history_id (PK) | BIGSERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| old_score | INT, NOT NULL |
| new_score | INT, NOT NULL |
| score_change | INT, NOT NULL |
| change_reason | VARCHAR(100), NOT NULL |
| trigger_type | VARCHAR(15) CHECK (trigger_type IN ('PAYMENT', 'NEW_DUE', 'OVERDUE', 'DEFAULT', 'ACCOUNT_AGE', 'MANUAL', 'SYSTEM')), NOT NULL |
| trigger_id | INT, NULL |
| factor_breakdown | JSONB, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: credit_tier_benefits

| Attribute Name | Constraints |
|----------------|-------------|
| tier_id (PK) | SERIAL PRIMARY KEY |
| tier_name | VARCHAR(15) CHECK (tier_name IN ('POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT')), UNIQUE, NOT NULL |
| min_score | INT, NOT NULL |
| max_score | INT, NOT NULL |
| credit_limit_multiplier | DECIMAL(4,2), NOT NULL |
| interest_rate_discount | DECIMAL(4,2), DEFAULT 0.00 |
| max_due_amount | DECIMAL(12,2), NOT NULL |
| max_loan_amount | DECIMAL(12,2), NOT NULL |
| benefits | JSONB, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: score_verification_logs

| Attribute Name | Constraints |
|----------------|-------------|
| log_id (PK) | BIGSERIAL PRIMARY KEY |
| user_id (FK → users) | INT, NOT NULL |
| verified_by_type | VARCHAR(10) CHECK (verified_by_type IN ('SHOP', 'BANK')), NOT NULL |
| verified_by_id | INT, NOT NULL |
| score_at_verification | INT, NOT NULL |
| tier_at_verification | VARCHAR(20), NOT NULL |
| credit_limit_shown | DECIMAL(12,2), NOT NULL |
| verification_method | VARCHAR(15) CHECK (verification_method IN ('QR_SCAN', 'PHONE_SEARCH', 'NID_SEARCH')), NOT NULL |
| ip_address | INET NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 6. Loan Tables

## Table: loan_applications

| Attribute Name | Constraints |
|----------------|-------------|
| application_id (PK) | SERIAL PRIMARY KEY |
| application_code | VARCHAR(20), UNIQUE, NOT NULL |
| user_id (FK → users) | INT, NOT NULL |
| bank_id (FK → banks) | INT, NOT NULL |
| product_id (FK → loan_products) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| requested_amount | DECIMAL(12,2), NOT NULL |
| approved_amount | DECIMAL(12,2), NULL |
| monthly_income | DECIMAL(12,2), NOT NULL |
| employment_type | VARCHAR(15) CHECK (employment_type IN ('SALARIED', 'SELF_EMPLOYED', 'BUSINESS', 'FREELANCER', 'OTHER')), NOT NULL |
| employer_name | VARCHAR(100), NULL |
| purpose | TEXT, NOT NULL |
| tenure_months | INT, NOT NULL |
| interest_rate | DECIMAL(5,2), NOT NULL |
| processing_fee | DECIMAL(10,2), DEFAULT 0.00 |
| credit_score_at_application | INT, NOT NULL |
| status | VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISBURSED')) |
| rejection_reason | TEXT, NULL |
| reviewed_by | VARCHAR(100), NULL |
| reviewed_at | TIMESTAMPTZ NULL |
| approved_at | TIMESTAMPTZ NULL |
| user_agreement_signed | BOOLEAN, DEFAULT FALSE |
| agreement_signed_at | TIMESTAMPTZ NULL |
| e_signature | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: loan_application_documents

| Attribute Name | Constraints |
|----------------|-------------|
| doc_id (PK) | SERIAL PRIMARY KEY |
| application_id (FK → loan_applications) | INT, NOT NULL |
| document_type | VARCHAR(50), NOT NULL |
| document_name | VARCHAR(100), NOT NULL |
| file_path | VARCHAR(255), NOT NULL |
| file_size | INT, NOT NULL |
| mime_type | VARCHAR(50), NOT NULL |
| verification_status | VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')) |
| rejection_reason | TEXT, NULL |
| uploaded_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: loans

| Attribute Name | Constraints |
|----------------|-------------|
| loan_id (PK) | SERIAL PRIMARY KEY |
| uuid | UUID DEFAULT gen_random_uuid(), UNIQUE, NOT NULL |
| loan_code | VARCHAR(20), UNIQUE, NOT NULL |
| application_id (FK → loan_applications) | INT, UNIQUE, NOT NULL |
| user_id (FK → users) | INT, NOT NULL |
| bank_id (FK → banks) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| principal_amount | DECIMAL(12,2), NOT NULL |
| interest_amount | DECIMAL(12,2), NOT NULL |
| processing_fee | DECIMAL(10,2), NOT NULL |
| total_amount | DECIMAL(12,2), NOT NULL |
| disbursed_amount | DECIMAL(12,2), NOT NULL |
| outstanding_amount | DECIMAL(12,2), NOT NULL |
| interest_rate | DECIMAL(5,2), NOT NULL |
| tenure_months | INT, NOT NULL |
| emi_amount | DECIMAL(10,2), NOT NULL |
| start_date | DATE, NOT NULL |
| end_date | DATE, NOT NULL |
| next_emi_date | DATE, NOT NULL |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED', 'DEFAULTED', 'WRITTEN_OFF')) |
| paid_emis | INT, DEFAULT 0 |
| total_emis | INT, NOT NULL |
| total_paid | DECIMAL(12,2), DEFAULT 0.00 |
| late_fees_accumulated | DECIMAL(10,2), DEFAULT 0.00 |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| closed_at | TIMESTAMPTZ NULL |

---

## Table: loan_disbursements

| Attribute Name | Constraints |
|----------------|-------------|
| disbursement_id (PK) | SERIAL PRIMARY KEY |
| disbursement_code | VARCHAR(20), UNIQUE, NOT NULL |
| loan_id (FK → loans) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| shop_bank_account_id (FK → shop_bank_accounts) | INT, NOT NULL |
| amount | DECIMAL(12,2), NOT NULL |
| disbursement_method | VARCHAR(15) CHECK (disbursement_method IN ('BANK_TRANSFER', 'BKASH', 'NAGAD', 'ROCKET')), NOT NULL |
| bank_reference | VARCHAR(100), NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')) |
| processed_at | TIMESTAMPTZ NULL |
| failure_reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: emi_schedules

| Attribute Name | Constraints |
|----------------|-------------|
| emi_id (PK) | SERIAL PRIMARY KEY |
| loan_id (FK → loans) | INT, NOT NULL |
| emi_number | INT, NOT NULL |
| principal_component | DECIMAL(10,2), NOT NULL |
| interest_component | DECIMAL(10,2), NOT NULL |
| emi_amount | DECIMAL(10,2), NOT NULL |
| due_date | DATE, NOT NULL |
| status | VARCHAR(15) DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'DUE', 'PAID', 'OVERDUE', 'PARTIALLY_PAID')) |
| paid_amount | DECIMAL(10,2), DEFAULT 0.00 |
| late_fee | DECIMAL(10,2), DEFAULT 0.00 |
| paid_date | DATE, NULL |
| payment_id (FK → loan_repayments) | INT, NULL |
| reminder_sent_at | TIMESTAMPTZ NULL |
| reminder_count | INT, DEFAULT 0 |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: loan_repayments

| Attribute Name | Constraints |
|----------------|-------------|
| repayment_id (PK) | SERIAL PRIMARY KEY |
| repayment_code | VARCHAR(20), UNIQUE, NOT NULL |
| loan_id (FK → loans) | INT, NOT NULL |
| emi_id (FK → emi_schedules) | INT, NULL |
| user_id (FK → users) | INT, NOT NULL |
| amount | DECIMAL(10,2), NOT NULL |
| principal_paid | DECIMAL(10,2), NOT NULL |
| interest_paid | DECIMAL(10,2), NOT NULL |
| late_fee_paid | DECIMAL(10,2), DEFAULT 0.00 |
| payment_method | VARCHAR(15) CHECK (payment_method IN ('BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER', 'SSL_COMMERZ')), NOT NULL |
| transaction_id | VARCHAR(100), NULL |
| gateway_response | JSONB, NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')) |
| receipt_number | VARCHAR(50), NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: bank_commissions

| Attribute Name | Constraints |
|----------------|-------------|
| commission_id (PK) | SERIAL PRIMARY KEY |
| loan_id (FK → loans) | INT, NOT NULL |
| bank_id (FK → banks) | INT, NOT NULL |
| loan_amount | DECIMAL(12,2), NOT NULL |
| commission_rate | DECIMAL(4,2), NOT NULL |
| commission_amount | DECIMAL(10,2), NOT NULL |
| status | VARCHAR(10) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'WAIVED')) |
| paid_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 7. Product & POS Tables

## Table: product_categories

| Attribute Name | Constraints |
|----------------|-------------|
| category_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| category_name | VARCHAR(100), NOT NULL |
| parent_category_id (FK → product_categories) | INT, NULL |
| description | TEXT, NULL |
| image | VARCHAR(255), NULL |
| sort_order | INT, DEFAULT 0 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: products

| Attribute Name | Constraints |
|----------------|-------------|
| product_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| category_id (FK → product_categories) | INT, NULL |
| product_name | VARCHAR(150), NOT NULL |
| product_code | VARCHAR(50), NULL |
| sku | VARCHAR(50), NULL |
| barcode | VARCHAR(50), NULL |
| barcode_type | VARCHAR(10) CHECK (barcode_type IN ('CODE128', 'EAN13', 'UPC_A', 'QR_CODE')), NULL |
| description | TEXT, NULL |
| cost_price | DECIMAL(10,2), NULL |
| selling_price | DECIMAL(10,2), NOT NULL |
| discount_price | DECIMAL(10,2), NULL |
| discount_percent | DECIMAL(5,2), NULL |
| unit | VARCHAR(20), DEFAULT 'piece' |
| tax_rate | DECIMAL(5,2), DEFAULT 0.00 |
| is_taxable | BOOLEAN, DEFAULT FALSE |
| track_inventory | BOOLEAN, DEFAULT TRUE |
| low_stock_threshold | INT, DEFAULT 10 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, barcode) |
| UNIQUE | (shop_id, sku) |

---

## Table: product_images

| Attribute Name | Constraints |
|----------------|-------------|
| image_id (PK) | SERIAL PRIMARY KEY |
| product_id (FK → products) | INT, NOT NULL |
| image_path | VARCHAR(255), NOT NULL |
| is_primary | BOOLEAN, DEFAULT FALSE |
| sort_order | INT, DEFAULT 0 |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: product_variants

| Attribute Name | Constraints |
|----------------|-------------|
| variant_id (PK) | SERIAL PRIMARY KEY |
| product_id (FK → products) | INT, NOT NULL |
| variant_name | VARCHAR(100), NOT NULL |
| variant_value | VARCHAR(100), NOT NULL |
| sku | VARCHAR(50), NULL |
| barcode | VARCHAR(50), NULL |
| additional_price | DECIMAL(10,2), DEFAULT 0.00 |
| stock_quantity | INT, DEFAULT 0 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: inventory

| Attribute Name | Constraints |
|----------------|-------------|
| inventory_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| product_id (FK → products) | INT, NOT NULL |
| variant_id (FK → product_variants) | INT, NULL |
| stock_quantity | INT, NOT NULL, DEFAULT 0 |
| reserved_quantity | INT, DEFAULT 0 |
| available_quantity | INT GENERATED ALWAYS AS (stock_quantity - reserved_quantity) STORED |
| last_restock_date | TIMESTAMPTZ NULL |
| last_restock_quantity | INT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, product_id, variant_id) |

---

## Table: inventory_movements

| Attribute Name | Constraints |
|----------------|-------------|
| movement_id (PK) | BIGSERIAL PRIMARY KEY |
| inventory_id (FK → inventory) | INT, NOT NULL |
| product_id (FK → products) | INT, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| movement_type | VARCHAR(15) CHECK (movement_type IN ('STOCK_IN', 'STOCK_OUT', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'TRANSFER')), NOT NULL |
| quantity | INT, NOT NULL |
| quantity_before | INT, NOT NULL |
| quantity_after | INT, NOT NULL |
| reference_type | VARCHAR(15) CHECK (reference_type IN ('POS_SALE', 'DUE', 'MANUAL', 'PURCHASE', 'RETURN')), NULL |
| reference_id | INT, NULL |
| unit_cost | DECIMAL(10,2), NULL |
| notes | TEXT, NULL |
| created_by | INT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: pos_sales

| Attribute Name | Constraints |
|----------------|-------------|
| sale_id (PK) | SERIAL PRIMARY KEY |
| sale_code | VARCHAR(20), UNIQUE, NOT NULL |
| shop_id (FK → shops) | INT, NOT NULL |
| user_id (FK → users) | INT, NULL |
| customer_name | VARCHAR(100), NULL |
| customer_phone | VARCHAR(15), NULL |
| subtotal | DECIMAL(12,2), NOT NULL |
| discount_amount | DECIMAL(10,2), DEFAULT 0.00 |
| discount_type | VARCHAR(15) CHECK (discount_type IN ('FIXED', 'PERCENTAGE')), NULL |
| tax_amount | DECIMAL(10,2), DEFAULT 0.00 |
| total_amount | DECIMAL(12,2), NOT NULL |
| payment_status | VARCHAR(15) DEFAULT 'PAID' CHECK (payment_status IN ('PAID', 'PARTIAL', 'DUE', 'CANCELLED')) |
| sale_status | VARCHAR(15) DEFAULT 'COMPLETED' CHECK (sale_status IN ('COMPLETED', 'HOLD', 'VOID', 'RETURNED')) |
| notes | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: pos_sale_items

| Attribute Name | Constraints |
|----------------|-------------|
| item_id (PK) | SERIAL PRIMARY KEY |
| sale_id (FK → pos_sales) | INT, NOT NULL |
| product_id (FK → products) | INT, NOT NULL |
| variant_id (FK → product_variants) | INT, NULL |
| product_name | VARCHAR(150), NOT NULL |
| quantity | DECIMAL(10,2), NOT NULL |
| unit_price | DECIMAL(10,2), NOT NULL |
| discount_amount | DECIMAL(10,2), DEFAULT 0.00 |
| tax_amount | DECIMAL(10,2), DEFAULT 0.00 |
| total_price | DECIMAL(10,2), NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: pos_payments

| Attribute Name | Constraints |
|----------------|-------------|
| pos_payment_id (PK) | SERIAL PRIMARY KEY |
| sale_id (FK → pos_sales) | INT, NOT NULL |
| payment_method | VARCHAR(15) CHECK (payment_method IN ('CASH', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'SSL_COMMERZ', 'DUE', 'SPLIT')), NOT NULL |
| amount | DECIMAL(10,2), NOT NULL |
| transaction_id | VARCHAR(100), NULL |
| gateway_response | JSONB, NULL |
| due_id (FK → dues) | INT, NULL |
| status | VARCHAR(15) DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')) |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: pos_held_transactions

| Attribute Name | Constraints |
|----------------|-------------|
| hold_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| hold_name | VARCHAR(100), NULL |
| cart_data | JSONB, NOT NULL |
| customer_id (FK → users) | INT, NULL |
| customer_name | VARCHAR(100), NULL |
| notes | TEXT, NULL |
| expires_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: coupons

| Attribute Name | Constraints |
|----------------|-------------|
| coupon_id (PK) | SERIAL PRIMARY KEY |
| shop_id (FK → shops) | INT, NOT NULL |
| coupon_code | VARCHAR(50), NOT NULL |
| description | TEXT, NULL |
| discount_type | VARCHAR(15) CHECK (discount_type IN ('FIXED', 'PERCENTAGE')), NOT NULL |
| discount_value | DECIMAL(10,2), NOT NULL |
| min_purchase_amount | DECIMAL(10,2), DEFAULT 0.00 |
| max_discount_amount | DECIMAL(10,2), NULL |
| usage_limit | INT, NULL |
| used_count | INT, DEFAULT 0 |
| valid_from | TIMESTAMPTZ NOT NULL |
| valid_until | TIMESTAMPTZ NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| UNIQUE | (shop_id, coupon_code) |

---

## Table: coupon_usages

| Attribute Name | Constraints |
|----------------|-------------|
| usage_id (PK) | SERIAL PRIMARY KEY |
| coupon_id (FK → coupons) | INT, NOT NULL |
| user_id (FK → users) | INT, NULL |
| sale_id (FK → pos_sales) | INT, NULL |
| due_id (FK → dues) | INT, NULL |
| discount_amount | DECIMAL(10,2), NOT NULL |
| original_amount | DECIMAL(10,2), NOT NULL |
| final_amount | DECIMAL(10,2), NOT NULL |
| used_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 8. Admin & System Tables

## Table: admins

| Attribute Name | Constraints |
|----------------|-------------|
| admin_id (PK) | SERIAL PRIMARY KEY |
| username | VARCHAR(50), UNIQUE, NOT NULL |
| email | VARCHAR(100), UNIQUE, NOT NULL |
| password_hash | VARCHAR(255), NOT NULL |
| full_name | VARCHAR(100), NOT NULL |
| phone | VARCHAR(15), NULL |
| role | VARCHAR(15) CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'MODERATOR')), NOT NULL |
| permissions | JSONB, NULL |
| profile_photo | VARCHAR(255), NULL |
| status | VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'INACTIVE')) |
| last_login | TIMESTAMPTZ NULL |
| last_login_ip | INET NULL |
| failed_login_attempts | INT, DEFAULT 0 |
| lockout_until | TIMESTAMPTZ NULL |
| created_by (FK → admins) | INT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: admin_sessions

| Attribute Name | Constraints |
|----------------|-------------|
| session_id (PK) | VARCHAR(255), NOT NULL |
| admin_id (FK → admins) | INT, NOT NULL |
| device_info | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| expires_at | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| last_activity | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: admin_audit_logs

| Attribute Name | Constraints |
|----------------|-------------|
| log_id (PK) | BIGSERIAL PRIMARY KEY |
| admin_id (FK → admins) | INT, NOT NULL |
| action_type | VARCHAR(15) CHECK (action_type IN ('LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'SUSPEND', 'RESOLVE', 'EXPORT')), NOT NULL |
| target_type | VARCHAR(15) CHECK (target_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'DISPUTE', 'SETTING', 'LOAN', 'TRANSACTION')), NOT NULL |
| target_id | INT, NULL |
| old_value | JSONB, NULL |
| new_value | JSONB, NULL |
| description | TEXT, NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: notifications

| Attribute Name | Constraints |
|----------------|-------------|
| notification_id (PK) | BIGSERIAL PRIMARY KEY |
| recipient_type | VARCHAR(10) CHECK (recipient_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| recipient_id | INT, NOT NULL |
| notification_type | VARCHAR(50), NOT NULL |
| title | VARCHAR(200), NOT NULL |
| message | TEXT, NOT NULL |
| data | JSONB, NULL |
| channel | VARCHAR(10) CHECK (channel IN ('PUSH', 'EMAIL', 'SMS', 'IN_APP')), NOT NULL |
| is_read | BOOLEAN, DEFAULT FALSE |
| read_at | TIMESTAMPTZ NULL |
| sent_at | TIMESTAMPTZ NULL |
| delivery_status | VARCHAR(15) DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING', 'SENT', 'DELIVERED', 'FAILED')) |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: notification_templates

| Attribute Name | Constraints |
|----------------|-------------|
| template_id (PK) | SERIAL PRIMARY KEY |
| template_code | VARCHAR(50), UNIQUE, NOT NULL |
| template_name | VARCHAR(100), NOT NULL |
| notification_type | VARCHAR(50), NOT NULL |
| channel | VARCHAR(10) CHECK (channel IN ('PUSH', 'EMAIL', 'SMS', 'IN_APP')), NOT NULL |
| subject | VARCHAR(200), NULL |
| body_template | TEXT, NOT NULL |
| variables | JSONB, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: disputes

| Attribute Name | Constraints |
|----------------|-------------|
| dispute_id (PK) | SERIAL PRIMARY KEY |
| dispute_code | VARCHAR(20), UNIQUE, NOT NULL |
| filed_by_type | VARCHAR(10) CHECK (filed_by_type IN ('USER', 'SHOP')), NOT NULL |
| filed_by_id | INT, NOT NULL |
| against_type | VARCHAR(10) CHECK (against_type IN ('USER', 'SHOP')), NOT NULL |
| against_id | INT, NOT NULL |
| dispute_type | VARCHAR(25) CHECK (dispute_type IN ('PAYMENT_NOT_RECORDED', 'WRONG_AMOUNT', 'FAKE_TRANSACTION', 'NON_PAYMENT', 'QUALITY_ISSUE', 'ACCOUNT_COMPROMISE', 'OTHER')), NOT NULL |
| related_entity_type | VARCHAR(10) CHECK (related_entity_type IN ('DUE', 'PAYMENT', 'LOAN')), NULL |
| related_entity_id | INT, NULL |
| amount_disputed | DECIMAL(10,2), NULL |
| description | TEXT, NOT NULL |
| evidence_files | JSONB, NULL |
| status | VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'PENDING_RESPONSE', 'RESOLVED', 'CLOSED', 'ESCALATED')) |
| priority | VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')) |
| assigned_to (FK → admins) | INT, NULL |
| resolution | VARCHAR(15) CHECK (resolution IN ('FAVOR_USER', 'FAVOR_SHOP', 'PARTIAL', 'NO_ACTION', 'REFUND')), NULL |
| resolution_notes | TEXT, NULL |
| resolved_by (FK → admins) | INT, NULL |
| resolved_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: dispute_messages

| Attribute Name | Constraints |
|----------------|-------------|
| message_id (PK) | SERIAL PRIMARY KEY |
| dispute_id (FK → disputes) | INT, NOT NULL |
| sender_type | VARCHAR(10) CHECK (sender_type IN ('USER', 'SHOP', 'ADMIN')), NOT NULL |
| sender_id | INT, NOT NULL |
| message | TEXT, NOT NULL |
| attachments | JSONB, NULL |
| is_internal | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: scheduled_jobs

| Attribute Name | Constraints |
|----------------|-------------|
| job_id (PK) | SERIAL PRIMARY KEY |
| job_name | VARCHAR(100), UNIQUE, NOT NULL |
| job_type | VARCHAR(50), NOT NULL |
| cron_expression | VARCHAR(50), NOT NULL |
| description | TEXT, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| last_run_at | TIMESTAMPTZ NULL |
| last_run_status | VARCHAR(10) CHECK (last_run_status IN ('SUCCESS', 'FAILED', 'RUNNING')), NULL |
| last_run_duration_ms | INT, NULL |
| next_run_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: scheduled_job_logs

| Attribute Name | Constraints |
|----------------|-------------|
| log_id (PK) | BIGSERIAL PRIMARY KEY |
| job_id (FK → scheduled_jobs) | INT, NOT NULL |
| started_at | TIMESTAMPTZ NOT NULL |
| ended_at | TIMESTAMPTZ NULL |
| status | VARCHAR(10) CHECK (status IN ('RUNNING', 'SUCCESS', 'FAILED')), NOT NULL |
| records_processed | INT, DEFAULT 0 |
| error_message | TEXT, NULL |
| execution_details | JSONB, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 9. Communication Tables

## Table: conversations

| Attribute Name | Constraints |
|----------------|-------------|
| conversation_id (PK) | SERIAL PRIMARY KEY |
| participant1_type | VARCHAR(10) CHECK (participant1_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| participant1_id | INT, NOT NULL |
| participant2_type | VARCHAR(10) CHECK (participant2_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| participant2_id | INT, NOT NULL |
| last_message_id (FK → messages) | INT, NULL |
| last_message_at | TIMESTAMPTZ NULL |
| participant1_unread | INT, DEFAULT 0 |
| participant2_unread | INT, DEFAULT 0 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: messages

| Attribute Name | Constraints |
|----------------|-------------|
| message_id (PK) | BIGSERIAL PRIMARY KEY |
| conversation_id (FK → conversations) | INT, NOT NULL |
| sender_type | VARCHAR(10) CHECK (sender_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| sender_id | INT, NOT NULL |
| message_type | VARCHAR(10) DEFAULT 'TEXT' CHECK (message_type IN ('TEXT', 'IMAGE', 'FILE', 'SYSTEM')) |
| message_content | TEXT, NOT NULL |
| attachments | JSONB, NULL |
| is_read | BOOLEAN, DEFAULT FALSE |
| read_at | TIMESTAMPTZ NULL |
| is_deleted | BOOLEAN, DEFAULT FALSE |
| deleted_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: reviews

| Attribute Name | Constraints |
|----------------|-------------|
| review_id (PK) | SERIAL PRIMARY KEY |
| reviewer_type | VARCHAR(10) CHECK (reviewer_type IN ('USER', 'SHOP')), NOT NULL |
| reviewer_id | INT, NOT NULL |
| reviewed_type | VARCHAR(10) CHECK (reviewed_type IN ('USER', 'SHOP')), NOT NULL |
| reviewed_id | INT, NOT NULL |
| due_id (FK → dues) | INT, NULL |
| rating | DECIMAL(2,1), NOT NULL, CHECK (rating BETWEEN 1.0 AND 5.0) |
| review_text | TEXT, NULL |
| is_anonymous | BOOLEAN, DEFAULT FALSE |
| status | VARCHAR(15) DEFAULT 'PUBLISHED' CHECK (status IN ('PENDING', 'PUBLISHED', 'HIDDEN', 'REPORTED')) |
| response_text | TEXT, NULL |
| responded_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: review_reports

| Attribute Name | Constraints |
|----------------|-------------|
| report_id (PK) | SERIAL PRIMARY KEY |
| review_id (FK → reviews) | INT, NOT NULL |
| reported_by_type | VARCHAR(10) CHECK (reported_by_type IN ('USER', 'SHOP')), NOT NULL |
| reported_by_id | INT, NOT NULL |
| reason | VARCHAR(15) CHECK (reason IN ('INAPPROPRIATE', 'SPAM', 'FAKE', 'HARASSMENT', 'OTHER')), NOT NULL |
| description | TEXT, NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN')) |
| reviewed_by (FK → admins) | INT, NULL |
| reviewed_at | TIMESTAMPTZ NULL |
| action_taken | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: support_ticket_categories

| Attribute Name | Constraints |
|----------------|-------------|
| category_id (PK) | SERIAL PRIMARY KEY |
| category_name | VARCHAR(100), NOT NULL |
| description | TEXT, NULL |
| parent_category_id (FK → support_ticket_categories) | INT, NULL |
| applicable_to | VARCHAR(30), NOT NULL |
| priority_default | VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority_default IN ('LOW', 'MEDIUM', 'HIGH')) |
| sla_hours | INT, DEFAULT 24 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: support_tickets

| Attribute Name | Constraints |
|----------------|-------------|
| ticket_id (PK) | SERIAL PRIMARY KEY |
| ticket_code | VARCHAR(20), UNIQUE, NOT NULL |
| category_id (FK → support_ticket_categories) | INT, NOT NULL |
| submitted_by_type | VARCHAR(10) CHECK (submitted_by_type IN ('USER', 'SHOP', 'BANK')), NOT NULL |
| submitted_by_id | INT, NOT NULL |
| subject | VARCHAR(200), NOT NULL |
| description | TEXT, NOT NULL |
| attachments | JSONB, NULL |
| priority | VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')) |
| status | VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'WAITING_RESPONSE', 'RESOLVED', 'CLOSED', 'REOPENED')) |
| assigned_to (FK → admins) | INT, NULL |
| sla_deadline | TIMESTAMPTZ NULL |
| first_response_at | TIMESTAMPTZ NULL |
| resolved_at | TIMESTAMPTZ NULL |
| satisfaction_rating | INT, NULL, CHECK (satisfaction_rating BETWEEN 1 AND 5) |
| satisfaction_feedback | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: support_ticket_replies

| Attribute Name | Constraints |
|----------------|-------------|
| reply_id (PK) | SERIAL PRIMARY KEY |
| ticket_id (FK → support_tickets) | INT, NOT NULL |
| replied_by_type | VARCHAR(10) CHECK (replied_by_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')), NOT NULL |
| replied_by_id | INT, NULL |
| message | TEXT, NOT NULL |
| attachments | JSONB, NULL |
| is_internal | BOOLEAN, DEFAULT FALSE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: faqs

| Attribute Name | Constraints |
|----------------|-------------|
| faq_id (PK) | SERIAL PRIMARY KEY |
| category_id (FK → support_ticket_categories) | INT, NULL |
| question | TEXT, NOT NULL |
| answer | TEXT, NOT NULL |
| applicable_to | SET('USER', 'SHOP', 'BANK'), NOT NULL |
| sort_order | INT, DEFAULT 0 |
| view_count | INT, DEFAULT 0 |
| helpful_count | INT, DEFAULT 0 |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

# 10. System Configuration Tables

## Table: system_settings

| Attribute Name | Constraints |
|----------------|-------------|
| setting_id (PK) | SERIAL PRIMARY KEY |
| setting_key | VARCHAR(100), UNIQUE, NOT NULL |
| setting_value | TEXT, NOT NULL |
| setting_type | VARCHAR(10) DEFAULT 'STRING' CHECK (setting_type IN ('STRING', 'NUMBER', 'BOOLEAN', 'JSON')) |
| category | VARCHAR(50), NOT NULL |
| description | TEXT, NULL |
| is_public | BOOLEAN, DEFAULT FALSE |
| is_editable | BOOLEAN, DEFAULT TRUE |
| updated_by (FK → admins) | INT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: commission_rates

| Attribute Name | Constraints |
|----------------|-------------|
| commission_id (PK) | SERIAL PRIMARY KEY |
| commission_type | VARCHAR(20) CHECK (commission_type IN ('LOAN_PROCESSING', 'PAYMENT_GATEWAY', 'SUBSCRIPTION', 'POS_TRANSACTION', 'DUE_SETTLEMENT')), NOT NULL |
| applicable_to | VARCHAR(10) CHECK (applicable_to IN ('USER', 'SHOP', 'BANK', 'ALL')), NOT NULL |
| rate_type | VARCHAR(15) CHECK (rate_type IN ('PERCENTAGE', 'FIXED', 'TIERED')), NOT NULL |
| rate_value | DECIMAL(10,4), NULL |
| tier_config | JSONB, NULL |
| min_amount | DECIMAL(15,2), DEFAULT 0 |
| max_amount | DECIMAL(15,2), NULL |
| effective_from | DATE, NOT NULL |
| effective_until | DATE, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: platform_revenue

| Attribute Name | Constraints |
|----------------|-------------|
| revenue_id (PK) | BIGSERIAL PRIMARY KEY |
| revenue_type | VARCHAR(20) CHECK (revenue_type IN ('LOAN_COMMISSION', 'SUBSCRIPTION', 'POS_FEE', 'PAYMENT_FEE', 'PENALTY', 'OTHER')), NOT NULL |
| source_type | VARCHAR(10) CHECK (source_type IN ('USER', 'SHOP', 'BANK')), NOT NULL |
| source_id | INT, NOT NULL |
| reference_type | VARCHAR(50), NULL |
| reference_id | INT, NULL |
| gross_amount | DECIMAL(15,2), NOT NULL |
| tax_amount | DECIMAL(15,2), DEFAULT 0 |
| net_amount | DECIMAL(15,2), NOT NULL |
| currency | CHAR(3), DEFAULT 'BDT' |
| transaction_date | DATE, NOT NULL |
| description | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: announcements

| Attribute Name | Constraints |
|----------------|-------------|
| announcement_id (PK) | SERIAL PRIMARY KEY |
| title | VARCHAR(200), NOT NULL |
| content | TEXT, NOT NULL |
| announcement_type | VARCHAR(15) CHECK (announcement_type IN ('INFO', 'WARNING', 'MAINTENANCE', 'UPDATE', 'PROMOTION')), NOT NULL |
| target_audience | VARCHAR(30), NOT NULL |
| priority | VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')) |
| display_type | VARCHAR(10) DEFAULT 'INLINE' CHECK (display_type IN ('BANNER', 'POPUP', 'INLINE')) |
| link_url | VARCHAR(500), NULL |
| start_date | TIMESTAMPTZ NOT NULL |
| end_date | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: api_keys

| Attribute Name | Constraints |
|----------------|-------------|
| key_id (PK) | SERIAL PRIMARY KEY |
| owner_type | VARCHAR(15) CHECK (owner_type IN ('SHOP', 'BANK', 'THIRD_PARTY')), NOT NULL |
| owner_id | INT, NULL |
| key_name | VARCHAR(100), NOT NULL |
| api_key | VARCHAR(64), UNIQUE, NOT NULL |
| api_secret_hash | VARCHAR(255), NOT NULL |
| permissions | JSONB, NOT NULL |
| rate_limit | INT, DEFAULT 1000 |
| rate_limit_period | VARCHAR(10) DEFAULT 'HOUR' CHECK (rate_limit_period IN ('MINUTE', 'HOUR', 'DAY')) |
| ip_whitelist | JSONB, NULL |
| expires_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| last_used_at | TIMESTAMPTZ NULL |
| created_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: api_request_logs

| Attribute Name | Constraints |
|----------------|-------------|
| log_id (PK) | BIGSERIAL PRIMARY KEY |
| key_id (FK → api_keys) | INT, NULL |
| endpoint | VARCHAR(200), NOT NULL |
| method | VARCHAR(10) CHECK (method IN ('GET', 'POST', 'PUT', 'DELETE', 'PATCH')), NOT NULL |
| request_ip | INET NOT NULL |
| request_headers | JSONB, NULL |
| request_body | JSONB, NULL |
| response_status | INT, NOT NULL |
| response_time_ms | INT, NOT NULL |
| error_message | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: audit_trails

| Attribute Name | Constraints |
|----------------|-------------|
| audit_id (PK) | BIGSERIAL PRIMARY KEY |
| actor_type | VARCHAR(10) CHECK (actor_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')), NOT NULL |
| actor_id | INT, NULL |
| action | VARCHAR(100), NOT NULL |
| entity_type | VARCHAR(50), NOT NULL |
| entity_id | INT, NOT NULL |
| old_values | JSONB, NULL |
| new_values | JSONB, NULL |
| ip_address | INET NULL |
| user_agent | TEXT, NULL |
| reason | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: feature_flags

| Attribute Name | Constraints |
|----------------|-------------|
| flag_id (PK) | SERIAL PRIMARY KEY |
| flag_name | VARCHAR(100), UNIQUE, NOT NULL |
| description | TEXT, NULL |
| is_enabled | BOOLEAN, DEFAULT FALSE |
| rollout_percentage | INT DEFAULT 100 CHECK (rollout_percentage BETWEEN 0 AND 100) |
| target_audience | JSONB, NULL |
| conditions | JSONB, NULL |
| expires_at | TIMESTAMPTZ NULL |
| created_by (FK → admins) | INT, NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: app_versions

| Attribute Name | Constraints |
|----------------|-------------|
| version_id (PK) | SERIAL PRIMARY KEY |
| platform | VARCHAR(10) CHECK (platform IN ('ANDROID', 'IOS', 'WEB')), NOT NULL |
| app_type | VARCHAR(15) CHECK (app_type IN ('USER_APP', 'SHOP_APP', 'BANK_APP')), NOT NULL |
| version_number | VARCHAR(20), NOT NULL |
| version_code | INT, NOT NULL |
| release_notes | TEXT, NULL |
| download_url | VARCHAR(500), NULL |
| min_os_version | VARCHAR(20), NULL |
| is_mandatory | BOOLEAN, DEFAULT FALSE |
| is_active | BOOLEAN, DEFAULT TRUE |
| release_date | TIMESTAMPTZ NOT NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: currency_rates

| Attribute Name | Constraints |
|----------------|-------------|
| rate_id (PK) | SERIAL PRIMARY KEY |
| base_currency | CHAR(3), DEFAULT 'BDT' |
| target_currency | CHAR(3), NOT NULL |
| buy_rate | DECIMAL(15,6), NOT NULL |
| sell_rate | DECIMAL(15,6), NOT NULL |
| effective_date | DATE, NOT NULL |
| source | VARCHAR(50), NOT NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: report_definitions

| Attribute Name | Constraints |
|----------------|-------------|
| report_id (PK) | SERIAL PRIMARY KEY |
| report_name | VARCHAR(100), NOT NULL |
| report_code | VARCHAR(50), UNIQUE, NOT NULL |
| description | TEXT, NULL |
| query_template | TEXT, NOT NULL |
| parameters | JSONB, NULL |
| output_format | VARCHAR(30), NOT NULL |
| accessible_by | VARCHAR(30), NOT NULL |
| is_scheduled | BOOLEAN, DEFAULT FALSE |
| schedule_config | JSONB, NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: generated_reports

| Attribute Name | Constraints |
|----------------|-------------|
| generated_id (PK) | BIGSERIAL PRIMARY KEY |
| report_id (FK → report_definitions) | INT, NOT NULL |
| generated_by_type | VARCHAR(10) CHECK (generated_by_type IN ('ADMIN', 'BANK', 'SYSTEM')), NOT NULL |
| generated_by_id | INT, NULL |
| parameters_used | JSONB, NULL |
| file_path | VARCHAR(500), NOT NULL |
| file_size | INT, NOT NULL |
| status | VARCHAR(15) CHECK (status IN ('GENERATING', 'COMPLETED', 'FAILED')), NOT NULL |
| error_message | TEXT, NULL |
| expires_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: notification_queue

| Attribute Name | Constraints |
|----------------|-------------|
| queue_id (PK) | BIGSERIAL PRIMARY KEY |
| recipient_type | VARCHAR(10) CHECK (recipient_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| recipient_id | INT, NOT NULL |
| notification_type | VARCHAR(50), NOT NULL |
| channel | VARCHAR(10) CHECK (channel IN ('PUSH', 'SMS', 'EMAIL', 'IN_APP')), NOT NULL |
| title | VARCHAR(200), NOT NULL |
| message | TEXT, NOT NULL |
| data_payload | JSONB, NULL |
| priority | INT DEFAULT 5 CHECK (priority BETWEEN 1 AND 10) |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED')) |
| scheduled_at | TIMESTAMPTZ DEFAULT NOW() |
| sent_at | TIMESTAMPTZ NULL |
| delivered_at | TIMESTAMPTZ NULL |
| retry_count | INT, DEFAULT 0 |
| max_retries | INT, DEFAULT 3 |
| error_message | TEXT, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: login_attempts

| Attribute Name | Constraints |
|----------------|-------------|
| attempt_id (PK) | BIGSERIAL PRIMARY KEY |
| entity_type | VARCHAR(10) CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| entity_id | INT, NULL |
| identifier | VARCHAR(100), NOT NULL |
| ip_address | INET NOT NULL |
| user_agent | TEXT, NULL |
| device_fingerprint | VARCHAR(255), NULL |
| success | BOOLEAN, NOT NULL |
| failure_reason | VARCHAR(50) CHECK (failure_reason IN ('INVALID_PASSWORD', 'ACCOUNT_LOCKED', 'ACCOUNT_SUSPENDED', 'ACCOUNT_NOT_FOUND', 'OTP_FAILED', 'RATE_LIMITED')), NULL |
| country_code | CHAR(2), NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: security_alerts

| Attribute Name | Constraints |
|----------------|-------------|
| alert_id (PK) | BIGSERIAL PRIMARY KEY |
| entity_type | VARCHAR(10) CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')), NOT NULL |
| entity_id | INT, NOT NULL |
| alert_type | VARCHAR(30) CHECK (alert_type IN ('BRUTE_FORCE', 'NEW_DEVICE', 'NEW_LOCATION', 'SUSPICIOUS_TRANSACTION', 'ACCOUNT_TAKEOVER', 'MULTIPLE_FAILED_OTP', 'IP_BLACKLISTED', 'UNUSUAL_ACTIVITY')), NOT NULL |
| severity | VARCHAR(10) CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')), NOT NULL |
| description | TEXT, NOT NULL |
| metadata | JSONB, NULL |
| ip_address | INET, NULL |
| device_info | TEXT, NULL |
| is_resolved | BOOLEAN, DEFAULT FALSE |
| resolved_by (FK → admins) | INT, NULL |
| resolved_at | TIMESTAMPTZ NULL |
| resolution_notes | TEXT, NULL |
| notified_user | BOOLEAN, DEFAULT FALSE |
| notified_at | TIMESTAMPTZ NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |

---

## Table: blacklist

| Attribute Name | Constraints |
|----------------|-------------|
| blacklist_id (PK) | SERIAL PRIMARY KEY |
| entity_type | VARCHAR(10) CHECK (entity_type IN ('USER', 'SHOP', 'IP', 'DEVICE', 'PHONE', 'EMAIL', 'NID')), NOT NULL |
| entity_id | INT, NULL |
| entity_value | VARCHAR(255), NULL |
| ip_address | INET, NULL |
| reason | VARCHAR(50) CHECK (reason IN ('FRAUD', 'BRUTE_FORCE', 'SPAM', 'ABUSE', 'DEFAULT', 'MANUAL_BAN', 'SYSTEM_BAN')), NOT NULL |
| description | TEXT, NULL |
| evidence | JSONB, NULL |
| blacklisted_by (FK → admins) | INT, NULL |
| is_permanent | BOOLEAN, DEFAULT FALSE |
| expires_at | TIMESTAMPTZ NULL |
| is_active | BOOLEAN, DEFAULT TRUE |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

---

# Schema Summary

## Total Tables: 92

## PostgreSQL Statistics

| Feature | Count |
|---------|-------|
| SERIAL PRIMARY KEY | 91 |
| BIGSERIAL PRIMARY KEY | 15 |
| UUID Columns | 6 |
| TIMESTAMPTZ Columns | 224 |
| JSONB Columns | 38 |
| INET Columns | 19 |
| CHECK Constraints | 126 |

### Tables with UUID Public Identifiers

- `users` - Public user identification
- `shops` - Public shop identification
- `banks` - Public bank identification
- `dues` - Public transaction tracking
- `payments` - Public payment tracking
- `loans` - Public loan tracking

### By Category

| Category | Tables Count |
|----------|--------------|
| 1. User & Authentication | 14 |
| 2. Shop | 13 |
| 3. Bank | 7 |
| 4. Transaction & Due | 8 |
| 5. Credit Score | 6 |
| 6. Loan | 7 |
| 7. Product & POS | 12 |
| 8. Admin & System | 9 |
| 9. Communication | 8 |
| 10. System Configuration | 16 |

### New Tables Added (v1.2)

- `notification_queue` - Async notification processing queue
- `login_attempts` - Brute force protection & login tracking
- `security_alerts` - Security event logging & escalation
- `blacklist` - User/IP/Device blacklist management

### Previously Added Tables (v1.1)

- `user_bank_accounts` - User's bank/MFS accounts for loan refunds
- `shop_staff_sessions` - Session management for shop staff login

### Tables Removed (Duplicates)

- `locations` - Redundant with divisions/districts/thanas/post_offices
- `bank_list` - Redundant with banks table

---

## Key Relationships Summary

### Primary Entity Relationships

- **Users** → Credit Scores, Dues, Loans, Reviews
- **Shops** → Products, POS Sales, Dues, Settlements
- **Banks** → Loan Products, Loan Applications, Disbursements
- **Admins** → System Management, Dispute Resolution, Support

### Credit Score Flow

```
User Transactions → Due Payments → Credit Factors → Credit Score Calculation → Credit Tier Assignment
```

### Loan Processing Flow

```
User Credit Score → Loan Application → Bank Review → Approval → Disbursement → EMI Schedule → Repayments
```

### Payment Flow

```
Due Creation → Payment → Receipt Generation → Settlement (if via PG) → Transaction Log
```

---

## Index Recommendations

### High Priority Indexes

1. `users(phone)` - Login lookups
2. `users(nid_number)` - KYC verification
3. `credit_scores(user_id, calculated_at)` - Score history
4. `dues(user_id, status)` - User due listings
5. `dues(shop_id, status)` - Shop due management
6. `payments(due_id, created_at)` - Payment history
7. `loans(user_id, status)` - User loan tracking
8. `pos_sales(shop_id, sale_date)` - Daily sales reports
9. `transaction_logs(entity_type, entity_id)` - Audit trails

### Composite Indexes

1. `credit_score_history(user_id, recorded_at DESC)` - Score trend analysis
2. `emi_schedules(loan_id, due_date, status)` - EMI tracking
3. `shop_customers(shop_id, user_id)` - Customer lookup
4. `inventory(product_id, shop_id)` - Stock checks

---

## Data Retention Policy Recommendations

| Table | Retention Period | Archive Strategy |
|-------|------------------|------------------|
| transaction_logs | 7 years | Cold storage after 2 years |
| audit_trails | 7 years | Cold storage after 2 years |
| api_request_logs | 90 days | Aggregate then delete |
| user_sessions | 30 days | Delete expired |
| otp_verifications | 24 hours | Delete after verification |
| generated_reports | 30 days | Delete expired |
| messages | 3 years | Archive after 1 year |
| feedback | 2 years | Archive after 1 year |

---

## Table: feedback

| Attribute Name | Constraints |
|----------------|-------------|
| id (PK) | SERIAL PRIMARY KEY |
| submitter_type | VARCHAR(10) CHECK (submitter_type IN ('USER', 'SHOP', 'BANK')), NOT NULL |
| submitter_id | UUID, NOT NULL |
| submitter_name | VARCHAR(200), NULL |
| category | VARCHAR(20) CHECK (category IN ('BUG_REPORT', 'FEATURE_REQUEST', 'GENERAL', 'USABILITY', 'PERFORMANCE', 'SUGGESTION', 'COMPLAINT', 'APPRECIATION')), NOT NULL |
| rating | INT CHECK (rating BETWEEN 1 AND 5), NULL |
| title | VARCHAR(200), NOT NULL |
| description | TEXT, NOT NULL |
| status | VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'RESPONDED', 'RESOLVED', 'DISMISSED')) |
| admin_response | TEXT, NULL |
| responded_by (FK → admins) | UUID, NULL |
| responded_at | TIMESTAMPTZ NULL |
| app_version | VARCHAR(50), NULL |
| device_info | JSONB, NULL |
| created_at | TIMESTAMPTZ DEFAULT NOW() |
| updated_at | TIMESTAMPTZ DEFAULT NOW() |

**Indexes:**

- `idx_feedback_submitter` - (submitter_type, submitter_id)
- `idx_feedback_category` - (category)
- `idx_feedback_status` - (status)
- `idx_feedback_created` - (created_at DESC)

---

## Security Considerations

### Sensitive Data Fields (Require Encryption)

- `users.password_hash` - Already hashed
- `users.nid_number` - PII encryption
- `bank_contacts.phone`, `email` - Contact encryption
- `api_keys.api_secret_hash` - Already hashed
- `loan_applications.monthly_income` - Financial data

### Audit Requirements

- All admin actions logged in `admin_audit_logs`
- Financial transactions logged in `transaction_logs`
- System changes tracked in `audit_trails`

---

**End of Schema Design Document**
