-- Migration 029: Merge user_audit_log into audit_trails
-- ======================================================
-- user_audit_log is a DB-trigger table tracking user INSERT/UPDATE/DELETE.
-- audit_trails already covers this purpose with actor_type='SYSTEM'.
-- Migrate 10 rows, rewrite the trigger function, drop the old table.

-- 1. Migrate existing rows
INSERT INTO audit_trails (actor_type, entity_type, entity_id, action, old_values, new_values, ip_address, created_at)
SELECT
    'SYSTEM',
    'USER',
    user_id,
    operation,
    old_data,
    new_data,
    client_ip,
    changed_at
FROM user_audit_log;

-- 2. Update the trigger function to write to audit_trails instead
CREATE OR REPLACE FUNCTION audit_user_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        INSERT INTO audit_trails (actor_type, entity_type, entity_id, action, old_values, ip_address)
        VALUES ('SYSTEM', 'USER', OLD.id, 'DELETE', row_to_json(OLD)::jsonb, inet_client_addr());
        RETURN OLD;

    ELSIF (TG_OP = 'UPDATE') THEN
        IF OLD.status IS DISTINCT FROM NEW.status
           OR OLD.deleted_at IS DISTINCT FROM NEW.deleted_at
           OR OLD.email IS DISTINCT FROM NEW.email THEN
            INSERT INTO audit_trails (actor_type, entity_type, entity_id, action, old_values, new_values, ip_address)
            VALUES (
                'SYSTEM', 'USER', NEW.id, 'UPDATE',
                jsonb_build_object('status', OLD.status, 'deleted_at', OLD.deleted_at, 'email', OLD.email),
                jsonb_build_object('status', NEW.status, 'deleted_at', NEW.deleted_at, 'email', NEW.email),
                inet_client_addr()
            );
        END IF;
        RETURN NEW;

    ELSIF (TG_OP = 'INSERT') THEN
        INSERT INTO audit_trails (actor_type, entity_type, entity_id, action, new_values, ip_address)
        VALUES (
            'SYSTEM', 'USER', NEW.id, 'INSERT',
            jsonb_build_object('first_name', NEW.first_name, 'last_name', NEW.last_name, 'email', NEW.email, 'created_at', NEW.created_at),
            inet_client_addr()
        );
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 3. Drop the old table (trigger stays, now pointing to audit_trails)
DROP TABLE IF EXISTS user_audit_log;
