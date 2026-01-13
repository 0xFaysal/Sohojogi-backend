-- =====================================================
-- Update Credit Tier Benefits CHECK Constraint
-- =====================================================
-- This migration adds 'VERY_POOR' tier to support 6 tiers
-- Old tiers: POOR, FAIR, GOOD, VERY_GOOD, EXCELLENT (5)
-- New tiers: VERY_POOR, POOR, FAIR, GOOD, VERY_GOOD, EXCELLENT (6)
-- =====================================================

-- Drop the existing CHECK constraint
ALTER TABLE credit_tier_benefits 
DROP CONSTRAINT IF EXISTS credit_tier_benefits_tier_name_check;

-- Add the new CHECK constraint with VERY_POOR included
ALTER TABLE credit_tier_benefits 
ADD CONSTRAINT credit_tier_benefits_tier_name_check 
CHECK (tier_name IN ('VERY_POOR', 'POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT'));

-- Also update the VARCHAR length to accommodate longer tier names if needed
-- ALTER TABLE credit_tier_benefits ALTER COLUMN tier_name TYPE VARCHAR(20);
