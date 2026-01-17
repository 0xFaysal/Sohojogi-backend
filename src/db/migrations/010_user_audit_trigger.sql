-- Migration: 010_user_audit_trigger
-- Description: Add audit trigger to track user creation and deletion
-- Date: 2026-01-17
-- Purpose: Debug why users are disappearing from the database

-- Create user audit log table
CREATE TABLE IF NOT EXISTS user_audit_log (
    id BIGSERIAL PRIMARY KEY,
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    user_id UUID,
    user_email VARCHAR(255),
    user_phone VARCHAR(15),
    user_status VARCHAR(30),
    old_data JSONB,
    new_data JSONB,
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    changed_by TEXT DEFAULT current_user,
    client_ip INET,
    application_name TEXT DEFAULT current_setting('application_name', true)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_audit_log_user_id ON user_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_audit_log_operation ON user_audit_log(operation);
CREATE INDEX IF NOT EXISTS idx_user_audit_log_changed_at ON user_audit_log(changed_at);

-- Create the audit function
CREATE OR REPLACE FUNCTION audit_user_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        INSERT INTO user_audit_log (
            operation, user_id, user_email, user_phone, user_status, 
            old_data, client_ip
        )
        VALUES (
            'DELETE', 
            OLD.id, 
            OLD.email, 
            OLD.phone, 
            OLD.status,
            row_to_json(OLD),
            inet_client_addr()
        );
        RETURN OLD;
        
    ELSIF (TG_OP = 'UPDATE') THEN
        -- Only log significant changes (status, deleted_at, etc.)
        IF OLD.status IS DISTINCT FROM NEW.status 
           OR OLD.deleted_at IS DISTINCT FROM NEW.deleted_at 
           OR OLD.email IS DISTINCT FROM NEW.email THEN
            INSERT INTO user_audit_log (
                operation, user_id, user_email, user_phone, user_status,
                old_data, new_data, client_ip
            )
            VALUES (
                'UPDATE',
                NEW.id,
                NEW.email,
                NEW.phone,
                NEW.status,
                jsonb_build_object(
                    'status', OLD.status,
                    'deleted_at', OLD.deleted_at,
                    'email', OLD.email
                ),
                jsonb_build_object(
                    'status', NEW.status,
                    'deleted_at', NEW.deleted_at,
                    'email', NEW.email
                ),
                inet_client_addr()
            );
        END IF;
        RETURN NEW;
        
    ELSIF (TG_OP = 'INSERT') THEN
        INSERT INTO user_audit_log (
            operation, user_id, user_email, user_phone, user_status,
            new_data, client_ip
        )
        VALUES (
            'INSERT',
            NEW.id,
            NEW.email,
            NEW.phone,
            NEW.status,
            jsonb_build_object(
                'first_name', NEW.first_name,
                'last_name', NEW.last_name,
                'username', NEW.username,
                'created_at', NEW.created_at
            ),
            inet_client_addr()
        );
        RETURN NEW;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS trigger_audit_users ON users;
CREATE TRIGGER trigger_audit_users
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_user_changes();

-- Add comment
COMMENT ON TABLE user_audit_log IS 'Audit log to track user creation, updates, and deletions. Used to debug disappearing users.';
