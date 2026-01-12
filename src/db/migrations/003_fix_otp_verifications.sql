-- Migration: 003_fix_otp_verifications
-- Description: Add missing columns to otp_verifications table
-- Date: 2026-01-04

-- Add 'purpose' column (maps to 'otp_type' semantically but code uses 'purpose')
ALTER TABLE otp_verifications 
ADD COLUMN IF NOT EXISTS purpose VARCHAR(20) CHECK (purpose IN ('REGISTRATION', 'LOGIN', 'PASSWORD_RESET', 'PHONE_CHANGE', 'EMAIL_CHANGE', '2FA'));

-- Add 'channel' column (SMS, EMAIL, WHATSAPP)
ALTER TABLE otp_verifications 
ADD COLUMN IF NOT EXISTS channel VARCHAR(10) CHECK (channel IN ('SMS', 'EMAIL', 'WHATSAPP'));

-- Add 'is_verified' column for tracking verification status
ALTER TABLE otp_verifications 
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;

-- Add 'verified_at' column for tracking when verification happened
ALTER TABLE otp_verifications 
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- Update existing records to have default values (if any exist)
UPDATE otp_verifications 
SET purpose = otp_type, 
    channel = 'SMS' 
WHERE purpose IS NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_otp_purpose ON otp_verifications(purpose);
CREATE INDEX IF NOT EXISTS idx_otp_entity_purpose ON otp_verifications(entity_type, entity_id, purpose);
