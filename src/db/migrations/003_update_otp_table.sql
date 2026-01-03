-- Migration: Add missing OTP columns for auth functionality
-- Generated: 2026-01-03

-- Rename otp_type to purpose for clearer naming
ALTER TABLE otp_verifications RENAME COLUMN otp_type TO purpose;

-- Update purpose check constraint
ALTER TABLE otp_verifications DROP CONSTRAINT IF EXISTS otp_verifications_otp_type_check;
ALTER TABLE otp_verifications ADD CONSTRAINT otp_verifications_purpose_check 
    CHECK (purpose IN ('REGISTRATION', 'LOGIN', 'PASSWORD_RESET', 'PHONE_CHANGE', 'TRANSACTION', 'EMAIL_VERIFY', 'PHONE_VERIFY', 'LOGIN_2FA'));

-- Rename sent_to to channel and make it optional
ALTER TABLE otp_verifications RENAME COLUMN sent_to TO channel;
ALTER TABLE otp_verifications ALTER COLUMN channel DROP NOT NULL;
ALTER TABLE otp_verifications DROP CONSTRAINT IF EXISTS otp_verifications_check;

-- Add is_verified column
ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;

-- Add verified_at column
ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- Add max_attempts column
ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS max_attempts INT DEFAULT 5;

-- Update password_resets table - add used_at column
ALTER TABLE password_resets ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ;
