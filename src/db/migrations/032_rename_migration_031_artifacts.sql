-- ============================================================
-- Migration 032: Rename Leftover Artifacts from Migration 031
-- ============================================================
-- Migration 031 renamed tables via ALTER TABLE ... RENAME TO,
-- which leaves internal objects (PKs, FKs, indexes, sequences,
-- CHECK constraints) carrying the old table names.
--
-- This migration cleans all of those up with zero data changes.
--
-- Tables affected:
--   audit_logs   (was transaction_logs)
--   sales        (was pos_sales)
--   sale_items   (was pos_sale_items)
--   held_carts   (was pos_held_transactions)
--   payments     (merged; constraints have trailing "1")
--
-- Also fixes:
--   otp_verifications.channel  -- expand CHECK to include SMS
--   inventory_movements.reference_type -- remove obsolete POS_SALE value
-- ============================================================

BEGIN;

-- ============================================================
-- audit_logs (was transaction_logs)
-- ============================================================

ALTER TABLE audit_logs RENAME CONSTRAINT "transaction_logs_pkey" TO "audit_logs_pkey";
ALTER INDEX idx_transaction_logs_entity RENAME TO idx_audit_logs_entity;
ALTER SEQUENCE transaction_logs_id_seq RENAME TO audit_logs_id_seq;

-- ============================================================
-- sales (was pos_sales)
-- ============================================================

ALTER TABLE sales RENAME CONSTRAINT "pos_sales_pkey"              TO "sales_pkey";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_sale_code_key"     TO "sales_sale_code_key";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_shop_id_fkey"      TO "sales_shop_id_fkey";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_user_id_fkey"      TO "sales_user_id_fkey";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_discount_type_check"    TO "sales_discount_type_check";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_payment_status_check"   TO "sales_payment_status_check";
ALTER TABLE sales RENAME CONSTRAINT "pos_sales_sale_status_check"      TO "sales_sale_status_check";

ALTER INDEX idx_pos_sales_shop RENAME TO idx_sales_shop;
ALTER INDEX idx_pos_sales_user RENAME TO idx_sales_user;

-- ============================================================
-- sale_items (was pos_sale_items)
-- ============================================================

ALTER TABLE sale_items RENAME CONSTRAINT "pos_sale_items_pkey"              TO "sale_items_pkey";
ALTER TABLE sale_items RENAME CONSTRAINT "pos_sale_items_product_id_fkey"   TO "sale_items_product_id_fkey";
ALTER TABLE sale_items RENAME CONSTRAINT "pos_sale_items_sale_id_fkey"      TO "sale_items_sale_id_fkey";
ALTER TABLE sale_items RENAME CONSTRAINT "pos_sale_items_variant_id_fkey"   TO "sale_items_variant_id_fkey";

-- ============================================================
-- held_carts (was pos_held_transactions)
-- ============================================================

ALTER TABLE held_carts RENAME CONSTRAINT "pos_held_transactions_pkey"             TO "held_carts_pkey";
ALTER TABLE held_carts RENAME CONSTRAINT "pos_held_transactions_customer_id_fkey" TO "held_carts_customer_id_fkey";
ALTER TABLE held_carts RENAME CONSTRAINT "pos_held_transactions_shop_id_fkey"     TO "held_carts_shop_id_fkey";

-- ============================================================
-- payments (merged; all constraint names have trailing "1")
-- ============================================================

ALTER TABLE payments RENAME CONSTRAINT "payments_pkey1"                TO "payments_pkey";
ALTER TABLE payments RENAME CONSTRAINT "payments_payment_code_key1"    TO "payments_payment_code_key";
ALTER TABLE payments RENAME CONSTRAINT "payments_marked_by_check1"     TO "payments_marked_by_check";
ALTER TABLE payments RENAME CONSTRAINT "payments_payment_method_check1" TO "payments_payment_method_check";
ALTER TABLE payments RENAME CONSTRAINT "payments_payment_type_check1"  TO "payments_payment_type_check";
ALTER TABLE payments RENAME CONSTRAINT "payments_status_check1"        TO "payments_status_check";
ALTER TABLE payments RENAME CONSTRAINT "payments_due_id_fkey1"         TO "payments_due_id_fkey";
ALTER TABLE payments RENAME CONSTRAINT "payments_shop_id_fkey1"        TO "payments_shop_id_fkey";
ALTER TABLE payments RENAME CONSTRAINT "payments_user_id_fkey1"        TO "payments_user_id_fkey";

-- ============================================================
-- otp_verifications.channel — expand CHECK to include SMS
-- (was locked to 'EMAIL' only)
-- ============================================================

ALTER TABLE otp_verifications DROP CONSTRAINT otp_verifications_channel_check;
ALTER TABLE otp_verifications ADD CONSTRAINT otp_verifications_channel_check
    CHECK (channel IN ('EMAIL', 'SMS'));

-- ============================================================
-- inventory_movements.reference_type — remove obsolete POS_SALE
-- (POS_SALE was the pre-031 value; the correct value is SALE)
-- ============================================================

-- Migrate any existing POS_SALE rows to SALE before tightening the constraint
UPDATE inventory_movements SET reference_type = 'SALE' WHERE reference_type = 'POS_SALE';

ALTER TABLE inventory_movements DROP CONSTRAINT inventory_movements_reference_type_check;
ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_reference_type_check
    CHECK (reference_type IN (
        'SALE', 'DUE', 'MANUAL', 'PURCHASE', 'RETURN', 'RESTOCK',
        'DAMAGE', 'LOST', 'CORRECTION', 'EXPIRED', 'ADJUSTMENT', 'TRANSFER'
    ));

COMMIT;
