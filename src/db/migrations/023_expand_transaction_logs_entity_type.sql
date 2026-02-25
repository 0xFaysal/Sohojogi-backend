-- Migration 023: Expand transaction_logs entity_type to include POS_SALE
-- This allows POS sales to be logged alongside dues, payments, loans, and settlements

-- Drop the old CHECK constraint first
ALTER TABLE transaction_logs DROP CONSTRAINT IF EXISTS transaction_logs_entity_type_check;

-- Extend the VARCHAR length from 15 to 20 to accommodate POS_SALE safely
ALTER TABLE transaction_logs ALTER COLUMN entity_type TYPE VARCHAR(20);

-- Add the new CHECK constraint including POS_SALE
ALTER TABLE transaction_logs ADD CONSTRAINT transaction_logs_entity_type_check 
    CHECK (entity_type IN ('DUE', 'PAYMENT', 'LOAN', 'SETTLEMENT', 'POS_SALE'));
