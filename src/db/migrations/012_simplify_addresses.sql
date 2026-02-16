-- =====================================================
-- Migration 012: Simplify addresses table
-- Remove division_id, district_id, thana_id, post_office_id columns
-- Add division, district, thana, post_office as VARCHAR text fields
-- Frontend stores geo data statically - no need for FK lookups
-- =====================================================

-- Step 1: Add new text columns to addresses table
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS division VARCHAR(100);
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS district VARCHAR(100);
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS thana VARCHAR(100);
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS post_office VARCHAR(100);

-- Step 2: Migrate existing data (copy names from location tables into new columns)
UPDATE addresses a SET
    division = d.division_name
FROM divisions d
WHERE a.division_id = d.id AND a.division IS NULL;

UPDATE addresses a SET
    district = di.district_name
FROM districts di
WHERE a.district_id = di.id AND a.district IS NULL;

UPDATE addresses a SET
    thana = t.thana_name
FROM thanas t
WHERE a.thana_id = t.id AND a.thana IS NULL;

UPDATE addresses a SET
    post_office = po.post_office_name
FROM post_offices po
WHERE a.post_office_id = po.id AND a.post_office IS NULL;

-- Step 3: Drop foreign key constraints from addresses table
ALTER TABLE addresses DROP CONSTRAINT IF EXISTS addresses_division_id_fkey;
ALTER TABLE addresses DROP CONSTRAINT IF EXISTS addresses_district_id_fkey;
ALTER TABLE addresses DROP CONSTRAINT IF EXISTS addresses_thana_id_fkey;
ALTER TABLE addresses DROP CONSTRAINT IF EXISTS addresses_post_office_id_fkey;

-- Step 4: Drop old integer ID columns
ALTER TABLE addresses DROP COLUMN IF EXISTS division_id;
ALTER TABLE addresses DROP COLUMN IF EXISTS district_id;
ALTER TABLE addresses DROP COLUMN IF EXISTS thana_id;
ALTER TABLE addresses DROP COLUMN IF EXISTS post_office_id;

-- Step 5: Handle any remaining NULLs (addresses that had no FK set)
UPDATE addresses SET division = 'Unknown' WHERE division IS NULL;
UPDATE addresses SET district = 'Unknown' WHERE district IS NULL;
UPDATE addresses SET thana = 'Unknown' WHERE thana IS NULL;

-- Add NOT NULL constraint to required text columns (after data migrated)
-- Division, district, thana are required; post_office is optional
ALTER TABLE addresses ALTER COLUMN division SET NOT NULL;
ALTER TABLE addresses ALTER COLUMN district SET NOT NULL;
ALTER TABLE addresses ALTER COLUMN thana SET NOT NULL;

-- Step 6: Create indexes on new text columns for search/filtering
CREATE INDEX IF NOT EXISTS idx_addresses_division ON addresses(division);
CREATE INDEX IF NOT EXISTS idx_addresses_district ON addresses(district);
CREATE INDEX IF NOT EXISTS idx_addresses_thana ON addresses(thana);

-- Step 7: Drop old location tables (no longer needed)
DROP TABLE IF EXISTS post_offices CASCADE;
DROP TABLE IF EXISTS thanas CASCADE;
DROP TABLE IF EXISTS districts CASCADE;
DROP TABLE IF EXISTS divisions CASCADE;

-- =====================================================
-- Migration 012 complete. Old location tables removed.
-- =====================================================
