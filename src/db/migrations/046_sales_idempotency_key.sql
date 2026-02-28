-- Migration 046: Add idempotency_key column to sales table
-- Prevents duplicate POS sales from double-tap or network retry

ALTER TABLE sales ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(100);

-- Unique partial index: only enforce uniqueness when key is present
CREATE UNIQUE INDEX IF NOT EXISTS idx_sales_idempotency_key
  ON sales (idempotency_key) WHERE idempotency_key IS NOT NULL;
