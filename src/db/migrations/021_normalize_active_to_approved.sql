-- Migration: 021_normalize_active_to_approved.sql
-- Normalize shops with status 'ACTIVE' to 'APPROVED' for consistency.
-- The auth/discovery code now uses 'APPROVED' as the standard active status.
UPDATE shops
SET status = 'APPROVED',
    updated_at = NOW()
WHERE status = 'ACTIVE';
