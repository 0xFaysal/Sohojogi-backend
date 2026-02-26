-- ============================================================
-- Migration 031: Unify Sales & Payments Tables
-- ============================================================
-- 8 tables → 6 tables
--
-- BEFORE:
--   pos_sales, pos_sale_items, due_items,
--   pos_payments, payments, dues,
--   pos_held_transactions, transaction_logs
--
-- AFTER:
--   sales, sale_items, dues,
--   payments (unified), held_carts, audit_logs
--
-- Changes:
--  1. pos_sales       → sales          (add sale_type, cashier_id)
--  2. pos_sale_items  → sale_items     (product_id nullable)
--  3. due_items                        → DROPPED (merged into sale_items)
--  4. pos_payments + old payments      → payments (unified, new table)
--  5. dues.pos_sale_id                 → renamed to dues.sale_id
--  6. pos_held_transactions            → held_carts
--  7. transaction_logs                 → audit_logs (add shop_id, user_id)
-- ============================================================

BEGIN;

-- ============================================================
-- STEP 1: Rename pos_sales → sales, add new columns
-- ============================================================
ALTER TABLE pos_sales RENAME TO sales;

ALTER TABLE sales
  ADD COLUMN sale_type  VARCHAR(20) NOT NULL DEFAULT 'POS'
    CHECK (sale_type IN ('POS', 'STANDALONE_DUE')),
  ADD COLUMN cashier_id UUID REFERENCES users(id);

-- Remove the DEFAULT after backfill so future rows must specify it
-- (we keep the DEFAULT for now to support legacy inserts during rollout)

-- ============================================================
-- STEP 2: Rename pos_sale_items → sale_items, make product_id nullable
-- ============================================================
ALTER TABLE pos_sale_items RENAME TO sale_items;

-- product_id may have a NOT NULL constraint — drop it so standalone dues can have null product_id
ALTER TABLE sale_items ALTER COLUMN product_id DROP NOT NULL;

-- ============================================================
-- STEP 3: Rename dues.pos_sale_id → dues.sale_id
-- ============================================================
ALTER TABLE dues RENAME COLUMN pos_sale_id TO sale_id;

-- ============================================================
-- STEP 4: Create standalone sales records for existing standalone dues
--         (dues that had no pos_sale_id / sale_id)
-- ============================================================

-- Temp table to map due_id → new sale id
CREATE TEMP TABLE _due_sale_map AS
  SELECT d.id AS due_id, gen_random_uuid() AS new_sale_id
  FROM dues d
  WHERE d.sale_id IS NULL;

-- Insert a sales record for each standalone due
INSERT INTO sales (
  id, sale_type, shop_id, user_id,
  sale_code,
  subtotal, discount_amount, discount_type, tax_amount, total_amount,
  payment_status, sale_status, notes,
  created_at, updated_at
)
SELECT
  dsm.new_sale_id,
  'STANDALONE_DUE',
  d.shop_id,
  d.user_id,
  -- Generate a unique code from the due_code: SD- + 8 chars
  'SD-' || UPPER(SUBSTRING(MD5(d.id::text) FROM 1 FOR 8)),
  d.original_amount,  -- subtotal
  0,                  -- discount_amount
  'FIXED',            -- discount_type
  0,                  -- tax_amount
  d.original_amount,  -- total_amount
  CASE d.status
    WHEN 'PAID'       THEN 'PAID'
    WHEN 'CANCELLED'  THEN 'CANCELLED'
    ELSE 'DUE'
  END,
  'COMPLETED',
  d.description,
  d.created_at,
  d.updated_at
FROM dues d
JOIN _due_sale_map dsm ON dsm.due_id = d.id;

-- Point dues.sale_id to the newly created sales records
UPDATE dues d
SET sale_id = dsm.new_sale_id
FROM _due_sale_map dsm
WHERE dsm.due_id = d.id;

-- ============================================================
-- STEP 5: Migrate due_items → sale_items (standalone dues only)
--         For POS-created dues, items are already in sale_items
--         via the original POS sale → no duplication needed
-- ============================================================
INSERT INTO sale_items (
  sale_id, product_id, product_name,
  quantity, unit_price,
  discount_amount, tax_amount, total_price
)
SELECT
  d.sale_id,
  di.product_id,
  di.item_name,          -- item_name maps to product_name
  di.quantity,
  di.unit_price,
  0,                     -- no discount stored in due_items
  0,                     -- no tax stored in due_items
  di.total_price
FROM due_items di
JOIN dues d ON d.id = di.due_id
JOIN sales s ON s.id = d.sale_id
WHERE s.sale_type = 'STANDALONE_DUE';

-- Drop due_items (now absorbed into sale_items)
DROP TABLE due_items;

-- Drop temp mapping table
DROP TABLE _due_sale_map;

-- ============================================================
-- STEP 6: Create unified payments table
-- ============================================================

-- Preserve old payments table under a temporary name
ALTER TABLE payments RENAME TO _payments_due_old;

-- Rename old indexes to avoid name conflicts with new table's indexes
ALTER INDEX IF EXISTS idx_payments_due    RENAME TO idx_old_payments_due;
ALTER INDEX IF EXISTS idx_payments_shop   RENAME TO idx_old_payments_shop;
ALTER INDEX IF EXISTS idx_payments_status RENAME TO idx_old_payments_status;
ALTER INDEX IF EXISTS idx_payments_user   RENAME TO idx_old_payments_user;

