-- Migration: 004_update_users_terms_accepted.sql
-- Created: 2026-01-12
-- Description: Change terms_accepted_at (timestamptz) to terms_accepted (boolean)

-- Step 1: Add the new boolean column
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;

-- Step 2: Migrate existing data (if terms_accepted_at has a value, set terms_accepted to TRUE)
-- Only run if the column exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'terms_accepted_at') THEN
        UPDATE users SET terms_accepted = TRUE WHERE terms_accepted_at IS NOT NULL;
    END IF;
END $$;

-- Step 3: Drop the old column
ALTER TABLE users DROP COLUMN IF EXISTS terms_accepted_at;
