-- Migration 040: Inline shop address into shops table + add GPS
-- Removes the polymorphic addresses join for shops.
-- Shops now carry their own address + GPS columns directly.
-- ──────────────────────────────────────────────────────────────

-- 1. Add inline address + GPS columns to shops
ALTER TABLE shops
  ADD COLUMN address_division    VARCHAR(100),
  ADD COLUMN address_district    VARCHAR(100),
  ADD COLUMN address_thana       VARCHAR(100),
  ADD COLUMN address_post_office VARCHAR(100),
  ADD COLUMN address_details     TEXT,
  ADD COLUMN address_verified    BOOLEAN DEFAULT false,
  ADD COLUMN address_verified_at TIMESTAMPTZ,
  ADD COLUMN shop_latitude       NUMERIC(10,8),
  ADD COLUMN shop_longitude      NUMERIC(11,8);

-- 2. Migrate existing shop address data from addresses table
UPDATE shops s
SET
  address_division      = a.division,
  address_district      = a.district,
  address_thana         = a.thana,
  address_post_office   = a.post_office,
  address_details       = a.detailed_address,
  address_verified      = COALESCE(a.is_verified, false),
  address_verified_at   = a.verified_at,
  shop_latitude         = a.latitude,
  shop_longitude        = a.longitude
FROM addresses a
WHERE s.address_id = a.id;

-- 3. Drop the FK constraint and address_id column from shops
ALTER TABLE shops DROP CONSTRAINT IF EXISTS shops_address_id_fkey;
ALTER TABLE shops DROP COLUMN IF EXISTS address_id;

-- 4. Geo index for nearby-shop queries (Haversine / bounding box)
CREATE INDEX idx_shops_location
  ON shops (shop_latitude, shop_longitude)
  WHERE shop_latitude IS NOT NULL;
