-- =====================================================
-- Credit Score System Configuration Table
-- =====================================================
-- This table stores system-wide configuration for credit scoring
-- Admins can update these values to change score ranges, thresholds
-- All changes are logged in credit_score_config_history for audit
-- =====================================================

-- Main configuration table
CREATE TABLE IF NOT EXISTS credit_score_config (
    id SERIAL PRIMARY KEY,
    config_key VARCHAR(50) NOT NULL UNIQUE,
    config_value VARCHAR(255) NOT NULL,
    value_type VARCHAR(20) NOT NULL DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
    description TEXT,
    min_allowed VARCHAR(50), -- Minimum allowed value (for validation)
    max_allowed VARCHAR(50), -- Maximum allowed value (for validation)
    is_editable BOOLEAN DEFAULT true,
    requires_recalculation BOOLEAN DEFAULT false, -- If true, changing this triggers score recalculation
    last_modified_by UUID,
    last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_config_modified_by FOREIGN KEY (last_modified_by) REFERENCES admins(id)
);

-- Audit history table for configuration changes
CREATE TABLE IF NOT EXISTS credit_score_config_history (
    id BIGSERIAL PRIMARY KEY,
    config_id INTEGER NOT NULL,
    config_key VARCHAR(50) NOT NULL,
    old_value VARCHAR(255),
    new_value VARCHAR(255) NOT NULL,
    change_reason TEXT NOT NULL,
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    
    CONSTRAINT fk_config_history_config FOREIGN KEY (config_id) REFERENCES credit_score_config(id),
    CONSTRAINT fk_config_history_admin FOREIGN KEY (changed_by) REFERENCES admins(id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_credit_score_config_key ON credit_score_config(config_key);
CREATE INDEX IF NOT EXISTS idx_credit_score_config_history_config_id ON credit_score_config_history(config_id);
CREATE INDEX IF NOT EXISTS idx_credit_score_config_history_changed_by ON credit_score_config_history(changed_by);
CREATE INDEX IF NOT EXISTS idx_credit_score_config_history_changed_at ON credit_score_config_history(changed_at);

-- =====================================================
-- INSERT DEFAULT CONFIGURATION VALUES (UPSERT)
-- =====================================================

-- Using INSERT ... ON CONFLICT to handle re-runs gracefully
-- Core Score Settings
INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_min', '0', 'number', 'Minimum possible credit score', '0', '100', true, true)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_max', '1000', 'number', 'Maximum possible credit score', '500', '2000', true, true)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_new_user', '300', 'number', 'Default score for new users', '0', '500', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_default_on_registration', '300', 'number', 'Score assigned when user first registers', '0', '500', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

-- Calculation Settings
INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_recalculation_interval_hours', '24', 'number', 'Hours between automatic score recalculations', '1', '168', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_significant_change_threshold', '10', 'number', 'Minimum point change to log in history', '1', '50', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('score_history_retention_months', '24', 'number', 'Months to retain score history data', '6', '120', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

-- Admin Adjustment Limits
INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('admin_max_adjustment_points', '100', 'number', 'Maximum points admin can adjust at once (+/-)', '10', '500', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('admin_daily_adjustment_limit', '5', 'number', 'Maximum adjustments an admin can make per day', '1', '50', true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description,
    min_allowed = EXCLUDED.min_allowed,
    max_allowed = EXCLUDED.max_allowed;

-- System Settings
INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('system_score_calculation_enabled', 'true', 'boolean', 'Enable/disable automatic score calculations', NULL, NULL, true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('system_new_user_score_enabled', 'true', 'boolean', 'Enable/disable score initialization for new users', NULL, NULL, true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('system_dispute_enabled', 'true', 'boolean', 'Enable/disable score dispute feature', NULL, NULL, true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description;

INSERT INTO credit_score_config (config_key, config_value, value_type, description, min_allowed, max_allowed, is_editable, requires_recalculation) 
VALUES ('system_maintenance_mode', 'false', 'boolean', 'When true, score calculations are paused', NULL, NULL, true, false)
ON CONFLICT (config_key) DO UPDATE SET 
    config_value = EXCLUDED.config_value, 
    description = EXCLUDED.description;

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to get a config value with type casting
CREATE OR REPLACE FUNCTION get_credit_score_config(p_key VARCHAR(50))
RETURNS VARCHAR(255) AS $$
DECLARE
    v_value VARCHAR(255);
BEGIN
    SELECT config_value INTO v_value
    FROM credit_score_config
    WHERE config_key = p_key;
    
    RETURN v_value;
END;
$$ LANGUAGE plpgsql;

-- Function to get numeric config value
CREATE OR REPLACE FUNCTION get_credit_score_config_number(p_key VARCHAR(50))
RETURNS NUMERIC AS $$
DECLARE
    v_value VARCHAR(255);
BEGIN
    SELECT config_value INTO v_value
    FROM credit_score_config
    WHERE config_key = p_key AND value_type = 'number';
    
    RETURN CAST(v_value AS NUMERIC);
END;
$$ LANGUAGE plpgsql;

-- Function to get boolean config value
CREATE OR REPLACE FUNCTION get_credit_score_config_boolean(p_key VARCHAR(50))
RETURNS BOOLEAN AS $$
DECLARE
    v_value VARCHAR(255);
BEGIN
    SELECT config_value INTO v_value
    FROM credit_score_config
    WHERE config_key = p_key AND value_type = 'boolean';
    
    RETURN LOWER(v_value) = 'true';
END;
$$ LANGUAGE plpgsql;

-- Function to update config with audit logging
CREATE OR REPLACE FUNCTION update_credit_score_config(
    p_key VARCHAR(50),
    p_new_value VARCHAR(255),
    p_admin_id UUID,
    p_reason TEXT,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_config_id INTEGER;
    v_old_value VARCHAR(255);
    v_is_editable BOOLEAN;
    v_min_allowed VARCHAR(50);
    v_max_allowed VARCHAR(50);
    v_value_type VARCHAR(20);
BEGIN
    -- Get current config
    SELECT id, config_value, is_editable, min_allowed, max_allowed, value_type
    INTO v_config_id, v_old_value, v_is_editable, v_min_allowed, v_max_allowed, v_value_type
    FROM credit_score_config
    WHERE config_key = p_key;
    
    -- Check if config exists
    IF v_config_id IS NULL THEN
        RAISE EXCEPTION 'Config key % not found', p_key;
    END IF;
    
    -- Check if editable
    IF NOT v_is_editable THEN
        RAISE EXCEPTION 'Config key % is not editable', p_key;
    END IF;
    
    -- Validate numeric values against min/max
    IF v_value_type = 'number' THEN
        IF v_min_allowed IS NOT NULL AND CAST(p_new_value AS NUMERIC) < CAST(v_min_allowed AS NUMERIC) THEN
            RAISE EXCEPTION 'Value % is below minimum allowed %', p_new_value, v_min_allowed;
        END IF;
        IF v_max_allowed IS NOT NULL AND CAST(p_new_value AS NUMERIC) > CAST(v_max_allowed AS NUMERIC) THEN
            RAISE EXCEPTION 'Value % is above maximum allowed %', p_new_value, v_max_allowed;
        END IF;
    END IF;
    
    -- Validate boolean values
    IF v_value_type = 'boolean' AND LOWER(p_new_value) NOT IN ('true', 'false') THEN
        RAISE EXCEPTION 'Boolean config must be true or false, got %', p_new_value;
    END IF;
    
    -- Log to history
    INSERT INTO credit_score_config_history (
        config_id, config_key, old_value, new_value, change_reason, changed_by, ip_address, user_agent
    ) VALUES (
        v_config_id, p_key, v_old_value, p_new_value, p_reason, p_admin_id, p_ip_address, p_user_agent
    );
    
    -- Update config
    UPDATE credit_score_config
    SET config_value = p_new_value,
        last_modified_by = p_admin_id,
        last_modified_at = NOW()
    WHERE id = v_config_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VERIFICATION QUERIES (Run manually in psql/pgAdmin)
-- =====================================================

-- To verify the migration, run these queries manually:
--
-- SELECT config_key, config_value, value_type,
--        CASE WHEN is_editable THEN 'Yes' ELSE 'No' END as editable,
--        CASE WHEN requires_recalculation THEN 'Yes' ELSE 'No' END as triggers_recalc,
--        description
-- FROM credit_score_config
-- ORDER BY config_key;
--
-- SELECT 'Score Range Configuration' as check_type,
--        (SELECT config_value FROM credit_score_config WHERE config_key = 'score_min') as min_score,
--        (SELECT config_value FROM credit_score_config WHERE config_key = 'score_max') as max_score,
--        (SELECT config_value FROM credit_score_config WHERE config_key = 'score_new_user') as new_user_score;
