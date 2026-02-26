-- Migration 037: Merge admin_sessions + bank_sessions + shop_sessions + user_sessions → sessions
-- All 4 tables are structurally identical except:
--   • admin_sessions and bank_sessions lack remember_me (default FALSE)
--   • each table has an entity-specific FK column (admin_id, bank_id, shop_id, user_id)
-- Replace all 4 with a single polymorphic sessions table using (actor_type, actor_id).

-- Create unified sessions table
CREATE TABLE sessions (
    id VARCHAR(255) PRIMARY KEY,
    actor_type VARCHAR(10) NOT NULL CHECK (actor_type IN ('ADMIN', 'BANK', 'SHOP', 'USER')),
    actor_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    remember_me BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- Copy admin sessions (remember_me defaults to FALSE)
INSERT INTO sessions (id, actor_type, actor_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity)
SELECT id, 'ADMIN', admin_id, device_info, ip_address, user_agent, is_active, FALSE, expires_at, created_at, last_activity
FROM admin_sessions;

-- Copy bank sessions (remember_me defaults to FALSE)
INSERT INTO sessions (id, actor_type, actor_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity)
SELECT id, 'BANK', bank_id, device_info, ip_address, user_agent, is_active, FALSE, expires_at, created_at, last_activity
FROM bank_sessions;

-- Copy shop sessions (includes remember_me)
INSERT INTO sessions (id, actor_type, actor_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity)
SELECT id, 'SHOP', shop_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity
FROM shop_sessions;

-- Copy user sessions (includes remember_me)
INSERT INTO sessions (id, actor_type, actor_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity)
SELECT id, 'USER', user_id, device_info, ip_address, user_agent, is_active, remember_me, expires_at, created_at, last_activity
FROM user_sessions;

-- Indexes
CREATE INDEX idx_sessions_actor ON sessions (actor_type, actor_id);
CREATE INDEX idx_sessions_active ON sessions (is_active) WHERE is_active = TRUE;
CREATE INDEX idx_sessions_expires ON sessions (expires_at);

-- Drop old tables (CASCADE removes FK constraints that reference these)
DROP TABLE admin_sessions CASCADE;
DROP TABLE bank_sessions CASCADE;
DROP TABLE shop_sessions CASCADE;
DROP TABLE user_sessions CASCADE;
