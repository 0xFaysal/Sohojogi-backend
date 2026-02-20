-- Migration 016: Add pos_sale_id column to dues table
-- Links dues created from POS sales back to their originating sale

ALTER TABLE dues ADD COLUMN IF NOT EXISTS pos_sale_id uuid;

-- Add foreign key constraint
ALTER TABLE dues ADD CONSTRAINT dues_pos_sale_id_fkey 
  FOREIGN KEY (pos_sale_id) REFERENCES pos_sales(id) ON DELETE SET NULL;

-- Add index for lookups
CREATE INDEX IF NOT EXISTS idx_dues_pos_sale ON dues(pos_sale_id) WHERE pos_sale_id IS NOT NULL;
