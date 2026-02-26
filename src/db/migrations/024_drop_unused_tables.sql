-- Migration 024: Drop unused/unnecessary tables
-- Drops 29 tables along with all their indexes, triggers, constraints, and sequences
-- Uses CASCADE to automatically remove dependent foreign keys from surviving tables

BEGIN;

-- ========================================
-- 1. First, drop FK constraints from surviving tables that reference tables being dropped
-- ========================================

-- generated_reports.report_id → report_definitions.id
ALTER TABLE IF EXISTS generated_reports DROP CONSTRAINT IF EXISTS generated_reports_report_id_fkey;

-- loan_disbursements.shop_bank_account_id → shop_bank_accounts.id
ALTER TABLE IF EXISTS loan_disbursements DROP CONSTRAINT IF EXISTS loan_disbursements_shop_bank_account_id_fkey;

-- shop_settlements.shop_bank_account_id → shop_bank_accounts.id
ALTER TABLE IF EXISTS shop_settlements DROP CONSTRAINT IF EXISTS shop_settlements_shop_bank_account_id_fkey;

-- ========================================
-- 2. Drop the FK columns from surviving tables (orphaned references)
-- ========================================

ALTER TABLE IF EXISTS generated_reports DROP COLUMN IF EXISTS report_id;
ALTER TABLE IF EXISTS loan_disbursements DROP COLUMN IF EXISTS shop_bank_account_id;
ALTER TABLE IF EXISTS shop_settlements DROP COLUMN IF EXISTS shop_bank_account_id;

-- ========================================
-- 3. Drop all 29 tables (CASCADE handles remaining cross-references between dropped tables)
--    Triggers and indexes on these tables are automatically dropped with them
-- ========================================

-- Child tables first (have FKs to other tables being dropped)
DROP TABLE IF EXISTS api_request_logs CASCADE;       -- FK → api_keys
DROP TABLE IF EXISTS custom_report_history CASCADE;  -- FK → custom_report_templates
DROP TABLE IF EXISTS shop_account_manager CASCADE;   -- FK → account_managers
DROP TABLE IF EXISTS shop_early_access CASCADE;      -- FK → early_access_features
DROP TABLE IF EXISTS sms_queue CASCADE;              -- FK → sms_campaigns
DROP TABLE IF EXISTS settlement_items CASCADE;       -- FK → shop_settlements (not dropped, but settlement_items is)

-- Parent tables
DROP TABLE IF EXISTS account_managers CASCADE;
DROP TABLE IF EXISTS api_keys CASCADE;
DROP TABLE IF EXISTS app_versions CASCADE;
DROP TABLE IF EXISTS bank_commissions CASCADE;
DROP TABLE IF EXISTS commission_rates CASCADE;
DROP TABLE IF EXISTS currency_rates CASCADE;
DROP TABLE IF EXISTS custom_report_templates CASCADE;
DROP TABLE IF EXISTS early_access_features CASCADE;
DROP TABLE IF EXISTS feature_flags CASCADE;
DROP TABLE IF EXISTS notification_templates CASCADE;
DROP TABLE IF EXISTS notification_broadcasts CASCADE;
DROP TABLE IF EXISTS notification_queue CASCADE;
DROP TABLE IF EXISTS report_definitions CASCADE;
DROP TABLE IF EXISTS review_reports CASCADE;
DROP TABLE IF EXISTS score_verification_logs CASCADE;
DROP TABLE IF EXISTS payment_receipts CASCADE;
DROP TABLE IF EXISTS scheduled_job_logs CASCADE;
DROP TABLE IF EXISTS shop_bank_accounts CASCADE;
DROP TABLE IF EXISTS shop_working_hours CASCADE;
DROP TABLE IF EXISTS sms_campaigns CASCADE;
DROP TABLE IF EXISTS user_bank_accounts CASCADE;
DROP TABLE IF EXISTS user_devices CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;

COMMIT;
