-- Migration 045: Fix 3NF violations – replace derived columns with GENERATED
-- Affects: credit_scores.available_credit, inventory.available_quantity,
--          coupon_usages.final_amount

-- ─── 1. credit_scores.available_credit  (= credit_limit - used_credit) ───────
-- Drop the manually-maintained column and replace with a GENERATED column.
-- Application code no longer needs to (and must not) SET this column.
ALTER TABLE credit_scores DROP COLUMN available_credit;
ALTER TABLE credit_scores
  ADD COLUMN available_credit NUMERIC(12, 2)
  GENERATED ALWAYS AS (credit_limit - used_credit) STORED;

-- ─── 2. inventory.available_quantity  (= stock_quantity - reserved_quantity) ─
ALTER TABLE inventory DROP COLUMN available_quantity;
ALTER TABLE inventory
  ADD COLUMN available_quantity INTEGER
  GENERATED ALWAYS AS (stock_quantity - reserved_quantity) STORED;

-- ─── 3. coupon_usages.final_amount  (= original_amount - discount_amount) ────
-- This column is purely derived; application computed it as totalAmount which
-- already equals original_amount - discount_amount.  Drop the stored copy.
ALTER TABLE coupon_usages DROP COLUMN final_amount;
