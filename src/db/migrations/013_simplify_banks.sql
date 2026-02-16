-- =============================================
-- Migration 013: Simplify Bank System
-- =============================================
-- Changes:
-- 1. Drop bank_branches, bank_contacts, bank_documents tables
-- 2. Remove unnecessary columns from banks table
-- 3. Keep: bank_name, bank_email, password_hash, bank_phone, bank_logo, status + auth fields
-- 4. System now supports only ONE bank (enforced at application level)
-- =============================================

-- Step 1: Drop dependent tables (CASCADE handles FKs)
DROP TABLE IF EXISTS bank_branches CASCADE;
DROP TABLE IF EXISTS bank_contacts CASCADE;
DROP TABLE IF EXISTS bank_documents CASCADE;

-- Step 2: Remove unnecessary columns from banks table
-- Remove head office address FK first
ALTER TABLE banks DROP CONSTRAINT IF EXISTS banks_head_office_address_id_fkey;

-- Drop columns we no longer need
ALTER TABLE banks DROP COLUMN IF EXISTS bank_code;
ALTER TABLE banks DROP COLUMN IF EXISTS bank_short_code;
ALTER TABLE banks DROP COLUMN IF EXISTS hotline_number;
ALTER TABLE banks DROP COLUMN IF EXISTS website_url;
ALTER TABLE banks DROP COLUMN IF EXISTS head_office_address_id;
ALTER TABLE banks DROP COLUMN IF EXISTS bank_license_no;
ALTER TABLE banks DROP COLUMN IF EXISTS license_issue_date;
ALTER TABLE banks DROP COLUMN IF EXISTS license_expiry_date;
ALTER TABLE banks DROP COLUMN IF EXISTS regulatory_authority;
ALTER TABLE banks DROP COLUMN IF EXISTS swift_code;
ALTER TABLE banks DROP COLUMN IF EXISTS routing_number;
ALTER TABLE banks DROP COLUMN IF EXISTS created_by;
ALTER TABLE banks DROP COLUMN IF EXISTS login_count;

-- Step 3: Clean up orphaned head office addresses (best effort)
-- The head_office_address_id column is dropped above, so just clean by entity_type
DELETE FROM addresses WHERE entity_type = 'BANK_HEAD_OFFICE';

-- Step 4: Verify final banks table structure
-- Remaining columns should be:
-- id (UUID PK), bank_name, bank_email, password_hash, bank_phone, bank_logo,
-- status, email_verified, failed_login_attempts, lockout_until,
-- last_login, last_login_ip, created_at, updated_at

-- Done!
-- Tables dropped: bank_branches, bank_contacts, bank_documents
-- Banks table simplified to minimal fields
-- System now supports single bank (enforced in application code)
