-- Migration 042: Create gps_locations tracking table
-- Stores live GPS pings for:
--   • Logged-in users  (actor_type='USER',  actor_id=<uuid>)
--   • Shops            (actor_type='SHOP',  actor_id=<uuid>)
--   • Pre-login anon   (actor_type='ANONYMOUS', session_id=<cookie/device-id>)
--
-- Append-only. Cleanup job: DELETE WHERE expires_at < NOW().
-- ──────────────────────────────────────────────────────────────

CREATE TABLE gps_locations (
  id          BIGSERIAL     PRIMARY KEY,
  actor_type  VARCHAR(15)   NOT NULL
                CHECK (actor_type IN ('USER', 'SHOP', 'ANONYMOUS')),
  actor_id    UUID          NULL,           -- NULL for ANONYMOUS
  session_id  VARCHAR(255)  NULL,           -- device/cookie fingerprint (anonymous)
  latitude    NUMERIC(10,8) NOT NULL,
  longitude   NUMERIC(11,8) NOT NULL,
  accuracy    NUMERIC(10,2),               -- GPS accuracy in metres
  altitude    NUMERIC(10,2),
  speed       NUMERIC(8,2),                -- metres per second
  heading     NUMERIC(6,2),                -- degrees 0–360
  source      VARCHAR(10)   NOT NULL DEFAULT 'GPS'
                CHECK (source IN ('GPS', 'WIFI', 'CELL', 'IP', 'MANUAL')),
  captured_at TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ   NULL,          -- NULL = keep permanently; set short TTL for ANONYMOUS
  created_at  TIMESTAMPTZ   DEFAULT NOW()
);

-- Track a specific user / shop location history (most recent first)
CREATE INDEX idx_gps_actor
  ON gps_locations (actor_id, captured_at DESC)
  WHERE actor_id IS NOT NULL;

-- Correlate anonymous pre-login pings by session/device
CREATE INDEX idx_gps_session
  ON gps_locations (session_id, captured_at DESC)
  WHERE session_id IS NOT NULL;

-- Bounding-box geo queries ("who is near shop X right now?")
CREATE INDEX idx_gps_location
  ON gps_locations (latitude, longitude);

-- Cleanup cron: DELETE FROM gps_locations WHERE expires_at < NOW()
CREATE INDEX idx_gps_expires
  ON gps_locations (expires_at)
  WHERE expires_at IS NOT NULL;
