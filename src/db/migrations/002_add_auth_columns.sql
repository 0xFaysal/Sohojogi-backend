-- Migration: Add missing user columns for auth functionality
-- Generated: 2026-01-03

-- Add referral system columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES users(id);

-- Add cover photo column
ALTER TABLE users ADD COLUMN IF NOT EXISTS cover_photo VARCHAR(255);

-- Make some columns optional for registration flow
ALTER TABLE users ALTER COLUMN username DROP NOT NULL;
ALTER TABLE users ALTER COLUMN nid_number DROP NOT NULL;
ALTER TABLE users ALTER COLUMN gender DROP NOT NULL;
ALTER TABLE users ALTER COLUMN date_of_birth DROP NOT NULL;

-- Add PENDING_VERIFICATION status to users
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_status_check;
ALTER TABLE users ADD CONSTRAINT users_status_check 
    CHECK (status IN ('ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'BANNED', 'DEACTIVATED'));

-- Set default status for new users
ALTER TABLE users ALTER COLUMN status SET DEFAULT 'PENDING_VERIFICATION';

-- Create index on referral_code for lookup
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
