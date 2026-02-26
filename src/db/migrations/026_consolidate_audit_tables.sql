-- Migration 026: Consolidate admin_audit_logs into audit_trails
-- admin_audit_logs is a subset of audit_trails (ADMIN actor only).
-- All columns map cleanly; merging into one unified audit table.

-- 1. Make entity_id nullable (admin actions may not target a specific entity)
ALTER TABLE audit_trails ALTER COLUMN entity_id DROP NOT NULL;

-- 2. Migrate existing admin_audit_logs rows into audit_trails (only if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_audit_logs') THEN
        INSERT INTO audit_trails (actor_type, actor_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, reason, created_at)
        SELECT
            'ADMIN',
            admin_id,
            action_type,
            target_type,
            target_id,
            old_value,
            new_value,
            ip_address,
            user_agent,
            description,
            created_at
        FROM admin_audit_logs;
    END IF;
END $$;

-- 3. Drop the now-redundant table
DROP TABLE IF EXISTS admin_audit_logs;
