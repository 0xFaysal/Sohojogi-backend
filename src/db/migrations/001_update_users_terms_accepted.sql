-- Migration: Update users table - Change terms_accepted_at to terms_accepted
-- Created: 2026-01-12
-- Description: Replace timestamptz column with boolean column

-- Step 1: Add the new boolean column
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;

-- Step 2: Migrate existing data (if terms_accepted_at has a value, set terms_accepted to TRUE)
UPDATE users 
SET terms_accepted = TRUE 
WHERE terms_accepted_at IS NOT NULL;

-- Step 3: Drop the old column
ALTER TABLE users DROP COLUMN IF EXISTS terms_accepted_at;

-- Verify the change
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'terms_accepted';