-- Create new unified payments table
CREATE TABLE payments (
  id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_code     VARCHAR(20)  UNIQUE,
  sale_id          UUID         REFERENCES sales(id),
  due_id           UUID         REFERENCES dues(id),
  user_id          UUID         REFERENCES users(id),
  shop_id          UUID         REFERENCES shops(id),
  payment_method   VARCHAR(20)  CHECK (payment_method IN (
                     'CASH','SSL_COMMERZ','BKASH','NAGAD','ROCKET','CARD','BANK_TRANSFER')),
  payment_type     VARCHAR(20)  NOT NULL
                     CHECK (payment_type IN ('SALE_PAYMENT','DUE_REPAYMENT')),
  amount           NUMERIC(12,2) NOT NULL,
  change_amount    NUMERIC(12,2) NOT NULL DEFAULT 0,
  transaction_id   VARCHAR(100),
  receipt_number   VARCHAR(50),
  notes            TEXT,
  verified_at      TIMESTAMPTZ,
  marked_by        VARCHAR(10)  CHECK (marked_by IN ('SHOP','USER','SYSTEM')),
  status           VARCHAR(20)  NOT NULL DEFAULT 'COMPLETED'
                     CHECK (status IN ('PENDING','COMPLETED','FAILED','REFUNDED')),
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ           DEFAULT now(),
  CONSTRAINT payments_one_ref_required
    CHECK (sale_id IS NOT NULL OR due_id IS NOT NULL)
);

-- Migrate from pos_payments (POS sale payments only — skip method='DUE')
INSERT INTO payments (
  sale_id, due_id, payment_method, payment_type,
  amount, transaction_id, status, created_at
)
SELECT
  pp.sale_id,
  -- Keep due_id linkage for DUE/SSL records that created a due
  CASE WHEN pp.payment_method IN ('SSL_COMMERZ') THEN pp.due_id ELSE NULL END,
  pp.payment_method,
  'SALE_PAYMENT',
  pp.amount,
  pp.transaction_id,
  pp.status,
  pp.created_at
FROM pos_payments pp
WHERE pp.payment_method != 'DUE';  -- DUE method = deferred, no cash collected → skip

-- Backfill user_id and shop_id from sales
UPDATE payments p
SET
  user_id = s.user_id,
  shop_id = s.shop_id
FROM sales s
WHERE p.sale_id = s.id
  AND p.payment_type = 'SALE_PAYMENT'
  AND p.user_id IS NULL;

-- Migrate from old payments table (due repayments)
-- Preserve original UUIDs so existing audit_logs references stay valid
INSERT INTO payments (
  id,
  payment_code, due_id, user_id, shop_id,
  payment_method, payment_type,
  amount, notes, marked_by, status,
  receipt_number, verified_at, created_at, updated_at
)
SELECT
  pdo.id,
  pdo.payment_code,
  pdo.due_id,
  pdo.user_id,
  pdo.shop_id,
  pdo.payment_method,
  'DUE_REPAYMENT',
  pdo.amount,
  pdo.notes,
  pdo.marked_by,
  pdo.status,
  pdo.receipt_number,
  pdo.verified_at,
  pdo.created_at,
  COALESCE(pdo.updated_at, pdo.created_at)
FROM _payments_due_old pdo;

-- Indexes on new payments table
CREATE INDEX idx_payments_sale_id ON payments(sale_id);
CREATE INDEX idx_payments_due_id  ON payments(due_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_shop_id ON payments(shop_id);
CREATE INDEX idx_payments_type    ON payments(payment_type);
CREATE INDEX idx_payments_status  ON payments(status);
CREATE INDEX idx_payments_created ON payments(created_at DESC);

-- Drop old source tables
DROP TABLE pos_payments;
DROP TABLE _payments_due_old;

-- ============================================================
-- STEP 7: Rename pos_held_transactions → held_carts
-- ============================================================
ALTER TABLE pos_held_transactions RENAME TO held_carts;

-- ============================================================
-- STEP 8: Rename transaction_logs → audit_logs, add shop_id + user_id
-- ============================================================
ALTER TABLE transaction_logs RENAME TO audit_logs;

ALTER TABLE audit_logs
  ADD COLUMN shop_id UUID REFERENCES shops(id),
  ADD COLUMN user_id UUID REFERENCES users(id);

-- Backfill shop_id and user_id for existing audit log records
UPDATE audit_logs al
SET
  shop_id = s.shop_id,
  user_id = s.user_id
FROM sales s
WHERE al.entity_type = 'POS_SALE'
  AND al.entity_id = s.id;

UPDATE audit_logs al
SET
  shop_id = d.shop_id,
  user_id = d.user_id
FROM dues d
WHERE al.entity_type = 'DUE'
  AND al.entity_id = d.id;

-- Backfill shop_id + user_id for PAYMENT entities (due repayment logs)
-- IDs are preserved from old payments table so this join works
UPDATE audit_logs al
SET
  shop_id = p.shop_id,
  user_id = p.user_id
FROM payments p
WHERE al.entity_type = 'PAYMENT'
  AND al.entity_id::text = p.id::text;

-- Create indexes for new columns
CREATE INDEX idx_audit_logs_shop_id ON audit_logs(shop_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);

-- ============================================================
-- STEP 9: Add indexes on new sales columns
-- ============================================================
CREATE INDEX idx_sales_sale_type   ON sales(sale_type);
CREATE INDEX idx_sales_cashier_id  ON sales(cashier_id);

COMMIT;
