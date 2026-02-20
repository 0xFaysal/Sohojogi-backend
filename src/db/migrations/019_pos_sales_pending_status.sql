-- Migration 019: Add PENDING to pos_sales payment_status CHECK constraint
-- This allows SSL_COMMERZ payments that haven't been completed yet

-- Drop existing constraint and add updated one
ALTER TABLE pos_sales DROP CONSTRAINT IF EXISTS pos_sales_payment_status_check;
ALTER TABLE pos_sales ADD CONSTRAINT pos_sales_payment_status_check 
  CHECK (payment_status IN ('PAID', 'PARTIAL', 'DUE', 'CANCELLED', 'PENDING'));
