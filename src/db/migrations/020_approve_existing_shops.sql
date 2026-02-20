-- Migration: 020_approve_existing_shops.sql
-- Auto-approve all shops that have verified their email but were stuck in
-- EMAIL_VERIFIED or PENDING due to the ACTIVE status bug (no ACTIVE status exists).
UPDATE shops
SET status = 'APPROVED',
    updated_at = NOW()
WHERE status IN ('EMAIL_VERIFIED', 'PENDING')
  AND email_verified = true;
