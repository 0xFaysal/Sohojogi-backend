-- Migration 048: Extend gps_locations actor_type to include BANK and ADMIN
-- Needed for location-based access control: all 4 user types (USER, SHOP, BANK, ADMIN)
-- must provide GPS on login/register; their location is stored in gps_locations.

-- Drop the old check constraint and recreate with expanded values
ALTER TABLE gps_locations
    DROP CONSTRAINT IF EXISTS gps_locations_actor_type_check;

ALTER TABLE gps_locations
    ADD CONSTRAINT gps_locations_actor_type_check
    CHECK (actor_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'ANONYMOUS'));
