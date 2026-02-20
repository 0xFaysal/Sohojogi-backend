-- Migration 017: Expand inventory_movements reference_type constraint
-- The stock adjustment feature uses reason values (RESTOCK, DAMAGE, LOST, CORRECTION, EXPIRED)
-- as reference_type, but the constraint only allowed POS_SALE, DUE, MANUAL, PURCHASE, RETURN.

ALTER TABLE inventory_movements DROP CONSTRAINT IF EXISTS inventory_movements_reference_type_check;

ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_reference_type_check
  CHECK (reference_type::text = ANY (ARRAY[
    'POS_SALE', 'DUE', 'MANUAL', 'PURCHASE', 'RETURN',
    'RESTOCK', 'DAMAGE', 'LOST', 'CORRECTION', 'EXPIRED',
    'SALE', 'ADJUSTMENT', 'TRANSFER'
  ]::text[]));
