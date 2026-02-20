# 📦 Sohojogi Database Schema

> Auto-generated on **2/19/2026, 1:54:11 PM** from database `sohojogi`

---

## 📊 Quick Stats

| Metric | Count |
|--------|------:|
| Tables | 107 |
| Enum Types | 0 |
| Indexes | 280 |
| Triggers | 47 |
| Total Rows (approx) | 302 |

## 📑 Table of Contents

| # | Table | Rows |
|--:|-------|-----:|
| 1 | [account_managers](#account_managers) | 3 |
| 2 | [addresses](#addresses) | 12 |
| 3 | [admin_audit_logs](#admin_audit_logs) | 35 |
| 4 | [admin_sessions](#admin_sessions) | 12 |
| 5 | [admins](#admins) | 1 |
| 6 | [announcements](#announcements) | 0 |
| 7 | [api_keys](#api_keys) | 0 |
| 8 | [api_request_logs](#api_request_logs) | 0 |
| 9 | [app_versions](#app_versions) | 0 |
| 10 | [audit_trails](#audit_trails) | 14 |
| 11 | [bank_commissions](#bank_commissions) | 0 |
| 12 | [bank_sessions](#bank_sessions) | 4 |
| 13 | [bank_settings](#bank_settings) | 1 |
| 14 | [banks](#banks) | 1 |
| 15 | [blacklist](#blacklist) | 0 |
| 16 | [block_lists](#block_lists) | 0 |
| 17 | [commission_rates](#commission_rates) | 0 |
| 18 | [conversations](#conversations) | 1 |
| 19 | [coupon_usages](#coupon_usages) | 0 |
| 20 | [coupons](#coupons) | 0 |
| 21 | [credit_score_config](#credit_score_config) | 13 |
| 22 | [credit_score_config_history](#credit_score_config_history) | 0 |
| 23 | [credit_score_disputes](#credit_score_disputes) | 3 |
| 24 | [credit_score_factors](#credit_score_factors) | 7 |
| 25 | [credit_score_history](#credit_score_history) | 0 |
| 26 | [credit_scores](#credit_scores) | 2 |
| 27 | [credit_tier_benefits](#credit_tier_benefits) | 6 |
| 28 | [currency_rates](#currency_rates) | 0 |
| 29 | [custom_report_history](#custom_report_history) | 0 |
| 30 | [custom_report_templates](#custom_report_templates) | 0 |
| 31 | [dispute_messages](#dispute_messages) | 0 |
| 32 | [disputes](#disputes) | 0 |
| 33 | [due_items](#due_items) | 0 |
| 34 | [dues](#dues) | 0 |
| 35 | [early_access_features](#early_access_features) | 5 |
| 36 | [emi_schedules](#emi_schedules) | 0 |
| 37 | [faqs](#faqs) | 0 |
| 38 | [feature_flags](#feature_flags) | 0 |
| 39 | [feedback](#feedback) | 0 |
| 40 | [generated_reports](#generated_reports) | 0 |
| 41 | [industry_benchmarks](#industry_benchmarks) | 7 |
| 42 | [inventory](#inventory) | 3 |
| 43 | [inventory_movements](#inventory_movements) | 3 |
| 44 | [late_fee_rules](#late_fee_rules) | 0 |
| 45 | [loan_application_documents](#loan_application_documents) | 0 |
| 46 | [loan_applications](#loan_applications) | 0 |
| 47 | [loan_disbursements](#loan_disbursements) | 0 |
| 48 | [loan_products](#loan_products) | 0 |
| 49 | [loan_repayments](#loan_repayments) | 0 |
| 50 | [loans](#loans) | 0 |
| 51 | [login_attempts](#login_attempts) | 26 |
| 52 | [messages](#messages) | 12 |
| 53 | [notification_queue](#notification_queue) | 0 |
| 54 | [notification_templates](#notification_templates) | 0 |
| 55 | [notifications](#notifications) | 4 |
| 56 | [otp_verifications](#otp_verifications) | 43 |
| 57 | [password_resets](#password_resets) | 0 |
| 58 | [payment_receipts](#payment_receipts) | 0 |
| 59 | [payments](#payments) | 0 |
| 60 | [platform_revenue](#platform_revenue) | 0 |
| 61 | [pos_held_transactions](#pos_held_transactions) | 0 |
| 62 | [pos_payments](#pos_payments) | 2 |
| 63 | [pos_sale_items](#pos_sale_items) | 2 |
| 64 | [pos_sales](#pos_sales) | 2 |
| 65 | [product_categories](#product_categories) | 0 |
| 66 | [product_images](#product_images) | 0 |
| 67 | [product_variants](#product_variants) | 0 |
| 68 | [products](#products) | 3 |
| 69 | [report_definitions](#report_definitions) | 0 |
| 70 | [review_reports](#review_reports) | 0 |
| 71 | [reviews](#reviews) | 0 |
| 72 | [saved_shops](#saved_shops) | 0 |
| 73 | [scheduled_job_logs](#scheduled_job_logs) | 0 |
| 74 | [scheduled_jobs](#scheduled_jobs) | 0 |
| 75 | [schema_migrations](#schema_migrations) | 17 |
| 76 | [score_verification_logs](#score_verification_logs) | 0 |
| 77 | [security_alerts](#security_alerts) | 0 |
| 78 | [settlement_items](#settlement_items) | 0 |
| 79 | [shop_account_manager](#shop_account_manager) | 0 |
| 80 | [shop_bank_accounts](#shop_bank_accounts) | 0 |
| 81 | [shop_customers](#shop_customers) | 1 |
| 82 | [shop_documents](#shop_documents) | 4 |
| 83 | [shop_early_access](#shop_early_access) | 0 |
| 84 | [shop_sessions](#shop_sessions) | 6 |
| 85 | [shop_settings](#shop_settings) | 0 |
| 86 | [shop_settlements](#shop_settlements) | 0 |
| 87 | [shop_subscriptions](#shop_subscriptions) | 0 |
| 88 | [shop_types](#shop_types) | 10 |
| 89 | [shop_working_hours](#shop_working_hours) | 0 |
| 90 | [shops](#shops) | 2 |
| 91 | [subscription_payments](#subscription_payments) | 0 |
| 92 | [subscription_plans](#subscription_plans) | 3 |
| 93 | [support_ticket_categories](#support_ticket_categories) | 0 |
| 94 | [support_ticket_replies](#support_ticket_replies) | 0 |
| 95 | [support_tickets](#support_tickets) | 0 |
| 96 | [system_settings](#system_settings) | 0 |
| 97 | [tier_feature_usage](#tier_feature_usage) | 0 |
| 98 | [tier_upgrade_history](#tier_upgrade_history) | 0 |
| 99 | [transaction_logs](#transaction_logs) | 0 |
| 100 | [user_audit_log](#user_audit_log) | 8 |
| 101 | [user_bank_accounts](#user_bank_accounts) | 0 |
| 102 | [user_credit_factors](#user_credit_factors) | 0 |
| 103 | [user_devices](#user_devices) | 0 |
| 104 | [user_documents](#user_documents) | 6 |
| 105 | [user_preferences](#user_preferences) | 2 |
| 106 | [user_sessions](#user_sessions) | 13 |
| 107 | [users](#users) | 3 |

---

## 📋 Tables

### account_managers

> 11 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `name` | `varchar(100)` | ❌ |  |  |  |
| `email` | `varchar(255)` | ❌ |  |  |  |
| `phone` | `varchar(20)` | ✅ |  |  |  |
| `timezone` | `varchar(50)` | ✅ | `Asia/Dhaka` |  |  |
| `working_hours` | `jsonb` | ✅ | `{"end": "18:00", "days": [1, 2, 3, 4, 5], "start": "09:00"}` |  |  |
| `max_accounts` | `integer` | ✅ | `20` |  |  |
| `current_accounts` | `integer` | ✅ | `0` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `account_managers_email_key`: (email)

**Indexes:**

- `account_managers_email_key` 🔒 UNIQUE: `btree (email)`
- `account_managers_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_account_managers_active`: `btree (is_active)`

---

### addresses

> 16 columns · ~12 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('addresses_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(20)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `detailed_address` | `text` | ❌ |  |  |  |
| `latitude` | `numeric(10,8)` | ✅ |  |  |  |
| `longitude` | `numeric(11,8)` | ✅ |  |  |  |
| `accuracy` | `numeric(10,2)` | ✅ |  |  |  |
| `location_timestamp` | `timestamp with time zone` | ✅ |  |  |  |
| `is_verified` | `boolean` | ✅ | `false` |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `division` | `varchar(100)` | ❌ |  |  |  |
| `district` | `varchar(100)` | ❌ |  |  |  |
| `thana` | `varchar(100)` | ❌ |  |  |  |
| `post_office` | `varchar(100)` | ✅ |  |  |  |

**Check Constraints:**

- `addresses_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER_PRESENT'::character varying, 'USER_PERMANENT'::character varying, 'SHOP'::character varying, 'BANK_HEAD_OFFICE'::character varying, 'BANK_BRANCH'::character varying])::text[]))`

**Indexes:**

- `addresses_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_addresses_district`: `btree (district)`
- `idx_addresses_division`: `btree (division)`
- `idx_addresses_thana`: `btree (thana)`

---

### admin_audit_logs

> 11 columns · ~35 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('admin_audit_logs_id_seq')` | 🔑 PK |  |
| `admin_id` | `uuid` | ❌ |  | 🔗 FK | → `admins.id` |
| `action_type` | `varchar(15)` | ❌ |  |  |  |
| `target_type` | `varchar(15)` | ❌ |  |  |  |
| `target_id` | `uuid` | ✅ |  |  |  |
| `old_value` | `jsonb` | ✅ |  |  |  |
| `new_value` | `jsonb` | ✅ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `admin_audit_logs_admin_id_fkey`: `admin_id` → `admins(id)`

**Check Constraints:**

- `admin_audit_logs_action_type_check`: `((action_type)::text = ANY ((ARRAY['LOGIN'::character varying, 'LOGOUT'::character varying, 'CREATE'::character varying, 'UPDATE'::character varying, 'DELETE'::character varying, 'APPROVE'::character varying, 'REJECT'::character varying, 'SUSPEND'::character varying, 'RESOLVE'::character varying, 'EXPORT'::character varying])::text[]))`
- `admin_audit_logs_target_type_check`: `((target_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'DISPUTE'::character varying, 'SETTING'::character varying, 'LOAN'::character varying, 'TRANSACTION'::character varying])::text[]))`

**Indexes:**

- `admin_audit_logs_pkey` 🔒 UNIQUE: `btree (id)`

---

### admin_sessions

> 9 columns · ~12 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `varchar(255)` | ❌ |  | 🔑 PK |  |
| `admin_id` | `uuid` | ❌ |  | 🔗 FK | → `admins.id` |
| `device_info` | `text` | ✅ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `last_activity` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `admin_sessions_admin_id_fkey`: `admin_id` → `admins(id)` ON DELETE CASCADE

**Indexes:**

- `admin_sessions_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_admin_sessions_admin`: `btree (admin_id)`

---

### admins

> 17 columns · ~1 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `username` | `varchar(50)` | ❌ |  |  |  |
| `email` | `varchar(100)` | ❌ |  |  |  |
| `password_hash` | `varchar(255)` | ❌ |  |  |  |
| `full_name` | `varchar(100)` | ❌ |  |  |  |
| `phone` | `varchar(15)` | ✅ |  |  |  |
| `role` | `varchar(15)` | ❌ |  |  |  |
| `permissions` | `jsonb` | ✅ |  |  |  |
| `profile_photo` | `varchar(255)` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `ACTIVE` |  |  |
| `last_login` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login_ip` | `inet` | ✅ |  |  |  |
| `failed_login_attempts` | `integer` | ✅ | `0` |  |  |
| `lockout_until` | `timestamp with time zone` | ✅ |  |  |  |
| `created_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `admins_created_by_fkey`: `created_by` → `admins(id)`

**Unique Constraints:**

- `admins_email_key`: (email)
- `admins_username_key`: (username)

**Check Constraints:**

- `admins_role_check`: `((role)::text = ANY ((ARRAY['SUPER_ADMIN'::character varying, 'ADMIN'::character varying, 'MODERATOR'::character varying])::text[]))`
- `admins_status_check`: `((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'SUSPENDED'::character varying, 'INACTIVE'::character varying])::text[]))`

**Indexes:**

- `admins_email_key` 🔒 UNIQUE: `btree (email)`
- `admins_pkey` 🔒 UNIQUE: `btree (id)`
- `admins_username_key` 🔒 UNIQUE: `btree (username)`

---

### announcements

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('announcements_id_seq')` | 🔑 PK |  |
| `title` | `varchar(200)` | ❌ |  |  |  |
| `content` | `text` | ❌ |  |  |  |
| `announcement_type` | `varchar(15)` | ❌ |  |  |  |
| `target_audience` | `varchar(30)` | ❌ |  |  |  |
| `priority` | `varchar(10)` | ✅ | `MEDIUM` |  |  |
| `display_type` | `varchar(10)` | ✅ | `INLINE` |  |  |
| `link_url` | `varchar(500)` | ✅ |  |  |  |
| `start_date` | `timestamp with time zone` | ❌ |  |  |  |
| `end_date` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `announcements_created_by_fkey`: `created_by` → `admins(id)`

**Check Constraints:**

- `announcements_announcement_type_check`: `((announcement_type)::text = ANY ((ARRAY['INFO'::character varying, 'WARNING'::character varying, 'MAINTENANCE'::character varying, 'UPDATE'::character varying, 'PROMOTION'::character varying])::text[]))`
- `announcements_display_type_check`: `((display_type)::text = ANY ((ARRAY['BANNER'::character varying, 'POPUP'::character varying, 'INLINE'::character varying])::text[]))`
- `announcements_priority_check`: `((priority)::text = ANY ((ARRAY['LOW'::character varying, 'MEDIUM'::character varying, 'HIGH'::character varying])::text[]))`

**Indexes:**

- `announcements_pkey` 🔒 UNIQUE: `btree (id)`

---

### api_keys

> 15 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('api_keys_id_seq')` | 🔑 PK |  |
| `owner_type` | `varchar(15)` | ❌ |  |  |  |
| `owner_id` | `uuid` | ✅ |  |  |  |
| `key_name` | `varchar(100)` | ❌ |  |  |  |
| `api_key` | `varchar(64)` | ❌ |  |  |  |
| `api_secret_hash` | `varchar(255)` | ❌ |  |  |  |
| `permissions` | `jsonb` | ❌ |  |  |  |
| `rate_limit` | `integer` | ✅ | `1000` |  |  |
| `rate_limit_period` | `varchar(10)` | ✅ | `HOUR` |  |  |
| `ip_whitelist` | `jsonb` | ✅ |  |  |  |
| `expires_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `last_used_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `api_keys_created_by_fkey`: `created_by` → `admins(id)`

**Unique Constraints:**

- `api_keys_api_key_key`: (api_key)

**Check Constraints:**

- `api_keys_owner_type_check`: `((owner_type)::text = ANY ((ARRAY['SHOP'::character varying, 'BANK'::character varying, 'THIRD_PARTY'::character varying])::text[]))`
- `api_keys_rate_limit_period_check`: `((rate_limit_period)::text = ANY ((ARRAY['MINUTE'::character varying, 'HOUR'::character varying, 'DAY'::character varying])::text[]))`

**Indexes:**

- `api_keys_api_key_key` 🔒 UNIQUE: `btree (api_key)`
- `api_keys_pkey` 🔒 UNIQUE: `btree (id)`

---

### api_request_logs

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('api_request_logs_id_seq')` | 🔑 PK |  |
| `key_id` | `integer` | ✅ |  | 🔗 FK | → `api_keys.id` |
| `endpoint` | `varchar(200)` | ❌ |  |  |  |
| `method` | `varchar(10)` | ❌ |  |  |  |
| `request_ip` | `inet` | ❌ |  |  |  |
| `request_headers` | `jsonb` | ✅ |  |  |  |
| `request_body` | `jsonb` | ✅ |  |  |  |
| `response_status` | `integer` | ❌ |  |  |  |
| `response_time_ms` | `integer` | ❌ |  |  |  |
| `error_message` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `api_request_logs_key_id_fkey`: `key_id` → `api_keys(id)`

**Check Constraints:**

- `api_request_logs_method_check`: `((method)::text = ANY ((ARRAY['GET'::character varying, 'POST'::character varying, 'PUT'::character varying, 'DELETE'::character varying, 'PATCH'::character varying])::text[]))`

**Indexes:**

- `api_request_logs_pkey` 🔒 UNIQUE: `btree (id)`

---

### app_versions

> 12 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('app_versions_id_seq')` | 🔑 PK |  |
| `platform` | `varchar(10)` | ❌ |  |  |  |
| `app_type` | `varchar(15)` | ❌ |  |  |  |
| `version_number` | `varchar(20)` | ❌ |  |  |  |
| `version_code` | `integer` | ❌ |  |  |  |
| `release_notes` | `text` | ✅ |  |  |  |
| `download_url` | `varchar(500)` | ✅ |  |  |  |
| `min_os_version` | `varchar(20)` | ✅ |  |  |  |
| `is_mandatory` | `boolean` | ✅ | `false` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `release_date` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `app_versions_app_type_check`: `((app_type)::text = ANY ((ARRAY['USER_APP'::character varying, 'SHOP_APP'::character varying, 'BANK_APP'::character varying])::text[]))`
- `app_versions_platform_check`: `((platform)::text = ANY ((ARRAY['ANDROID'::character varying, 'IOS'::character varying, 'WEB'::character varying])::text[]))`

**Indexes:**

- `app_versions_pkey` 🔒 UNIQUE: `btree (id)`

---

### audit_trails

> 12 columns · ~14 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('audit_trails_id_seq')` | 🔑 PK |  |
| `actor_type` | `varchar(10)` | ❌ |  |  |  |
| `actor_id` | `uuid` | ✅ |  |  |  |
| `action` | `varchar(100)` | ❌ |  |  |  |
| `entity_type` | `varchar(50)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `old_values` | `jsonb` | ✅ |  |  |  |
| `new_values` | `jsonb` | ✅ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `audit_trails_actor_type_check`: `((actor_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'SYSTEM'::character varying])::text[]))`

**Indexes:**

- `audit_trails_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_audit_trails_actor`: `btree (actor_type, actor_id)`
- `idx_audit_trails_entity`: `btree (entity_type, entity_id)`

---

### bank_commissions

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('bank_commissions_id_seq')` | 🔑 PK |  |
| `loan_id` | `uuid` | ❌ |  | 🔗 FK | → `loans.id` |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `loan_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `commission_rate` | `numeric(4,2)` | ❌ |  |  |  |
| `commission_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `status` | `varchar(10)` | ✅ | `PENDING` |  |  |
| `paid_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `bank_commissions_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE
- `bank_commissions_loan_id_fkey`: `loan_id` → `loans(id)` ON DELETE CASCADE

**Check Constraints:**

- `bank_commissions_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PAID'::character varying, 'WAIVED'::character varying])::text[]))`

**Indexes:**

- `bank_commissions_pkey` 🔒 UNIQUE: `btree (id)`

---

### bank_sessions

> 9 columns · ~4 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `varchar(255)` | ❌ |  | 🔑 PK |  |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `device_info` | `text` | ✅ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `last_activity` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `bank_sessions_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE

**Indexes:**

- `bank_sessions_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_bank_sessions_bank`: `btree (bank_id)`

---

### bank_settings

> 15 columns · ~1 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('bank_settings_id_seq')` | 🔑 PK |  |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `default_min_loan` | `numeric(12,2)` | ✅ | `3000.00` |  |  |
| `default_max_loan` | `numeric(12,2)` | ✅ | `50000.00` |  |  |
| `default_interest_rate` | `numeric(5,2)` | ✅ | `15.00` |  |  |
| `default_tenure_months` | `integer` | ✅ | `12` |  |  |
| `default_min_credit_score` | `integer` | ✅ | `500` |  |  |
| `auto_approve_enabled` | `boolean` | ✅ | `false` |  |  |
| `auto_approve_max_amount` | `numeric(12,2)` | ✅ |  |  |  |
| `auto_approve_min_score` | `integer` | ✅ |  |  |  |
| `notification_email` | `boolean` | ✅ | `true` |  |  |
| `notification_sms` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `blocked_chats` | `jsonb` | ✅ | `[]` |  |  |

**Foreign Keys:**

- `bank_settings_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE

**Unique Constraints:**

- `bank_settings_bank_id_key`: (bank_id)

**Indexes:**

- `bank_settings_bank_id_key` 🔒 UNIQUE: `btree (bank_id)`
- `bank_settings_pkey` 🔒 UNIQUE: `btree (id)`

---

### banks

> 14 columns · ~1 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `bank_name` | `varchar(100)` | ❌ |  |  |  |
| `bank_email` | `varchar(100)` | ❌ |  |  |  |
| `password_hash` | `varchar(255)` | ❌ |  |  |  |
| `bank_phone` | `varchar(15)` | ❌ |  |  |  |
| `bank_logo` | `varchar(255)` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `ACTIVE` |  |  |
| `email_verified` | `boolean` | ✅ | `false` |  |  |
| `failed_login_attempts` | `integer` | ✅ | `0` |  |  |
| `lockout_until` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login_ip` | `inet` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `banks_bank_email_key`: (bank_email)
- `banks_bank_name_key`: (bank_name)

**Check Constraints:**

- `banks_status_check`: `((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'SUSPENDED'::character varying, 'INACTIVE'::character varying])::text[]))`

**Indexes:**

- `banks_bank_email_key` 🔒 UNIQUE: `btree (bank_email)`
- `banks_bank_name_key` 🔒 UNIQUE: `btree (bank_name)`
- `banks_pkey` 🔒 UNIQUE: `btree (id)`

---

### blacklist

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('blacklist_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(10)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ✅ |  |  |  |
| `entity_value` | `varchar(255)` | ✅ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `reason` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `evidence` | `jsonb` | ✅ |  |  |  |
| `blacklisted_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `is_permanent` | `boolean` | ✅ | `false` |  |  |
| `expires_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `blacklist_blacklisted_by_fkey`: `blacklisted_by` → `admins(id)`

**Check Constraints:**

- `blacklist_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'IP'::character varying, 'DEVICE'::character varying, 'PHONE'::character varying, 'EMAIL'::character varying, 'NID'::character varying])::text[]))`
- `blacklist_reason_check`: `((reason)::text = ANY ((ARRAY['FRAUD'::character varying, 'BRUTE_FORCE'::character varying, 'SPAM'::character varying, 'ABUSE'::character varying, 'DEFAULT'::character varying, 'MANUAL_BAN'::character varying, 'SYSTEM_BAN'::character varying])::text[]))`

**Indexes:**

- `blacklist_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_blacklist_entity`: `btree (entity_type, entity_value)`

---

### block_lists

> 7 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('block_lists_id_seq')` | 🔑 PK |  |
| `blocker_type` | `varchar(10)` | ❌ |  |  |  |
| `blocker_id` | `uuid` | ❌ |  |  |  |
| `blocked_type` | `varchar(10)` | ❌ |  |  |  |
| `blocked_id` | `uuid` | ❌ |  |  |  |
| `reason` | `varchar(200)` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `block_lists_blocker_type_blocker_id_blocked_type_blocked_id_key`: (blocker_type, blocker_id, blocked_type, blocked_id)

**Check Constraints:**

- `block_lists_blocked_type_check`: `((blocked_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`
- `block_lists_blocker_type_check`: `((blocker_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`

**Indexes:**

- `block_lists_blocker_type_blocker_id_blocked_type_blocked_id_key` 🔒 UNIQUE: `btree (blocker_type, blocker_id, blocked_type, blocked_id)`
- `block_lists_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_block_lists_blocked`: `btree (blocked_type, blocked_id)`
- `idx_block_lists_blocker`: `btree (blocker_type, blocker_id)`
- `idx_block_lists_created`: `btree (created_at DESC)`

---

### commission_rates

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('commission_rates_id_seq')` | 🔑 PK |  |
| `commission_type` | `varchar(20)` | ❌ |  |  |  |
| `applicable_to` | `varchar(10)` | ❌ |  |  |  |
| `rate_type` | `varchar(15)` | ❌ |  |  |  |
| `rate_value` | `numeric(10,4)` | ✅ |  |  |  |
| `tier_config` | `jsonb` | ✅ |  |  |  |
| `min_amount` | `numeric(15,2)` | ✅ | `0` |  |  |
| `max_amount` | `numeric(15,2)` | ✅ |  |  |  |
| `effective_from` | `date` | ❌ |  |  |  |
| `effective_until` | `date` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `commission_rates_created_by_fkey`: `created_by` → `admins(id)`

**Check Constraints:**

- `commission_rates_applicable_to_check`: `((applicable_to)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ALL'::character varying])::text[]))`
- `commission_rates_commission_type_check`: `((commission_type)::text = ANY ((ARRAY['LOAN_PROCESSING'::character varying, 'PAYMENT_GATEWAY'::character varying, 'SUBSCRIPTION'::character varying, 'POS_TRANSACTION'::character varying, 'DUE_SETTLEMENT'::character varying])::text[]))`
- `commission_rates_rate_type_check`: `((rate_type)::text = ANY ((ARRAY['PERCENTAGE'::character varying, 'FIXED'::character varying, 'TIERED'::character varying])::text[]))`

**Indexes:**

- `commission_rates_pkey` 🔒 UNIQUE: `btree (id)`

---

### conversations

> 16 columns · ~1 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('conversations_id_seq')` | 🔑 PK |  |
| `participant1_type` | `varchar(10)` | ❌ |  |  |  |
| `participant1_id` | `uuid` | ❌ |  |  |  |
| `participant2_type` | `varchar(10)` | ❌ |  |  |  |
| `participant2_id` | `uuid` | ❌ |  |  |  |
| `last_message_id` | `bigint` | ✅ |  | 🔗 FK | → `messages.id` |
| `last_message_at` | `timestamp with time zone` | ✅ |  |  |  |
| `participant1_unread` | `integer` | ✅ | `0` |  |  |
| `participant2_unread` | `integer` | ✅ | `0` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `is_blocked` | `boolean` | ✅ | `false` |  |  |
| `label` | `varchar(50)` | ✅ |  |  |  |
| `participant1_muted` | `boolean` | ✅ | `false` |  |  |
| `participant2_muted` | `boolean` | ✅ | `false` |  |  |

**Foreign Keys:**

- `fk_conversations_last_message`: `last_message_id` → `messages(id)` ON DELETE SET NULL

**Check Constraints:**

- `conversations_participant1_type_check`: `((participant1_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`
- `conversations_participant2_type_check`: `((participant2_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`

**Indexes:**

- `conversations_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_conversations_active`: `btree (is_active) WHERE (is_active = true)`
- `idx_conversations_p1`: `btree (participant1_type, participant1_id)`
- `idx_conversations_p2`: `btree (participant2_type, participant2_id)`
- `idx_conversations_participant1`: `btree (participant1_type, participant1_id, created_at DESC)`
- `idx_conversations_participant2`: `btree (participant2_type, participant2_id, created_at DESC)`
- `idx_conversations_participants` 🔒 UNIQUE: `btree (participant1_type, participant1_id, participant2_type, participant2_id)`

---

### coupon_usages

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('coupon_usages_id_seq')` | 🔑 PK |  |
| `coupon_id` | `integer` | ❌ |  | 🔗 FK | → `coupons.id` |
| `user_id` | `uuid` | ✅ |  | 🔗 FK | → `users.id` |
| `sale_id` | `uuid` | ✅ |  | 🔗 FK | → `pos_sales.id` |
| `due_id` | `uuid` | ✅ |  | 🔗 FK | → `dues.id` |
| `discount_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `original_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `final_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `used_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `coupon_usages_coupon_id_fkey`: `coupon_id` → `coupons(id)`
- `coupon_usages_due_id_fkey`: `due_id` → `dues(id)`
- `coupon_usages_sale_id_fkey`: `sale_id` → `pos_sales(id)`
- `coupon_usages_user_id_fkey`: `user_id` → `users(id)`

**Indexes:**

- `coupon_usages_pkey` 🔒 UNIQUE: `btree (id)`

---

### coupons

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('coupons_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `coupon_code` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `discount_type` | `varchar(15)` | ❌ |  |  |  |
| `discount_value` | `numeric(10,2)` | ❌ |  |  |  |
| `min_purchase_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `max_discount_amount` | `numeric(10,2)` | ✅ |  |  |  |
| `usage_limit` | `integer` | ✅ |  |  |  |
| `used_count` | `integer` | ✅ | `0` |  |  |
| `valid_from` | `timestamp with time zone` | ❌ |  |  |  |
| `valid_until` | `timestamp with time zone` | ❌ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `coupons_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `coupons_shop_id_coupon_code_key`: (shop_id, coupon_code)

**Check Constraints:**

- `coupons_discount_type_check`: `((discount_type)::text = ANY ((ARRAY['FIXED'::character varying, 'PERCENTAGE'::character varying])::text[]))`

**Indexes:**

- `coupons_pkey` 🔒 UNIQUE: `btree (id)`
- `coupons_shop_id_coupon_code_key` 🔒 UNIQUE: `btree (shop_id, coupon_code)`

---

### credit_score_config

> 12 columns · ~13 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('credit_score_config_id_seq')` | 🔑 PK |  |
| `config_key` | `varchar(50)` | ❌ |  |  |  |
| `config_value` | `varchar(255)` | ❌ |  |  |  |
| `value_type` | `varchar(20)` | ❌ | `string` |  |  |
| `description` | `text` | ✅ |  |  |  |
| `min_allowed` | `varchar(50)` | ✅ |  |  |  |
| `max_allowed` | `varchar(50)` | ✅ |  |  |  |
| `is_editable` | `boolean` | ✅ | `true` |  |  |
| `requires_recalculation` | `boolean` | ✅ | `false` |  |  |
| `last_modified_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `last_modified_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `fk_config_modified_by`: `last_modified_by` → `admins(id)`

**Unique Constraints:**

- `credit_score_config_config_key_key`: (config_key)

**Indexes:**

- `credit_score_config_config_key_key` 🔒 UNIQUE: `btree (config_key)`
- `credit_score_config_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_credit_score_config_key`: `btree (config_key)`

---

### credit_score_config_history

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('credit_score_config_history_id_seq')` | 🔑 PK |  |
| `config_id` | `integer` | ❌ |  | 🔗 FK | → `credit_score_config.id` |
| `config_key` | `varchar(50)` | ❌ |  |  |  |
| `old_value` | `varchar(255)` | ✅ |  |  |  |
| `new_value` | `varchar(255)` | ❌ |  |  |  |
| `change_reason` | `text` | ❌ |  |  |  |
| `changed_by` | `uuid` | ❌ |  | 🔗 FK | → `admins.id` |
| `changed_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |

**Foreign Keys:**

- `fk_config_history_admin`: `changed_by` → `admins(id)`
- `fk_config_history_config`: `config_id` → `credit_score_config(id)`

**Indexes:**

- `credit_score_config_history_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_credit_score_config_history_changed_at`: `btree (changed_at)`
- `idx_credit_score_config_history_changed_by`: `btree (changed_by)`
- `idx_credit_score_config_history_config_id`: `btree (config_id)`

---

### credit_score_disputes

> 10 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('credit_score_disputes_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `reason` | `varchar(500)` | ❌ |  |  |  |
| `evidence_url` | `text` | ✅ |  |  |  |
| `contact_method` | `varchar(20)` | ✅ | `email` |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `admin_notes` | `text` | ✅ |  |  |  |
| `resolved_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `resolved_at` | `timestamp with time zone` | ✅ |  |  |  |

**Foreign Keys:**

- `credit_score_disputes_resolved_by_fkey`: `resolved_by` → `admins(id)`
- `credit_score_disputes_user_id_fkey`: `user_id` → `users(id)`

**Indexes:**

- `credit_score_disputes_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_credit_score_disputes_created_at`: `btree (created_at)`
- `idx_credit_score_disputes_resolved_by`: `btree (resolved_by)`
- `idx_credit_score_disputes_status`: `btree (status)`
- `idx_credit_score_disputes_user_id`: `btree (user_id)`

---

### credit_score_factors

> 9 columns · ~7 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('credit_score_factors_id_seq')` | 🔑 PK |  |
| `factor_name` | `varchar(50)` | ❌ |  |  |  |
| `factor_code` | `varchar(20)` | ❌ |  |  |  |
| `weight_percentage` | `numeric(5,2)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `calculation_formula` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `credit_score_factors_factor_code_key`: (factor_code)
- `credit_score_factors_factor_name_key`: (factor_name)

**Indexes:**

- `credit_score_factors_factor_code_key` 🔒 UNIQUE: `btree (factor_code)`
- `credit_score_factors_factor_name_key` 🔒 UNIQUE: `btree (factor_name)`
- `credit_score_factors_pkey` 🔒 UNIQUE: `btree (id)`

---

### credit_score_history

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('credit_score_history_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `old_score` | `integer` | ❌ |  |  |  |
| `new_score` | `integer` | ❌ |  |  |  |
| `score_change` | `integer` | ❌ |  |  |  |
| `change_reason` | `varchar(100)` | ❌ |  |  |  |
| `trigger_type` | `varchar(15)` | ❌ |  |  |  |
| `trigger_id` | `uuid` | ✅ |  |  |  |
| `factor_breakdown` | `jsonb` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `credit_score_history_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Check Constraints:**

- `credit_score_history_trigger_type_check`: `((trigger_type)::text = ANY ((ARRAY['PAYMENT'::character varying, 'NEW_DUE'::character varying, 'OVERDUE'::character varying, 'DEFAULT'::character varying, 'ACCOUNT_AGE'::character varying, 'MANUAL'::character varying, 'SYSTEM'::character varying])::text[]))`

**Indexes:**

- `credit_score_history_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_credit_score_history_user`: `btree (user_id)`

---

### credit_scores

> 17 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('credit_scores_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `current_score` | `integer` | ❌ |  |  |  |
| `previous_score` | `integer` | ✅ |  |  |  |
| `score_tier` | `varchar(15)` | ❌ |  |  |  |
| `credit_limit` | `numeric(12,2)` | ❌ |  |  |  |
| `used_credit` | `numeric(12,2)` | ✅ | `0.00` |  |  |
| `available_credit` | `numeric(12,2)` | ❌ |  |  |  |
| `total_transactions` | `integer` | ✅ | `0` |  |  |
| `on_time_payments` | `integer` | ✅ | `0` |  |  |
| `late_payments` | `integer` | ✅ | `0` |  |  |
| `defaults` | `integer` | ✅ | `0` |  |  |
| `oldest_account_date` | `date` | ✅ |  |  |  |
| `last_calculated_at` | `timestamp with time zone` | ❌ |  |  |  |
| `next_calculation_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `credit_scores_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `credit_scores_user_id_key`: (user_id)

**Check Constraints:**

- `credit_scores_current_score_check`: `((current_score >= 300) AND (current_score <= 850))`
- `credit_scores_score_tier_check`: `((score_tier)::text = ANY ((ARRAY['POOR'::character varying, 'FAIR'::character varying, 'GOOD'::character varying, 'VERY_GOOD'::character varying, 'EXCELLENT'::character varying])::text[]))`

**Indexes:**

- `credit_scores_pkey` 🔒 UNIQUE: `btree (id)`
- `credit_scores_user_id_key` 🔒 UNIQUE: `btree (user_id)`
- `idx_credit_scores_user`: `btree (user_id)`

---

### credit_tier_benefits

> 11 columns · ~6 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('credit_tier_benefits_id_seq')` | 🔑 PK |  |
| `tier_name` | `varchar(15)` | ❌ |  |  |  |
| `min_score` | `integer` | ❌ |  |  |  |
| `max_score` | `integer` | ❌ |  |  |  |
| `credit_limit_multiplier` | `numeric(4,2)` | ❌ |  |  |  |
| `interest_rate_discount` | `numeric(4,2)` | ✅ | `0.00` |  |  |
| `max_due_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `max_loan_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `benefits` | `jsonb` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `credit_tier_benefits_tier_name_key`: (tier_name)

**Check Constraints:**

- `credit_tier_benefits_tier_name_check`: `((tier_name)::text = ANY ((ARRAY['VERY_POOR'::character varying, 'POOR'::character varying, 'FAIR'::character varying, 'GOOD'::character varying, 'VERY_GOOD'::character varying, 'EXCELLENT'::character varying])::text[]))`

**Indexes:**

- `credit_tier_benefits_pkey` 🔒 UNIQUE: `btree (id)`
- `credit_tier_benefits_tier_name_key` 🔒 UNIQUE: `btree (tier_name)`

---

### currency_rates

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('currency_rates_id_seq')` | 🔑 PK |  |
| `base_currency` | `char(3)` | ✅ | `BDT` |  |  |
| `target_currency` | `char(3)` | ❌ |  |  |  |
| `buy_rate` | `numeric(15,6)` | ❌ |  |  |  |
| `sell_rate` | `numeric(15,6)` | ❌ |  |  |  |
| `effective_date` | `date` | ❌ |  |  |  |
| `source` | `varchar(50)` | ❌ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Indexes:**

- `currency_rates_pkey` 🔒 UNIQUE: `btree (id)`

---

### custom_report_history

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `template_id` | `uuid` | ❌ |  | 🔗 FK | → `custom_report_templates.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `date_from` | `date` | ❌ |  |  |  |
| `date_to` | `date` | ❌ |  |  |  |
| `filters` | `jsonb` | ✅ | `{}` |  |  |
| `report_data` | `jsonb` | ❌ | `{}` |  |  |
| `generated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `custom_report_history_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `custom_report_history_template_id_fkey`: `template_id` → `custom_report_templates(id)` ON DELETE CASCADE

**Indexes:**

- `custom_report_history_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_custom_report_history_date`: `btree (generated_at)`
- `idx_custom_report_history_shop`: `btree (shop_id)`
- `idx_custom_report_history_template`: `btree (template_id)`

---

### custom_report_templates

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `name` | `varchar(100)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `config` | `jsonb` | ❌ | `{}` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `last_generated_at` | `timestamp with time zone` | ✅ |  |  |  |
| `generation_count` | `integer` | ✅ | `0` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `custom_report_templates_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Indexes:**

- `custom_report_templates_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_custom_report_templates_active`: `btree (shop_id, is_active)`
- `idx_custom_report_templates_shop`: `btree (shop_id)`

---

### dispute_messages

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('dispute_messages_id_seq')` | 🔑 PK |  |
| `dispute_id` | `uuid` | ❌ |  | 🔗 FK | → `disputes.id` |
| `sender_type` | `varchar(10)` | ❌ |  |  |  |
| `sender_id` | `uuid` | ❌ |  |  |  |
| `message` | `text` | ❌ |  |  |  |
| `attachments` | `jsonb` | ✅ |  |  |  |
| `is_internal` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `dispute_messages_dispute_id_fkey`: `dispute_id` → `disputes(id)` ON DELETE CASCADE

**Check Constraints:**

- `dispute_messages_sender_type_check`: `((sender_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'ADMIN'::character varying])::text[]))`

**Indexes:**

- `dispute_messages_pkey` 🔒 UNIQUE: `btree (id)`

---

### disputes

> 21 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `dispute_code` | `varchar(20)` | ❌ |  |  |  |
| `filed_by_type` | `varchar(10)` | ❌ |  |  |  |
| `filed_by_id` | `uuid` | ❌ |  |  |  |
| `against_type` | `varchar(10)` | ❌ |  |  |  |
| `against_id` | `uuid` | ❌ |  |  |  |
| `dispute_type` | `varchar(25)` | ❌ |  |  |  |
| `related_entity_type` | `varchar(10)` | ✅ |  |  |  |
| `related_entity_id` | `uuid` | ✅ |  |  |  |
| `amount_disputed` | `numeric(10,2)` | ✅ |  |  |  |
| `description` | `text` | ❌ |  |  |  |
| `evidence_files` | `jsonb` | ✅ |  |  |  |
| `status` | `varchar(20)` | ✅ | `OPEN` |  |  |
| `priority` | `varchar(10)` | ✅ | `MEDIUM` |  |  |
| `assigned_to` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `resolution` | `varchar(15)` | ✅ |  |  |  |
| `resolution_notes` | `text` | ✅ |  |  |  |
| `resolved_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `resolved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `disputes_assigned_to_fkey`: `assigned_to` → `admins(id)`
- `disputes_resolved_by_fkey`: `resolved_by` → `admins(id)`

**Unique Constraints:**

- `disputes_dispute_code_key`: (dispute_code)

**Check Constraints:**

- `disputes_against_type_check`: `((against_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying])::text[]))`
- `disputes_dispute_type_check`: `((dispute_type)::text = ANY ((ARRAY['PAYMENT_NOT_RECORDED'::character varying, 'WRONG_AMOUNT'::character varying, 'FAKE_TRANSACTION'::character varying, 'NON_PAYMENT'::character varying, 'QUALITY_ISSUE'::character varying, 'ACCOUNT_COMPROMISE'::character varying, 'OTHER'::character varying])::text[]))`
- `disputes_filed_by_type_check`: `((filed_by_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying])::text[]))`
- `disputes_priority_check`: `((priority)::text = ANY ((ARRAY['LOW'::character varying, 'MEDIUM'::character varying, 'HIGH'::character varying, 'URGENT'::character varying])::text[]))`
- `disputes_related_entity_type_check`: `((related_entity_type)::text = ANY ((ARRAY['DUE'::character varying, 'PAYMENT'::character varying, 'LOAN'::character varying])::text[]))`
- `disputes_resolution_check`: `((resolution)::text = ANY ((ARRAY['FAVOR_USER'::character varying, 'FAVOR_SHOP'::character varying, 'PARTIAL'::character varying, 'NO_ACTION'::character varying, 'REFUND'::character varying])::text[]))`
- `disputes_status_check`: `((status)::text = ANY ((ARRAY['OPEN'::character varying, 'UNDER_REVIEW'::character varying, 'PENDING_RESPONSE'::character varying, 'RESOLVED'::character varying, 'CLOSED'::character varying, 'ESCALATED'::character varying])::text[]))`

**Indexes:**

- `disputes_dispute_code_key` 🔒 UNIQUE: `btree (dispute_code)`
- `disputes_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_disputes_filed_by`: `btree (filed_by_type, filed_by_id)`
- `idx_disputes_status`: `btree (status)`

---

### due_items

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('due_items_id_seq')` | 🔑 PK |  |
| `due_id` | `uuid` | ❌ |  | 🔗 FK | → `dues.id` |
| `product_id` | `integer` | ✅ |  | 🔗 FK | → `products.id` |
| `item_name` | `varchar(100)` | ❌ |  |  |  |
| `quantity` | `numeric(10,2)` | ❌ |  |  |  |
| `unit_price` | `numeric(10,2)` | ❌ |  |  |  |
| `total_price` | `numeric(10,2)` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `due_items_due_id_fkey`: `due_id` → `dues(id)` ON DELETE CASCADE
- `fk_due_items_product`: `product_id` → `products(id)`

**Indexes:**

- `due_items_pkey` 🔒 UNIQUE: `btree (id)`

---

### dues

> 20 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `due_code` | `varchar(20)` | ❌ |  |  |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `original_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `current_balance` | `numeric(10,2)` | ❌ |  |  |  |
| `late_fee` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `total_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `due_date` | `date` | ❌ |  |  |  |
| `grace_period_days` | `integer` | ✅ | `3` |  |  |
| `status` | `varchar(20)` | ✅ | `PENDING_APPROVAL` |  |  |
| `user_approved` | `boolean` | ✅ | `false` |  |  |
| `user_approved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `user_rejection_reason` | `text` | ✅ |  |  |  |
| `is_overdue` | `boolean` | ✅ | `false` |  |  |
| `overdue_days` | `integer` | ✅ | `0` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `paid_at` | `timestamp with time zone` | ✅ |  |  |  |

**Foreign Keys:**

- `dues_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `dues_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `dues_due_code_key`: (due_code)

**Check Constraints:**

- `dues_status_check`: `((status)::text = ANY ((ARRAY['PENDING_APPROVAL'::character varying, 'ACTIVE'::character varying, 'PARTIALLY_PAID'::character varying, 'PAID'::character varying, 'OVERDUE'::character varying, 'CANCELLED'::character varying, 'DISPUTED'::character varying])::text[]))`

**Indexes:**

- `dues_due_code_key` 🔒 UNIQUE: `btree (due_code)`
- `dues_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_dues_code`: `btree (due_code)`
- `idx_dues_date`: `btree (due_date)`
- `idx_dues_shop`: `btree (shop_id)`
- `idx_dues_status`: `btree (status)`
- `idx_dues_user`: `btree (user_id)`

---

### early_access_features

> 12 columns · ~5 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `name` | `varchar(100)` | ❌ |  |  |  |
| `key` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `status` | `varchar(20)` | ✅ | `beta` |  |  |
| `release_date` | `date` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `enterprise_only` | `boolean` | ✅ | `true` |  |  |
| `documentation_url` | `text` | ✅ |  |  |  |
| `changelog` | `jsonb` | ✅ | `[]` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `early_access_features_key_key`: (key)

**Check Constraints:**

- `early_access_features_status_check`: `((status)::text = ANY ((ARRAY['alpha'::character varying, 'beta'::character varying, 'preview'::character varying, 'released'::character varying])::text[]))`

**Indexes:**

- `early_access_features_key_key` 🔒 UNIQUE: `btree (key)`
- `early_access_features_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_early_access_features_active`: `btree (is_active, enterprise_only)`
- `idx_early_access_features_key`: `btree (key)`

---

### emi_schedules

> 16 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('emi_schedules_id_seq')` | 🔑 PK |  |
| `loan_id` | `uuid` | ❌ |  | 🔗 FK | → `loans.id` |
| `emi_number` | `integer` | ❌ |  |  |  |
| `principal_component` | `numeric(10,2)` | ❌ |  |  |  |
| `interest_component` | `numeric(10,2)` | ❌ |  |  |  |
| `emi_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `due_date` | `date` | ❌ |  |  |  |
| `status` | `varchar(15)` | ✅ | `UPCOMING` |  |  |
| `paid_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `late_fee` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `paid_date` | `date` | ✅ |  |  |  |
| `payment_id` | `integer` | ✅ |  |  |  |
| `reminder_sent_at` | `timestamp with time zone` | ✅ |  |  |  |
| `reminder_count` | `integer` | ✅ | `0` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `emi_schedules_loan_id_fkey`: `loan_id` → `loans(id)` ON DELETE CASCADE

**Check Constraints:**

- `emi_schedules_status_check`: `((status)::text = ANY ((ARRAY['UPCOMING'::character varying, 'DUE'::character varying, 'PAID'::character varying, 'OVERDUE'::character varying, 'PARTIALLY_PAID'::character varying])::text[]))`

**Indexes:**

- `emi_schedules_pkey` 🔒 UNIQUE: `btree (id)`

---

### faqs

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('faqs_id_seq')` | 🔑 PK |  |
| `category_id` | `integer` | ✅ |  | 🔗 FK | → `support_ticket_categories.id` |
| `question` | `text` | ❌ |  |  |  |
| `answer` | `text` | ❌ |  |  |  |
| `applicable_to` | `varchar(30)` | ❌ |  |  |  |
| `sort_order` | `integer` | ✅ | `0` |  |  |
| `view_count` | `integer` | ✅ | `0` |  |  |
| `helpful_count` | `integer` | ✅ | `0` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `faqs_category_id_fkey`: `category_id` → `support_ticket_categories(id)`

**Indexes:**

- `faqs_pkey` 🔒 UNIQUE: `btree (id)`

---

### feature_flags

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('feature_flags_id_seq')` | 🔑 PK |  |
| `flag_name` | `varchar(100)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `is_enabled` | `boolean` | ✅ | `false` |  |  |
| `rollout_percentage` | `integer` | ✅ | `100` |  |  |
| `target_audience` | `jsonb` | ✅ |  |  |  |
| `conditions` | `jsonb` | ✅ |  |  |  |
| `expires_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `feature_flags_created_by_fkey`: `created_by` → `admins(id)`

**Unique Constraints:**

- `feature_flags_flag_name_key`: (flag_name)

**Check Constraints:**

- `feature_flags_rollout_percentage_check`: `((rollout_percentage >= 0) AND (rollout_percentage <= 100))`

**Indexes:**

- `feature_flags_flag_name_key` 🔒 UNIQUE: `btree (flag_name)`
- `feature_flags_pkey` 🔒 UNIQUE: `btree (id)`

---

### feedback

> 16 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('feedback_id_seq')` | 🔑 PK |  |
| `submitter_type` | `varchar(10)` | ❌ |  |  |  |
| `submitter_id` | `uuid` | ❌ |  |  |  |
| `submitter_name` | `varchar(200)` | ✅ |  |  |  |
| `category` | `varchar(20)` | ❌ |  |  |  |
| `rating` | `integer` | ✅ |  |  |  |
| `title` | `varchar(200)` | ❌ |  |  |  |
| `description` | `text` | ❌ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `admin_response` | `text` | ✅ |  |  |  |
| `responded_by` | `uuid` | ✅ |  |  |  |
| `responded_at` | `timestamp with time zone` | ✅ |  |  |  |
| `app_version` | `varchar(50)` | ✅ |  |  |  |
| `device_info` | `jsonb` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `feedback_category_check`: `((category)::text = ANY ((ARRAY['BUG_REPORT'::character varying, 'FEATURE_REQUEST'::character varying, 'GENERAL'::character varying, 'USABILITY'::character varying, 'PERFORMANCE'::character varying, 'SUGGESTION'::character varying, 'COMPLAINT'::character varying, 'APPRECIATION'::character varying])::text[]))`
- `feedback_rating_check`: `((rating >= 1) AND (rating <= 5))`
- `feedback_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'REVIEWED'::character varying, 'RESPONDED'::character varying, 'RESOLVED'::character varying, 'DISMISSED'::character varying])::text[]))`
- `feedback_submitter_type_check`: `((submitter_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying])::text[]))`

**Indexes:**

- `feedback_pkey` 🔒 UNIQUE: `btree (id)`
- `idx_feedback_category`: `btree (category)`
- `idx_feedback_created`: `btree (created_at DESC)`
- `idx_feedback_rating`: `btree (rating)`
- `idx_feedback_status`: `btree (status)`
- `idx_feedback_submitter`: `btree (submitter_type, submitter_id)`

---

### generated_reports

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('generated_reports_id_seq')` | 🔑 PK |  |
| `report_id` | `integer` | ❌ |  | 🔗 FK | → `report_definitions.id` |
| `generated_by_type` | `varchar(10)` | ❌ |  |  |  |
| `generated_by_id` | `uuid` | ✅ |  |  |  |
| `parameters_used` | `jsonb` | ✅ |  |  |  |
| `file_path` | `varchar(500)` | ❌ |  |  |  |
| `file_size` | `integer` | ❌ |  |  |  |
| `status` | `varchar(15)` | ❌ |  |  |  |
| `error_message` | `text` | ✅ |  |  |  |
| `expires_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `generated_reports_report_id_fkey`: `report_id` → `report_definitions(id)`

**Check Constraints:**

- `generated_reports_generated_by_type_check`: `((generated_by_type)::text = ANY ((ARRAY['ADMIN'::character varying, 'BANK'::character varying, 'SYSTEM'::character varying])::text[]))`
- `generated_reports_status_check`: `((status)::text = ANY ((ARRAY['GENERATING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `generated_reports_pkey` 🔒 UNIQUE: `btree (id)`

---

### industry_benchmarks

> 18 columns · ~7 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `business_category` | `varchar(50)` | ❌ |  |  |  |
| `district` | `varchar(100)` | ✅ |  |  |  |
| `avg_monthly_revenue` | `numeric(15,2)` | ✅ |  |  |  |
| `avg_transaction_count` | `integer` | ✅ |  |  |  |
| `avg_transaction_value` | `numeric(12,2)` | ✅ |  |  |  |
| `avg_customer_count` | `integer` | ✅ |  |  |  |
| `avg_product_count` | `integer` | ✅ |  |  |  |
| `avg_inventory_turnover` | `numeric(5,2)` | ✅ |  |  |  |
| `avg_profit_margin` | `numeric(5,2)` | ✅ |  |  |  |
| `revenue_growth_rate` | `numeric(5,2)` | ✅ |  |  |  |
| `customer_growth_rate` | `numeric(5,2)` | ✅ |  |  |  |
| `period_start` | `date` | ❌ |  |  |  |
| `period_end` | `date` | ❌ |  |  |  |
| `sample_size` | `integer` | ✅ |  |  |  |
| `confidence_level` | `numeric(3,2)` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `industry_benchmarks_business_category_district_period_start_key`: (business_category, district, period_start, period_end)

**Indexes:**

- `idx_industry_benchmarks_category`: `btree (business_category)`
- `idx_industry_benchmarks_district`: `btree (district)`
- `idx_industry_benchmarks_period`: `btree (period_start, period_end)`
- `industry_benchmarks_business_category_district_period_start_key` 🔒 UNIQUE: `btree (business_category, district, period_start, period_end)`
- `industry_benchmarks_pkey` 🔒 UNIQUE: `btree (id)`

---

### inventory

> 11 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('inventory_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `products.id` |
| `variant_id` | `integer` | ✅ |  | 🔗 FK | → `product_variants.id` |
| `stock_quantity` | `integer` | ❌ | `0` |  |  |
| `reserved_quantity` | `integer` | ✅ | `0` |  |  |
| `available_quantity` | `integer` | ✅ |  |  |  |
| `last_restock_date` | `timestamp with time zone` | ✅ |  |  |  |
| `last_restock_quantity` | `integer` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `inventory_product_id_fkey`: `product_id` → `products(id)` ON DELETE CASCADE
- `inventory_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `inventory_variant_id_fkey`: `variant_id` → `product_variants(id)`

**Unique Constraints:**

- `inventory_shop_id_product_id_variant_id_key`: (shop_id, product_id, variant_id)

**Indexes:**

- `idx_inventory_shop_product`: `btree (shop_id, product_id)`
- `inventory_pkey` 🔒 UNIQUE: `btree (id)`
- `inventory_shop_id_product_id_variant_id_key` 🔒 UNIQUE: `btree (shop_id, product_id, variant_id)`

---

### inventory_movements

> 14 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('inventory_movements_id_seq')` | 🔑 PK |  |
| `inventory_id` | `integer` | ❌ |  | 🔗 FK | → `inventory.id` |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `products.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `movement_type` | `varchar(15)` | ❌ |  |  |  |
| `quantity` | `integer` | ❌ |  |  |  |
| `quantity_before` | `integer` | ❌ |  |  |  |
| `quantity_after` | `integer` | ❌ |  |  |  |
| `reference_type` | `varchar(15)` | ✅ |  |  |  |
| `reference_id` | `uuid` | ✅ |  |  |  |
| `unit_cost` | `numeric(10,2)` | ✅ |  |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `created_by` | `uuid` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `inventory_movements_inventory_id_fkey`: `inventory_id` → `inventory(id)`
- `inventory_movements_product_id_fkey`: `product_id` → `products(id)`
- `inventory_movements_shop_id_fkey`: `shop_id` → `shops(id)`

**Check Constraints:**

- `inventory_movements_movement_type_check`: `((movement_type)::text = ANY ((ARRAY['STOCK_IN'::character varying, 'STOCK_OUT'::character varying, 'SALE'::character varying, 'RETURN'::character varying, 'ADJUSTMENT'::character varying, 'DAMAGE'::character varying, 'TRANSFER'::character varying])::text[]))`
- `inventory_movements_reference_type_check`: `((reference_type)::text = ANY ((ARRAY['POS_SALE'::character varying, 'DUE'::character varying, 'MANUAL'::character varying, 'PURCHASE'::character varying, 'RETURN'::character varying])::text[]))`

**Indexes:**

- `inventory_movements_pkey` 🔒 UNIQUE: `btree (id)`

---

### late_fee_rules

> 13 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('late_fee_rules_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `rule_name` | `varchar(100)` | ❌ |  |  |  |
| `fee_type` | `varchar(20)` | ❌ |  |  |  |
| `fee_value` | `numeric(10,2)` | ❌ |  |  |  |
| `grace_period_days` | `integer` | ✅ | `0` |  |  |
| `max_fee_amount` | `numeric(10,2)` | ✅ |  |  |  |
| `max_fee_percentage` | `numeric(5,2)` | ✅ |  |  |  |
| `apply_after_days` | `integer` | ✅ | `1` |  |  |
| `is_compound` | `boolean` | ✅ | `false` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `late_fee_rules_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Check Constraints:**

- `late_fee_rules_fee_type_check`: `((fee_type)::text = ANY ((ARRAY['FIXED'::character varying, 'PERCENTAGE'::character varying, 'DAILY_FIXED'::character varying, 'DAILY_PERCENTAGE'::character varying])::text[]))`

**Indexes:**

- `late_fee_rules_pkey` 🔒 UNIQUE: `btree (id)`

---

### loan_application_documents

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('loan_application_documents_id_seq')` | 🔑 PK |  |
| `application_id` | `integer` | ❌ |  | 🔗 FK | → `loan_applications.id` |
| `document_type` | `varchar(50)` | ❌ |  |  |  |
| `document_name` | `varchar(100)` | ❌ |  |  |  |
| `file_path` | `varchar(255)` | ❌ |  |  |  |
| `file_size` | `integer` | ❌ |  |  |  |
| `mime_type` | `varchar(50)` | ❌ |  |  |  |
| `verification_status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `rejection_reason` | `text` | ✅ |  |  |  |
| `uploaded_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `loan_application_documents_application_id_fkey`: `application_id` → `loan_applications(id)` ON DELETE CASCADE

**Check Constraints:**

- `loan_application_documents_verification_status_check`: `((verification_status)::text = ANY ((ARRAY['PENDING'::character varying, 'VERIFIED'::character varying, 'REJECTED'::character varying])::text[]))`

**Indexes:**

- `loan_application_documents_pkey` 🔒 UNIQUE: `btree (id)`

---

### loan_applications

> 26 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('loan_applications_id_seq')` | 🔑 PK |  |
| `application_code` | `varchar(20)` | ❌ |  |  |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `loan_products.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `requested_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `approved_amount` | `numeric(12,2)` | ✅ |  |  |  |
| `monthly_income` | `numeric(12,2)` | ❌ |  |  |  |
| `employment_type` | `varchar(15)` | ❌ |  |  |  |
| `employer_name` | `varchar(100)` | ✅ |  |  |  |
| `purpose` | `text` | ❌ |  |  |  |
| `tenure_months` | `integer` | ❌ |  |  |  |
| `interest_rate` | `numeric(5,2)` | ❌ |  |  |  |
| `processing_fee` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `credit_score_at_application` | `integer` | ❌ |  |  |  |
| `status` | `varchar(20)` | ✅ | `DRAFT` |  |  |
| `rejection_reason` | `text` | ✅ |  |  |  |
| `reviewed_by` | `varchar(100)` | ✅ |  |  |  |
| `reviewed_at` | `timestamp with time zone` | ✅ |  |  |  |
| `approved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `user_agreement_signed` | `boolean` | ✅ | `false` |  |  |
| `agreement_signed_at` | `timestamp with time zone` | ✅ |  |  |  |
| `e_signature` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `loan_applications_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE
- `loan_applications_product_id_fkey`: `product_id` → `loan_products(id)`
- `loan_applications_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `loan_applications_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `loan_applications_application_code_key`: (application_code)

**Check Constraints:**

- `loan_applications_employment_type_check`: `((employment_type)::text = ANY ((ARRAY['SALARIED'::character varying, 'SELF_EMPLOYED'::character varying, 'BUSINESS'::character varying, 'FREELANCER'::character varying, 'OTHER'::character varying])::text[]))`
- `loan_applications_status_check`: `((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'SUBMITTED'::character varying, 'UNDER_REVIEW'::character varying, 'DOCUMENTS_REQUIRED'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying, 'CANCELLED'::character varying, 'DISBURSED'::character varying])::text[]))`

**Indexes:**

- `idx_loan_applications_status`: `btree (status)`
- `idx_loan_applications_user`: `btree (user_id)`
- `loan_applications_application_code_key` 🔒 UNIQUE: `btree (application_code)`
- `loan_applications_pkey` 🔒 UNIQUE: `btree (id)`

---

### loan_disbursements

> 12 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('loan_disbursements_id_seq')` | 🔑 PK |  |
| `disbursement_code` | `varchar(20)` | ❌ |  |  |  |
| `loan_id` | `uuid` | ❌ |  | 🔗 FK | → `loans.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `shop_bank_account_id` | `integer` | ❌ |  | 🔗 FK | → `shop_bank_accounts.id` |
| `amount` | `numeric(12,2)` | ❌ |  |  |  |
| `disbursement_method` | `varchar(15)` | ❌ |  |  |  |
| `bank_reference` | `varchar(100)` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `processed_at` | `timestamp with time zone` | ✅ |  |  |  |
| `failure_reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `loan_disbursements_loan_id_fkey`: `loan_id` → `loans(id)` ON DELETE CASCADE
- `loan_disbursements_shop_bank_account_id_fkey`: `shop_bank_account_id` → `shop_bank_accounts(id)`
- `loan_disbursements_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `loan_disbursements_disbursement_code_key`: (disbursement_code)

**Check Constraints:**

- `loan_disbursements_disbursement_method_check`: `((disbursement_method)::text = ANY ((ARRAY['BANK_TRANSFER'::character varying, 'BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying])::text[]))`
- `loan_disbursements_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `loan_disbursements_disbursement_code_key` 🔒 UNIQUE: `btree (disbursement_code)`
- `loan_disbursements_pkey` 🔒 UNIQUE: `btree (id)`

---

### loan_products

> 20 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('loan_products_id_seq')` | 🔑 PK |  |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `product_name` | `varchar(100)` | ❌ |  |  |  |
| `product_code` | `varchar(20)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `min_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `max_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `interest_rate` | `numeric(5,2)` | ❌ |  |  |  |
| `interest_type` | `varchar(10)` | ✅ | `FLAT` |  |  |
| `min_tenure_months` | `integer` | ❌ |  |  |  |
| `max_tenure_months` | `integer` | ❌ |  |  |  |
| `processing_fee_percent` | `numeric(4,2)` | ✅ | `0.00` |  |  |
| `processing_fee_fixed` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `min_credit_score` | `integer` | ❌ |  |  |  |
| `min_age` | `integer` | ✅ | `18` |  |  |
| `max_age` | `integer` | ✅ | `60` |  |  |
| `required_documents` | `jsonb` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `loan_products_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE

**Unique Constraints:**

- `loan_products_product_code_key`: (product_code)

**Check Constraints:**

- `loan_products_interest_type_check`: `((interest_type)::text = ANY ((ARRAY['FLAT'::character varying, 'REDUCING'::character varying])::text[]))`
- `loan_products_min_credit_score_check`: `((min_credit_score >= 300) AND (min_credit_score <= 850))`

**Indexes:**

- `loan_products_pkey` 🔒 UNIQUE: `btree (id)`
- `loan_products_product_code_key` 🔒 UNIQUE: `btree (product_code)`

---

### loan_repayments

> 16 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('loan_repayments_id_seq')` | 🔑 PK |  |
| `repayment_code` | `varchar(20)` | ❌ |  |  |  |
| `loan_id` | `uuid` | ❌ |  | 🔗 FK | → `loans.id` |
| `emi_id` | `integer` | ✅ |  | 🔗 FK | → `emi_schedules.id` |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `amount` | `numeric(10,2)` | ❌ |  |  |  |
| `principal_paid` | `numeric(10,2)` | ❌ |  |  |  |
| `interest_paid` | `numeric(10,2)` | ❌ |  |  |  |
| `late_fee_paid` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `payment_method` | `varchar(15)` | ❌ |  |  |  |
| `transaction_id` | `varchar(100)` | ✅ |  |  |  |
| `gateway_response` | `jsonb` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `receipt_number` | `varchar(50)` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `loan_repayments_emi_id_fkey`: `emi_id` → `emi_schedules(id)`
- `loan_repayments_loan_id_fkey`: `loan_id` → `loans(id)` ON DELETE CASCADE
- `loan_repayments_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `loan_repayments_repayment_code_key`: (repayment_code)

**Check Constraints:**

- `loan_repayments_payment_method_check`: `((payment_method)::text = ANY ((ARRAY['BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'SSL_COMMERZ'::character varying])::text[]))`
- `loan_repayments_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying, 'REFUNDED'::character varying])::text[]))`

**Indexes:**

- `loan_repayments_pkey` 🔒 UNIQUE: `btree (id)`
- `loan_repayments_repayment_code_key` 🔒 UNIQUE: `btree (repayment_code)`

---

### loans

> 26 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `loan_code` | `varchar(20)` | ❌ |  |  |  |
| `application_id` | `integer` | ❌ |  | 🔗 FK | → `loan_applications.id` |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `bank_id` | `uuid` | ❌ |  | 🔗 FK | → `banks.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `principal_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `interest_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `processing_fee` | `numeric(10,2)` | ❌ |  |  |  |
| `total_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `disbursed_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `outstanding_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `interest_rate` | `numeric(5,2)` | ❌ |  |  |  |
| `tenure_months` | `integer` | ❌ |  |  |  |
| `emi_amount` | `numeric(10,2)` | ❌ |  |  |  |
| `start_date` | `date` | ❌ |  |  |  |
| `end_date` | `date` | ❌ |  |  |  |
| `next_emi_date` | `date` | ❌ |  |  |  |
| `status` | `varchar(15)` | ✅ | `ACTIVE` |  |  |
| `paid_emis` | `integer` | ✅ | `0` |  |  |
| `total_emis` | `integer` | ❌ |  |  |  |
| `total_paid` | `numeric(12,2)` | ✅ | `0.00` |  |  |
| `late_fees_accumulated` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `closed_at` | `timestamp with time zone` | ✅ |  |  |  |

**Foreign Keys:**

- `loans_application_id_fkey`: `application_id` → `loan_applications(id)`
- `loans_bank_id_fkey`: `bank_id` → `banks(id)` ON DELETE CASCADE
- `loans_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `loans_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `loans_application_id_key`: (application_id)
- `loans_loan_code_key`: (loan_code)

**Check Constraints:**

- `loans_status_check`: `((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'CLOSED'::character varying, 'DEFAULTED'::character varying, 'WRITTEN_OFF'::character varying])::text[]))`

**Indexes:**

- `idx_loans_bank`: `btree (bank_id)`
- `idx_loans_status`: `btree (status)`
- `idx_loans_user`: `btree (user_id)`
- `loans_application_id_key` 🔒 UNIQUE: `btree (application_id)`
- `loans_loan_code_key` 🔒 UNIQUE: `btree (loan_code)`
- `loans_pkey` 🔒 UNIQUE: `btree (id)`

---

### login_attempts

> 11 columns · ~26 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('login_attempts_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(10)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ✅ |  |  |  |
| `identifier` | `varchar(100)` | ❌ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `device_fingerprint` | `varchar(255)` | ✅ |  |  |  |
| `success` | `boolean` | ❌ |  |  |  |
| `failure_reason` | `varchar(50)` | ✅ |  |  |  |
| `country_code` | `char(2)` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `login_attempts_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`
- `login_attempts_failure_reason_check`: `((failure_reason)::text = ANY ((ARRAY['INVALID_PASSWORD'::character varying, 'ACCOUNT_LOCKED'::character varying, 'ACCOUNT_SUSPENDED'::character varying, 'ACCOUNT_NOT_FOUND'::character varying, 'OTP_FAILED'::character varying, 'RATE_LIMITED'::character varying])::text[]))`

**Indexes:**

- `idx_login_attempts_identifier`: `btree (identifier)`
- `idx_login_attempts_ip`: `btree (ip_address)`
- `login_attempts_pkey` 🔒 UNIQUE: `btree (id)`

---

### messages

> 18 columns · ~12 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('messages_id_seq')` | 🔑 PK |  |
| `conversation_id` | `integer` | ❌ |  | 🔗 FK | → `conversations.id` |
| `sender_type` | `varchar(10)` | ❌ |  |  |  |
| `sender_id` | `uuid` | ❌ |  |  |  |
| `message_type` | `varchar(10)` | ✅ | `TEXT` |  |  |
| `message_content` | `text` | ❌ |  |  |  |
| `attachments` | `jsonb` | ✅ |  |  |  |
| `is_read` | `boolean` | ✅ | `false` |  |  |
| `read_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_deleted` | `boolean` | ✅ | `false` |  |  |
| `deleted_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `duration_seconds` | `integer` | ✅ |  |  |  |
| `file_metadata` | `jsonb` | ✅ |  |  |  |
| `edited_at` | `timestamp with time zone` | ✅ |  |  |  |
| `edit_count` | `integer` | ✅ | `0` |  |  |
| `reactions` | `jsonb` | ✅ |  |  |  |
| `delivery_status` | `varchar(15)` | ✅ | `SENT` |  |  |

**Foreign Keys:**

- `messages_conversation_id_fkey`: `conversation_id` → `conversations(id)` ON DELETE CASCADE

**Check Constraints:**

- `messages_delivery_status_check`: `((delivery_status)::text = ANY ((ARRAY['SENT'::character varying, 'DELIVERED'::character varying, 'READ'::character varying, 'FAILED'::character varying])::text[]))`
- `messages_message_type_check`: `((message_type)::text = ANY ((ARRAY['TEXT'::character varying, 'IMAGE'::character varying, 'FILE'::character varying, 'SYSTEM'::character varying])::text[]))`
- `messages_sender_type_check`: `((sender_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`

**Indexes:**

- `idx_messages_conversation`: `btree (conversation_id, created_at DESC)`
- `idx_messages_read_status`: `btree (is_read, conversation_id) WHERE (is_read = false)`
- `idx_messages_sender`: `btree (sender_type, sender_id, created_at DESC)`
- `idx_messages_unread`: `btree (conversation_id, is_read) WHERE (is_read = false)`
- `messages_pkey` 🔒 UNIQUE: `btree (id)`

---

### notification_queue

> 17 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('notification_queue_id_seq')` | 🔑 PK |  |
| `recipient_type` | `varchar(10)` | ❌ |  |  |  |
| `recipient_id` | `uuid` | ❌ |  |  |  |
| `notification_type` | `varchar(50)` | ❌ |  |  |  |
| `channel` | `varchar(10)` | ❌ |  |  |  |
| `title` | `varchar(200)` | ❌ |  |  |  |
| `message` | `text` | ❌ |  |  |  |
| `data_payload` | `jsonb` | ✅ |  |  |  |
| `priority` | `integer` | ✅ | `5` |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `scheduled_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `sent_at` | `timestamp with time zone` | ✅ |  |  |  |
| `delivered_at` | `timestamp with time zone` | ✅ |  |  |  |
| `retry_count` | `integer` | ✅ | `0` |  |  |
| `max_retries` | `integer` | ✅ | `3` |  |  |
| `error_message` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `notification_queue_channel_check`: `((channel)::text = ANY ((ARRAY['PUSH'::character varying, 'SMS'::character varying, 'EMAIL'::character varying, 'IN_APP'::character varying])::text[]))`
- `notification_queue_priority_check`: `((priority >= 1) AND (priority <= 10))`
- `notification_queue_recipient_type_check`: `((recipient_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`
- `notification_queue_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying, 'SENT'::character varying, 'DELIVERED'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `idx_notification_queue_scheduled`: `btree (scheduled_at)`
- `idx_notification_queue_status`: `btree (status)`
- `notification_queue_pkey` 🔒 UNIQUE: `btree (id)`

---

### notification_templates

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('notification_templates_id_seq')` | 🔑 PK |  |
| `template_code` | `varchar(50)` | ❌ |  |  |  |
| `template_name` | `varchar(100)` | ❌ |  |  |  |
| `notification_type` | `varchar(50)` | ❌ |  |  |  |
| `channel` | `varchar(10)` | ❌ |  |  |  |
| `subject` | `varchar(200)` | ✅ |  |  |  |
| `body_template` | `text` | ❌ |  |  |  |
| `variables` | `jsonb` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `notification_templates_template_code_key`: (template_code)

**Check Constraints:**

- `notification_templates_channel_check`: `((channel)::text = ANY ((ARRAY['PUSH'::character varying, 'EMAIL'::character varying, 'SMS'::character varying, 'IN_APP'::character varying])::text[]))`

**Indexes:**

- `notification_templates_pkey` 🔒 UNIQUE: `btree (id)`
- `notification_templates_template_code_key` 🔒 UNIQUE: `btree (template_code)`

---

### notifications

> 13 columns · ~4 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('notifications_id_seq')` | 🔑 PK |  |
| `recipient_type` | `varchar(10)` | ❌ |  |  |  |
| `recipient_id` | `uuid` | ❌ |  |  |  |
| `notification_type` | `varchar(50)` | ❌ |  |  |  |
| `title` | `varchar(200)` | ❌ |  |  |  |
| `message` | `text` | ❌ |  |  |  |
| `data` | `jsonb` | ✅ |  |  |  |
| `channel` | `varchar(10)` | ❌ |  |  |  |
| `is_read` | `boolean` | ✅ | `false` |  |  |
| `read_at` | `timestamp with time zone` | ✅ |  |  |  |
| `sent_at` | `timestamp with time zone` | ✅ |  |  |  |
| `delivery_status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `notifications_channel_check`: `((channel)::text = ANY ((ARRAY['PUSH'::character varying, 'EMAIL'::character varying, 'SMS'::character varying, 'IN_APP'::character varying])::text[]))`
- `notifications_delivery_status_check`: `((delivery_status)::text = ANY ((ARRAY['PENDING'::character varying, 'SENT'::character varying, 'DELIVERED'::character varying, 'FAILED'::character varying])::text[]))`
- `notifications_recipient_type_check`: `((recipient_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`

**Indexes:**

- `idx_notifications_recipient`: `btree (recipient_type, recipient_id)`
- `notifications_pkey` 🔒 UNIQUE: `btree (id)`

---

### otp_verifications

> 14 columns · ~43 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('otp_verifications_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(10)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `otp_code` | `varchar(6)` | ❌ |  |  |  |
| `otp_type` | `varchar(20)` | ❌ |  |  |  |
| `sent_to` | `varchar(100)` | ❌ |  |  |  |
| `is_used` | `boolean` | ✅ | `false` |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `attempts` | `integer` | ✅ | `0` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `purpose` | `varchar(20)` | ✅ |  |  |  |
| `channel` | `varchar(10)` | ✅ |  |  |  |
| `is_verified` | `boolean` | ✅ | `false` |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |

**Check Constraints:**

- `otp_verifications_channel_check`: `((channel)::text = ANY ((ARRAY['SMS'::character varying, 'EMAIL'::character varying, 'WHATSAPP'::character varying])::text[]))`
- `otp_verifications_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'MODERATOR'::character varying])::text[]))`
- `otp_verifications_otp_type_check`: `((otp_type)::text = ANY ((ARRAY['EMAIL_VERIFY'::character varying, 'PHONE_VERIFY'::character varying, 'LOGIN_2FA'::character varying, 'PASSWORD_RESET'::character varying])::text[]))`
- `otp_verifications_purpose_check`: `((purpose)::text = ANY ((ARRAY['REGISTRATION'::character varying, 'LOGIN'::character varying, 'PASSWORD_RESET'::character varying, 'PHONE_CHANGE'::character varying, 'EMAIL_CHANGE'::character varying, '2FA'::character varying])::text[]))`

**Indexes:**

- `idx_otp_entity`: `btree (entity_type, entity_id)`
- `idx_otp_entity_purpose`: `btree (entity_type, entity_id, purpose)`
- `idx_otp_purpose`: `btree (purpose)`
- `otp_verifications_pkey` 🔒 UNIQUE: `btree (id)`

---

### password_resets

> 7 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('password_resets_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(10)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `token` | `varchar(255)` | ❌ |  |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `is_used` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `password_resets_token_key`: (token)

**Check Constraints:**

- `password_resets_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'MODERATOR'::character varying])::text[]))`

**Indexes:**

- `idx_password_resets_entity`: `btree (entity_type, entity_id)`
- `password_resets_pkey` 🔒 UNIQUE: `btree (id)`
- `password_resets_token_key` 🔒 UNIQUE: `btree (token)`

---

### payment_receipts

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('payment_receipts_id_seq')` | 🔑 PK |  |
| `payment_id` | `uuid` | ❌ |  | 🔗 FK | → `payments.id` |
| `receipt_number` | `varchar(50)` | ❌ |  |  |  |
| `receipt_data` | `jsonb` | ❌ |  |  |  |
| `file_path` | `varchar(255)` | ✅ |  |  |  |
| `sent_to_email` | `boolean` | ✅ | `false` |  |  |
| `sent_to_sms` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `payment_receipts_payment_id_fkey`: `payment_id` → `payments(id)` ON DELETE CASCADE

**Unique Constraints:**

- `payment_receipts_receipt_number_key`: (receipt_number)

**Indexes:**

- `payment_receipts_pkey` 🔒 UNIQUE: `btree (id)`
- `payment_receipts_receipt_number_key` 🔒 UNIQUE: `btree (receipt_number)`

---

### payments

> 17 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `payment_code` | `varchar(20)` | ❌ |  |  |  |
| `due_id` | `uuid` | ❌ |  | 🔗 FK | → `dues.id` |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `amount` | `numeric(10,2)` | ❌ |  |  |  |
| `payment_method` | `varchar(15)` | ❌ |  |  |  |
| `payment_type` | `varchar(10)` | ❌ |  |  |  |
| `transaction_id` | `varchar(100)` | ✅ |  |  |  |
| `gateway_response` | `jsonb` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `marked_by` | `varchar(10)` | ❌ |  |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `receipt_number` | `varchar(50)` | ✅ |  |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `payments_due_id_fkey`: `due_id` → `dues(id)` ON DELETE CASCADE
- `payments_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `payments_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `payments_payment_code_key`: (payment_code)

**Check Constraints:**

- `payments_marked_by_check`: `((marked_by)::text = ANY ((ARRAY['SHOP'::character varying, 'USER'::character varying, 'SYSTEM'::character varying])::text[]))`
- `payments_payment_method_check`: `((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'SSL_COMMERZ'::character varying])::text[]))`
- `payments_payment_type_check`: `((payment_type)::text = ANY ((ARRAY['FULL'::character varying, 'PARTIAL'::character varying])::text[]))`
- `payments_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying, 'REFUNDED'::character varying])::text[]))`

**Indexes:**

- `idx_payments_due`: `btree (due_id)`
- `idx_payments_shop`: `btree (shop_id)`
- `idx_payments_status`: `btree (status)`
- `idx_payments_user`: `btree (user_id)`
- `payments_payment_code_key` 🔒 UNIQUE: `btree (payment_code)`
- `payments_pkey` 🔒 UNIQUE: `btree (id)`

---

### platform_revenue

> 13 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('platform_revenue_id_seq')` | 🔑 PK |  |
| `revenue_type` | `varchar(20)` | ❌ |  |  |  |
| `source_type` | `varchar(10)` | ❌ |  |  |  |
| `source_id` | `uuid` | ❌ |  |  |  |
| `reference_type` | `varchar(50)` | ✅ |  |  |  |
| `reference_id` | `uuid` | ✅ |  |  |  |
| `gross_amount` | `numeric(15,2)` | ❌ |  |  |  |
| `tax_amount` | `numeric(15,2)` | ✅ | `0` |  |  |
| `net_amount` | `numeric(15,2)` | ❌ |  |  |  |
| `currency` | `char(3)` | ✅ | `BDT` |  |  |
| `transaction_date` | `date` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `platform_revenue_revenue_type_check`: `((revenue_type)::text = ANY ((ARRAY['LOAN_COMMISSION'::character varying, 'SUBSCRIPTION'::character varying, 'POS_FEE'::character varying, 'PAYMENT_FEE'::character varying, 'PENALTY'::character varying, 'OTHER'::character varying])::text[]))`
- `platform_revenue_source_type_check`: `((source_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying])::text[]))`

**Indexes:**

- `platform_revenue_pkey` 🔒 UNIQUE: `btree (id)`

---

### pos_held_transactions

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('pos_held_transactions_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `hold_name` | `varchar(100)` | ✅ |  |  |  |
| `cart_data` | `jsonb` | ❌ |  |  |  |
| `customer_id` | `uuid` | ✅ |  | 🔗 FK | → `users.id` |
| `customer_name` | `varchar(100)` | ✅ |  |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `expires_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `pos_held_transactions_customer_id_fkey`: `customer_id` → `users(id)`
- `pos_held_transactions_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Indexes:**

- `pos_held_transactions_pkey` 🔒 UNIQUE: `btree (id)`

---

### pos_payments

> 9 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('pos_payments_id_seq')` | 🔑 PK |  |
| `sale_id` | `uuid` | ❌ |  | 🔗 FK | → `pos_sales.id` |
| `payment_method` | `varchar(15)` | ❌ |  |  |  |
| `amount` | `numeric(10,2)` | ❌ |  |  |  |
| `transaction_id` | `varchar(100)` | ✅ |  |  |  |
| `gateway_response` | `jsonb` | ✅ |  |  |  |
| `due_id` | `uuid` | ✅ |  | 🔗 FK | → `dues.id` |
| `status` | `varchar(15)` | ✅ | `COMPLETED` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `pos_payments_due_id_fkey`: `due_id` → `dues(id)`
- `pos_payments_sale_id_fkey`: `sale_id` → `pos_sales(id)` ON DELETE CASCADE

**Check Constraints:**

- `pos_payments_payment_method_check`: `((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying, 'CARD'::character varying, 'SSL_COMMERZ'::character varying, 'DUE'::character varying, 'SPLIT'::character varying])::text[]))`
- `pos_payments_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `pos_payments_pkey` 🔒 UNIQUE: `btree (id)`

---

### pos_sale_items

> 11 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('pos_sale_items_id_seq')` | 🔑 PK |  |
| `sale_id` | `uuid` | ❌ |  | 🔗 FK | → `pos_sales.id` |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `products.id` |
| `variant_id` | `integer` | ✅ |  | 🔗 FK | → `product_variants.id` |
| `product_name` | `varchar(150)` | ❌ |  |  |  |
| `quantity` | `numeric(10,2)` | ❌ |  |  |  |
| `unit_price` | `numeric(10,2)` | ❌ |  |  |  |
| `discount_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `tax_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `total_price` | `numeric(10,2)` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `pos_sale_items_product_id_fkey`: `product_id` → `products(id)`
- `pos_sale_items_sale_id_fkey`: `sale_id` → `pos_sales(id)` ON DELETE CASCADE
- `pos_sale_items_variant_id_fkey`: `variant_id` → `product_variants(id)`

**Indexes:**

- `pos_sale_items_pkey` 🔒 UNIQUE: `btree (id)`

---

### pos_sales

> 16 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `sale_code` | `varchar(20)` | ❌ |  |  |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `user_id` | `uuid` | ✅ |  | 🔗 FK | → `users.id` |
| `customer_name` | `varchar(100)` | ✅ |  |  |  |
| `customer_phone` | `varchar(15)` | ✅ |  |  |  |
| `subtotal` | `numeric(12,2)` | ❌ |  |  |  |
| `discount_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `discount_type` | `varchar(15)` | ✅ |  |  |  |
| `tax_amount` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `total_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `payment_status` | `varchar(15)` | ✅ | `PAID` |  |  |
| `sale_status` | `varchar(15)` | ✅ | `COMPLETED` |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `pos_sales_shop_id_fkey`: `shop_id` → `shops(id)`
- `pos_sales_user_id_fkey`: `user_id` → `users(id)`

**Unique Constraints:**

- `pos_sales_sale_code_key`: (sale_code)

**Check Constraints:**

- `pos_sales_discount_type_check`: `((discount_type)::text = ANY ((ARRAY['FIXED'::character varying, 'PERCENTAGE'::character varying])::text[]))`
- `pos_sales_payment_status_check`: `((payment_status)::text = ANY ((ARRAY['PAID'::character varying, 'PARTIAL'::character varying, 'DUE'::character varying, 'CANCELLED'::character varying])::text[]))`
- `pos_sales_sale_status_check`: `((sale_status)::text = ANY ((ARRAY['COMPLETED'::character varying, 'HOLD'::character varying, 'VOID'::character varying, 'RETURNED'::character varying])::text[]))`

**Indexes:**

- `idx_pos_sales_shop`: `btree (shop_id)`
- `idx_pos_sales_user`: `btree (user_id)`
- `pos_sales_pkey` 🔒 UNIQUE: `btree (id)`
- `pos_sales_sale_code_key` 🔒 UNIQUE: `btree (sale_code)`

---

### product_categories

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('product_categories_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `category_name` | `varchar(100)` | ❌ |  |  |  |
| `parent_category_id` | `integer` | ✅ |  | 🔗 FK | → `product_categories.id` |
| `description` | `text` | ✅ |  |  |  |
| `image` | `varchar(255)` | ✅ |  |  |  |
| `sort_order` | `integer` | ✅ | `0` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `product_categories_parent_category_id_fkey`: `parent_category_id` → `product_categories(id)`
- `product_categories_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Indexes:**

- `product_categories_pkey` 🔒 UNIQUE: `btree (id)`

---

### product_images

> 6 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('product_images_id_seq')` | 🔑 PK |  |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `products.id` |
| `image_path` | `varchar(255)` | ❌ |  |  |  |
| `is_primary` | `boolean` | ✅ | `false` |  |  |
| `sort_order` | `integer` | ✅ | `0` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `product_images_product_id_fkey`: `product_id` → `products(id)` ON DELETE CASCADE

**Indexes:**

- `product_images_pkey` 🔒 UNIQUE: `btree (id)`

---

### product_variants

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('product_variants_id_seq')` | 🔑 PK |  |
| `product_id` | `integer` | ❌ |  | 🔗 FK | → `products.id` |
| `variant_name` | `varchar(100)` | ❌ |  |  |  |
| `variant_value` | `varchar(100)` | ❌ |  |  |  |
| `sku` | `varchar(50)` | ✅ |  |  |  |
| `barcode` | `varchar(50)` | ✅ |  |  |  |
| `additional_price` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `stock_quantity` | `integer` | ✅ | `0` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `product_variants_product_id_fkey`: `product_id` → `products(id)` ON DELETE CASCADE

**Indexes:**

- `product_variants_pkey` 🔒 UNIQUE: `btree (id)`

---

### products

> 21 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('products_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `category_id` | `integer` | ✅ |  | 🔗 FK | → `product_categories.id` |
| `product_name` | `varchar(150)` | ❌ |  |  |  |
| `product_code` | `varchar(50)` | ✅ |  |  |  |
| `sku` | `varchar(50)` | ✅ |  |  |  |
| `barcode` | `varchar(50)` | ✅ |  |  |  |
| `barcode_type` | `varchar(10)` | ✅ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `cost_price` | `numeric(10,2)` | ✅ |  |  |  |
| `selling_price` | `numeric(10,2)` | ❌ |  |  |  |
| `discount_price` | `numeric(10,2)` | ✅ |  |  |  |
| `discount_percent` | `numeric(5,2)` | ✅ |  |  |  |
| `unit` | `varchar(20)` | ✅ | `piece` |  |  |
| `tax_rate` | `numeric(5,2)` | ✅ | `0.00` |  |  |
| `is_taxable` | `boolean` | ✅ | `false` |  |  |
| `track_inventory` | `boolean` | ✅ | `true` |  |  |
| `low_stock_threshold` | `integer` | ✅ | `10` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `products_category_id_fkey`: `category_id` → `product_categories(id)`
- `products_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `products_shop_id_barcode_key`: (shop_id, barcode)
- `products_shop_id_sku_key`: (shop_id, sku)

**Check Constraints:**

- `products_barcode_type_check`: `((barcode_type)::text = ANY ((ARRAY['CODE128'::character varying, 'EAN13'::character varying, 'UPC_A'::character varying, 'QR_CODE'::character varying])::text[]))`

**Indexes:**

- `idx_products_category`: `btree (category_id)`
- `idx_products_shop`: `btree (shop_id)`
- `products_pkey` 🔒 UNIQUE: `btree (id)`
- `products_shop_id_barcode_key` 🔒 UNIQUE: `btree (shop_id, barcode)`
- `products_shop_id_sku_key` 🔒 UNIQUE: `btree (shop_id, sku)`

---

### report_definitions

> 12 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('report_definitions_id_seq')` | 🔑 PK |  |
| `report_name` | `varchar(100)` | ❌ |  |  |  |
| `report_code` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `query_template` | `text` | ❌ |  |  |  |
| `parameters` | `jsonb` | ✅ |  |  |  |
| `output_format` | `varchar(30)` | ❌ |  |  |  |
| `accessible_by` | `varchar(30)` | ❌ |  |  |  |
| `is_scheduled` | `boolean` | ✅ | `false` |  |  |
| `schedule_config` | `jsonb` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `report_definitions_report_code_key`: (report_code)

**Indexes:**

- `report_definitions_pkey` 🔒 UNIQUE: `btree (id)`
- `report_definitions_report_code_key` 🔒 UNIQUE: `btree (report_code)`

---

### review_reports

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('review_reports_id_seq')` | 🔑 PK |  |
| `review_id` | `integer` | ❌ |  | 🔗 FK | → `reviews.id` |
| `reported_by_type` | `varchar(10)` | ❌ |  |  |  |
| `reported_by_id` | `uuid` | ❌ |  |  |  |
| `reason` | `varchar(15)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `reviewed_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `reviewed_at` | `timestamp with time zone` | ✅ |  |  |  |
| `action_taken` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `review_reports_review_id_fkey`: `review_id` → `reviews(id)` ON DELETE CASCADE
- `review_reports_reviewed_by_fkey`: `reviewed_by` → `admins(id)`

**Check Constraints:**

- `review_reports_reason_check`: `((reason)::text = ANY ((ARRAY['INAPPROPRIATE'::character varying, 'SPAM'::character varying, 'FAKE'::character varying, 'HARASSMENT'::character varying, 'OTHER'::character varying])::text[]))`
- `review_reports_reported_by_type_check`: `((reported_by_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying])::text[]))`
- `review_reports_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'REVIEWED'::character varying, 'DISMISSED'::character varying, 'ACTION_TAKEN'::character varying])::text[]))`

**Indexes:**

- `review_reports_pkey` 🔒 UNIQUE: `btree (id)`

---

### reviews

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('reviews_id_seq')` | 🔑 PK |  |
| `reviewer_type` | `varchar(10)` | ❌ |  |  |  |
| `reviewer_id` | `uuid` | ❌ |  |  |  |
| `reviewed_type` | `varchar(10)` | ❌ |  |  |  |
| `reviewed_id` | `uuid` | ❌ |  |  |  |
| `due_id` | `uuid` | ✅ |  | 🔗 FK | → `dues.id` |
| `rating` | `numeric(2,1)` | ❌ |  |  |  |
| `review_text` | `text` | ✅ |  |  |  |
| `is_anonymous` | `boolean` | ✅ | `false` |  |  |
| `status` | `varchar(15)` | ✅ | `PUBLISHED` |  |  |
| `response_text` | `text` | ✅ |  |  |  |
| `responded_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `reviews_due_id_fkey`: `due_id` → `dues(id)`

**Check Constraints:**

- `reviews_rating_check`: `((rating >= 1.0) AND (rating <= 5.0))`
- `reviews_reviewed_type_check`: `((reviewed_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying])::text[]))`
- `reviews_reviewer_type_check`: `((reviewer_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying])::text[]))`
- `reviews_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PUBLISHED'::character varying, 'HIDDEN'::character varying, 'REPORTED'::character varying])::text[]))`

**Indexes:**

- `reviews_pkey` 🔒 UNIQUE: `btree (id)`

---

### saved_shops

> 7 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('saved_shops_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `nickname` | `varchar(50)` | ✅ |  |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `is_favorite` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `saved_shops_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `saved_shops_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `saved_shops_user_id_shop_id_key`: (user_id, shop_id)

**Indexes:**

- `saved_shops_pkey` 🔒 UNIQUE: `btree (id)`
- `saved_shops_user_id_shop_id_key` 🔒 UNIQUE: `btree (user_id, shop_id)`

---

### scheduled_job_logs

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('scheduled_job_logs_id_seq')` | 🔑 PK |  |
| `job_id` | `integer` | ❌ |  | 🔗 FK | → `scheduled_jobs.id` |
| `started_at` | `timestamp with time zone` | ❌ |  |  |  |
| `ended_at` | `timestamp with time zone` | ✅ |  |  |  |
| `status` | `varchar(10)` | ❌ |  |  |  |
| `records_processed` | `integer` | ✅ | `0` |  |  |
| `error_message` | `text` | ✅ |  |  |  |
| `execution_details` | `jsonb` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `scheduled_job_logs_job_id_fkey`: `job_id` → `scheduled_jobs(id)`

**Check Constraints:**

- `scheduled_job_logs_status_check`: `((status)::text = ANY ((ARRAY['RUNNING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `scheduled_job_logs_pkey` 🔒 UNIQUE: `btree (id)`

---

### scheduled_jobs

> 12 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('scheduled_jobs_id_seq')` | 🔑 PK |  |
| `job_name` | `varchar(100)` | ❌ |  |  |  |
| `job_type` | `varchar(50)` | ❌ |  |  |  |
| `cron_expression` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `last_run_at` | `timestamp with time zone` | ✅ |  |  |  |
| `last_run_status` | `varchar(10)` | ✅ |  |  |  |
| `last_run_duration_ms` | `integer` | ✅ |  |  |  |
| `next_run_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `scheduled_jobs_job_name_key`: (job_name)

**Check Constraints:**

- `scheduled_jobs_last_run_status_check`: `((last_run_status)::text = ANY ((ARRAY['SUCCESS'::character varying, 'FAILED'::character varying, 'RUNNING'::character varying])::text[]))`

**Indexes:**

- `scheduled_jobs_job_name_key` 🔒 UNIQUE: `btree (job_name)`
- `scheduled_jobs_pkey` 🔒 UNIQUE: `btree (id)`

---

### schema_migrations

> 5 columns · ~17 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('schema_migrations_id_seq')` | 🔑 PK |  |
| `filename` | `varchar(255)` | ❌ |  |  |  |
| `executed_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `checksum` | `varchar(64)` | ✅ |  |  |  |
| `execution_time_ms` | `integer` | ✅ |  |  |  |

**Unique Constraints:**

- `schema_migrations_filename_key`: (filename)

**Indexes:**

- `schema_migrations_filename_key` 🔒 UNIQUE: `btree (filename)`
- `schema_migrations_pkey` 🔒 UNIQUE: `btree (id)`

---

### score_verification_logs

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('score_verification_logs_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `verified_by_type` | `varchar(10)` | ❌ |  |  |  |
| `verified_by_id` | `uuid` | ❌ |  |  |  |
| `score_at_verification` | `integer` | ❌ |  |  |  |
| `tier_at_verification` | `varchar(20)` | ❌ |  |  |  |
| `credit_limit_shown` | `numeric(12,2)` | ❌ |  |  |  |
| `verification_method` | `varchar(15)` | ❌ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `score_verification_logs_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Check Constraints:**

- `score_verification_logs_verification_method_check`: `((verification_method)::text = ANY ((ARRAY['QR_SCAN'::character varying, 'PHONE_SEARCH'::character varying, 'NID_SEARCH'::character varying])::text[]))`
- `score_verification_logs_verified_by_type_check`: `((verified_by_type)::text = ANY ((ARRAY['SHOP'::character varying, 'BANK'::character varying])::text[]))`

**Indexes:**

- `score_verification_logs_pkey` 🔒 UNIQUE: `btree (id)`

---

### security_alerts

> 16 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('security_alerts_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(10)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `alert_type` | `varchar(30)` | ❌ |  |  |  |
| `severity` | `varchar(10)` | ❌ |  |  |  |
| `description` | `text` | ❌ |  |  |  |
| `metadata` | `jsonb` | ✅ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `device_info` | `text` | ✅ |  |  |  |
| `is_resolved` | `boolean` | ✅ | `false` |  |  |
| `resolved_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `resolved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `resolution_notes` | `text` | ✅ |  |  |  |
| `notified_user` | `boolean` | ✅ | `false` |  |  |
| `notified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `security_alerts_resolved_by_fkey`: `resolved_by` → `admins(id)`

**Check Constraints:**

- `security_alerts_alert_type_check`: `((alert_type)::text = ANY ((ARRAY['BRUTE_FORCE'::character varying, 'NEW_DEVICE'::character varying, 'NEW_LOCATION'::character varying, 'SUSPICIOUS_TRANSACTION'::character varying, 'ACCOUNT_TAKEOVER'::character varying, 'MULTIPLE_FAILED_OTP'::character varying, 'IP_BLACKLISTED'::character varying, 'UNUSUAL_ACTIVITY'::character varying])::text[]))`
- `security_alerts_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying])::text[]))`
- `security_alerts_severity_check`: `((severity)::text = ANY ((ARRAY['LOW'::character varying, 'MEDIUM'::character varying, 'HIGH'::character varying, 'CRITICAL'::character varying])::text[]))`

**Indexes:**

- `idx_security_alerts_entity`: `btree (entity_type, entity_id)`
- `security_alerts_pkey` 🔒 UNIQUE: `btree (id)`

---

### settlement_items

> 5 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('settlement_items_id_seq')` | 🔑 PK |  |
| `settlement_id` | `integer` | ❌ |  | 🔗 FK | → `shop_settlements.id` |
| `payment_id` | `uuid` | ❌ |  | 🔗 FK | → `payments.id` |
| `amount` | `numeric(10,2)` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `settlement_items_payment_id_fkey`: `payment_id` → `payments(id)`
- `settlement_items_settlement_id_fkey`: `settlement_id` → `shop_settlements(id)` ON DELETE CASCADE

**Indexes:**

- `settlement_items_pkey` 🔒 UNIQUE: `btree (id)`

---

### shop_account_manager

> 7 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `manager_id` | `uuid` | ❌ |  | 🔗 FK | → `account_managers.id` |
| `assigned_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `priority` | `varchar(20)` | ✅ | `normal` |  |  |
| `preferred_contact` | `varchar(20)` | ✅ | `email` |  |  |
| `notes` | `text` | ✅ |  |  |  |

**Foreign Keys:**

- `shop_account_manager_manager_id_fkey`: `manager_id` → `account_managers(id)` ON DELETE SET NULL
- `shop_account_manager_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_account_manager_shop_id_key`: (shop_id)

**Check Constraints:**

- `shop_account_manager_preferred_contact_check`: `((preferred_contact)::text = ANY ((ARRAY['email'::character varying, 'phone'::character varying, 'whatsapp'::character varying])::text[]))`
- `shop_account_manager_priority_check`: `((priority)::text = ANY ((ARRAY['low'::character varying, 'normal'::character varying, 'high'::character varying, 'vip'::character varying])::text[]))`

**Indexes:**

- `idx_shop_account_manager_manager`: `btree (manager_id)`
- `idx_shop_account_manager_shop`: `btree (shop_id)`
- `shop_account_manager_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_account_manager_shop_id_key` 🔒 UNIQUE: `btree (shop_id)`

---

### shop_bank_accounts

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_bank_accounts_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `account_type` | `varchar(10)` | ❌ |  |  |  |
| `account_holder_name` | `varchar(100)` | ❌ |  |  |  |
| `account_number` | `varchar(50)` | ❌ |  |  |  |
| `bank_name` | `varchar(100)` | ✅ |  |  |  |
| `branch_name` | `varchar(100)` | ✅ |  |  |  |
| `routing_number` | `varchar(9)` | ✅ |  |  |  |
| `is_primary` | `boolean` | ✅ | `false` |  |  |
| `is_verified` | `boolean` | ✅ | `false` |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_bank_accounts_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_bank_accounts_shop_id_account_type_account_number_key`: (shop_id, account_type, account_number)

**Check Constraints:**

- `shop_bank_accounts_account_type_check`: `((account_type)::text = ANY ((ARRAY['BANK'::character varying, 'BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying])::text[]))`

**Indexes:**

- `shop_bank_accounts_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_bank_accounts_shop_id_account_type_account_number_key` 🔒 UNIQUE: `btree (shop_id, account_type, account_number)`

---

### shop_customers

> 16 columns · ~1 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_customers_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `custom_credit_limit` | `numeric(10,2)` | ✅ |  |  |  |
| `total_due_given` | `numeric(12,2)` | ✅ | `0.00` |  |  |
| `total_due_paid` | `numeric(12,2)` | ✅ | `0.00` |  |  |
| `current_due_balance` | `numeric(10,2)` | ✅ | `0.00` |  |  |
| `transaction_count` | `integer` | ✅ | `0` |  |  |
| `average_payment_days` | `numeric(5,2)` | ✅ |  |  |  |
| `last_transaction_date` | `timestamp with time zone` | ✅ |  |  |  |
| `shop_rating_for_user` | `numeric(2,1)` | ✅ |  |  |  |
| `notes` | `text` | ✅ |  |  |  |
| `is_blocked` | `boolean` | ✅ | `false` |  |  |
| `blocked_reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_customers_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `shop_customers_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_customers_shop_id_user_id_key`: (shop_id, user_id)

**Check Constraints:**

- `shop_customers_shop_rating_for_user_check`: `((shop_rating_for_user >= 1.0) AND (shop_rating_for_user <= 5.0))`

**Indexes:**

- `shop_customers_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_customers_shop_id_user_id_key` 🔒 UNIQUE: `btree (shop_id, user_id)`

---

### shop_documents

> 11 columns · ~4 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_documents_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `document_type` | `varchar(20)` | ❌ |  |  |  |
| `file_path` | `varchar(255)` | ❌ |  |  |  |
| `file_size` | `integer` | ❌ |  |  |  |
| `mime_type` | `varchar(50)` | ❌ |  |  |  |
| `verification_status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `verified_by` | `uuid` | ✅ |  |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `rejection_reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_documents_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Check Constraints:**

- `shop_documents_document_type_check`: `((document_type)::text = ANY ((ARRAY['TIN_CERTIFICATE'::character varying, 'TRADE_LICENSE'::character varying, 'SHOP_PHOTO'::character varying, 'OWNER_NID'::character varying])::text[]))`
- `shop_documents_verification_status_check`: `((verification_status)::text = ANY ((ARRAY['PENDING'::character varying, 'VERIFIED'::character varying, 'REJECTED'::character varying])::text[]))`

**Indexes:**

- `shop_documents_pkey` 🔒 UNIQUE: `btree (id)`

---

### shop_early_access

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `feature_id` | `uuid` | ❌ |  | 🔗 FK | → `early_access_features.id` |
| `status` | `varchar(20)` | ✅ | `active` |  |  |
| `feedback_rating` | `integer` | ✅ |  |  |  |
| `feedback_text` | `text` | ✅ |  |  |  |
| `enrolled_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `last_used_at` | `timestamp with time zone` | ✅ |  |  |  |

**Foreign Keys:**

- `shop_early_access_feature_id_fkey`: `feature_id` → `early_access_features(id)` ON DELETE CASCADE
- `shop_early_access_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_early_access_shop_id_feature_id_key`: (shop_id, feature_id)

**Check Constraints:**

- `shop_early_access_feedback_rating_check`: `((feedback_rating >= 1) AND (feedback_rating <= 5))`
- `shop_early_access_status_check`: `((status)::text = ANY ((ARRAY['active'::character varying, 'paused'::character varying, 'opted_out'::character varying])::text[]))`

**Indexes:**

- `idx_shop_early_access_feature`: `btree (feature_id)`
- `idx_shop_early_access_shop`: `btree (shop_id)`
- `shop_early_access_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_early_access_shop_id_feature_id_key` 🔒 UNIQUE: `btree (shop_id, feature_id)`

---

### shop_sessions

> 10 columns · ~6 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `varchar(255)` | ❌ |  | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `device_info` | `text` | ✅ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `remember_me` | `boolean` | ✅ | `false` |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `last_activity` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_sessions_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Indexes:**

- `idx_shop_sessions_shop`: `btree (shop_id)`
- `shop_sessions_pkey` 🔒 UNIQUE: `btree (id)`

---

### shop_settings

> 20 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_settings_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `default_due_days` | `integer` | ✅ | `7` |  |  |
| `max_due_amount` | `numeric(10,2)` | ✅ | `5000.00` |  |  |
| `auto_reminder_enabled` | `boolean` | ✅ | `true` |  |  |
| `reminder_days_before` | `integer` | ✅ | `1` |  |  |
| `allow_partial_payment` | `boolean` | ✅ | `true` |  |  |
| `min_credit_score_required` | `integer` | ✅ | `400` |  |  |
| `notification_email` | `boolean` | ✅ | `true` |  |  |
| `notification_sms` | `boolean` | ✅ | `false` |  |  |
| `notification_push` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `sms_sent_this_month` | `integer` | ✅ | `0` |  |  |
| `sms_reset_date` | `date` | ✅ | `CURRENT_DATE` |  |  |
| `api_calls_this_month` | `integer` | ✅ | `0` |  |  |
| `api_reset_date` | `date` | ✅ | `CURRENT_DATE` |  |  |
| `exports_this_month` | `integer` | ✅ | `0` |  |  |
| `exports_reset_date` | `date` | ✅ | `CURRENT_DATE` |  |  |
| `blocked_chats` | `jsonb` | ✅ | `[]` |  |  |

**Foreign Keys:**

- `shop_settings_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_settings_shop_id_key`: (shop_id)

**Indexes:**

- `shop_settings_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_settings_shop_id_key` 🔒 UNIQUE: `btree (shop_id)`

---

### shop_settlements

> 15 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_settlements_id_seq')` | 🔑 PK |  |
| `settlement_code` | `varchar(20)` | ❌ |  |  |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `shop_bank_account_id` | `integer` | ❌ |  | 🔗 FK | → `shop_bank_accounts.id` |
| `total_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `platform_fee` | `numeric(10,2)` | ❌ |  |  |  |
| `net_amount` | `numeric(12,2)` | ❌ |  |  |  |
| `payment_count` | `integer` | ❌ |  |  |  |
| `settlement_period_start` | `date` | ❌ |  |  |  |
| `settlement_period_end` | `date` | ❌ |  |  |  |
| `status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `transaction_reference` | `varchar(100)` | ✅ |  |  |  |
| `processed_at` | `timestamp with time zone` | ✅ |  |  |  |
| `failure_reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_settlements_shop_bank_account_id_fkey`: `shop_bank_account_id` → `shop_bank_accounts(id)`
- `shop_settlements_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_settlements_settlement_code_key`: (settlement_code)

**Check Constraints:**

- `shop_settlements_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying])::text[]))`

**Indexes:**

- `shop_settlements_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_settlements_settlement_code_key` 🔒 UNIQUE: `btree (settlement_code)`

---

### shop_subscriptions

> 17 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_subscriptions_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `plan_id` | `integer` | ❌ |  | 🔗 FK | → `subscription_plans.id` |
| `billing_cycle` | `varchar(10)` | ✅ | `MONTHLY` |  |  |
| `start_date` | `date` | ❌ |  |  |  |
| `end_date` | `date` | ❌ |  |  |  |
| `status` | `varchar(15)` | ✅ | `ACTIVE` |  |  |
| `auto_renew` | `boolean` | ✅ | `true` |  |  |
| `payment_method` | `varchar(50)` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `trial_end_date` | `date` | ✅ |  |  |  |
| `cancelled_at` | `timestamp with time zone` | ✅ |  |  |  |
| `cancellation_reason` | `text` | ✅ |  |  |  |
| `last_payment_date` | `date` | ✅ |  |  |  |
| `next_billing_date` | `date` | ✅ |  |  |  |
| `grace_period_end` | `date` | ✅ |  |  |  |

**Foreign Keys:**

- `shop_subscriptions_plan_id_fkey`: `plan_id` → `subscription_plans(id)`
- `shop_subscriptions_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Check Constraints:**

- `shop_subscriptions_billing_cycle_check`: `((billing_cycle)::text = ANY ((ARRAY['MONTHLY'::character varying, 'YEARLY'::character varying])::text[]))`
- `shop_subscriptions_status_check`: `((status)::text = ANY ((ARRAY['TRIAL'::character varying, 'ACTIVE'::character varying, 'EXPIRED'::character varying, 'CANCELLED'::character varying, 'SUSPENDED'::character varying, 'GRACE'::character varying])::text[]))`

**Indexes:**

- `idx_shop_subscriptions_end_date`: `btree (end_date)`
- `idx_shop_subscriptions_status`: `btree (status)`
- `shop_subscriptions_pkey` 🔒 UNIQUE: `btree (id)`

---

### shop_types

> 6 columns · ~10 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_types_id_seq')` | 🔑 PK |  |
| `type_name` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `icon` | `varchar(100)` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Unique Constraints:**

- `shop_types_type_name_key`: (type_name)

**Indexes:**

- `shop_types_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_types_type_name_key` 🔒 UNIQUE: `btree (type_name)`

---

### shop_working_hours

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('shop_working_hours_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `day_of_week` | `varchar(10)` | ❌ |  |  |  |
| `is_open` | `boolean` | ✅ | `true` |  |  |
| `open_time` | `time without time zone` | ✅ |  |  |  |
| `close_time` | `time without time zone` | ✅ |  |  |  |
| `break_start` | `time without time zone` | ✅ |  |  |  |
| `break_end` | `time without time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shop_working_hours_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `shop_working_hours_shop_id_day_of_week_key`: (shop_id, day_of_week)

**Check Constraints:**

- `shop_working_hours_day_of_week_check`: `((day_of_week)::text = ANY ((ARRAY['SUNDAY'::character varying, 'MONDAY'::character varying, 'TUESDAY'::character varying, 'WEDNESDAY'::character varying, 'THURSDAY'::character varying, 'FRIDAY'::character varying, 'SATURDAY'::character varying])::text[]))`

**Indexes:**

- `shop_working_hours_pkey` 🔒 UNIQUE: `btree (id)`
- `shop_working_hours_shop_id_day_of_week_key` 🔒 UNIQUE: `btree (shop_id, day_of_week)`

---

### shops

> 24 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `shop_code` | `varchar(20)` | ❌ |  |  |  |
| `owner_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `shop_name` | `varchar(100)` | ❌ |  |  |  |
| `shop_email` | `varchar(100)` | ❌ |  |  |  |
| `password_hash` | `varchar(255)` | ❌ |  |  |  |
| `shop_phone` | `varchar(15)` | ❌ |  |  |  |
| `shop_type_id` | `integer` | ❌ |  | 🔗 FK | → `shop_types.id` |
| `address_id` | `integer` | ✅ |  | 🔗 FK | → `addresses.id` |
| `tin_number` | `varchar(12)` | ✅ |  |  |  |
| `trade_license_no` | `varchar(50)` | ✅ |  |  |  |
| `shop_logo` | `varchar(255)` | ✅ |  |  |  |
| `qr_code` | `varchar(255)` | ✅ |  |  |  |
| `status` | `varchar(20)` | ✅ | `SUBMITTED` |  |  |
| `rejection_reason` | `text` | ✅ |  |  |  |
| `approved_by` | `uuid` | ✅ |  |  |  |
| `approved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `email_verified` | `boolean` | ✅ | `false` |  |  |
| `failed_login_attempts` | `integer` | ✅ | `0` |  |  |
| `lockout_until` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login_ip` | `inet` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `shops_address_id_fkey`: `address_id` → `addresses(id)`
- `shops_owner_id_fkey`: `owner_id` → `users(id)`
- `shops_shop_type_id_fkey`: `shop_type_id` → `shop_types(id)`

**Unique Constraints:**

- `shops_qr_code_key`: (qr_code)
- `shops_shop_code_key`: (shop_code)
- `shops_shop_email_key`: (shop_email)
- `shops_shop_phone_key`: (shop_phone)
- `shops_tin_number_key`: (tin_number)
- `shops_trade_license_no_key`: (trade_license_no)

**Check Constraints:**

- `shops_status_check`: `((status)::text = ANY ((ARRAY['SUBMITTED'::character varying, 'EMAIL_VERIFIED'::character varying, 'PENDING'::character varying, 'APPROVED'::character varying, 'ACTIVE'::character varying, 'REJECTED'::character varying, 'SUSPENDED'::character varying, 'CLOSED'::character varying])::text[]))`

**Indexes:**

- `idx_shops_code`: `btree (shop_code)`
- `idx_shops_owner`: `btree (owner_id)`
- `idx_shops_status`: `btree (status)`
- `idx_shops_type`: `btree (shop_type_id)`
- `shops_pkey` 🔒 UNIQUE: `btree (id)`
- `shops_qr_code_key` 🔒 UNIQUE: `btree (qr_code)`
- `shops_shop_code_key` 🔒 UNIQUE: `btree (shop_code)`
- `shops_shop_email_key` 🔒 UNIQUE: `btree (shop_email)`
- `shops_shop_phone_key` 🔒 UNIQUE: `btree (shop_phone)`
- `shops_tin_number_key` 🔒 UNIQUE: `btree (tin_number)`
- `shops_trade_license_no_key` 🔒 UNIQUE: `btree (trade_license_no)`

---

### subscription_payments

> 20 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('subscription_payments_id_seq')` | 🔑 PK |  |
| `subscription_id` | `integer` | ❌ |  | 🔗 FK | → `shop_subscriptions.id` |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `plan_id` | `integer` | ❌ |  | 🔗 FK | → `subscription_plans.id` |
| `amount` | `numeric(10,2)` | ❌ |  |  |  |
| `payment_method` | `varchar(50)` | ❌ |  |  |  |
| `payment_gateway` | `varchar(50)` | ✅ |  |  |  |
| `transaction_id` | `varchar(100)` | ✅ |  |  |  |
| `status` | `varchar(20)` | ✅ | `PENDING` |  |  |
| `billing_cycle` | `varchar(10)` | ❌ |  |  |  |
| `period_start` | `date` | ❌ |  |  |  |
| `period_end` | `date` | ❌ |  |  |  |
| `invoice_number` | `varchar(50)` | ✅ |  |  |  |
| `receipt_url` | `text` | ✅ |  |  |  |
| `failure_reason` | `text` | ✅ |  |  |  |
| `refund_amount` | `numeric(10,2)` | ✅ |  |  |  |
| `refunded_at` | `timestamp with time zone` | ✅ |  |  |  |
| `paid_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `subscription_payments_plan_id_fkey`: `plan_id` → `subscription_plans(id)`
- `subscription_payments_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `subscription_payments_subscription_id_fkey`: `subscription_id` → `shop_subscriptions(id)` ON DELETE CASCADE

**Unique Constraints:**

- `subscription_payments_transaction_id_key`: (transaction_id)

**Check Constraints:**

- `subscription_payments_billing_cycle_check`: `((billing_cycle)::text = ANY ((ARRAY['MONTHLY'::character varying, 'YEARLY'::character varying])::text[]))`
- `subscription_payments_status_check`: `((status)::text = ANY ((ARRAY['PENDING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying, 'REFUNDED'::character varying])::text[]))`

**Indexes:**

- `idx_subscription_payments_date`: `btree (paid_at)`
- `idx_subscription_payments_shop`: `btree (shop_id)`
- `idx_subscription_payments_status`: `btree (status)`
- `subscription_payments_pkey` 🔒 UNIQUE: `btree (id)`
- `subscription_payments_transaction_id_key` 🔒 UNIQUE: `btree (transaction_id)`

---

### subscription_plans

> 26 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('subscription_plans_id_seq')` | 🔑 PK |  |
| `plan_name` | `varchar(50)` | ❌ |  |  |  |
| `plan_code` | `varchar(15)` | ❌ |  |  |  |
| `price_monthly` | `numeric(10,2)` | ❌ |  |  |  |
| `price_yearly` | `numeric(10,2)` | ✅ |  |  |  |
| `max_customers` | `integer` | ❌ |  |  |  |
| `max_products` | `integer` | ✅ |  |  |  |
| `features` | `jsonb` | ❌ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `max_staff_accounts` | `integer` | ✅ | `0` |  |  |
| `max_sms_per_month` | `integer` | ✅ | `0` |  |  |
| `has_advanced_analytics` | `boolean` | ✅ | `false` |  |  |
| `has_api_access` | `boolean` | ✅ | `false` |  |  |
| `has_export_feature` | `boolean` | ✅ | `false` |  |  |
| `has_multi_branch` | `boolean` | ✅ | `false` |  |  |
| `has_bulk_operations` | `boolean` | ✅ | `false` |  |  |
| `has_custom_reports` | `boolean` | ✅ | `false` |  |  |
| `has_dedicated_support` | `boolean` | ✅ | `false` |  |  |
| `priority_level` | `integer` | ✅ | `0` |  |  |
| `description` | `text` | ✅ |  |  |  |
| `popular` | `boolean` | ✅ | `false` |  |  |
| `badge_color` | `varchar(20)` | ✅ |  |  |  |
| `badge_text` | `varchar(50)` | ✅ |  |  |  |
| `trial_days` | `integer` | ✅ | `0` |  |  |

**Unique Constraints:**

- `subscription_plans_plan_code_key`: (plan_code)
- `subscription_plans_plan_name_key`: (plan_name)

**Check Constraints:**

- `subscription_plans_plan_code_check`: `((plan_code)::text = ANY ((ARRAY['FREE'::character varying, 'PRO'::character varying, 'ENTERPRISE'::character varying])::text[]))`

**Indexes:**

- `subscription_plans_pkey` 🔒 UNIQUE: `btree (id)`
- `subscription_plans_plan_code_key` 🔒 UNIQUE: `btree (plan_code)`
- `subscription_plans_plan_name_key` 🔒 UNIQUE: `btree (plan_name)`

---

### support_ticket_categories

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('support_ticket_categories_id_seq')` | 🔑 PK |  |
| `category_name` | `varchar(100)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `parent_category_id` | `integer` | ✅ |  | 🔗 FK | → `support_ticket_categories.id` |
| `applicable_to` | `varchar(30)` | ❌ |  |  |  |
| `priority_default` | `varchar(10)` | ✅ | `MEDIUM` |  |  |
| `sla_hours` | `integer` | ✅ | `24` |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `support_ticket_categories_parent_category_id_fkey`: `parent_category_id` → `support_ticket_categories(id)`

**Check Constraints:**

- `support_ticket_categories_priority_default_check`: `((priority_default)::text = ANY ((ARRAY['LOW'::character varying, 'MEDIUM'::character varying, 'HIGH'::character varying])::text[]))`

**Indexes:**

- `support_ticket_categories_pkey` 🔒 UNIQUE: `btree (id)`

---

### support_ticket_replies

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('support_ticket_replies_id_seq')` | 🔑 PK |  |
| `ticket_id` | `uuid` | ❌ |  | 🔗 FK | → `support_tickets.id` |
| `replied_by_type` | `varchar(10)` | ❌ |  |  |  |
| `replied_by_id` | `uuid` | ✅ |  |  |  |
| `message` | `text` | ❌ |  |  |  |
| `attachments` | `jsonb` | ✅ |  |  |  |
| `is_internal` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `support_ticket_replies_ticket_id_fkey`: `ticket_id` → `support_tickets(id)` ON DELETE CASCADE

**Check Constraints:**

- `support_ticket_replies_replied_by_type_check`: `((replied_by_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'SYSTEM'::character varying])::text[]))`

**Indexes:**

- `support_ticket_replies_pkey` 🔒 UNIQUE: `btree (id)`

---

### support_tickets

> 18 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `ticket_code` | `varchar(20)` | ❌ |  |  |  |
| `category_id` | `integer` | ❌ |  | 🔗 FK | → `support_ticket_categories.id` |
| `submitted_by_type` | `varchar(10)` | ❌ |  |  |  |
| `submitted_by_id` | `uuid` | ❌ |  |  |  |
| `subject` | `varchar(200)` | ❌ |  |  |  |
| `description` | `text` | ❌ |  |  |  |
| `attachments` | `jsonb` | ✅ |  |  |  |
| `priority` | `varchar(10)` | ✅ | `MEDIUM` |  |  |
| `status` | `varchar(20)` | ✅ | `OPEN` |  |  |
| `assigned_to` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `sla_deadline` | `timestamp with time zone` | ✅ |  |  |  |
| `first_response_at` | `timestamp with time zone` | ✅ |  |  |  |
| `resolved_at` | `timestamp with time zone` | ✅ |  |  |  |
| `satisfaction_rating` | `integer` | ✅ |  |  |  |
| `satisfaction_feedback` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `support_tickets_assigned_to_fkey`: `assigned_to` → `admins(id)`
- `support_tickets_category_id_fkey`: `category_id` → `support_ticket_categories(id)`

**Unique Constraints:**

- `support_tickets_ticket_code_key`: (ticket_code)

**Check Constraints:**

- `support_tickets_priority_check`: `((priority)::text = ANY ((ARRAY['LOW'::character varying, 'MEDIUM'::character varying, 'HIGH'::character varying, 'URGENT'::character varying])::text[]))`
- `support_tickets_satisfaction_rating_check`: `((satisfaction_rating >= 1) AND (satisfaction_rating <= 5))`
- `support_tickets_status_check`: `((status)::text = ANY ((ARRAY['OPEN'::character varying, 'IN_PROGRESS'::character varying, 'WAITING_RESPONSE'::character varying, 'RESOLVED'::character varying, 'CLOSED'::character varying, 'REOPENED'::character varying])::text[]))`
- `support_tickets_submitted_by_type_check`: `((submitted_by_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying])::text[]))`

**Indexes:**

- `idx_support_tickets_status`: `btree (status)`
- `idx_support_tickets_submitted_by`: `btree (submitted_by_type, submitted_by_id)`
- `support_tickets_pkey` 🔒 UNIQUE: `btree (id)`
- `support_tickets_ticket_code_key` 🔒 UNIQUE: `btree (ticket_code)`

---

### system_settings

> 11 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('system_settings_id_seq')` | 🔑 PK |  |
| `setting_key` | `varchar(100)` | ❌ |  |  |  |
| `setting_value` | `text` | ❌ |  |  |  |
| `setting_type` | `varchar(10)` | ✅ | `STRING` |  |  |
| `category` | `varchar(50)` | ❌ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `is_public` | `boolean` | ✅ | `false` |  |  |
| `is_editable` | `boolean` | ✅ | `true` |  |  |
| `updated_by` | `uuid` | ✅ |  | 🔗 FK | → `admins.id` |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `system_settings_updated_by_fkey`: `updated_by` → `admins(id)`

**Unique Constraints:**

- `system_settings_setting_key_key`: (setting_key)

**Check Constraints:**

- `system_settings_setting_type_check`: `((setting_type)::text = ANY ((ARRAY['STRING'::character varying, 'NUMBER'::character varying, 'BOOLEAN'::character varying, 'JSON'::character varying])::text[]))`

**Indexes:**

- `system_settings_pkey` 🔒 UNIQUE: `btree (id)`
- `system_settings_setting_key_key` 🔒 UNIQUE: `btree (setting_key)`

---

### tier_feature_usage

> 9 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('tier_feature_usage_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `feature_key` | `varchar(50)` | ❌ |  |  |  |
| `usage_count` | `integer` | ✅ | `0` |  |  |
| `usage_limit` | `integer` | ✅ |  |  |  |
| `last_reset_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `reset_period` | `varchar(20)` | ✅ | `MONTHLY` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `tier_feature_usage_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE

**Unique Constraints:**

- `tier_feature_usage_shop_id_feature_key_key`: (shop_id, feature_key)

**Check Constraints:**

- `tier_feature_usage_reset_period_check`: `((reset_period)::text = ANY ((ARRAY['DAILY'::character varying, 'WEEKLY'::character varying, 'MONTHLY'::character varying, 'YEARLY'::character varying, 'NEVER'::character varying])::text[]))`

**Indexes:**

- `idx_tier_feature_usage_shop`: `btree (shop_id)`
- `tier_feature_usage_pkey` 🔒 UNIQUE: `btree (id)`
- `tier_feature_usage_shop_id_feature_key_key` 🔒 UNIQUE: `btree (shop_id, feature_key)`

---

### tier_upgrade_history

> 10 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('tier_upgrade_history_id_seq')` | 🔑 PK |  |
| `shop_id` | `uuid` | ❌ |  | 🔗 FK | → `shops.id` |
| `from_plan_id` | `integer` | ✅ |  | 🔗 FK | → `subscription_plans.id` |
| `to_plan_id` | `integer` | ❌ |  | 🔗 FK | → `subscription_plans.id` |
| `change_type` | `varchar(20)` | ❌ |  |  |  |
| `prorate_amount` | `numeric(10,2)` | ✅ |  |  |  |
| `effective_date` | `date` | ❌ |  |  |  |
| `reason` | `text` | ✅ |  |  |  |
| `initiated_by` | `varchar(20)` | ✅ | `SHOP` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `tier_upgrade_history_from_plan_id_fkey`: `from_plan_id` → `subscription_plans(id)`
- `tier_upgrade_history_shop_id_fkey`: `shop_id` → `shops(id)` ON DELETE CASCADE
- `tier_upgrade_history_to_plan_id_fkey`: `to_plan_id` → `subscription_plans(id)`

**Check Constraints:**

- `tier_upgrade_history_change_type_check`: `((change_type)::text = ANY ((ARRAY['UPGRADE'::character varying, 'DOWNGRADE'::character varying, 'INITIAL'::character varying, 'RENEWAL'::character varying, 'TRIAL_START'::character varying, 'TRIAL_END'::character varying])::text[]))`
- `tier_upgrade_history_initiated_by_check`: `((initiated_by)::text = ANY ((ARRAY['SHOP'::character varying, 'ADMIN'::character varying, 'SYSTEM'::character varying])::text[]))`

**Indexes:**

- `idx_tier_upgrade_history_date`: `btree (effective_date)`
- `idx_tier_upgrade_history_shop`: `btree (shop_id)`
- `tier_upgrade_history_pkey` 🔒 UNIQUE: `btree (id)`

---

### transaction_logs

> 13 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('transaction_logs_id_seq')` | 🔑 PK |  |
| `entity_type` | `varchar(15)` | ❌ |  |  |  |
| `entity_id` | `uuid` | ❌ |  |  |  |
| `action` | `varchar(50)` | ❌ |  |  |  |
| `old_status` | `varchar(50)` | ✅ |  |  |  |
| `new_status` | `varchar(50)` | ✅ |  |  |  |
| `old_amount` | `numeric(12,2)` | ✅ |  |  |  |
| `new_amount` | `numeric(12,2)` | ✅ |  |  |  |
| `changed_by_type` | `varchar(10)` | ❌ |  |  |  |
| `changed_by_id` | `uuid` | ✅ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `description` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Check Constraints:**

- `transaction_logs_changed_by_type_check`: `((changed_by_type)::text = ANY ((ARRAY['USER'::character varying, 'SHOP'::character varying, 'BANK'::character varying, 'ADMIN'::character varying, 'SYSTEM'::character varying])::text[]))`
- `transaction_logs_entity_type_check`: `((entity_type)::text = ANY ((ARRAY['DUE'::character varying, 'PAYMENT'::character varying, 'LOAN'::character varying, 'SETTLEMENT'::character varying])::text[]))`

**Indexes:**

- `idx_transaction_logs_entity`: `btree (entity_type, entity_id)`
- `transaction_logs_pkey` 🔒 UNIQUE: `btree (id)`

---

### user_audit_log

> 12 columns · ~8 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `bigint` | ❌ | `nextval('user_audit_log_id_seq')` | 🔑 PK |  |
| `operation` | `varchar(10)` | ❌ |  |  |  |
| `user_id` | `uuid` | ✅ |  |  |  |
| `user_email` | `varchar(255)` | ✅ |  |  |  |
| `user_phone` | `varchar(15)` | ✅ |  |  |  |
| `user_status` | `varchar(30)` | ✅ |  |  |  |
| `old_data` | `jsonb` | ✅ |  |  |  |
| `new_data` | `jsonb` | ✅ |  |  |  |
| `changed_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `changed_by` | `text` | ✅ | `CURRENT_USER` |  |  |
| `client_ip` | `inet` | ✅ |  |  |  |
| `application_name` | `text` | ✅ | `current_setting('application_name', true)` |  |  |

**Check Constraints:**

- `user_audit_log_operation_check`: `((operation)::text = ANY ((ARRAY['INSERT'::character varying, 'UPDATE'::character varying, 'DELETE'::character varying])::text[]))`

**Indexes:**

- `idx_user_audit_log_changed_at`: `btree (changed_at)`
- `idx_user_audit_log_operation`: `btree (operation)`
- `idx_user_audit_log_user_id`: `btree (user_id)`
- `user_audit_log_pkey` 🔒 UNIQUE: `btree (id)`

---

### user_bank_accounts

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('user_bank_accounts_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `account_type` | `varchar(10)` | ❌ |  |  |  |
| `account_holder_name` | `varchar(100)` | ❌ |  |  |  |
| `account_number` | `varchar(50)` | ❌ |  |  |  |
| `bank_name` | `varchar(100)` | ✅ |  |  |  |
| `branch_name` | `varchar(100)` | ✅ |  |  |  |
| `routing_number` | `varchar(9)` | ✅ |  |  |  |
| `is_primary` | `boolean` | ✅ | `false` |  |  |
| `is_verified` | `boolean` | ✅ | `false` |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `user_bank_accounts_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `user_bank_accounts_user_id_account_type_account_number_key`: (user_id, account_type, account_number)

**Check Constraints:**

- `user_bank_accounts_account_type_check`: `((account_type)::text = ANY ((ARRAY['BANK'::character varying, 'BKASH'::character varying, 'NAGAD'::character varying, 'ROCKET'::character varying])::text[]))`

**Indexes:**

- `user_bank_accounts_pkey` 🔒 UNIQUE: `btree (id)`
- `user_bank_accounts_user_id_account_type_account_number_key` 🔒 UNIQUE: `btree (user_id, account_type, account_number)`

---

### user_credit_factors

> 8 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('user_credit_factors_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `factor_id` | `integer` | ❌ |  | 🔗 FK | → `credit_score_factors.id` |
| `factor_score` | `numeric(5,2)` | ❌ |  |  |  |
| `weighted_score` | `numeric(5,2)` | ❌ |  |  |  |
| `raw_value` | `numeric(12,2)` | ✅ |  |  |  |
| `calculated_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `user_credit_factors_factor_id_fkey`: `factor_id` → `credit_score_factors(id)`
- `user_credit_factors_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Indexes:**

- `user_credit_factors_pkey` 🔒 UNIQUE: `btree (id)`

---

### user_devices

> 14 columns · ~0 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('user_devices_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `device_name` | `varchar(100)` | ❌ |  |  |  |
| `device_type` | `varchar(10)` | ❌ |  |  |  |
| `device_os` | `varchar(50)` | ✅ |  |  |  |
| `device_token` | `varchar(255)` | ✅ |  |  |  |
| `push_token` | `varchar(255)` | ✅ |  |  |  |
| `browser` | `varchar(50)` | ✅ |  |  |  |
| `ip_address` | `inet` | ✅ |  |  |  |
| `is_trusted` | `boolean` | ✅ | `false` |  |  |
| `last_active_at` | `timestamp with time zone` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `user_devices_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Check Constraints:**

- `user_devices_device_type_check`: `((device_type)::text = ANY ((ARRAY['MOBILE'::character varying, 'TABLET'::character varying, 'DESKTOP'::character varying, 'OTHER'::character varying])::text[]))`

**Indexes:**

- `user_devices_pkey` 🔒 UNIQUE: `btree (id)`

---

### user_documents

> 11 columns · ~6 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('user_documents_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `document_type` | `varchar(15)` | ❌ |  |  |  |
| `file_path` | `varchar(255)` | ❌ |  |  |  |
| `file_size` | `integer` | ❌ |  |  |  |
| `mime_type` | `varchar(50)` | ❌ |  |  |  |
| `verification_status` | `varchar(15)` | ✅ | `PENDING` |  |  |
| `verified_by` | `uuid` | ✅ |  |  |  |
| `verified_at` | `timestamp with time zone` | ✅ |  |  |  |
| `rejection_reason` | `text` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `user_documents_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Check Constraints:**

- `user_documents_document_type_check`: `((document_type)::text = ANY ((ARRAY['NID_FRONT'::character varying, 'NID_BACK'::character varying, 'PROFILE_PHOTO'::character varying])::text[]))`
- `user_documents_verification_status_check`: `((verification_status)::text = ANY ((ARRAY['PENDING'::character varying, 'VERIFIED'::character varying, 'REJECTED'::character varying])::text[]))`

**Indexes:**

- `user_documents_pkey` 🔒 UNIQUE: `btree (id)`

---

### user_preferences

> 16 columns · ~2 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `integer` | ❌ | `nextval('user_preferences_id_seq')` | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `language` | `varchar(5)` | ✅ | `bn` |  |  |
| `currency` | `char(3)` | ✅ | `BDT` |  |  |
| `notification_email` | `boolean` | ✅ | `true` |  |  |
| `notification_sms` | `boolean` | ✅ | `false` |  |  |
| `notification_push` | `boolean` | ✅ | `true` |  |  |
| `notification_due_reminder` | `boolean` | ✅ | `true` |  |  |
| `notification_payment_confirm` | `boolean` | ✅ | `true` |  |  |
| `notification_score_update` | `boolean` | ✅ | `true` |  |  |
| `notification_loan_updates` | `boolean` | ✅ | `true` |  |  |
| `notification_promotional` | `boolean` | ✅ | `false` |  |  |
| `dark_mode` | `boolean` | ✅ | `false` |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `blocked_chats` | `jsonb` | ✅ | `[]` |  |  |

**Foreign Keys:**

- `user_preferences_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Unique Constraints:**

- `user_preferences_user_id_key`: (user_id)

**Indexes:**

- `user_preferences_pkey` 🔒 UNIQUE: `btree (id)`
- `user_preferences_user_id_key` 🔒 UNIQUE: `btree (user_id)`

---

### user_sessions

> 10 columns · ~13 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `varchar(255)` | ❌ |  | 🔑 PK |  |
| `user_id` | `uuid` | ❌ |  | 🔗 FK | → `users.id` |
| `device_info` | `text` | ✅ |  |  |  |
| `ip_address` | `inet` | ❌ |  |  |  |
| `user_agent` | `text` | ✅ |  |  |  |
| `is_active` | `boolean` | ✅ | `true` |  |  |
| `remember_me` | `boolean` | ✅ | `false` |  |  |
| `expires_at` | `timestamp with time zone` | ❌ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `last_activity` | `timestamp with time zone` | ✅ | `now()` |  |  |

**Foreign Keys:**

- `user_sessions_user_id_fkey`: `user_id` → `users(id)` ON DELETE CASCADE

**Indexes:**

- `idx_user_sessions_user`: `btree (user_id)`
- `user_sessions_pkey` 🔒 UNIQUE: `btree (id)`

---

### users

> 29 columns · ~3 rows

| Column | Type | Nullable | Default | Key | References |
|--------|------|:--------:|---------|:---:|------------|
| `id` | `uuid` | ❌ | `gen_random_uuid()` | 🔑 PK |  |
| `username` | `varchar(50)` | ❌ |  |  |  |
| `email` | `varchar(100)` | ❌ |  |  |  |
| `password_hash` | `varchar(255)` | ❌ |  |  |  |
| `phone` | `varchar(15)` | ❌ |  |  |  |
| `first_name` | `varchar(50)` | ❌ |  |  |  |
| `last_name` | `varchar(50)` | ❌ |  |  |  |
| `gender` | `varchar(10)` | ❌ |  |  |  |
| `date_of_birth` | `date` | ❌ |  |  |  |
| `present_address_id` | `integer` | ✅ |  | 🔗 FK | → `addresses.id` |
| `permanent_address_id` | `integer` | ✅ |  | 🔗 FK | → `addresses.id` |
| `nid_number` | `varchar(17)` | ❌ |  |  |  |
| `profile_photo` | `varchar(255)` | ✅ |  |  |  |
| `qr_code` | `varchar(255)` | ✅ |  |  |  |
| `status` | `varchar(20)` | ✅ | `PENDING_VERIFICATION` |  |  |
| `referral_code` | `varchar(20)` | ✅ |  |  |  |
| `referred_by` | `uuid` | ✅ |  | 🔗 FK | → `users.id` |
| `email_verified` | `boolean` | ✅ | `false` |  |  |
| `phone_verified` | `boolean` | ✅ | `false` |  |  |
| `nid_verified` | `boolean` | ✅ | `false` |  |  |
| `failed_login_attempts` | `integer` | ✅ | `0` |  |  |
| `lockout_until` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login` | `timestamp with time zone` | ✅ |  |  |  |
| `last_login_ip` | `inet` | ✅ |  |  |  |
| `deleted_at` | `timestamp with time zone` | ✅ |  |  |  |
| `created_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `updated_at` | `timestamp with time zone` | ✅ | `now()` |  |  |
| `cover_photo` | `varchar(255)` | ✅ |  |  |  |
| `terms_accepted` | `boolean` | ✅ | `false` |  |  |

**Foreign Keys:**

- `users_permanent_address_id_fkey`: `permanent_address_id` → `addresses(id)`
- `users_present_address_id_fkey`: `present_address_id` → `addresses(id)`
- `users_referred_by_fkey`: `referred_by` → `users(id)`

**Unique Constraints:**

- `users_email_key`: (email)
- `users_nid_number_key`: (nid_number)
- `users_phone_key`: (phone)
- `users_qr_code_key`: (qr_code)
- `users_referral_code_key`: (referral_code)
- `users_username_key`: (username)

**Check Constraints:**

- `users_gender_check`: `((gender)::text = ANY ((ARRAY['MALE'::character varying, 'FEMALE'::character varying, 'OTHER'::character varying])::text[]))`
- `users_status_check`: `((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'PENDING_VERIFICATION'::character varying, 'SUSPENDED'::character varying, 'BANNED'::character varying, 'DEACTIVATED'::character varying])::text[]))`

**Indexes:**

- `idx_users_email`: `btree (email)`
- `idx_users_nid`: `btree (nid_number)`
- `idx_users_phone`: `btree (phone)`
- `idx_users_referral_code`: `btree (referral_code)`
- `idx_users_status`: `btree (status)`
- `idx_users_username`: `btree (username)`
- `users_email_key` 🔒 UNIQUE: `btree (email)`
- `users_nid_number_key` 🔒 UNIQUE: `btree (nid_number)`
- `users_phone_key` 🔒 UNIQUE: `btree (phone)`
- `users_pkey` 🔒 UNIQUE: `btree (id)`
- `users_qr_code_key` 🔒 UNIQUE: `btree (qr_code)`
- `users_referral_code_key` 🔒 UNIQUE: `btree (referral_code)`
- `users_username_key` 🔒 UNIQUE: `btree (username)`

---

## ⚡ Triggers

| Trigger | Table | Event | Action |
|---------|-------|-------|--------|
| `trigger_addresses_updated` | `addresses` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_admins_updated` | `admins` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_announcements_updated` | `announcements` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_bank_settings_updated` | `bank_settings` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_banks_updated` | `banks` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_blacklist_updated` | `blacklist` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_commission_rates_updated` | `commission_rates` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_conversations_updated` | `conversations` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_credit_score_factors_updated` | `credit_score_factors` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_credit_scores_updated` | `credit_scores` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_credit_tier_benefits_updated` | `credit_tier_benefits` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_disputes_updated` | `disputes` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_dues_updated` | `dues` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_emi_schedules_updated` | `emi_schedules` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_faqs_updated` | `faqs` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_feature_flags_updated` | `feature_flags` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `update_feedback_timestamp` | `feedback` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_inventory_updated` | `inventory` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_late_fee_rules_updated` | `late_fee_rules` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_loan_applications_updated` | `loan_applications` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_loan_products_updated` | `loan_products` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_loan_repayments_updated` | `loan_repayments` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_loans_updated` | `loans` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_notification_templates_updated` | `notification_templates` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_payments_updated` | `payments` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_pos_sales_updated` | `pos_sales` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_product_categories_updated` | `product_categories` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_products_updated` | `products` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_reviews_updated` | `reviews` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_scheduled_jobs_updated` | `scheduled_jobs` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shop_bank_accounts_updated` | `shop_bank_accounts` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shop_customers_updated` | `shop_customers` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shop_settings_updated` | `shop_settings` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shop_subscriptions_updated` | `shop_subscriptions` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shop_working_hours_updated` | `shop_working_hours` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_shops_updated` | `shops` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `update_subscription_payments_timestamp` | `subscription_payments` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_support_tickets_updated` | `support_tickets` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_system_settings_updated` | `system_settings` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `update_tier_feature_usage_timestamp` | `tier_feature_usage` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_user_bank_accounts_updated` | `user_bank_accounts` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_user_devices_updated` | `user_devices` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_user_preferences_updated` | `user_preferences` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |
| `trigger_audit_users` | `users` | INSERT | `EXECUTE FUNCTION audit_user_changes()` |
| `trigger_audit_users` | `users` | DELETE | `EXECUTE FUNCTION audit_user_changes()` |
| `trigger_audit_users` | `users` | UPDATE | `EXECUTE FUNCTION audit_user_changes()` |
| `trigger_users_updated` | `users` | UPDATE | `EXECUTE FUNCTION update_timestamp()` |

---

## 📇 All Indexes

| Table | Index Name | Definition |
|-------|-----------|------------|
| `account_managers` | `account_managers_email_key` | `CREATE UNIQUE INDEX account_managers_email_key ON public.account_managers USING btree (email)` |
| `account_managers` | `account_managers_pkey` | `CREATE UNIQUE INDEX account_managers_pkey ON public.account_managers USING btree (id)` |
| `account_managers` | `idx_account_managers_active` | `CREATE INDEX idx_account_managers_active ON public.account_managers USING btree (is_active)` |
| `addresses` | `addresses_pkey` | `CREATE UNIQUE INDEX addresses_pkey ON public.addresses USING btree (id)` |
| `addresses` | `idx_addresses_district` | `CREATE INDEX idx_addresses_district ON public.addresses USING btree (district)` |
| `addresses` | `idx_addresses_division` | `CREATE INDEX idx_addresses_division ON public.addresses USING btree (division)` |
| `addresses` | `idx_addresses_thana` | `CREATE INDEX idx_addresses_thana ON public.addresses USING btree (thana)` |
| `admin_audit_logs` | `admin_audit_logs_pkey` | `CREATE UNIQUE INDEX admin_audit_logs_pkey ON public.admin_audit_logs USING btree (id)` |
| `admin_sessions` | `admin_sessions_pkey` | `CREATE UNIQUE INDEX admin_sessions_pkey ON public.admin_sessions USING btree (id)` |
| `admin_sessions` | `idx_admin_sessions_admin` | `CREATE INDEX idx_admin_sessions_admin ON public.admin_sessions USING btree (admin_id)` |
| `admins` | `admins_email_key` | `CREATE UNIQUE INDEX admins_email_key ON public.admins USING btree (email)` |
| `admins` | `admins_pkey` | `CREATE UNIQUE INDEX admins_pkey ON public.admins USING btree (id)` |
| `admins` | `admins_username_key` | `CREATE UNIQUE INDEX admins_username_key ON public.admins USING btree (username)` |
| `announcements` | `announcements_pkey` | `CREATE UNIQUE INDEX announcements_pkey ON public.announcements USING btree (id)` |
| `api_keys` | `api_keys_api_key_key` | `CREATE UNIQUE INDEX api_keys_api_key_key ON public.api_keys USING btree (api_key)` |
| `api_keys` | `api_keys_pkey` | `CREATE UNIQUE INDEX api_keys_pkey ON public.api_keys USING btree (id)` |
| `api_request_logs` | `api_request_logs_pkey` | `CREATE UNIQUE INDEX api_request_logs_pkey ON public.api_request_logs USING btree (id)` |
| `app_versions` | `app_versions_pkey` | `CREATE UNIQUE INDEX app_versions_pkey ON public.app_versions USING btree (id)` |
| `audit_trails` | `audit_trails_pkey` | `CREATE UNIQUE INDEX audit_trails_pkey ON public.audit_trails USING btree (id)` |
| `audit_trails` | `idx_audit_trails_actor` | `CREATE INDEX idx_audit_trails_actor ON public.audit_trails USING btree (actor_type, actor_id)` |
| `audit_trails` | `idx_audit_trails_entity` | `CREATE INDEX idx_audit_trails_entity ON public.audit_trails USING btree (entity_type, entity_id)` |
| `bank_commissions` | `bank_commissions_pkey` | `CREATE UNIQUE INDEX bank_commissions_pkey ON public.bank_commissions USING btree (id)` |
| `bank_sessions` | `bank_sessions_pkey` | `CREATE UNIQUE INDEX bank_sessions_pkey ON public.bank_sessions USING btree (id)` |
| `bank_sessions` | `idx_bank_sessions_bank` | `CREATE INDEX idx_bank_sessions_bank ON public.bank_sessions USING btree (bank_id)` |
| `bank_settings` | `bank_settings_bank_id_key` | `CREATE UNIQUE INDEX bank_settings_bank_id_key ON public.bank_settings USING btree (bank_id)` |
| `bank_settings` | `bank_settings_pkey` | `CREATE UNIQUE INDEX bank_settings_pkey ON public.bank_settings USING btree (id)` |
| `banks` | `banks_bank_email_key` | `CREATE UNIQUE INDEX banks_bank_email_key ON public.banks USING btree (bank_email)` |
| `banks` | `banks_bank_name_key` | `CREATE UNIQUE INDEX banks_bank_name_key ON public.banks USING btree (bank_name)` |
| `banks` | `banks_pkey` | `CREATE UNIQUE INDEX banks_pkey ON public.banks USING btree (id)` |
| `blacklist` | `blacklist_pkey` | `CREATE UNIQUE INDEX blacklist_pkey ON public.blacklist USING btree (id)` |
| `blacklist` | `idx_blacklist_entity` | `CREATE INDEX idx_blacklist_entity ON public.blacklist USING btree (entity_type, entity_value)` |
| `block_lists` | `block_lists_blocker_type_blocker_id_blocked_type_blocked_id_key` | `CREATE UNIQUE INDEX block_lists_blocker_type_blocker_id_blocked_type_blocked_id_key ON public.block_lists USING btree (blocker_type, blocker_id, blocked_type, blocked_id)` |
| `block_lists` | `block_lists_pkey` | `CREATE UNIQUE INDEX block_lists_pkey ON public.block_lists USING btree (id)` |
| `block_lists` | `idx_block_lists_blocked` | `CREATE INDEX idx_block_lists_blocked ON public.block_lists USING btree (blocked_type, blocked_id)` |
| `block_lists` | `idx_block_lists_blocker` | `CREATE INDEX idx_block_lists_blocker ON public.block_lists USING btree (blocker_type, blocker_id)` |
| `block_lists` | `idx_block_lists_created` | `CREATE INDEX idx_block_lists_created ON public.block_lists USING btree (created_at DESC)` |
| `commission_rates` | `commission_rates_pkey` | `CREATE UNIQUE INDEX commission_rates_pkey ON public.commission_rates USING btree (id)` |
| `conversations` | `conversations_pkey` | `CREATE UNIQUE INDEX conversations_pkey ON public.conversations USING btree (id)` |
| `conversations` | `idx_conversations_active` | `CREATE INDEX idx_conversations_active ON public.conversations USING btree (is_active) WHERE (is_active = true)` |
| `conversations` | `idx_conversations_p1` | `CREATE INDEX idx_conversations_p1 ON public.conversations USING btree (participant1_type, participant1_id)` |
| `conversations` | `idx_conversations_p2` | `CREATE INDEX idx_conversations_p2 ON public.conversations USING btree (participant2_type, participant2_id)` |
| `conversations` | `idx_conversations_participant1` | `CREATE INDEX idx_conversations_participant1 ON public.conversations USING btree (participant1_type, participant1_id, created_at DESC)` |
| `conversations` | `idx_conversations_participant2` | `CREATE INDEX idx_conversations_participant2 ON public.conversations USING btree (participant2_type, participant2_id, created_at DESC)` |
| `conversations` | `idx_conversations_participants` | `CREATE UNIQUE INDEX idx_conversations_participants ON public.conversations USING btree (participant1_type, participant1_id, participant2_type, participant2_id)` |
| `coupon_usages` | `coupon_usages_pkey` | `CREATE UNIQUE INDEX coupon_usages_pkey ON public.coupon_usages USING btree (id)` |
| `coupons` | `coupons_pkey` | `CREATE UNIQUE INDEX coupons_pkey ON public.coupons USING btree (id)` |
| `coupons` | `coupons_shop_id_coupon_code_key` | `CREATE UNIQUE INDEX coupons_shop_id_coupon_code_key ON public.coupons USING btree (shop_id, coupon_code)` |
| `credit_score_config` | `credit_score_config_config_key_key` | `CREATE UNIQUE INDEX credit_score_config_config_key_key ON public.credit_score_config USING btree (config_key)` |
| `credit_score_config` | `credit_score_config_pkey` | `CREATE UNIQUE INDEX credit_score_config_pkey ON public.credit_score_config USING btree (id)` |
| `credit_score_config` | `idx_credit_score_config_key` | `CREATE INDEX idx_credit_score_config_key ON public.credit_score_config USING btree (config_key)` |
| `credit_score_config_history` | `credit_score_config_history_pkey` | `CREATE UNIQUE INDEX credit_score_config_history_pkey ON public.credit_score_config_history USING btree (id)` |
| `credit_score_config_history` | `idx_credit_score_config_history_changed_at` | `CREATE INDEX idx_credit_score_config_history_changed_at ON public.credit_score_config_history USING btree (changed_at)` |
| `credit_score_config_history` | `idx_credit_score_config_history_changed_by` | `CREATE INDEX idx_credit_score_config_history_changed_by ON public.credit_score_config_history USING btree (changed_by)` |
| `credit_score_config_history` | `idx_credit_score_config_history_config_id` | `CREATE INDEX idx_credit_score_config_history_config_id ON public.credit_score_config_history USING btree (config_id)` |
| `credit_score_disputes` | `credit_score_disputes_pkey` | `CREATE UNIQUE INDEX credit_score_disputes_pkey ON public.credit_score_disputes USING btree (id)` |
| `credit_score_disputes` | `idx_credit_score_disputes_created_at` | `CREATE INDEX idx_credit_score_disputes_created_at ON public.credit_score_disputes USING btree (created_at)` |
| `credit_score_disputes` | `idx_credit_score_disputes_resolved_by` | `CREATE INDEX idx_credit_score_disputes_resolved_by ON public.credit_score_disputes USING btree (resolved_by)` |
| `credit_score_disputes` | `idx_credit_score_disputes_status` | `CREATE INDEX idx_credit_score_disputes_status ON public.credit_score_disputes USING btree (status)` |
| `credit_score_disputes` | `idx_credit_score_disputes_user_id` | `CREATE INDEX idx_credit_score_disputes_user_id ON public.credit_score_disputes USING btree (user_id)` |
| `credit_score_factors` | `credit_score_factors_factor_code_key` | `CREATE UNIQUE INDEX credit_score_factors_factor_code_key ON public.credit_score_factors USING btree (factor_code)` |
| `credit_score_factors` | `credit_score_factors_factor_name_key` | `CREATE UNIQUE INDEX credit_score_factors_factor_name_key ON public.credit_score_factors USING btree (factor_name)` |
| `credit_score_factors` | `credit_score_factors_pkey` | `CREATE UNIQUE INDEX credit_score_factors_pkey ON public.credit_score_factors USING btree (id)` |
| `credit_score_history` | `credit_score_history_pkey` | `CREATE UNIQUE INDEX credit_score_history_pkey ON public.credit_score_history USING btree (id)` |
| `credit_score_history` | `idx_credit_score_history_user` | `CREATE INDEX idx_credit_score_history_user ON public.credit_score_history USING btree (user_id)` |
| `credit_scores` | `credit_scores_pkey` | `CREATE UNIQUE INDEX credit_scores_pkey ON public.credit_scores USING btree (id)` |
| `credit_scores` | `credit_scores_user_id_key` | `CREATE UNIQUE INDEX credit_scores_user_id_key ON public.credit_scores USING btree (user_id)` |
| `credit_scores` | `idx_credit_scores_user` | `CREATE INDEX idx_credit_scores_user ON public.credit_scores USING btree (user_id)` |
| `credit_tier_benefits` | `credit_tier_benefits_pkey` | `CREATE UNIQUE INDEX credit_tier_benefits_pkey ON public.credit_tier_benefits USING btree (id)` |
| `credit_tier_benefits` | `credit_tier_benefits_tier_name_key` | `CREATE UNIQUE INDEX credit_tier_benefits_tier_name_key ON public.credit_tier_benefits USING btree (tier_name)` |
| `currency_rates` | `currency_rates_pkey` | `CREATE UNIQUE INDEX currency_rates_pkey ON public.currency_rates USING btree (id)` |
| `custom_report_history` | `custom_report_history_pkey` | `CREATE UNIQUE INDEX custom_report_history_pkey ON public.custom_report_history USING btree (id)` |
| `custom_report_history` | `idx_custom_report_history_date` | `CREATE INDEX idx_custom_report_history_date ON public.custom_report_history USING btree (generated_at)` |
| `custom_report_history` | `idx_custom_report_history_shop` | `CREATE INDEX idx_custom_report_history_shop ON public.custom_report_history USING btree (shop_id)` |
| `custom_report_history` | `idx_custom_report_history_template` | `CREATE INDEX idx_custom_report_history_template ON public.custom_report_history USING btree (template_id)` |
| `custom_report_templates` | `custom_report_templates_pkey` | `CREATE UNIQUE INDEX custom_report_templates_pkey ON public.custom_report_templates USING btree (id)` |
| `custom_report_templates` | `idx_custom_report_templates_active` | `CREATE INDEX idx_custom_report_templates_active ON public.custom_report_templates USING btree (shop_id, is_active)` |
| `custom_report_templates` | `idx_custom_report_templates_shop` | `CREATE INDEX idx_custom_report_templates_shop ON public.custom_report_templates USING btree (shop_id)` |
| `dispute_messages` | `dispute_messages_pkey` | `CREATE UNIQUE INDEX dispute_messages_pkey ON public.dispute_messages USING btree (id)` |
| `disputes` | `disputes_dispute_code_key` | `CREATE UNIQUE INDEX disputes_dispute_code_key ON public.disputes USING btree (dispute_code)` |
| `disputes` | `disputes_pkey` | `CREATE UNIQUE INDEX disputes_pkey ON public.disputes USING btree (id)` |
| `disputes` | `idx_disputes_filed_by` | `CREATE INDEX idx_disputes_filed_by ON public.disputes USING btree (filed_by_type, filed_by_id)` |
| `disputes` | `idx_disputes_status` | `CREATE INDEX idx_disputes_status ON public.disputes USING btree (status)` |
| `due_items` | `due_items_pkey` | `CREATE UNIQUE INDEX due_items_pkey ON public.due_items USING btree (id)` |
| `dues` | `dues_due_code_key` | `CREATE UNIQUE INDEX dues_due_code_key ON public.dues USING btree (due_code)` |
| `dues` | `dues_pkey` | `CREATE UNIQUE INDEX dues_pkey ON public.dues USING btree (id)` |
| `dues` | `idx_dues_code` | `CREATE INDEX idx_dues_code ON public.dues USING btree (due_code)` |
| `dues` | `idx_dues_date` | `CREATE INDEX idx_dues_date ON public.dues USING btree (due_date)` |
| `dues` | `idx_dues_shop` | `CREATE INDEX idx_dues_shop ON public.dues USING btree (shop_id)` |
| `dues` | `idx_dues_status` | `CREATE INDEX idx_dues_status ON public.dues USING btree (status)` |
| `dues` | `idx_dues_user` | `CREATE INDEX idx_dues_user ON public.dues USING btree (user_id)` |
| `early_access_features` | `early_access_features_key_key` | `CREATE UNIQUE INDEX early_access_features_key_key ON public.early_access_features USING btree (key)` |
| `early_access_features` | `early_access_features_pkey` | `CREATE UNIQUE INDEX early_access_features_pkey ON public.early_access_features USING btree (id)` |
| `early_access_features` | `idx_early_access_features_active` | `CREATE INDEX idx_early_access_features_active ON public.early_access_features USING btree (is_active, enterprise_only)` |
| `early_access_features` | `idx_early_access_features_key` | `CREATE INDEX idx_early_access_features_key ON public.early_access_features USING btree (key)` |
| `emi_schedules` | `emi_schedules_pkey` | `CREATE UNIQUE INDEX emi_schedules_pkey ON public.emi_schedules USING btree (id)` |
| `faqs` | `faqs_pkey` | `CREATE UNIQUE INDEX faqs_pkey ON public.faqs USING btree (id)` |
| `feature_flags` | `feature_flags_flag_name_key` | `CREATE UNIQUE INDEX feature_flags_flag_name_key ON public.feature_flags USING btree (flag_name)` |
| `feature_flags` | `feature_flags_pkey` | `CREATE UNIQUE INDEX feature_flags_pkey ON public.feature_flags USING btree (id)` |
| `feedback` | `feedback_pkey` | `CREATE UNIQUE INDEX feedback_pkey ON public.feedback USING btree (id)` |
| `feedback` | `idx_feedback_category` | `CREATE INDEX idx_feedback_category ON public.feedback USING btree (category)` |
| `feedback` | `idx_feedback_created` | `CREATE INDEX idx_feedback_created ON public.feedback USING btree (created_at DESC)` |
| `feedback` | `idx_feedback_rating` | `CREATE INDEX idx_feedback_rating ON public.feedback USING btree (rating)` |
| `feedback` | `idx_feedback_status` | `CREATE INDEX idx_feedback_status ON public.feedback USING btree (status)` |
| `feedback` | `idx_feedback_submitter` | `CREATE INDEX idx_feedback_submitter ON public.feedback USING btree (submitter_type, submitter_id)` |
| `generated_reports` | `generated_reports_pkey` | `CREATE UNIQUE INDEX generated_reports_pkey ON public.generated_reports USING btree (id)` |
| `industry_benchmarks` | `idx_industry_benchmarks_category` | `CREATE INDEX idx_industry_benchmarks_category ON public.industry_benchmarks USING btree (business_category)` |
| `industry_benchmarks` | `idx_industry_benchmarks_district` | `CREATE INDEX idx_industry_benchmarks_district ON public.industry_benchmarks USING btree (district)` |
| `industry_benchmarks` | `idx_industry_benchmarks_period` | `CREATE INDEX idx_industry_benchmarks_period ON public.industry_benchmarks USING btree (period_start, period_end)` |
| `industry_benchmarks` | `industry_benchmarks_business_category_district_period_start_key` | `CREATE UNIQUE INDEX industry_benchmarks_business_category_district_period_start_key ON public.industry_benchmarks USING btree (business_category, district, period_start, period_end)` |
| `industry_benchmarks` | `industry_benchmarks_pkey` | `CREATE UNIQUE INDEX industry_benchmarks_pkey ON public.industry_benchmarks USING btree (id)` |
| `inventory` | `idx_inventory_shop_product` | `CREATE INDEX idx_inventory_shop_product ON public.inventory USING btree (shop_id, product_id)` |
| `inventory` | `inventory_pkey` | `CREATE UNIQUE INDEX inventory_pkey ON public.inventory USING btree (id)` |
| `inventory` | `inventory_shop_id_product_id_variant_id_key` | `CREATE UNIQUE INDEX inventory_shop_id_product_id_variant_id_key ON public.inventory USING btree (shop_id, product_id, variant_id)` |
| `inventory_movements` | `inventory_movements_pkey` | `CREATE UNIQUE INDEX inventory_movements_pkey ON public.inventory_movements USING btree (id)` |
| `late_fee_rules` | `late_fee_rules_pkey` | `CREATE UNIQUE INDEX late_fee_rules_pkey ON public.late_fee_rules USING btree (id)` |
| `loan_application_documents` | `loan_application_documents_pkey` | `CREATE UNIQUE INDEX loan_application_documents_pkey ON public.loan_application_documents USING btree (id)` |
| `loan_applications` | `idx_loan_applications_status` | `CREATE INDEX idx_loan_applications_status ON public.loan_applications USING btree (status)` |
| `loan_applications` | `idx_loan_applications_user` | `CREATE INDEX idx_loan_applications_user ON public.loan_applications USING btree (user_id)` |
| `loan_applications` | `loan_applications_application_code_key` | `CREATE UNIQUE INDEX loan_applications_application_code_key ON public.loan_applications USING btree (application_code)` |
| `loan_applications` | `loan_applications_pkey` | `CREATE UNIQUE INDEX loan_applications_pkey ON public.loan_applications USING btree (id)` |
| `loan_disbursements` | `loan_disbursements_disbursement_code_key` | `CREATE UNIQUE INDEX loan_disbursements_disbursement_code_key ON public.loan_disbursements USING btree (disbursement_code)` |
| `loan_disbursements` | `loan_disbursements_pkey` | `CREATE UNIQUE INDEX loan_disbursements_pkey ON public.loan_disbursements USING btree (id)` |
| `loan_products` | `loan_products_pkey` | `CREATE UNIQUE INDEX loan_products_pkey ON public.loan_products USING btree (id)` |
| `loan_products` | `loan_products_product_code_key` | `CREATE UNIQUE INDEX loan_products_product_code_key ON public.loan_products USING btree (product_code)` |
| `loan_repayments` | `loan_repayments_pkey` | `CREATE UNIQUE INDEX loan_repayments_pkey ON public.loan_repayments USING btree (id)` |
| `loan_repayments` | `loan_repayments_repayment_code_key` | `CREATE UNIQUE INDEX loan_repayments_repayment_code_key ON public.loan_repayments USING btree (repayment_code)` |
| `loans` | `idx_loans_bank` | `CREATE INDEX idx_loans_bank ON public.loans USING btree (bank_id)` |
| `loans` | `idx_loans_status` | `CREATE INDEX idx_loans_status ON public.loans USING btree (status)` |
| `loans` | `idx_loans_user` | `CREATE INDEX idx_loans_user ON public.loans USING btree (user_id)` |
| `loans` | `loans_application_id_key` | `CREATE UNIQUE INDEX loans_application_id_key ON public.loans USING btree (application_id)` |
| `loans` | `loans_loan_code_key` | `CREATE UNIQUE INDEX loans_loan_code_key ON public.loans USING btree (loan_code)` |
| `loans` | `loans_pkey` | `CREATE UNIQUE INDEX loans_pkey ON public.loans USING btree (id)` |
| `login_attempts` | `idx_login_attempts_identifier` | `CREATE INDEX idx_login_attempts_identifier ON public.login_attempts USING btree (identifier)` |
| `login_attempts` | `idx_login_attempts_ip` | `CREATE INDEX idx_login_attempts_ip ON public.login_attempts USING btree (ip_address)` |
| `login_attempts` | `login_attempts_pkey` | `CREATE UNIQUE INDEX login_attempts_pkey ON public.login_attempts USING btree (id)` |
| `messages` | `idx_messages_conversation` | `CREATE INDEX idx_messages_conversation ON public.messages USING btree (conversation_id, created_at DESC)` |
| `messages` | `idx_messages_read_status` | `CREATE INDEX idx_messages_read_status ON public.messages USING btree (is_read, conversation_id) WHERE (is_read = false)` |
| `messages` | `idx_messages_sender` | `CREATE INDEX idx_messages_sender ON public.messages USING btree (sender_type, sender_id, created_at DESC)` |
| `messages` | `idx_messages_unread` | `CREATE INDEX idx_messages_unread ON public.messages USING btree (conversation_id, is_read) WHERE (is_read = false)` |
| `messages` | `messages_pkey` | `CREATE UNIQUE INDEX messages_pkey ON public.messages USING btree (id)` |
| `notification_queue` | `idx_notification_queue_scheduled` | `CREATE INDEX idx_notification_queue_scheduled ON public.notification_queue USING btree (scheduled_at)` |
| `notification_queue` | `idx_notification_queue_status` | `CREATE INDEX idx_notification_queue_status ON public.notification_queue USING btree (status)` |
| `notification_queue` | `notification_queue_pkey` | `CREATE UNIQUE INDEX notification_queue_pkey ON public.notification_queue USING btree (id)` |
| `notification_templates` | `notification_templates_pkey` | `CREATE UNIQUE INDEX notification_templates_pkey ON public.notification_templates USING btree (id)` |
| `notification_templates` | `notification_templates_template_code_key` | `CREATE UNIQUE INDEX notification_templates_template_code_key ON public.notification_templates USING btree (template_code)` |
| `notifications` | `idx_notifications_recipient` | `CREATE INDEX idx_notifications_recipient ON public.notifications USING btree (recipient_type, recipient_id)` |
| `notifications` | `notifications_pkey` | `CREATE UNIQUE INDEX notifications_pkey ON public.notifications USING btree (id)` |
| `otp_verifications` | `idx_otp_entity` | `CREATE INDEX idx_otp_entity ON public.otp_verifications USING btree (entity_type, entity_id)` |
| `otp_verifications` | `idx_otp_entity_purpose` | `CREATE INDEX idx_otp_entity_purpose ON public.otp_verifications USING btree (entity_type, entity_id, purpose)` |
| `otp_verifications` | `idx_otp_purpose` | `CREATE INDEX idx_otp_purpose ON public.otp_verifications USING btree (purpose)` |
| `otp_verifications` | `otp_verifications_pkey` | `CREATE UNIQUE INDEX otp_verifications_pkey ON public.otp_verifications USING btree (id)` |
| `password_resets` | `idx_password_resets_entity` | `CREATE INDEX idx_password_resets_entity ON public.password_resets USING btree (entity_type, entity_id)` |
| `password_resets` | `password_resets_pkey` | `CREATE UNIQUE INDEX password_resets_pkey ON public.password_resets USING btree (id)` |
| `password_resets` | `password_resets_token_key` | `CREATE UNIQUE INDEX password_resets_token_key ON public.password_resets USING btree (token)` |
| `payment_receipts` | `payment_receipts_pkey` | `CREATE UNIQUE INDEX payment_receipts_pkey ON public.payment_receipts USING btree (id)` |
| `payment_receipts` | `payment_receipts_receipt_number_key` | `CREATE UNIQUE INDEX payment_receipts_receipt_number_key ON public.payment_receipts USING btree (receipt_number)` |
| `payments` | `idx_payments_due` | `CREATE INDEX idx_payments_due ON public.payments USING btree (due_id)` |
| `payments` | `idx_payments_shop` | `CREATE INDEX idx_payments_shop ON public.payments USING btree (shop_id)` |
| `payments` | `idx_payments_status` | `CREATE INDEX idx_payments_status ON public.payments USING btree (status)` |
| `payments` | `idx_payments_user` | `CREATE INDEX idx_payments_user ON public.payments USING btree (user_id)` |
| `payments` | `payments_payment_code_key` | `CREATE UNIQUE INDEX payments_payment_code_key ON public.payments USING btree (payment_code)` |
| `payments` | `payments_pkey` | `CREATE UNIQUE INDEX payments_pkey ON public.payments USING btree (id)` |
| `platform_revenue` | `platform_revenue_pkey` | `CREATE UNIQUE INDEX platform_revenue_pkey ON public.platform_revenue USING btree (id)` |
| `pos_held_transactions` | `pos_held_transactions_pkey` | `CREATE UNIQUE INDEX pos_held_transactions_pkey ON public.pos_held_transactions USING btree (id)` |
| `pos_payments` | `pos_payments_pkey` | `CREATE UNIQUE INDEX pos_payments_pkey ON public.pos_payments USING btree (id)` |
| `pos_sale_items` | `pos_sale_items_pkey` | `CREATE UNIQUE INDEX pos_sale_items_pkey ON public.pos_sale_items USING btree (id)` |
| `pos_sales` | `idx_pos_sales_shop` | `CREATE INDEX idx_pos_sales_shop ON public.pos_sales USING btree (shop_id)` |
| `pos_sales` | `idx_pos_sales_user` | `CREATE INDEX idx_pos_sales_user ON public.pos_sales USING btree (user_id)` |
| `pos_sales` | `pos_sales_pkey` | `CREATE UNIQUE INDEX pos_sales_pkey ON public.pos_sales USING btree (id)` |
| `pos_sales` | `pos_sales_sale_code_key` | `CREATE UNIQUE INDEX pos_sales_sale_code_key ON public.pos_sales USING btree (sale_code)` |
| `product_categories` | `product_categories_pkey` | `CREATE UNIQUE INDEX product_categories_pkey ON public.product_categories USING btree (id)` |
| `product_images` | `product_images_pkey` | `CREATE UNIQUE INDEX product_images_pkey ON public.product_images USING btree (id)` |
| `product_variants` | `product_variants_pkey` | `CREATE UNIQUE INDEX product_variants_pkey ON public.product_variants USING btree (id)` |
| `products` | `idx_products_category` | `CREATE INDEX idx_products_category ON public.products USING btree (category_id)` |
| `products` | `idx_products_shop` | `CREATE INDEX idx_products_shop ON public.products USING btree (shop_id)` |
| `products` | `products_pkey` | `CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id)` |
| `products` | `products_shop_id_barcode_key` | `CREATE UNIQUE INDEX products_shop_id_barcode_key ON public.products USING btree (shop_id, barcode)` |
| `products` | `products_shop_id_sku_key` | `CREATE UNIQUE INDEX products_shop_id_sku_key ON public.products USING btree (shop_id, sku)` |
| `report_definitions` | `report_definitions_pkey` | `CREATE UNIQUE INDEX report_definitions_pkey ON public.report_definitions USING btree (id)` |
| `report_definitions` | `report_definitions_report_code_key` | `CREATE UNIQUE INDEX report_definitions_report_code_key ON public.report_definitions USING btree (report_code)` |
| `review_reports` | `review_reports_pkey` | `CREATE UNIQUE INDEX review_reports_pkey ON public.review_reports USING btree (id)` |
| `reviews` | `reviews_pkey` | `CREATE UNIQUE INDEX reviews_pkey ON public.reviews USING btree (id)` |
| `saved_shops` | `saved_shops_pkey` | `CREATE UNIQUE INDEX saved_shops_pkey ON public.saved_shops USING btree (id)` |
| `saved_shops` | `saved_shops_user_id_shop_id_key` | `CREATE UNIQUE INDEX saved_shops_user_id_shop_id_key ON public.saved_shops USING btree (user_id, shop_id)` |
| `scheduled_job_logs` | `scheduled_job_logs_pkey` | `CREATE UNIQUE INDEX scheduled_job_logs_pkey ON public.scheduled_job_logs USING btree (id)` |
| `scheduled_jobs` | `scheduled_jobs_job_name_key` | `CREATE UNIQUE INDEX scheduled_jobs_job_name_key ON public.scheduled_jobs USING btree (job_name)` |
| `scheduled_jobs` | `scheduled_jobs_pkey` | `CREATE UNIQUE INDEX scheduled_jobs_pkey ON public.scheduled_jobs USING btree (id)` |
| `schema_migrations` | `schema_migrations_filename_key` | `CREATE UNIQUE INDEX schema_migrations_filename_key ON public.schema_migrations USING btree (filename)` |
| `schema_migrations` | `schema_migrations_pkey` | `CREATE UNIQUE INDEX schema_migrations_pkey ON public.schema_migrations USING btree (id)` |
| `score_verification_logs` | `score_verification_logs_pkey` | `CREATE UNIQUE INDEX score_verification_logs_pkey ON public.score_verification_logs USING btree (id)` |
| `security_alerts` | `idx_security_alerts_entity` | `CREATE INDEX idx_security_alerts_entity ON public.security_alerts USING btree (entity_type, entity_id)` |
| `security_alerts` | `security_alerts_pkey` | `CREATE UNIQUE INDEX security_alerts_pkey ON public.security_alerts USING btree (id)` |
| `settlement_items` | `settlement_items_pkey` | `CREATE UNIQUE INDEX settlement_items_pkey ON public.settlement_items USING btree (id)` |
| `shop_account_manager` | `idx_shop_account_manager_manager` | `CREATE INDEX idx_shop_account_manager_manager ON public.shop_account_manager USING btree (manager_id)` |
| `shop_account_manager` | `idx_shop_account_manager_shop` | `CREATE INDEX idx_shop_account_manager_shop ON public.shop_account_manager USING btree (shop_id)` |
| `shop_account_manager` | `shop_account_manager_pkey` | `CREATE UNIQUE INDEX shop_account_manager_pkey ON public.shop_account_manager USING btree (id)` |
| `shop_account_manager` | `shop_account_manager_shop_id_key` | `CREATE UNIQUE INDEX shop_account_manager_shop_id_key ON public.shop_account_manager USING btree (shop_id)` |
| `shop_bank_accounts` | `shop_bank_accounts_pkey` | `CREATE UNIQUE INDEX shop_bank_accounts_pkey ON public.shop_bank_accounts USING btree (id)` |
| `shop_bank_accounts` | `shop_bank_accounts_shop_id_account_type_account_number_key` | `CREATE UNIQUE INDEX shop_bank_accounts_shop_id_account_type_account_number_key ON public.shop_bank_accounts USING btree (shop_id, account_type, account_number)` |
| `shop_customers` | `shop_customers_pkey` | `CREATE UNIQUE INDEX shop_customers_pkey ON public.shop_customers USING btree (id)` |
| `shop_customers` | `shop_customers_shop_id_user_id_key` | `CREATE UNIQUE INDEX shop_customers_shop_id_user_id_key ON public.shop_customers USING btree (shop_id, user_id)` |
| `shop_documents` | `shop_documents_pkey` | `CREATE UNIQUE INDEX shop_documents_pkey ON public.shop_documents USING btree (id)` |
| `shop_early_access` | `idx_shop_early_access_feature` | `CREATE INDEX idx_shop_early_access_feature ON public.shop_early_access USING btree (feature_id)` |
| `shop_early_access` | `idx_shop_early_access_shop` | `CREATE INDEX idx_shop_early_access_shop ON public.shop_early_access USING btree (shop_id)` |
| `shop_early_access` | `shop_early_access_pkey` | `CREATE UNIQUE INDEX shop_early_access_pkey ON public.shop_early_access USING btree (id)` |
| `shop_early_access` | `shop_early_access_shop_id_feature_id_key` | `CREATE UNIQUE INDEX shop_early_access_shop_id_feature_id_key ON public.shop_early_access USING btree (shop_id, feature_id)` |
| `shop_sessions` | `idx_shop_sessions_shop` | `CREATE INDEX idx_shop_sessions_shop ON public.shop_sessions USING btree (shop_id)` |
| `shop_sessions` | `shop_sessions_pkey` | `CREATE UNIQUE INDEX shop_sessions_pkey ON public.shop_sessions USING btree (id)` |
| `shop_settings` | `shop_settings_pkey` | `CREATE UNIQUE INDEX shop_settings_pkey ON public.shop_settings USING btree (id)` |
| `shop_settings` | `shop_settings_shop_id_key` | `CREATE UNIQUE INDEX shop_settings_shop_id_key ON public.shop_settings USING btree (shop_id)` |
| `shop_settlements` | `shop_settlements_pkey` | `CREATE UNIQUE INDEX shop_settlements_pkey ON public.shop_settlements USING btree (id)` |
| `shop_settlements` | `shop_settlements_settlement_code_key` | `CREATE UNIQUE INDEX shop_settlements_settlement_code_key ON public.shop_settlements USING btree (settlement_code)` |
| `shop_subscriptions` | `idx_shop_subscriptions_end_date` | `CREATE INDEX idx_shop_subscriptions_end_date ON public.shop_subscriptions USING btree (end_date)` |
| `shop_subscriptions` | `idx_shop_subscriptions_status` | `CREATE INDEX idx_shop_subscriptions_status ON public.shop_subscriptions USING btree (status)` |
| `shop_subscriptions` | `shop_subscriptions_pkey` | `CREATE UNIQUE INDEX shop_subscriptions_pkey ON public.shop_subscriptions USING btree (id)` |
| `shop_types` | `shop_types_pkey` | `CREATE UNIQUE INDEX shop_types_pkey ON public.shop_types USING btree (id)` |
| `shop_types` | `shop_types_type_name_key` | `CREATE UNIQUE INDEX shop_types_type_name_key ON public.shop_types USING btree (type_name)` |
| `shop_working_hours` | `shop_working_hours_pkey` | `CREATE UNIQUE INDEX shop_working_hours_pkey ON public.shop_working_hours USING btree (id)` |
| `shop_working_hours` | `shop_working_hours_shop_id_day_of_week_key` | `CREATE UNIQUE INDEX shop_working_hours_shop_id_day_of_week_key ON public.shop_working_hours USING btree (shop_id, day_of_week)` |
| `shops` | `idx_shops_code` | `CREATE INDEX idx_shops_code ON public.shops USING btree (shop_code)` |
| `shops` | `idx_shops_owner` | `CREATE INDEX idx_shops_owner ON public.shops USING btree (owner_id)` |
| `shops` | `idx_shops_status` | `CREATE INDEX idx_shops_status ON public.shops USING btree (status)` |
| `shops` | `idx_shops_type` | `CREATE INDEX idx_shops_type ON public.shops USING btree (shop_type_id)` |
| `shops` | `shops_pkey` | `CREATE UNIQUE INDEX shops_pkey ON public.shops USING btree (id)` |
| `shops` | `shops_qr_code_key` | `CREATE UNIQUE INDEX shops_qr_code_key ON public.shops USING btree (qr_code)` |
| `shops` | `shops_shop_code_key` | `CREATE UNIQUE INDEX shops_shop_code_key ON public.shops USING btree (shop_code)` |
| `shops` | `shops_shop_email_key` | `CREATE UNIQUE INDEX shops_shop_email_key ON public.shops USING btree (shop_email)` |
| `shops` | `shops_shop_phone_key` | `CREATE UNIQUE INDEX shops_shop_phone_key ON public.shops USING btree (shop_phone)` |
| `shops` | `shops_tin_number_key` | `CREATE UNIQUE INDEX shops_tin_number_key ON public.shops USING btree (tin_number)` |
| `shops` | `shops_trade_license_no_key` | `CREATE UNIQUE INDEX shops_trade_license_no_key ON public.shops USING btree (trade_license_no)` |
| `subscription_payments` | `idx_subscription_payments_date` | `CREATE INDEX idx_subscription_payments_date ON public.subscription_payments USING btree (paid_at)` |
| `subscription_payments` | `idx_subscription_payments_shop` | `CREATE INDEX idx_subscription_payments_shop ON public.subscription_payments USING btree (shop_id)` |
| `subscription_payments` | `idx_subscription_payments_status` | `CREATE INDEX idx_subscription_payments_status ON public.subscription_payments USING btree (status)` |
| `subscription_payments` | `subscription_payments_pkey` | `CREATE UNIQUE INDEX subscription_payments_pkey ON public.subscription_payments USING btree (id)` |
| `subscription_payments` | `subscription_payments_transaction_id_key` | `CREATE UNIQUE INDEX subscription_payments_transaction_id_key ON public.subscription_payments USING btree (transaction_id)` |
| `subscription_plans` | `subscription_plans_pkey` | `CREATE UNIQUE INDEX subscription_plans_pkey ON public.subscription_plans USING btree (id)` |
| `subscription_plans` | `subscription_plans_plan_code_key` | `CREATE UNIQUE INDEX subscription_plans_plan_code_key ON public.subscription_plans USING btree (plan_code)` |
| `subscription_plans` | `subscription_plans_plan_name_key` | `CREATE UNIQUE INDEX subscription_plans_plan_name_key ON public.subscription_plans USING btree (plan_name)` |
| `support_ticket_categories` | `support_ticket_categories_pkey` | `CREATE UNIQUE INDEX support_ticket_categories_pkey ON public.support_ticket_categories USING btree (id)` |
| `support_ticket_replies` | `support_ticket_replies_pkey` | `CREATE UNIQUE INDEX support_ticket_replies_pkey ON public.support_ticket_replies USING btree (id)` |
| `support_tickets` | `idx_support_tickets_status` | `CREATE INDEX idx_support_tickets_status ON public.support_tickets USING btree (status)` |
| `support_tickets` | `idx_support_tickets_submitted_by` | `CREATE INDEX idx_support_tickets_submitted_by ON public.support_tickets USING btree (submitted_by_type, submitted_by_id)` |
| `support_tickets` | `support_tickets_pkey` | `CREATE UNIQUE INDEX support_tickets_pkey ON public.support_tickets USING btree (id)` |
| `support_tickets` | `support_tickets_ticket_code_key` | `CREATE UNIQUE INDEX support_tickets_ticket_code_key ON public.support_tickets USING btree (ticket_code)` |
| `system_settings` | `system_settings_pkey` | `CREATE UNIQUE INDEX system_settings_pkey ON public.system_settings USING btree (id)` |
| `system_settings` | `system_settings_setting_key_key` | `CREATE UNIQUE INDEX system_settings_setting_key_key ON public.system_settings USING btree (setting_key)` |
| `tier_feature_usage` | `idx_tier_feature_usage_shop` | `CREATE INDEX idx_tier_feature_usage_shop ON public.tier_feature_usage USING btree (shop_id)` |
| `tier_feature_usage` | `tier_feature_usage_pkey` | `CREATE UNIQUE INDEX tier_feature_usage_pkey ON public.tier_feature_usage USING btree (id)` |
| `tier_feature_usage` | `tier_feature_usage_shop_id_feature_key_key` | `CREATE UNIQUE INDEX tier_feature_usage_shop_id_feature_key_key ON public.tier_feature_usage USING btree (shop_id, feature_key)` |
| `tier_upgrade_history` | `idx_tier_upgrade_history_date` | `CREATE INDEX idx_tier_upgrade_history_date ON public.tier_upgrade_history USING btree (effective_date)` |
| `tier_upgrade_history` | `idx_tier_upgrade_history_shop` | `CREATE INDEX idx_tier_upgrade_history_shop ON public.tier_upgrade_history USING btree (shop_id)` |
| `tier_upgrade_history` | `tier_upgrade_history_pkey` | `CREATE UNIQUE INDEX tier_upgrade_history_pkey ON public.tier_upgrade_history USING btree (id)` |
| `transaction_logs` | `idx_transaction_logs_entity` | `CREATE INDEX idx_transaction_logs_entity ON public.transaction_logs USING btree (entity_type, entity_id)` |
| `transaction_logs` | `transaction_logs_pkey` | `CREATE UNIQUE INDEX transaction_logs_pkey ON public.transaction_logs USING btree (id)` |
| `user_audit_log` | `idx_user_audit_log_changed_at` | `CREATE INDEX idx_user_audit_log_changed_at ON public.user_audit_log USING btree (changed_at)` |
| `user_audit_log` | `idx_user_audit_log_operation` | `CREATE INDEX idx_user_audit_log_operation ON public.user_audit_log USING btree (operation)` |
| `user_audit_log` | `idx_user_audit_log_user_id` | `CREATE INDEX idx_user_audit_log_user_id ON public.user_audit_log USING btree (user_id)` |
| `user_audit_log` | `user_audit_log_pkey` | `CREATE UNIQUE INDEX user_audit_log_pkey ON public.user_audit_log USING btree (id)` |
| `user_bank_accounts` | `user_bank_accounts_pkey` | `CREATE UNIQUE INDEX user_bank_accounts_pkey ON public.user_bank_accounts USING btree (id)` |
| `user_bank_accounts` | `user_bank_accounts_user_id_account_type_account_number_key` | `CREATE UNIQUE INDEX user_bank_accounts_user_id_account_type_account_number_key ON public.user_bank_accounts USING btree (user_id, account_type, account_number)` |
| `user_credit_factors` | `user_credit_factors_pkey` | `CREATE UNIQUE INDEX user_credit_factors_pkey ON public.user_credit_factors USING btree (id)` |
| `user_devices` | `user_devices_pkey` | `CREATE UNIQUE INDEX user_devices_pkey ON public.user_devices USING btree (id)` |
| `user_documents` | `user_documents_pkey` | `CREATE UNIQUE INDEX user_documents_pkey ON public.user_documents USING btree (id)` |
| `user_preferences` | `user_preferences_pkey` | `CREATE UNIQUE INDEX user_preferences_pkey ON public.user_preferences USING btree (id)` |
| `user_preferences` | `user_preferences_user_id_key` | `CREATE UNIQUE INDEX user_preferences_user_id_key ON public.user_preferences USING btree (user_id)` |
| `user_sessions` | `idx_user_sessions_user` | `CREATE INDEX idx_user_sessions_user ON public.user_sessions USING btree (user_id)` |
| `user_sessions` | `user_sessions_pkey` | `CREATE UNIQUE INDEX user_sessions_pkey ON public.user_sessions USING btree (id)` |
| `users` | `idx_users_email` | `CREATE INDEX idx_users_email ON public.users USING btree (email)` |
| `users` | `idx_users_nid` | `CREATE INDEX idx_users_nid ON public.users USING btree (nid_number)` |
| `users` | `idx_users_phone` | `CREATE INDEX idx_users_phone ON public.users USING btree (phone)` |
| `users` | `idx_users_referral_code` | `CREATE INDEX idx_users_referral_code ON public.users USING btree (referral_code)` |
| `users` | `idx_users_status` | `CREATE INDEX idx_users_status ON public.users USING btree (status)` |
| `users` | `idx_users_username` | `CREATE INDEX idx_users_username ON public.users USING btree (username)` |
| `users` | `users_email_key` | `CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email)` |
| `users` | `users_nid_number_key` | `CREATE UNIQUE INDEX users_nid_number_key ON public.users USING btree (nid_number)` |
| `users` | `users_phone_key` | `CREATE UNIQUE INDEX users_phone_key ON public.users USING btree (phone)` |
| `users` | `users_pkey` | `CREATE UNIQUE INDEX users_pkey ON public.users USING btree (id)` |
| `users` | `users_qr_code_key` | `CREATE UNIQUE INDEX users_qr_code_key ON public.users USING btree (qr_code)` |
| `users` | `users_referral_code_key` | `CREATE UNIQUE INDEX users_referral_code_key ON public.users USING btree (referral_code)` |
| `users` | `users_username_key` | `CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username)` |

---

## 🔗 Entity Relationship Diagram

```mermaid
erDiagram
    account_managers {
        uuid id PK
        varchar_100_ name
        varchar_255_ email
        varchar_20_ phone
        varchar_50_ timezone
        jsonb working_hours
        integer max_accounts
        integer current_accounts
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    addresses {
        integer id PK
        varchar_20_ entity_type
        uuid entity_id
        text detailed_address
        numeric_10_8_ latitude
        numeric_11_8_ longitude
        numeric_10_2_ accuracy
        timestamp_with_time_zone location_timestamp
        boolean is_verified
        timestamp_with_time_zone verified_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        varchar_100_ division
        varchar_100_ district
        varchar_100_ thana
        varchar_100_ post_office
    }
    admin_audit_logs {
        bigint id PK
        uuid admin_id FK
        varchar_15_ action_type
        varchar_15_ target_type
        uuid target_id
        jsonb old_value
        jsonb new_value
        text description
        inet ip_address
        text user_agent
        timestamp_with_time_zone created_at
    }
    admin_sessions {
        varchar_255_ id PK
        uuid admin_id FK
        text device_info
        inet ip_address
        text user_agent
        boolean is_active
        timestamp_with_time_zone expires_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone last_activity
    }
    admins {
        uuid id PK
        varchar_50_ username
        varchar_100_ email
        varchar_255_ password_hash
        varchar_100_ full_name
        varchar_15_ phone
        varchar_15_ role
        jsonb permissions
        varchar_255_ profile_photo
        varchar_15_ status
        timestamp_with_time_zone last_login
        inet last_login_ip
        integer failed_login_attempts
        timestamp_with_time_zone lockout_until
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    announcements {
        integer id PK
        varchar_200_ title
        text content
        varchar_15_ announcement_type
        varchar_30_ target_audience
        varchar_10_ priority
        varchar_10_ display_type
        varchar_500_ link_url
        timestamp_with_time_zone start_date
        timestamp_with_time_zone end_date
        boolean is_active
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    api_keys {
        integer id PK
        varchar_15_ owner_type
        uuid owner_id
        varchar_100_ key_name
        varchar_64_ api_key
        varchar_255_ api_secret_hash
        jsonb permissions
        integer rate_limit
        varchar_10_ rate_limit_period
        jsonb ip_whitelist
        timestamp_with_time_zone expires_at
        boolean is_active
        timestamp_with_time_zone last_used_at
        uuid created_by FK
        timestamp_with_time_zone created_at
    }
    api_request_logs {
        bigint id PK
        integer key_id FK
        varchar_200_ endpoint
        varchar_10_ method
        inet request_ip
        jsonb request_headers
        jsonb request_body
        integer response_status
        integer response_time_ms
        text error_message
        timestamp_with_time_zone created_at
    }
    app_versions {
        integer id PK
        varchar_10_ platform
        varchar_15_ app_type
        varchar_20_ version_number
        integer version_code
        text release_notes
        varchar_500_ download_url
        varchar_20_ min_os_version
        boolean is_mandatory
        boolean is_active
        timestamp_with_time_zone release_date
        timestamp_with_time_zone created_at
    }
    audit_trails {
        bigint id PK
        varchar_10_ actor_type
        uuid actor_id
        varchar_100_ action
        varchar_50_ entity_type
        uuid entity_id
        jsonb old_values
        jsonb new_values
        inet ip_address
        text user_agent
        text reason
        timestamp_with_time_zone created_at
    }
    bank_commissions {
        integer id PK
        uuid loan_id FK
        uuid bank_id FK
        numeric_12_2_ loan_amount
        numeric_4_2_ commission_rate
        numeric_10_2_ commission_amount
        varchar_10_ status
        timestamp_with_time_zone paid_at
        timestamp_with_time_zone created_at
    }
    bank_sessions {
        varchar_255_ id PK
        uuid bank_id FK
        text device_info
        inet ip_address
        text user_agent
        boolean is_active
        timestamp_with_time_zone expires_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone last_activity
    }
    bank_settings {
        integer id PK
        uuid bank_id FK
        numeric_12_2_ default_min_loan
        numeric_12_2_ default_max_loan
        numeric_5_2_ default_interest_rate
        integer default_tenure_months
        integer default_min_credit_score
        boolean auto_approve_enabled
        numeric_12_2_ auto_approve_max_amount
        integer auto_approve_min_score
        boolean notification_email
        boolean notification_sms
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        jsonb blocked_chats
    }
    banks {
        uuid id PK
        varchar_100_ bank_name
        varchar_100_ bank_email
        varchar_255_ password_hash
        varchar_15_ bank_phone
        varchar_255_ bank_logo
        varchar_15_ status
        boolean email_verified
        integer failed_login_attempts
        timestamp_with_time_zone lockout_until
        timestamp_with_time_zone last_login
        inet last_login_ip
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    blacklist {
        integer id PK
        varchar_10_ entity_type
        uuid entity_id
        varchar_255_ entity_value
        inet ip_address
        varchar_50_ reason
        text description
        jsonb evidence
        uuid blacklisted_by FK
        boolean is_permanent
        timestamp_with_time_zone expires_at
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    block_lists {
        integer id PK
        varchar_10_ blocker_type
        uuid blocker_id
        varchar_10_ blocked_type
        uuid blocked_id
        varchar_200_ reason
        timestamp_with_time_zone created_at
    }
    commission_rates {
        integer id PK
        varchar_20_ commission_type
        varchar_10_ applicable_to
        varchar_15_ rate_type
        numeric_10_4_ rate_value
        jsonb tier_config
        numeric_15_2_ min_amount
        numeric_15_2_ max_amount
        date effective_from
        date effective_until
        boolean is_active
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    conversations {
        integer id PK
        varchar_10_ participant1_type
        uuid participant1_id
        varchar_10_ participant2_type
        uuid participant2_id
        bigint last_message_id FK
        timestamp_with_time_zone last_message_at
        integer participant1_unread
        integer participant2_unread
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        boolean is_blocked
        varchar_50_ label
        boolean participant1_muted
        boolean participant2_muted
    }
    coupon_usages {
        integer id PK
        integer coupon_id FK
        uuid user_id FK
        uuid sale_id FK
        uuid due_id FK
        numeric_10_2_ discount_amount
        numeric_10_2_ original_amount
        numeric_10_2_ final_amount
        timestamp_with_time_zone used_at
    }
    coupons {
        integer id PK
        uuid shop_id FK
        varchar_50_ coupon_code
        text description
        varchar_15_ discount_type
        numeric_10_2_ discount_value
        numeric_10_2_ min_purchase_amount
        numeric_10_2_ max_discount_amount
        integer usage_limit
        integer used_count
        timestamp_with_time_zone valid_from
        timestamp_with_time_zone valid_until
        boolean is_active
        timestamp_with_time_zone created_at
    }
    credit_score_config {
        integer id PK
        varchar_50_ config_key
        varchar_255_ config_value
        varchar_20_ value_type
        text description
        varchar_50_ min_allowed
        varchar_50_ max_allowed
        boolean is_editable
        boolean requires_recalculation
        uuid last_modified_by FK
        timestamp_with_time_zone last_modified_at
        timestamp_with_time_zone created_at
    }
    credit_score_config_history {
        bigint id PK
        integer config_id FK
        varchar_50_ config_key
        varchar_255_ old_value
        varchar_255_ new_value
        text change_reason
        uuid changed_by FK
        timestamp_with_time_zone changed_at
        inet ip_address
        text user_agent
    }
    credit_score_disputes {
        bigint id PK
        uuid user_id FK
        varchar_500_ reason
        text evidence_url
        varchar_20_ contact_method
        varchar_15_ status
        text admin_notes
        uuid resolved_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone resolved_at
    }
    credit_score_factors {
        integer id PK
        varchar_50_ factor_name
        varchar_20_ factor_code
        numeric_5_2_ weight_percentage
        text description
        text calculation_formula
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    credit_score_history {
        bigint id PK
        uuid user_id FK
        integer old_score
        integer new_score
        integer score_change
        varchar_100_ change_reason
        varchar_15_ trigger_type
        uuid trigger_id
        jsonb factor_breakdown
        timestamp_with_time_zone created_at
    }
    credit_scores {
        integer id PK
        uuid user_id FK
        integer current_score
        integer previous_score
        varchar_15_ score_tier
        numeric_12_2_ credit_limit
        numeric_12_2_ used_credit
        numeric_12_2_ available_credit
        integer total_transactions
        integer on_time_payments
        integer late_payments
        integer defaults
        date oldest_account_date
        timestamp_with_time_zone last_calculated_at
        timestamp_with_time_zone next_calculation_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    credit_tier_benefits {
        integer id PK
        varchar_15_ tier_name
        integer min_score
        integer max_score
        numeric_4_2_ credit_limit_multiplier
        numeric_4_2_ interest_rate_discount
        numeric_12_2_ max_due_amount
        numeric_12_2_ max_loan_amount
        jsonb benefits
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    currency_rates {
        integer id PK
        char_3_ base_currency
        char_3_ target_currency
        numeric_15_6_ buy_rate
        numeric_15_6_ sell_rate
        date effective_date
        varchar_50_ source
        boolean is_active
        timestamp_with_time_zone created_at
    }
    custom_report_history {
        uuid id PK
        uuid template_id FK
        uuid shop_id FK
        date date_from
        date date_to
        jsonb filters
        jsonb report_data
        timestamp_with_time_zone generated_at
    }
    custom_report_templates {
        uuid id PK
        uuid shop_id FK
        varchar_100_ name
        text description
        jsonb config
        boolean is_active
        timestamp_with_time_zone last_generated_at
        integer generation_count
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    dispute_messages {
        integer id PK
        uuid dispute_id FK
        varchar_10_ sender_type
        uuid sender_id
        text message
        jsonb attachments
        boolean is_internal
        timestamp_with_time_zone created_at
    }
    disputes {
        uuid id PK
        varchar_20_ dispute_code
        varchar_10_ filed_by_type
        uuid filed_by_id
        varchar_10_ against_type
        uuid against_id
        varchar_25_ dispute_type
        varchar_10_ related_entity_type
        uuid related_entity_id
        numeric_10_2_ amount_disputed
        text description
        jsonb evidence_files
        varchar_20_ status
        varchar_10_ priority
        uuid assigned_to FK
        varchar_15_ resolution
        text resolution_notes
        uuid resolved_by FK
        timestamp_with_time_zone resolved_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    due_items {
        integer id PK
        uuid due_id FK
        integer product_id FK
        varchar_100_ item_name
        numeric_10_2_ quantity
        numeric_10_2_ unit_price
        numeric_10_2_ total_price
        timestamp_with_time_zone created_at
    }
    dues {
        uuid id PK
        varchar_20_ due_code
        uuid shop_id FK
        uuid user_id FK
        numeric_10_2_ original_amount
        numeric_10_2_ current_balance
        numeric_10_2_ late_fee
        numeric_10_2_ total_amount
        text description
        date due_date
        integer grace_period_days
        varchar_20_ status
        boolean user_approved
        timestamp_with_time_zone user_approved_at
        text user_rejection_reason
        boolean is_overdue
        integer overdue_days
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        timestamp_with_time_zone paid_at
    }
    early_access_features {
        uuid id PK
        varchar_100_ name
        varchar_50_ key
        text description
        varchar_20_ status
        date release_date
        boolean is_active
        boolean enterprise_only
        text documentation_url
        jsonb changelog
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    emi_schedules {
        integer id PK
        uuid loan_id FK
        integer emi_number
        numeric_10_2_ principal_component
        numeric_10_2_ interest_component
        numeric_10_2_ emi_amount
        date due_date
        varchar_15_ status
        numeric_10_2_ paid_amount
        numeric_10_2_ late_fee
        date paid_date
        integer payment_id
        timestamp_with_time_zone reminder_sent_at
        integer reminder_count
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    faqs {
        integer id PK
        integer category_id FK
        text question
        text answer
        varchar_30_ applicable_to
        integer sort_order
        integer view_count
        integer helpful_count
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    feature_flags {
        integer id PK
        varchar_100_ flag_name
        text description
        boolean is_enabled
        integer rollout_percentage
        jsonb target_audience
        jsonb conditions
        timestamp_with_time_zone expires_at
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    feedback {
        integer id PK
        varchar_10_ submitter_type
        uuid submitter_id
        varchar_200_ submitter_name
        varchar_20_ category
        integer rating
        varchar_200_ title
        text description
        varchar_15_ status
        text admin_response
        uuid responded_by
        timestamp_with_time_zone responded_at
        varchar_50_ app_version
        jsonb device_info
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    generated_reports {
        bigint id PK
        integer report_id FK
        varchar_10_ generated_by_type
        uuid generated_by_id
        jsonb parameters_used
        varchar_500_ file_path
        integer file_size
        varchar_15_ status
        text error_message
        timestamp_with_time_zone expires_at
        timestamp_with_time_zone created_at
    }
    industry_benchmarks {
        uuid id PK
        varchar_50_ business_category
        varchar_100_ district
        numeric_15_2_ avg_monthly_revenue
        integer avg_transaction_count
        numeric_12_2_ avg_transaction_value
        integer avg_customer_count
        integer avg_product_count
        numeric_5_2_ avg_inventory_turnover
        numeric_5_2_ avg_profit_margin
        numeric_5_2_ revenue_growth_rate
        numeric_5_2_ customer_growth_rate
        date period_start
        date period_end
        integer sample_size
        numeric_3_2_ confidence_level
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    inventory {
        integer id PK
        uuid shop_id FK
        integer product_id FK
        integer variant_id FK
        integer stock_quantity
        integer reserved_quantity
        integer available_quantity
        timestamp_with_time_zone last_restock_date
        integer last_restock_quantity
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    inventory_movements {
        bigint id PK
        integer inventory_id FK
        integer product_id FK
        uuid shop_id FK
        varchar_15_ movement_type
        integer quantity
        integer quantity_before
        integer quantity_after
        varchar_15_ reference_type
        uuid reference_id
        numeric_10_2_ unit_cost
        text notes
        uuid created_by
        timestamp_with_time_zone created_at
    }
    late_fee_rules {
        integer id PK
        uuid shop_id FK
        varchar_100_ rule_name
        varchar_20_ fee_type
        numeric_10_2_ fee_value
        integer grace_period_days
        numeric_10_2_ max_fee_amount
        numeric_5_2_ max_fee_percentage
        integer apply_after_days
        boolean is_compound
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    loan_application_documents {
        integer id PK
        integer application_id FK
        varchar_50_ document_type
        varchar_100_ document_name
        varchar_255_ file_path
        integer file_size
        varchar_50_ mime_type
        varchar_15_ verification_status
        text rejection_reason
        timestamp_with_time_zone uploaded_at
    }
    loan_applications {
        integer id PK
        varchar_20_ application_code
        uuid user_id FK
        uuid bank_id FK
        integer product_id FK
        uuid shop_id FK
        numeric_12_2_ requested_amount
        numeric_12_2_ approved_amount
        numeric_12_2_ monthly_income
        varchar_15_ employment_type
        varchar_100_ employer_name
        text purpose
        integer tenure_months
        numeric_5_2_ interest_rate
        numeric_10_2_ processing_fee
        integer credit_score_at_application
        varchar_20_ status
        text rejection_reason
        varchar_100_ reviewed_by
        timestamp_with_time_zone reviewed_at
        timestamp_with_time_zone approved_at
        boolean user_agreement_signed
        timestamp_with_time_zone agreement_signed_at
        text e_signature
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    loan_disbursements {
        integer id PK
        varchar_20_ disbursement_code
        uuid loan_id FK
        uuid shop_id FK
        integer shop_bank_account_id FK
        numeric_12_2_ amount
        varchar_15_ disbursement_method
        varchar_100_ bank_reference
        varchar_15_ status
        timestamp_with_time_zone processed_at
        text failure_reason
        timestamp_with_time_zone created_at
    }
    loan_products {
        integer id PK
        uuid bank_id FK
        varchar_100_ product_name
        varchar_20_ product_code
        text description
        numeric_12_2_ min_amount
        numeric_12_2_ max_amount
        numeric_5_2_ interest_rate
        varchar_10_ interest_type
        integer min_tenure_months
        integer max_tenure_months
        numeric_4_2_ processing_fee_percent
        numeric_10_2_ processing_fee_fixed
        integer min_credit_score
        integer min_age
        integer max_age
        jsonb required_documents
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    loan_repayments {
        integer id PK
        varchar_20_ repayment_code
        uuid loan_id FK
        integer emi_id FK
        uuid user_id FK
        numeric_10_2_ amount
        numeric_10_2_ principal_paid
        numeric_10_2_ interest_paid
        numeric_10_2_ late_fee_paid
        varchar_15_ payment_method
        varchar_100_ transaction_id
        jsonb gateway_response
        varchar_15_ status
        varchar_50_ receipt_number
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    loans {
        uuid id PK
        varchar_20_ loan_code
        integer application_id FK
        uuid user_id FK
        uuid bank_id FK
        uuid shop_id FK
        numeric_12_2_ principal_amount
        numeric_12_2_ interest_amount
        numeric_10_2_ processing_fee
        numeric_12_2_ total_amount
        numeric_12_2_ disbursed_amount
        numeric_12_2_ outstanding_amount
        numeric_5_2_ interest_rate
        integer tenure_months
        numeric_10_2_ emi_amount
        date start_date
        date end_date
        date next_emi_date
        varchar_15_ status
        integer paid_emis
        integer total_emis
        numeric_12_2_ total_paid
        numeric_10_2_ late_fees_accumulated
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        timestamp_with_time_zone closed_at
    }
    login_attempts {
        bigint id PK
        varchar_10_ entity_type
        uuid entity_id
        varchar_100_ identifier
        inet ip_address
        text user_agent
        varchar_255_ device_fingerprint
        boolean success
        varchar_50_ failure_reason
        char_2_ country_code
        timestamp_with_time_zone created_at
    }
    messages {
        bigint id PK
        integer conversation_id FK
        varchar_10_ sender_type
        uuid sender_id
        varchar_10_ message_type
        text message_content
        jsonb attachments
        boolean is_read
        timestamp_with_time_zone read_at
        boolean is_deleted
        timestamp_with_time_zone deleted_at
        timestamp_with_time_zone created_at
        integer duration_seconds
        jsonb file_metadata
        timestamp_with_time_zone edited_at
        integer edit_count
        jsonb reactions
        varchar_15_ delivery_status
    }
    notification_queue {
        bigint id PK
        varchar_10_ recipient_type
        uuid recipient_id
        varchar_50_ notification_type
        varchar_10_ channel
        varchar_200_ title
        text message
        jsonb data_payload
        integer priority
        varchar_15_ status
        timestamp_with_time_zone scheduled_at
        timestamp_with_time_zone sent_at
        timestamp_with_time_zone delivered_at
        integer retry_count
        integer max_retries
        text error_message
        timestamp_with_time_zone created_at
    }
    notification_templates {
        integer id PK
        varchar_50_ template_code
        varchar_100_ template_name
        varchar_50_ notification_type
        varchar_10_ channel
        varchar_200_ subject
        text body_template
        jsonb variables
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    notifications {
        bigint id PK
        varchar_10_ recipient_type
        uuid recipient_id
        varchar_50_ notification_type
        varchar_200_ title
        text message
        jsonb data
        varchar_10_ channel
        boolean is_read
        timestamp_with_time_zone read_at
        timestamp_with_time_zone sent_at
        varchar_15_ delivery_status
        timestamp_with_time_zone created_at
    }
    otp_verifications {
        integer id PK
        varchar_10_ entity_type
        uuid entity_id
        varchar_6_ otp_code
        varchar_20_ otp_type
        varchar_100_ sent_to
        boolean is_used
        timestamp_with_time_zone expires_at
        integer attempts
        timestamp_with_time_zone created_at
        varchar_20_ purpose
        varchar_10_ channel
        boolean is_verified
        timestamp_with_time_zone verified_at
    }
    password_resets {
        integer id PK
        varchar_10_ entity_type
        uuid entity_id
        varchar_255_ token
        timestamp_with_time_zone expires_at
        boolean is_used
        timestamp_with_time_zone created_at
    }
    payment_receipts {
        integer id PK
        uuid payment_id FK
        varchar_50_ receipt_number
        jsonb receipt_data
        varchar_255_ file_path
        boolean sent_to_email
        boolean sent_to_sms
        timestamp_with_time_zone created_at
    }
    payments {
        uuid id PK
        varchar_20_ payment_code
        uuid due_id FK
        uuid user_id FK
        uuid shop_id FK
        numeric_10_2_ amount
        varchar_15_ payment_method
        varchar_10_ payment_type
        varchar_100_ transaction_id
        jsonb gateway_response
        varchar_15_ status
        varchar_10_ marked_by
        timestamp_with_time_zone verified_at
        varchar_50_ receipt_number
        text notes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    platform_revenue {
        bigint id PK
        varchar_20_ revenue_type
        varchar_10_ source_type
        uuid source_id
        varchar_50_ reference_type
        uuid reference_id
        numeric_15_2_ gross_amount
        numeric_15_2_ tax_amount
        numeric_15_2_ net_amount
        char_3_ currency
        date transaction_date
        text description
        timestamp_with_time_zone created_at
    }
    pos_held_transactions {
        integer id PK
        uuid shop_id FK
        varchar_100_ hold_name
        jsonb cart_data
        uuid customer_id FK
        varchar_100_ customer_name
        text notes
        timestamp_with_time_zone expires_at
        boolean is_active
        timestamp_with_time_zone created_at
    }
    pos_payments {
        integer id PK
        uuid sale_id FK
        varchar_15_ payment_method
        numeric_10_2_ amount
        varchar_100_ transaction_id
        jsonb gateway_response
        uuid due_id FK
        varchar_15_ status
        timestamp_with_time_zone created_at
    }
    pos_sale_items {
        integer id PK
        uuid sale_id FK
        integer product_id FK
        integer variant_id FK
        varchar_150_ product_name
        numeric_10_2_ quantity
        numeric_10_2_ unit_price
        numeric_10_2_ discount_amount
        numeric_10_2_ tax_amount
        numeric_10_2_ total_price
        timestamp_with_time_zone created_at
    }
    pos_sales {
        uuid id PK
        varchar_20_ sale_code
        uuid shop_id FK
        uuid user_id FK
        varchar_100_ customer_name
        varchar_15_ customer_phone
        numeric_12_2_ subtotal
        numeric_10_2_ discount_amount
        varchar_15_ discount_type
        numeric_10_2_ tax_amount
        numeric_12_2_ total_amount
        varchar_15_ payment_status
        varchar_15_ sale_status
        text notes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    product_categories {
        integer id PK
        uuid shop_id FK
        varchar_100_ category_name
        integer parent_category_id FK
        text description
        varchar_255_ image
        integer sort_order
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    product_images {
        integer id PK
        integer product_id FK
        varchar_255_ image_path
        boolean is_primary
        integer sort_order
        timestamp_with_time_zone created_at
    }
    product_variants {
        integer id PK
        integer product_id FK
        varchar_100_ variant_name
        varchar_100_ variant_value
        varchar_50_ sku
        varchar_50_ barcode
        numeric_10_2_ additional_price
        integer stock_quantity
        boolean is_active
        timestamp_with_time_zone created_at
    }
    products {
        integer id PK
        uuid shop_id FK
        integer category_id FK
        varchar_150_ product_name
        varchar_50_ product_code
        varchar_50_ sku
        varchar_50_ barcode
        varchar_10_ barcode_type
        text description
        numeric_10_2_ cost_price
        numeric_10_2_ selling_price
        numeric_10_2_ discount_price
        numeric_5_2_ discount_percent
        varchar_20_ unit
        numeric_5_2_ tax_rate
        boolean is_taxable
        boolean track_inventory
        integer low_stock_threshold
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    report_definitions {
        integer id PK
        varchar_100_ report_name
        varchar_50_ report_code
        text description
        text query_template
        jsonb parameters
        varchar_30_ output_format
        varchar_30_ accessible_by
        boolean is_scheduled
        jsonb schedule_config
        boolean is_active
        timestamp_with_time_zone created_at
    }
    review_reports {
        integer id PK
        integer review_id FK
        varchar_10_ reported_by_type
        uuid reported_by_id
        varchar_15_ reason
        text description
        varchar_15_ status
        uuid reviewed_by FK
        timestamp_with_time_zone reviewed_at
        text action_taken
        timestamp_with_time_zone created_at
    }
    reviews {
        integer id PK
        varchar_10_ reviewer_type
        uuid reviewer_id
        varchar_10_ reviewed_type
        uuid reviewed_id
        uuid due_id FK
        numeric_2_1_ rating
        text review_text
        boolean is_anonymous
        varchar_15_ status
        text response_text
        timestamp_with_time_zone responded_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    saved_shops {
        integer id PK
        uuid user_id FK
        uuid shop_id FK
        varchar_50_ nickname
        text notes
        boolean is_favorite
        timestamp_with_time_zone created_at
    }
    scheduled_job_logs {
        bigint id PK
        integer job_id FK
        timestamp_with_time_zone started_at
        timestamp_with_time_zone ended_at
        varchar_10_ status
        integer records_processed
        text error_message
        jsonb execution_details
        timestamp_with_time_zone created_at
    }
    scheduled_jobs {
        integer id PK
        varchar_100_ job_name
        varchar_50_ job_type
        varchar_50_ cron_expression
        text description
        boolean is_active
        timestamp_with_time_zone last_run_at
        varchar_10_ last_run_status
        integer last_run_duration_ms
        timestamp_with_time_zone next_run_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    schema_migrations {
        integer id PK
        varchar_255_ filename
        timestamp_with_time_zone executed_at
        varchar_64_ checksum
        integer execution_time_ms
    }
    score_verification_logs {
        bigint id PK
        uuid user_id FK
        varchar_10_ verified_by_type
        uuid verified_by_id
        integer score_at_verification
        varchar_20_ tier_at_verification
        numeric_12_2_ credit_limit_shown
        varchar_15_ verification_method
        inet ip_address
        timestamp_with_time_zone created_at
    }
    security_alerts {
        bigint id PK
        varchar_10_ entity_type
        uuid entity_id
        varchar_30_ alert_type
        varchar_10_ severity
        text description
        jsonb metadata
        inet ip_address
        text device_info
        boolean is_resolved
        uuid resolved_by FK
        timestamp_with_time_zone resolved_at
        text resolution_notes
        boolean notified_user
        timestamp_with_time_zone notified_at
        timestamp_with_time_zone created_at
    }
    settlement_items {
        integer id PK
        integer settlement_id FK
        uuid payment_id FK
        numeric_10_2_ amount
        timestamp_with_time_zone created_at
    }
    shop_account_manager {
        uuid id PK
        uuid shop_id FK
        uuid manager_id FK
        timestamp_with_time_zone assigned_at
        varchar_20_ priority
        varchar_20_ preferred_contact
        text notes
    }
    shop_bank_accounts {
        integer id PK
        uuid shop_id FK
        varchar_10_ account_type
        varchar_100_ account_holder_name
        varchar_50_ account_number
        varchar_100_ bank_name
        varchar_100_ branch_name
        varchar_9_ routing_number
        boolean is_primary
        boolean is_verified
        timestamp_with_time_zone verified_at
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    shop_customers {
        integer id PK
        uuid shop_id FK
        uuid user_id FK
        numeric_10_2_ custom_credit_limit
        numeric_12_2_ total_due_given
        numeric_12_2_ total_due_paid
        numeric_10_2_ current_due_balance
        integer transaction_count
        numeric_5_2_ average_payment_days
        timestamp_with_time_zone last_transaction_date
        numeric_2_1_ shop_rating_for_user
        text notes
        boolean is_blocked
        text blocked_reason
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    shop_documents {
        integer id PK
        uuid shop_id FK
        varchar_20_ document_type
        varchar_255_ file_path
        integer file_size
        varchar_50_ mime_type
        varchar_15_ verification_status
        uuid verified_by
        timestamp_with_time_zone verified_at
        text rejection_reason
        timestamp_with_time_zone created_at
    }
    shop_early_access {
        uuid id PK
        uuid shop_id FK
        uuid feature_id FK
        varchar_20_ status
        integer feedback_rating
        text feedback_text
        timestamp_with_time_zone enrolled_at
        timestamp_with_time_zone last_used_at
    }
    shop_sessions {
        varchar_255_ id PK
        uuid shop_id FK
        text device_info
        inet ip_address
        text user_agent
        boolean is_active
        boolean remember_me
        timestamp_with_time_zone expires_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone last_activity
    }
    shop_settings {
        integer id PK
        uuid shop_id FK
        integer default_due_days
        numeric_10_2_ max_due_amount
        boolean auto_reminder_enabled
        integer reminder_days_before
        boolean allow_partial_payment
        integer min_credit_score_required
        boolean notification_email
        boolean notification_sms
        boolean notification_push
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer sms_sent_this_month
        date sms_reset_date
        integer api_calls_this_month
        date api_reset_date
        integer exports_this_month
        date exports_reset_date
        jsonb blocked_chats
    }
    shop_settlements {
        integer id PK
        varchar_20_ settlement_code
        uuid shop_id FK
        integer shop_bank_account_id FK
        numeric_12_2_ total_amount
        numeric_10_2_ platform_fee
        numeric_12_2_ net_amount
        integer payment_count
        date settlement_period_start
        date settlement_period_end
        varchar_15_ status
        varchar_100_ transaction_reference
        timestamp_with_time_zone processed_at
        text failure_reason
        timestamp_with_time_zone created_at
    }
    shop_subscriptions {
        integer id PK
        uuid shop_id FK
        integer plan_id FK
        varchar_10_ billing_cycle
        date start_date
        date end_date
        varchar_15_ status
        boolean auto_renew
        varchar_50_ payment_method
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        date trial_end_date
        timestamp_with_time_zone cancelled_at
        text cancellation_reason
        date last_payment_date
        date next_billing_date
        date grace_period_end
    }
    shop_types {
        integer id PK
        varchar_50_ type_name
        text description
        varchar_100_ icon
        boolean is_active
        timestamp_with_time_zone created_at
    }
    shop_working_hours {
        integer id PK
        uuid shop_id FK
        varchar_10_ day_of_week
        boolean is_open
        time_without_time_zone open_time
        time_without_time_zone close_time
        time_without_time_zone break_start
        time_without_time_zone break_end
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    shops {
        uuid id PK
        varchar_20_ shop_code
        uuid owner_id FK
        varchar_100_ shop_name
        varchar_100_ shop_email
        varchar_255_ password_hash
        varchar_15_ shop_phone
        integer shop_type_id FK
        integer address_id FK
        varchar_12_ tin_number
        varchar_50_ trade_license_no
        varchar_255_ shop_logo
        varchar_255_ qr_code
        varchar_20_ status
        text rejection_reason
        uuid approved_by
        timestamp_with_time_zone approved_at
        boolean email_verified
        integer failed_login_attempts
        timestamp_with_time_zone lockout_until
        timestamp_with_time_zone last_login
        inet last_login_ip
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    subscription_payments {
        integer id PK
        integer subscription_id FK
        uuid shop_id FK
        integer plan_id FK
        numeric_10_2_ amount
        varchar_50_ payment_method
        varchar_50_ payment_gateway
        varchar_100_ transaction_id
        varchar_20_ status
        varchar_10_ billing_cycle
        date period_start
        date period_end
        varchar_50_ invoice_number
        text receipt_url
        text failure_reason
        numeric_10_2_ refund_amount
        timestamp_with_time_zone refunded_at
        timestamp_with_time_zone paid_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    subscription_plans {
        integer id PK
        varchar_50_ plan_name
        varchar_15_ plan_code
        numeric_10_2_ price_monthly
        numeric_10_2_ price_yearly
        integer max_customers
        integer max_products
        jsonb features
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer max_staff_accounts
        integer max_sms_per_month
        boolean has_advanced_analytics
        boolean has_api_access
        boolean has_export_feature
        boolean has_multi_branch
        boolean has_bulk_operations
        boolean has_custom_reports
        boolean has_dedicated_support
        integer priority_level
        text description
        boolean popular
        varchar_20_ badge_color
        varchar_50_ badge_text
        integer trial_days
    }
    support_ticket_categories {
        integer id PK
        varchar_100_ category_name
        text description
        integer parent_category_id FK
        varchar_30_ applicable_to
        varchar_10_ priority_default
        integer sla_hours
        boolean is_active
        timestamp_with_time_zone created_at
    }
    support_ticket_replies {
        integer id PK
        uuid ticket_id FK
        varchar_10_ replied_by_type
        uuid replied_by_id
        text message
        jsonb attachments
        boolean is_internal
        timestamp_with_time_zone created_at
    }
    support_tickets {
        uuid id PK
        varchar_20_ ticket_code
        integer category_id FK
        varchar_10_ submitted_by_type
        uuid submitted_by_id
        varchar_200_ subject
        text description
        jsonb attachments
        varchar_10_ priority
        varchar_20_ status
        uuid assigned_to FK
        timestamp_with_time_zone sla_deadline
        timestamp_with_time_zone first_response_at
        timestamp_with_time_zone resolved_at
        integer satisfaction_rating
        text satisfaction_feedback
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    system_settings {
        integer id PK
        varchar_100_ setting_key
        text setting_value
        varchar_10_ setting_type
        varchar_50_ category
        text description
        boolean is_public
        boolean is_editable
        uuid updated_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    tier_feature_usage {
        integer id PK
        uuid shop_id FK
        varchar_50_ feature_key
        integer usage_count
        integer usage_limit
        timestamp_with_time_zone last_reset_at
        varchar_20_ reset_period
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    tier_upgrade_history {
        integer id PK
        uuid shop_id FK
        integer from_plan_id FK
        integer to_plan_id FK
        varchar_20_ change_type
        numeric_10_2_ prorate_amount
        date effective_date
        text reason
        varchar_20_ initiated_by
        timestamp_with_time_zone created_at
    }
    transaction_logs {
        bigint id PK
        varchar_15_ entity_type
        uuid entity_id
        varchar_50_ action
        varchar_50_ old_status
        varchar_50_ new_status
        numeric_12_2_ old_amount
        numeric_12_2_ new_amount
        varchar_10_ changed_by_type
        uuid changed_by_id
        inet ip_address
        text description
        timestamp_with_time_zone created_at
    }
    user_audit_log {
        bigint id PK
        varchar_10_ operation
        uuid user_id
        varchar_255_ user_email
        varchar_15_ user_phone
        varchar_30_ user_status
        jsonb old_data
        jsonb new_data
        timestamp_with_time_zone changed_at
        text changed_by
        inet client_ip
        text application_name
    }
    user_bank_accounts {
        integer id PK
        uuid user_id FK
        varchar_10_ account_type
        varchar_100_ account_holder_name
        varchar_50_ account_number
        varchar_100_ bank_name
        varchar_100_ branch_name
        varchar_9_ routing_number
        boolean is_primary
        boolean is_verified
        timestamp_with_time_zone verified_at
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    user_credit_factors {
        integer id PK
        uuid user_id FK
        integer factor_id FK
        numeric_5_2_ factor_score
        numeric_5_2_ weighted_score
        numeric_12_2_ raw_value
        timestamp_with_time_zone calculated_at
        timestamp_with_time_zone created_at
    }
    user_devices {
        integer id PK
        uuid user_id FK
        varchar_100_ device_name
        varchar_10_ device_type
        varchar_50_ device_os
        varchar_255_ device_token
        varchar_255_ push_token
        varchar_50_ browser
        inet ip_address
        boolean is_trusted
        timestamp_with_time_zone last_active_at
        boolean is_active
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    user_documents {
        integer id PK
        uuid user_id FK
        varchar_15_ document_type
        varchar_255_ file_path
        integer file_size
        varchar_50_ mime_type
        varchar_15_ verification_status
        uuid verified_by
        timestamp_with_time_zone verified_at
        text rejection_reason
        timestamp_with_time_zone created_at
    }
    user_preferences {
        integer id PK
        uuid user_id FK
        varchar_5_ language
        char_3_ currency
        boolean notification_email
        boolean notification_sms
        boolean notification_push
        boolean notification_due_reminder
        boolean notification_payment_confirm
        boolean notification_score_update
        boolean notification_loan_updates
        boolean notification_promotional
        boolean dark_mode
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        jsonb blocked_chats
    }
    user_sessions {
        varchar_255_ id PK
        uuid user_id FK
        text device_info
        inet ip_address
        text user_agent
        boolean is_active
        boolean remember_me
        timestamp_with_time_zone expires_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone last_activity
    }
    users {
        uuid id PK
        varchar_50_ username
        varchar_100_ email
        varchar_255_ password_hash
        varchar_15_ phone
        varchar_50_ first_name
        varchar_50_ last_name
        varchar_10_ gender
        date date_of_birth
        integer present_address_id FK
        integer permanent_address_id FK
        varchar_17_ nid_number
        varchar_255_ profile_photo
        varchar_255_ qr_code
        varchar_20_ status
        varchar_20_ referral_code
        uuid referred_by FK
        boolean email_verified
        boolean phone_verified
        boolean nid_verified
        integer failed_login_attempts
        timestamp_with_time_zone lockout_until
        timestamp_with_time_zone last_login
        inet last_login_ip
        timestamp_with_time_zone deleted_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        varchar_255_ cover_photo
        boolean terms_accepted
    }
    admins ||--o{ admin_audit_logs : "admin_id"
    admins ||--o{ admin_sessions : "admin_id"
    admins ||--o{ admins : "created_by"
    admins ||--o{ announcements : "created_by"
    admins ||--o{ api_keys : "created_by"
    api_keys ||--o{ api_request_logs : "key_id"
    banks ||--o{ bank_commissions : "bank_id"
    loans ||--o{ bank_commissions : "loan_id"
    banks ||--o{ bank_sessions : "bank_id"
    banks ||--o{ bank_settings : "bank_id"
    admins ||--o{ blacklist : "blacklisted_by"
    admins ||--o{ commission_rates : "created_by"
    messages ||--o{ conversations : "last_message_id"
    coupons ||--o{ coupon_usages : "coupon_id"
    dues ||--o{ coupon_usages : "due_id"
    pos_sales ||--o{ coupon_usages : "sale_id"
    users ||--o{ coupon_usages : "user_id"
    shops ||--o{ coupons : "shop_id"
    admins ||--o{ credit_score_config : "last_modified_by"
    admins ||--o{ credit_score_config_history : "changed_by"
    credit_score_config ||--o{ credit_score_config_history : "config_id"
    admins ||--o{ credit_score_disputes : "resolved_by"
    users ||--o{ credit_score_disputes : "user_id"
    users ||--o{ credit_score_history : "user_id"
    users ||--o{ credit_scores : "user_id"
    shops ||--o{ custom_report_history : "shop_id"
    custom_report_templates ||--o{ custom_report_history : "template_id"
    shops ||--o{ custom_report_templates : "shop_id"
    disputes ||--o{ dispute_messages : "dispute_id"
    admins ||--o{ disputes : "assigned_to"
    admins ||--o{ disputes : "resolved_by"
    dues ||--o{ due_items : "due_id"
    products ||--o{ due_items : "product_id"
    shops ||--o{ dues : "shop_id"
    users ||--o{ dues : "user_id"
    loans ||--o{ emi_schedules : "loan_id"
    support_ticket_categories ||--o{ faqs : "category_id"
    admins ||--o{ feature_flags : "created_by"
    report_definitions ||--o{ generated_reports : "report_id"
    products ||--o{ inventory : "product_id"
    shops ||--o{ inventory : "shop_id"
    product_variants ||--o{ inventory : "variant_id"
    inventory ||--o{ inventory_movements : "inventory_id"
    products ||--o{ inventory_movements : "product_id"
    shops ||--o{ inventory_movements : "shop_id"
    shops ||--o{ late_fee_rules : "shop_id"
    loan_applications ||--o{ loan_application_documents : "application_id"
    banks ||--o{ loan_applications : "bank_id"
    loan_products ||--o{ loan_applications : "product_id"
    shops ||--o{ loan_applications : "shop_id"
    users ||--o{ loan_applications : "user_id"
    loans ||--o{ loan_disbursements : "loan_id"
    shop_bank_accounts ||--o{ loan_disbursements : "shop_bank_account_id"
    shops ||--o{ loan_disbursements : "shop_id"
    banks ||--o{ loan_products : "bank_id"
    emi_schedules ||--o{ loan_repayments : "emi_id"
    loans ||--o{ loan_repayments : "loan_id"
    users ||--o{ loan_repayments : "user_id"
    loan_applications ||--o{ loans : "application_id"
    banks ||--o{ loans : "bank_id"
    shops ||--o{ loans : "shop_id"
    users ||--o{ loans : "user_id"
    conversations ||--o{ messages : "conversation_id"
    payments ||--o{ payment_receipts : "payment_id"
    dues ||--o{ payments : "due_id"
    shops ||--o{ payments : "shop_id"
    users ||--o{ payments : "user_id"
    users ||--o{ pos_held_transactions : "customer_id"
    shops ||--o{ pos_held_transactions : "shop_id"
    dues ||--o{ pos_payments : "due_id"
    pos_sales ||--o{ pos_payments : "sale_id"
    products ||--o{ pos_sale_items : "product_id"
    pos_sales ||--o{ pos_sale_items : "sale_id"
    product_variants ||--o{ pos_sale_items : "variant_id"
    shops ||--o{ pos_sales : "shop_id"
    users ||--o{ pos_sales : "user_id"
    product_categories ||--o{ product_categories : "parent_category_id"
    shops ||--o{ product_categories : "shop_id"
    products ||--o{ product_images : "product_id"
    products ||--o{ product_variants : "product_id"
    product_categories ||--o{ products : "category_id"
    shops ||--o{ products : "shop_id"
    reviews ||--o{ review_reports : "review_id"
    admins ||--o{ review_reports : "reviewed_by"
    dues ||--o{ reviews : "due_id"
    shops ||--o{ saved_shops : "shop_id"
    users ||--o{ saved_shops : "user_id"
    scheduled_jobs ||--o{ scheduled_job_logs : "job_id"
    users ||--o{ score_verification_logs : "user_id"
    admins ||--o{ security_alerts : "resolved_by"
    payments ||--o{ settlement_items : "payment_id"
    shop_settlements ||--o{ settlement_items : "settlement_id"
    account_managers ||--o{ shop_account_manager : "manager_id"
    shops ||--o{ shop_account_manager : "shop_id"
    shops ||--o{ shop_bank_accounts : "shop_id"
    shops ||--o{ shop_customers : "shop_id"
    users ||--o{ shop_customers : "user_id"
    shops ||--o{ shop_documents : "shop_id"
    early_access_features ||--o{ shop_early_access : "feature_id"
    shops ||--o{ shop_early_access : "shop_id"
    shops ||--o{ shop_sessions : "shop_id"
    shops ||--o{ shop_settings : "shop_id"
    shop_bank_accounts ||--o{ shop_settlements : "shop_bank_account_id"
    shops ||--o{ shop_settlements : "shop_id"
    subscription_plans ||--o{ shop_subscriptions : "plan_id"
    shops ||--o{ shop_subscriptions : "shop_id"
    shops ||--o{ shop_working_hours : "shop_id"
    addresses ||--o{ shops : "address_id"
    users ||--o{ shops : "owner_id"
    shop_types ||--o{ shops : "shop_type_id"
    subscription_plans ||--o{ subscription_payments : "plan_id"
    shops ||--o{ subscription_payments : "shop_id"
    shop_subscriptions ||--o{ subscription_payments : "subscription_id"
    support_ticket_categories ||--o{ support_ticket_categories : "parent_category_id"
    support_tickets ||--o{ support_ticket_replies : "ticket_id"
    admins ||--o{ support_tickets : "assigned_to"
    support_ticket_categories ||--o{ support_tickets : "category_id"
    admins ||--o{ system_settings : "updated_by"
    shops ||--o{ tier_feature_usage : "shop_id"
    subscription_plans ||--o{ tier_upgrade_history : "from_plan_id"
    shops ||--o{ tier_upgrade_history : "shop_id"
    subscription_plans ||--o{ tier_upgrade_history : "to_plan_id"
    users ||--o{ user_bank_accounts : "user_id"
    credit_score_factors ||--o{ user_credit_factors : "factor_id"
    users ||--o{ user_credit_factors : "user_id"
    users ||--o{ user_devices : "user_id"
    users ||--o{ user_documents : "user_id"
    users ||--o{ user_preferences : "user_id"
    users ||--o{ user_sessions : "user_id"
    addresses ||--o{ users : "permanent_address_id"
    addresses ||--o{ users : "present_address_id"
    users ||--o{ users : "referred_by"
```

---

*Generated by `npm run schema` — scripts/dump-schema.js*
