-- Migration 044: Centralize account lockout state into account_lockouts table
-- Drops failed_login_attempts + lockout_until from users/shops/banks/admins
-- and moves all lockout logic to a single dedicated table.

-- ─── Create centralised lockout table ────────────────────────────────────────
CREATE TABLE account_lockouts (
  entity_type     VARCHAR(10)  NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
  entity_id       UUID         NOT NULL,
  failed_attempts INTEGER      NOT NULL DEFAULT 0,
  locked_until    TIMESTAMPTZ  NULL,
  last_failed_at  TIMESTAMPTZ  NULL,
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  PRIMARY KEY (entity_type, entity_id)
);

-- Partial index speeds up "is this entity currently locked?" look-ups
CREATE INDEX idx_account_lockouts_locked
  ON account_lockouts (entity_type, entity_id, locked_until)
  WHERE locked_until IS NOT NULL;

-- ─── Migrate existing lock state ─────────────────────────────────────────────
INSERT INTO account_lockouts (entity_type, entity_id, failed_attempts, locked_until, updated_at)
  SELECT 'USER', id, failed_login_attempts, lockout_until, updated_at
    FROM users
   WHERE failed_login_attempts > 0 OR lockout_until IS NOT NULL
  UNION ALL
  SELECT 'SHOP', id, failed_login_attempts, lockout_until, updated_at
    FROM shops
   WHERE failed_login_attempts > 0 OR lockout_until IS NOT NULL
  UNION ALL
  SELECT 'BANK', id, failed_login_attempts, lockout_until, updated_at
    FROM banks
   WHERE failed_login_attempts > 0 OR lockout_until IS NOT NULL
  UNION ALL
  SELECT 'ADMIN', id, failed_login_attempts, lockout_until, updated_at
    FROM admins
   WHERE failed_login_attempts > 0 OR lockout_until IS NOT NULL;

-- ─── Drop columns from entity tables ─────────────────────────────────────────
ALTER TABLE users  DROP COLUMN failed_login_attempts, DROP COLUMN lockout_until;
ALTER TABLE shops  DROP COLUMN failed_login_attempts, DROP COLUMN lockout_until;
ALTER TABLE banks  DROP COLUMN failed_login_attempts, DROP COLUMN lockout_until;
ALTER TABLE admins DROP COLUMN failed_login_attempts, DROP COLUMN lockout_until;
