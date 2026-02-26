-- Migration 041: Create user_addresses table + drop polymorphic addresses table
-- Replaces the polymorphic addresses table (USER_PRESENT / USER_PERMANENT rows)
-- with a clean, typed user_addresses table keyed by (user_id, address_type).
-- Drops addresses table entirely after migrating all user address data.
-- ──────────────────────────────────────────────────────────────────────────────

-- 1. Create user_addresses table
CREATE TABLE user_addresses (
  user_id          UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  address_type     VARCHAR(9)   NOT NULL CHECK (address_type IN ('PRESENT', 'PERMANENT')),
  division         VARCHAR(100) NOT NULL,
  district         VARCHAR(100) NOT NULL,
  thana            VARCHAR(100) NOT NULL,
  post_office      VARCHAR(100),
  detailed_address TEXT         NOT NULL,
  is_verified      BOOLEAN      DEFAULT false,
  verified_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ  DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  DEFAULT NOW(),
  PRIMARY KEY (user_id, address_type)
);

CREATE INDEX idx_user_addresses_user_id ON user_addresses (user_id);

-- Auto-update updated_at on change
CREATE TRIGGER trigger_user_addresses_updated
  BEFORE UPDATE ON user_addresses
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- 2. Migrate PRESENT addresses
INSERT INTO user_addresses (
  user_id, address_type,
  division, district, thana, post_office, detailed_address,
  is_verified, verified_at, created_at, updated_at
)
SELECT
  u.id          AS user_id,
  'PRESENT'     AS address_type,
  a.division,
  a.district,
  a.thana,
  a.post_office,
  a.detailed_address,
  COALESCE(a.is_verified, false),
  a.verified_at,
  a.created_at,
  a.updated_at
FROM users u
JOIN addresses a ON u.present_address_id = a.id
WHERE u.present_address_id IS NOT NULL
ON CONFLICT (user_id, address_type) DO NOTHING;

-- 3. Migrate PERMANENT addresses
INSERT INTO user_addresses (
  user_id, address_type,
  division, district, thana, post_office, detailed_address,
  is_verified, verified_at, created_at, updated_at
)
SELECT
  u.id          AS user_id,
  'PERMANENT'   AS address_type,
  a.division,
  a.district,
  a.thana,
  a.post_office,
  a.detailed_address,
  COALESCE(a.is_verified, false),
  a.verified_at,
  a.created_at,
  a.updated_at
FROM users u
JOIN addresses a ON u.permanent_address_id = a.id
WHERE u.permanent_address_id IS NOT NULL
ON CONFLICT (user_id, address_type) DO NOTHING;

-- 4. Drop FK columns from users
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_present_address_id_fkey;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_permanent_address_id_fkey;
ALTER TABLE users DROP COLUMN IF EXISTS present_address_id;
ALTER TABLE users DROP COLUMN IF EXISTS permanent_address_id;

-- 5. Drop the polymorphic addresses table (all data migrated above)
DROP TABLE IF EXISTS addresses;
