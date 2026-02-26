-- Migration 028: Simplify otp_verifications + merge password_resets into it
-- ==========================================================================
-- 1. Drop SMS/WHATSAPP from channel constraint (email only)
-- 2. Drop otp_type column (duplicate of purpose)
-- 3. Rename otp_code → code, expand to VARCHAR(255) to hold reset tokens too
-- 4. Make sent_to nullable (reset tokens have no sent_to address)
-- 5. Add RESET_TOKEN to purpose values
-- 6. Migrate password_resets rows into otp_verifications
-- 7. Drop password_resets

-- 1. Channel: EMAIL only
ALTER TABLE otp_verifications DROP CONSTRAINT IF EXISTS otp_verifications_channel_check;
ALTER TABLE otp_verifications ADD CONSTRAINT otp_verifications_channel_check
    CHECK (channel IN ('EMAIL'));

-- 2. Drop otp_type check + column
ALTER TABLE otp_verifications DROP CONSTRAINT IF EXISTS otp_verifications_otp_type_check;
ALTER TABLE otp_verifications DROP COLUMN IF EXISTS otp_type;

-- 3. Rename otp_code → code, expand length
ALTER TABLE otp_verifications RENAME COLUMN otp_code TO code;
ALTER TABLE otp_verifications ALTER COLUMN code TYPE VARCHAR(255);

-- 4. Make sent_to nullable
ALTER TABLE otp_verifications ALTER COLUMN sent_to DROP NOT NULL;

-- 5. Add RESET_TOKEN to purpose constraint
ALTER TABLE otp_verifications DROP CONSTRAINT IF EXISTS otp_verifications_purpose_check;
ALTER TABLE otp_verifications ADD CONSTRAINT otp_verifications_purpose_check
    CHECK (purpose IN (
        'REGISTRATION', 'LOGIN', 'PASSWORD_RESET',
        'PHONE_CHANGE', 'EMAIL_CHANGE', '2FA', 'RESET_TOKEN', 'ACCOUNT_DELETION'
    ));

-- 6. Migrate password_resets rows → otp_verifications (as RESET_TOKEN purpose)
INSERT INTO otp_verifications (entity_type, entity_id, code, sent_to, expires_at, is_used, purpose, channel, created_at)
SELECT entity_type, entity_id, token, NULL, expires_at, is_used, 'RESET_TOKEN', 'EMAIL', created_at
FROM password_resets;

-- 7. Drop password_resets
DROP TABLE IF EXISTS password_resets;
