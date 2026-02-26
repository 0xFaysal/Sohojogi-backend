-- Migration 027: Drop credit_score_config_history, route writes to audit_trails
-- ============================================================================
-- credit_score_config_history is redundant — audit_trails serves the same
-- purpose (actor, entity, old/new values, reason, ip, user_agent).
-- 0 rows to migrate. Config key is preserved inside old_values/new_values JSON.
-- ============================================================================

-- Migrate any existing rows (0 currently, but safe to include)
-- Note: entity_id is UUID in audit_trails; credit_score_config.id is integer.
-- We omit entity_id (nullable) and store config_id inside old_values/new_values JSON.
INSERT INTO audit_trails (
    actor_type,
    actor_id,
    action,
    entity_type,
    old_values,
    new_values,
    reason,
    ip_address,
    user_agent,
    created_at
)
SELECT
    'ADMIN',
    changed_by,
    'UPDATE',
    'CREDIT_CONFIG',
    jsonb_build_object('config_id', config_id, 'config_key', config_key, 'value', old_value),
    jsonb_build_object('config_id', config_id, 'config_key', config_key, 'value', new_value),
    change_reason,
    ip_address,
    user_agent,
    changed_at
FROM credit_score_config_history;

-- Remove the FK from credit_score_config referencing this table (none exist on config side)
-- Drop the table
DROP TABLE IF EXISTS credit_score_config_history;
