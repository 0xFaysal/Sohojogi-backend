# SQL Query Audit Report — Sohojogi Admin Module

> Generated from a thorough audit of all backend admin service files and frontend admin components  
> against the actual database schema (`current-schema.md`, auto-generated 2/19/2026).

---

## Legend

| Severity    | Meaning                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------ |
| 🔴 CRITICAL | Will cause a runtime SQL error (column/table doesn't exist, NOT NULL violation, CHECK violation) |
| 🟡 WARNING  | Logical mismatch that may cause wrong data or silent failures                                    |
| 🟢 INFO     | Minor or cosmetic issue                                                                          |

---

## 1. `disputes.service.js`

### 🔴 1.1 — `dispute_id` column alias used as if it were a real column

- **Code:** `d.dispute_id` used in SELECT/WHERE throughout the file
- **Schema:** `disputes` PK is `id` (uuid). There is no column named `dispute_id`.
- **Note:** There IS a column `dispute_code` (varchar(20)). If the code means the PK, use `d.id`.

### 🔴 1.2 — `escalated_at` does not exist

- **Code:** `d.escalated_at` selected in dispute detail queries
- **Schema:** `disputes` has no `escalated_at` column. Only `resolved_at` and `updated_at`.

### 🔴 1.3 — `escalation_reason` does not exist

- **Code:** `d.escalation_reason` selected in dispute queries
- **Schema:** `disputes` has no `escalation_reason`. Only `resolution_notes` and `description`.

### 🔴 1.4 — `dispute_messages.message_id` does not exist

- **Code:** `dm.message_id` in dispute-messages query
- **Schema:** `dispute_messages` PK is `id` (integer). No `message_id` column.

### 🔴 1.5 — Invalid dispute priority: `CRITICAL`

- **Code:** `priority = 'CRITICAL'` used in `escalateDispute()` and `getDisputeStats()`
- **Schema CHECK:** `disputes.priority` allows only: **LOW, MEDIUM, HIGH, URGENT**
- **Fix:** Replace `'CRITICAL'` → `'URGENT'`

### 🔴 1.6 — Invalid dispute status: `IN_PROGRESS`

- **Code:** `status = 'IN_PROGRESS'` in `getDisputeStats()`
- **Schema CHECK:** `disputes.status` allows: **OPEN, UNDER_REVIEW, PENDING_RESPONSE, RESOLVED, CLOSED, ESCALATED**
- **Fix:** Replace `'IN_PROGRESS'` → `'UNDER_REVIEW'`

### 🔴 1.7 — Invalid resolution values: `COMPROMISE` and `DISMISSED`

- **Code:** `resolveDispute()` accepts/sets `resolution` to `'COMPROMISE'` or `'DISMISSED'`
- **Schema CHECK:** `disputes.resolution` allows only: **FAVOR_USER, FAVOR_SHOP, PARTIAL, NO_ACTION, REFUND**
- **Fix:** `'COMPROMISE'` → `'PARTIAL'`, `'DISMISSED'` → `'NO_ACTION'`

### 🔴 1.8 — `audit_trails` INSERT uses wrong column names

- **Code:** Inserts with columns `admin_id`, `metadata`
- **Schema:** `audit_trails` has `actor_type` + `actor_id` (not `admin_id`), and `old_values` + `new_values` (not `metadata`)
- **Fix:** Use `actor_type = 'ADMIN', actor_id = $adminId, new_values = $details`

### 🔴 1.9 — `admins.is_active` does not exist

- **Code:** `a.is_active = true` in `getAvailableAdmins()`
- **Schema:** `admins` has `status` (ACTIVE/SUSPENDED/INACTIVE), not `is_active`
- **Fix:** `a.status = 'ACTIVE'`

### 🔴 1.10 — `admins.first_name`/`admins.last_name` do not exist

- **Code:** `a.first_name`, `a.last_name` selected in admin joins
- **Schema:** `admins` has only `full_name` (varchar(100))
- **Fix:** Use `a.full_name`

---

## 2. `audit.service.js`

### 🔴 2.1 — Invalid `admin_audit_logs.action_type` value: `BAN`

- **Code:** Stats filter includes `'BAN'` in action_type check
- **Schema CHECK:** `action_type` allows: **LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, SUSPEND, RESOLVE, EXPORT**
- **Fix:** Use `'SUSPEND'` or add `'BAN'` to the DB CHECK constraint

### 🔴 2.2 — Invalid `admin_audit_logs.target_type` values

- **Code:** Sets `target_type` to `'SECURITY_ALERT'`, `'BLACKLIST'`, `'SESSION'`
- **Schema CHECK:** `target_type` allows only: **USER, SHOP, BANK, ADMIN, DISPUTE, SETTING, LOAN, TRANSACTION**
- **Fix:** Map to nearest valid value (e.g., `'SECURITY_ALERT'` → `'ADMIN'`, `'BLACKLIST'` → `'USER'`) or expand the CHECK

### 🟡 2.3 — `admin_audit_logs.ip_address` is NOT NULL

- **Code:** Various audit log inserts omit `ip_address` or set it to NULL
- **Schema:** `ip_address inet NOT NULL` — inserts without it will fail
- **Fix:** Always pass the request IP address, or alter the column to be nullable

---

## 3. `settings.service.js`

### 🔴 3.1 — Table `subscription_tiers` does not exist

- **Code:** `SELECT * FROM subscription_tiers ...` in tier config queries
- **Schema:** The correct table is **`subscription_plans`**
- **Fix:** Replace all `subscription_tiers` → `subscription_plans`

### 🔴 3.2 — Column `tier_type` does not exist on `subscription_tiers`/`subscription_plans`

- **Code:** References `tier_type` column
- **Schema:** `subscription_plans` has `plan_code` (FREE/PRO/ENTERPRISE) and `plan_name`
- **Fix:** Replace `tier_type` → `plan_code`

### 🔴 3.3 — Column `tier_name`, `sort_order` on `subscription_tiers`

- **Code:** References `tier_name, price_monthly, price_yearly, features, limits, sort_order`
- **Schema (`subscription_plans`):** Has `plan_name, price_monthly, price_yearly, features` but NOT `limits` or `sort_order`
- **Fix:** Map `tier_name` → `plan_name`, remove `limits` and `sort_order`

### 🔴 3.4 — `shops.tier_type` does not exist

- **Code:** Stats query references `shops.tier_type`
- **Schema:** `shops` has no `tier_type` column. Shops have `shop_type_id` FK → `shop_types`
- **Fix:** Remove or JOIN through `shop_subscriptions` → `subscription_plans` to get plan info

### 🔴 3.5 — Table `payment_methods` does not exist

- **Code:** Queries `payment_methods` table
- **Schema:** No such table exists in the 107 tables

### 🔴 3.6 — `audit_trails` uses `admin_id` and `metadata`

- **Code:** Inserts into `audit_trails` with columns `admin_id`, `metadata`
- **Schema:** Correct columns are `actor_type`, `actor_id`, `new_values`
- (Same issue as 1.8)

---

## 4. `communication.service.js`

### 🔴 4.1 — Table `notification_broadcasts` does not exist

- **Code:** INSERT/SELECT/UPDATE on `notification_broadcasts`
- **Schema:** Not in the 107 tables. Need to create this table or use `notifications`/`notification_queue`

### 🔴 4.2 — Table `targeted_notifications` does not exist

- **Code:** INSERT/SELECT on `targeted_notifications`
- **Schema:** Not in the 107 tables

### 🔴 4.3 — Table `email_campaigns` does not exist

- **Code:** INSERT/SELECT on `email_campaigns`
- **Schema:** Not in the 107 tables

### 🔴 4.4 — Table `sms_campaigns` does not exist

- **Code:** INSERT/SELECT on `sms_campaigns`
- **Schema:** Not in the 107 tables

### 🔴 4.5 — Table `email_queue` does not exist

- **Code:** INSERT into `email_queue` in `_queueMassEmails()`
- **Schema:** Not in the 107 tables

### 🔴 4.6 — Table `sms_queue` does not exist

- **Code:** INSERT into `sms_queue` in `_queueSMSMessages()`
- **Schema:** Not in the 107 tables

### 🔴 4.7 — `users.full_name` does not exist

- **Code:** CASE/COALESCE using `users.full_name` in message history queries
- **Schema:** `users` has `first_name` and `last_name`, NOT `full_name`
- **Fix:** Use `CONCAT(u.first_name, ' ', u.last_name)` or `u.first_name || ' ' || u.last_name`

### 🔴 4.8 — `banks.is_active` does not exist

- **Code:** `SELECT id FROM banks WHERE is_active = true` in `_getRecipientsByAudience()`
- **Schema:** `banks` has `status` (ACTIVE/SUSPENDED/INACTIVE), not `is_active`
- **Fix:** `WHERE status = 'ACTIVE'`

### 🔴 4.9 — `shops.contact_email` and `shops.contact_phone` do not exist

- **Code:** `SELECT contact_email FROM shops ...` and `SELECT contact_phone FROM shops ...` in `_getEmailRecipients()` and `_getSMSRecipients()`
- **Schema:** `shops` has `shop_email` and `shop_phone`
- **Fix:** `contact_email` → `shop_email`, `contact_phone` → `shop_phone`

### 🔴 4.10 — `admin_audit_logs` INSERT uses wrong column names

- **Code:** `INSERT INTO admin_audit_logs (admin_id, action, entity_type, details, ip_address, ...)`
- **Schema columns:** `admin_id, action_type, target_type, target_id, old_value, new_value, description, ip_address, user_agent`
- **Issues:**
    - `action` → should be `action_type`
    - `entity_type` → should be `target_type`
    - `details` → should be `new_value` or `description`
    - `ip_address = NULL` → violates NOT NULL

### 🔴 4.11 — `admin_audit_logs.target_type = 'COMMUNICATION'` is invalid

- **Schema CHECK:** Allows only USER, SHOP, BANK, ADMIN, DISPUTE, SETTING, LOAN, TRANSACTION

### 🔴 4.12 — `admin_audit_logs.action_type` values exceed varchar(15) and violate CHECK

- **Code:** Action values like `'SEND_BROADCAST_NOTIFICATION'`, `'SEND_TARGETED_NOTIFICATION'`, `'CREATE_ANNOUNCEMENT'`, etc.
- **Schema:** `action_type` is `varchar(15)` with CHECK (LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, SUSPEND, RESOLVE, EXPORT)
- **Fix:** Use short standard values like `'CREATE'`, `'UPDATE'`, `'DELETE'`

---

## 5. `reports.service.js`

### 🔴 5.1 — Invalid dispute status: `IN_PROGRESS`

- **Code:** `disputes.status = 'IN_PROGRESS'` in platform overview query
- **Schema CHECK:** Valid: OPEN, UNDER_REVIEW, PENDING_RESPONSE, RESOLVED, CLOSED, ESCALATED
- **Fix:** `'IN_PROGRESS'` → `'UNDER_REVIEW'`

### 🔴 5.2 — `shops.tier_type` does not exist

- **Code:** `shops.tier_type` referenced in multiple report queries
- **Schema:** No such column on `shops`
- **Fix:** Remove or JOIN through subscriptions

### 🟡 5.3 — `user_sessions.last_active` → should be `last_activity`

- **Code:** References `user_sessions.last_active`
- **Schema:** Column is named `last_activity`
- **Fix:** `last_active` → `last_activity`

---

## 6. `users.service.js`

### 🔴 6.1 — `credit_scores.score` does not exist

- **Code:** References `cs.score` in user/credit queries
- **Schema:** Column is `current_score` (integer)
- **Fix:** `cs.score` → `cs.current_score`

### 🔴 6.2 — `credit_scores.tier` does not exist

- **Code:** References `cs.tier`
- **Schema:** Column is `score_tier` (varchar(15))
- **Fix:** `cs.tier` → `cs.score_tier`

### 🔴 6.3 — `credit_scores.max_credit_limit` does not exist

- **Code:** References `cs.max_credit_limit`
- **Schema:** Column is `credit_limit` (numeric(12,2))
- **Fix:** `cs.max_credit_limit` → `cs.credit_limit`

### 🔴 6.4 — `notifications` table INSERT with wrong column structure

- **Code:** `INSERT INTO notifications (user_id, type, title, message, data/priority) ...`
- **Schema:** `notifications` has `(recipient_type, recipient_id, notification_type, title, message, data, channel, is_read, delivery_status, ...)`
- **Fix:** Use `recipient_type = 'USER', recipient_id = $userId, notification_type = ..., channel = 'IN_APP'`

### 🔴 6.5 — `user_sessions.ended_at` does not exist

- **Code:** References `ended_at` in session queries
- **Schema:** `user_sessions` has no `ended_at` column. Sessions have `is_active` and `expires_at`.
- **Fix:** Use `is_active = false` or `expires_at`

### 🔴 6.6 — `audit_trails.event_type` does not exist

- **Code:** `getUserActivity()` filters by `event_type` on `audit_trails`
- **Schema:** The column is `action` (varchar(100))
- **Fix:** `event_type` → `action`

### 🔴 6.7 — `admins.first_name`/`admins.last_name` do not exist

- **Code:** Selects `a.first_name, a.last_name` when joining admins
- **Schema:** `admins` has only `full_name`
- **Fix:** Use `a.full_name`

### 🔴 6.8 — `admins.is_active` does not exist

- **Code:** Checks `admins.is_active` in queries
- **Schema:** `admins` has `status` column
- **Fix:** `a.is_active = true` → `a.status = 'ACTIVE'`

---

## 7. `transactions.service.js`

### 🔴 7.1 — `dues.current_amount` does not exist

- **Code:** `d.current_amount` in transaction queries
- **Schema:** Column is `current_balance` (numeric(10,2))
- **Fix:** `d.current_amount` → `d.current_balance`

### 🔴 7.2 — `dues.paid_date` does not exist

- **Code:** References `d.paid_date`
- **Schema:** Column is `paid_at` (timestamp with time zone)
- **Fix:** `d.paid_date` → `d.paid_at`

### 🔴 7.3 — `credit_scores.score` does not exist

- **Code:** `cs.score`
- **Schema:** `current_score`
- **(Same as 6.1)**

### 🔴 7.4 — `payments.payment_date` does not exist

- **Code:** `p.payment_date`
- **Schema:** `payments` has `created_at` (for when payment was made), no `payment_date`
- **Fix:** `p.payment_date` → `p.created_at`

### 🔴 7.5 — `audit_trails` INSERT uses `admin_id` and `metadata`

- (Same pattern as 1.8 — wrong column names for `audit_trails`)

### 🔴 7.6 — `notifications` INSERT with wrong column structure

- (Same issue as 6.4)

### 🟡 7.7 — `dues.cancelled_at` and `dues.cancellation_reason` may not exist

- **Code:** Sets these columns in cancel transaction flow
- **Schema:** `dues` has no `cancelled_at` or `cancellation_reason` columns
- **Fix:** Remove these columns from the UPDATE, or add them via migration

---

## 8. `shops.service.js`

### 🟡 8.1 — `notifications` INSERT with non-standard structure

- **Code:** `INSERT INTO notifications (recipient_type, recipient_id, notification_type, title, message, channel)`
- **Schema:** `notifications` table has these columns ✓, but this service omits `delivery_status` (defaults to 'PENDING' ✓)
- **Status:** Mostly correct, but ensure all NOT NULL columns are provided

### 🟢 8.2 — `audit_trails` usage is correct ✓

- Uses `actor_type, actor_id, action, entity_type, entity_id, new_values, reason` — matches schema

---

## 9. `banks.service.js`

### 🔴 9.1 — Invalid `admin_audit_logs.action_type`: `ACTIVATE`

- **Code:** Sets `action_type = 'ACTIVATE'` when activating a bank
- **Schema CHECK:** Not in allowed list (LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, SUSPEND, RESOLVE, EXPORT)
- **Fix:** Use `'APPROVE'` or `'UPDATE'`

### 🔴 9.2 — Invalid `admin_audit_logs.action_type`: `FORCE_LOGOUT`

- **Code:** `action_type = 'FORCE_LOGOUT'`
- **Schema CHECK:** Not valid. Also exceeds varchar(15) limit (12 chars, OK on length but not in CHECK)
- **Fix:** Use `'LOGOUT'` or `'DELETE'`

### 🔴 9.3 — Invalid `admin_audit_logs.target_type`: `SESSION`

- **Code:** `target_type = 'SESSION'`
- **Schema CHECK:** Not in allowed list
- **Fix:** Use `'BANK'`

### 🟡 9.4 — `admin_audit_logs.ip_address` NOT NULL violation

- **Code:** If ip_address is not passed, the INSERT will fail
- **Schema:** `ip_address inet NOT NULL`

---

## 10. `app.service.js`

### 🔴 10.1 — `admin_audit_logs` INSERT uses entirely wrong column names

- **Code:**
    ```sql
    INSERT INTO admin_audit_logs (admin_id, action, entity_type, details, ip_address, created_at)
    VALUES ($1, $2, 'APP_CONTENT', $3, NULL, NOW())
    ```
- **Schema columns:** `admin_id, action_type, target_type, target_id, old_value, new_value, description, ip_address, user_agent, created_at`
- **Issues:**
    1. `action` → should be `action_type`
    2. `entity_type` → should be `target_type`
    3. `details` → no such column, use `new_value` or `description`
    4. `ip_address = NULL` → violates NOT NULL constraint
    5. Value `'APP_CONTENT'` for target_type → not in CHECK constraint

### 🔴 10.2 — `admin_audit_logs.action_type` values exceed varchar(15) and violate CHECK

- **Code values:** `'CREATE_FAQ'` (10), `'UPDATE_FAQ'` (10), `'DELETE_FAQ'` (10), `'CREATE_BANNER'` (13), `'UPDATE_BANNER'` (13), `'DELETE_BANNER'` (13), `'CREATE_SHOP_TYPE'` (16 > 15!), `'UPDATE_SHOP_TYPE'` (16 > 15!), `'DELETE_SHOP_TYPE'` (16 > 15!), `'UPDATE_PUSH_CONFIG'` (18 > 15!), `'CREATE_FEATURE_FLAG'` (19 > 15!), `'UPDATE_FEATURE_FLAG'` (19 > 15!), `'TOGGLE_FEATURE_FLAG'` (19 > 15!), `'DELETE_FEATURE_FLAG'` (19 > 15!), `'CREATE_APP_VERSION'` (18 > 15!), `'UPDATE_APP_VERSION'` (18 > 15!)
- **Schema:** `action_type varchar(15)` CHECK (LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, SUSPEND, RESOLVE, EXPORT)
- **Fix:** Use `'CREATE'`, `'UPDATE'`, `'DELETE'` and put the detail in `target_type` + `description`

### 🟢 10.3 — `shop_types` queries are correct ✓

- Columns `id, type_name, description, icon, is_active, created_at` all match schema
- No `bengali_name` referenced (good — it doesn't exist in schema)

### 🟢 10.4 — `feature_flags` queries are correct ✓

- All columns match the schema

### 🟢 10.5 — `app_versions` queries are correct ✓

- All columns match the schema

### 🟢 10.6 — `admins.full_name` used correctly in feature_flags JOIN ✓

---

## 11. `revenue.service.js`

### 🔴 11.1 — `admin_audit_logs.action_type` values exceed varchar(15) and violate CHECK

- **Code values:** `'MANUAL_PAYMENT_RECORDED'` (24 > 15!), `'REFUND_ISSUED'` (13)
- **Schema:** varchar(15) CHECK (LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, SUSPEND, RESOLVE, EXPORT)
- **Fix:** Use `'CREATE'` for manual payment, `'UPDATE'` for refund

### 🔴 11.2 — `admin_audit_logs.target_type = 'PAYMENT'` is invalid

- **Schema CHECK:** Allows USER, SHOP, BANK, ADMIN, DISPUTE, SETTING, LOAN, TRANSACTION
- **Fix:** Use `'TRANSACTION'`

### 🔴 11.3 — `admin_audit_logs.ip_address` NOT NULL — missing from INSERT

- **Code:** The `createAuditLog` helper does not include `ip_address`
- **Schema:** `ip_address inet NOT NULL`

### 🟡 11.4 — `platform_revenue.revenue_type = 'REFUND'` may not be valid

- **Schema CHECK:** Allows LOAN_COMMISSION, SUBSCRIPTION, POS_FEE, PAYMENT_FEE, PENALTY, OTHER
- `'REFUND'` is not in the CHECK constraint
- **Fix:** Use `'OTHER'` or add `'REFUND'` to the CHECK constraint

---

## FRONTEND — Hardcoded Enum Mismatches

## 12. `AdminDisputesTab.jsx`

### 🔴 12.1 — Status filter includes `IN_PROGRESS`

- **Code:** `["OPEN", "IN_PROGRESS", "ESCALATED", "RESOLVED", "CLOSED"]`
- **Schema:** OPEN, **UNDER_REVIEW**, **PENDING_RESPONSE**, RESOLVED, CLOSED, ESCALATED
- **Fix:** Replace `IN_PROGRESS` → `UNDER_REVIEW`, add `PENDING_RESPONSE`

### 🔴 12.2 — Priority filter/options include `CRITICAL`

- **Code:** `["CRITICAL", "HIGH", "MEDIUM", "LOW"]` (filter) and `["LOW", "MEDIUM", "HIGH", "CRITICAL"]` (update)
- **Schema:** LOW, MEDIUM, HIGH, **URGENT**
- **Fix:** Replace `CRITICAL` → `URGENT`

### 🔴 12.3 — Resolution options include `COMPROMISE` and `DISMISSED`

- **Code:**
    ```html
    <option value="FAVOR_USER">Favor User</option>
    <option value="FAVOR_SHOP">Favor Shop</option>
    <option value="COMPROMISE">Compromise</option>
    <option value="DISMISSED">Dismissed</option>
    ```
- **Schema:** FAVOR_USER, FAVOR_SHOP, **PARTIAL**, **NO_ACTION**, **REFUND**
- **Fix:** Replace `COMPROMISE` → `PARTIAL`, `DISMISSED` → `NO_ACTION`, add `REFUND`

### 🟡 12.4 — CSS class map includes `IN_PROGRESS` and `CRITICAL`

- **Code:** `IN_PROGRESS: "text-blue-400 bg-blue-500/20"` and `CRITICAL: "text-red-400 bg-red-500/20"`
- **Fix:** Replace with `UNDER_REVIEW` / `PENDING_RESPONSE` and `URGENT`

---

## 13. `AdminCommunicationTab.jsx`

### 🟡 13.1 — Announcement type includes `URGENT`

- **Code:** `<option value="URGENT">Urgent</option>`
- **Schema:** `announcements.announcement_type` CHECK: INFO, WARNING, **MAINTENANCE**, **UPDATE**, **PROMOTION**
- **Fix:** Replace `URGENT` with the missing valid types (MAINTENANCE, UPDATE, PROMOTION)

### 🟡 13.2 — Severity styling references `CRITICAL`

- **Code:** `a.severity === "CRITICAL"`
- **Note:** This may be for `security_alerts.severity` which DOES allow CRITICAL. Context-dependent — verify if this is for announcements (invalid) or security alerts (valid).

---

## 14. `AdminUsersTab.jsx`

### 🟢 14.1 — User status values are correct ✓

- **Code:** ACTIVE, SUSPENDED, BANNED, DEACTIVATED
- **Schema:** ACTIVE, PENDING_VERIFICATION, SUSPENDED, BANNED, DEACTIVATED — all frontend values are valid

---

## 15. `AdminTransactionsTab.jsx`

### 🟢 15.1 — Dues status values are correct ✓

- **Code:** `["", "ACTIVE", "PAID", "PARTIALLY_PAID", "OVERDUE", "CANCELLED", "DISPUTED"]`
- **Schema CHECK:** PENDING_APPROVAL, ACTIVE, PARTIALLY_PAID, PAID, OVERDUE, CANCELLED, DISPUTED
- **Note:** `PENDING_APPROVAL` is missing from the frontend filter. Add it if users should be able to filter by it.

---

## Summary of ALL Issues by Severity

### 🔴 CRITICAL Issues (Will break at runtime) — 40 issues

| #   | File                     | Issue                                                                |
| --- | ------------------------ | -------------------------------------------------------------------- |
| 1   | disputes.service.js      | `dispute_id` → `id`                                                  |
| 2   | disputes.service.js      | `escalated_at` doesn't exist                                         |
| 3   | disputes.service.js      | `escalation_reason` doesn't exist                                    |
| 4   | disputes.service.js      | `dispute_messages.message_id` → `id`                                 |
| 5   | disputes.service.js      | Priority `CRITICAL` → `URGENT`                                       |
| 6   | disputes.service.js      | Status `IN_PROGRESS` → `UNDER_REVIEW`                                |
| 7   | disputes.service.js      | Resolution `COMPROMISE`/`DISMISSED` → `PARTIAL`/`NO_ACTION`          |
| 8   | disputes.service.js      | `audit_trails` wrong columns (admin_id, metadata)                    |
| 9   | disputes.service.js      | `admins.is_active` → `status = 'ACTIVE'`                             |
| 10  | disputes.service.js      | `admins.first_name/last_name` → `full_name`                          |
| 11  | audit.service.js         | `action_type = 'BAN'` not in CHECK                                   |
| 12  | audit.service.js         | `target_type` SECURITY_ALERT/BLACKLIST/SESSION not in CHECK          |
| 13  | settings.service.js      | Table `subscription_tiers` → `subscription_plans`                    |
| 14  | settings.service.js      | Column `tier_type` doesn't exist                                     |
| 15  | settings.service.js      | Columns `tier_name`, `sort_order`, `limits` don't exist              |
| 16  | settings.service.js      | `shops.tier_type` doesn't exist                                      |
| 17  | settings.service.js      | Table `payment_methods` doesn't exist                                |
| 18  | settings.service.js      | `audit_trails` wrong columns                                         |
| 19  | communication.service.js | Table `notification_broadcasts` doesn't exist                        |
| 20  | communication.service.js | Table `targeted_notifications` doesn't exist                         |
| 21  | communication.service.js | Table `email_campaigns` doesn't exist                                |
| 22  | communication.service.js | Table `sms_campaigns` doesn't exist                                  |
| 23  | communication.service.js | Table `email_queue` doesn't exist                                    |
| 24  | communication.service.js | Table `sms_queue` doesn't exist                                      |
| 25  | communication.service.js | `users.full_name` → `first_name`/`last_name`                         |
| 26  | communication.service.js | `banks.is_active` → `status = 'ACTIVE'`                              |
| 27  | communication.service.js | `shops.contact_email/contact_phone` → `shop_email/shop_phone`        |
| 28  | communication.service.js | `admin_audit_logs` wrong column names                                |
| 29  | communication.service.js | `admin_audit_logs.target_type = 'COMMUNICATION'` invalid             |
| 30  | communication.service.js | `admin_audit_logs.action_type` values exceed varchar(15)/CHECK       |
| 31  | reports.service.js       | Status `IN_PROGRESS` → `UNDER_REVIEW`                                |
| 32  | reports.service.js       | `shops.tier_type` doesn't exist                                      |
| 33  | users.service.js         | `credit_scores.score` → `current_score`                              |
| 34  | users.service.js         | `credit_scores.tier` → `score_tier`                                  |
| 35  | users.service.js         | `credit_scores.max_credit_limit` → `credit_limit`                    |
| 36  | users.service.js         | `notifications` INSERT wrong columns                                 |
| 37  | users.service.js         | `user_sessions.ended_at` doesn't exist                               |
| 38  | users.service.js         | `audit_trails.event_type` → `action`                                 |
| 39  | users.service.js         | `admins.first_name/last_name` → `full_name`                          |
| 40  | users.service.js         | `admins.is_active` → `status = 'ACTIVE'`                             |
| 41  | transactions.service.js  | `dues.current_amount` → `current_balance`                            |
| 42  | transactions.service.js  | `dues.paid_date` → `paid_at`                                         |
| 43  | transactions.service.js  | `credit_scores.score` → `current_score`                              |
| 44  | transactions.service.js  | `payments.payment_date` → `created_at`                               |
| 45  | transactions.service.js  | `audit_trails` wrong column names                                    |
| 46  | transactions.service.js  | `notifications` INSERT wrong columns                                 |
| 47  | banks.service.js         | `action_type = 'ACTIVATE'` not in CHECK                              |
| 48  | banks.service.js         | `action_type = 'FORCE_LOGOUT'` not in CHECK                          |
| 49  | banks.service.js         | `target_type = 'SESSION'` not in CHECK                               |
| 50  | app.service.js           | `admin_audit_logs` wrong column names (action, entity_type, details) |
| 51  | app.service.js           | `admin_audit_logs.action_type` values exceed varchar(15)             |
| 52  | app.service.js           | `admin_audit_logs.target_type = 'APP_CONTENT'` invalid               |
| 53  | revenue.service.js       | `admin_audit_logs.action_type` values exceed varchar(15)             |
| 54  | revenue.service.js       | `admin_audit_logs.target_type = 'PAYMENT'` invalid                   |
| 55  | AdminDisputesTab.jsx     | Status filter has `IN_PROGRESS`                                      |
| 56  | AdminDisputesTab.jsx     | Priority has `CRITICAL`                                              |
| 57  | AdminDisputesTab.jsx     | Resolution has `COMPROMISE`/`DISMISSED`                              |

### 🟡 WARNING Issues — 8 issues

| #   | File                      | Issue                                                   |
| --- | ------------------------- | ------------------------------------------------------- |
| 1   | audit.service.js          | `admin_audit_logs.ip_address` NOT NULL violation        |
| 2   | reports.service.js        | `user_sessions.last_active` → `last_activity`           |
| 3   | transactions.service.js   | `dues.cancelled_at/cancellation_reason` don't exist     |
| 4   | banks.service.js          | `admin_audit_logs.ip_address` NOT NULL                  |
| 5   | revenue.service.js        | `admin_audit_logs.ip_address` NOT NULL                  |
| 6   | revenue.service.js        | `platform_revenue.revenue_type = 'REFUND'` not in CHECK |
| 7   | AdminCommunicationTab.jsx | announcement type `URGENT` not valid                    |
| 8   | AdminDisputesTab.jsx      | CSS class maps for `IN_PROGRESS`/`CRITICAL`             |

---

## Cross-Cutting Issues (Systemic)

### A. `admins.full_name` vs `first_name`/`last_name`

**Affected files:** disputes.service.js, users.service.js (and potentially others in JOINs)  
**Root cause:** Code was written assuming admins has separate name fields  
**Fix:** Replace all `a.first_name`, `a.last_name` with `a.full_name`

### B. `admins.is_active` vs `admins.status`

**Affected files:** disputes.service.js, users.service.js  
**Fix:** Replace `is_active = true` with `status = 'ACTIVE'`

### C. `audit_trails` column mismatches

**Affected files:** disputes.service.js, settings.service.js, transactions.service.js  
**Correct columns:** `actor_type, actor_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, reason`  
**Commonly wrong:** `admin_id` → `actor_id`+`actor_type`, `metadata` → `new_values`, `event_type` → `action`

### D. `admin_audit_logs` misuse across all files

**Affected files:** app.service.js, communication.service.js, revenue.service.js, banks.service.js, audit.service.js  
**Issues:**

1. Wrong column names (`action`→`action_type`, `entity_type`→`target_type`, `details`→`new_value`)
2. `ip_address` NOT NULL constraint violated
3. Custom `action_type` values not in CHECK constraint
4. Custom `target_type` values not in CHECK constraint
5. Values exceeding `varchar(15)` length limit

### E. `notifications` table INSERT inconsistency

**Affected files:** users.service.js, transactions.service.js  
**Wrong pattern:** `(user_id, type, title, message, data)`  
**Correct pattern:** `(recipient_type, recipient_id, notification_type, title, message, data, channel, delivery_status)`

### F. `credit_scores` column naming

**Affected files:** users.service.js, transactions.service.js  
**Fixes:** `score` → `current_score`, `tier` → `score_tier`, `max_credit_limit` → `credit_limit`

### G. Non-existent communication tables (6 tables)

**Affected file:** communication.service.js  
**Tables needed:** `notification_broadcasts`, `targeted_notifications`, `email_campaigns`, `sms_campaigns`, `email_queue`, `sms_queue`  
**Resolution:** Either create these tables via migration or refactor to use existing tables (`notifications`, `notification_queue`)
