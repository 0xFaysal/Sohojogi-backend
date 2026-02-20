-- Migration 018: Add missing columns to notifications table
-- The notifications table is missing related_type, related_id, and priority columns
-- that are used by POS, due, transaction, and payment services.
-- Also make channel default to 'IN_APP' so INSERTs that omit channel still work.

-- Add related_type column (e.g., 'DUE', 'PAYMENT', 'LOAN')
ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS related_type VARCHAR(50);

-- Add related_id column (UUID reference to related entity)
ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS related_id UUID;

-- Add priority column
ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS priority VARCHAR(10) DEFAULT 'MEDIUM'
  CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT'));

-- Make channel default to 'IN_APP' so INSERT statements that don't provide channel work
ALTER TABLE notifications
  ALTER COLUMN channel SET DEFAULT 'IN_APP';

-- Add index on related_type + related_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_notifications_related
  ON notifications (related_type, related_id)
  WHERE related_type IS NOT NULL;

-- Add index on priority for filtering
CREATE INDEX IF NOT EXISTS idx_notifications_priority
  ON notifications (priority)
  WHERE priority IN ('HIGH', 'URGENT');
