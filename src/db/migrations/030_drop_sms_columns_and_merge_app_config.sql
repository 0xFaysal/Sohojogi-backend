-- Migration 030: Drop SMS columns from shop_settings + bank_settings
--              + Merge system_settings into credit_score_config → rename to app_config
-- ==================================================================================

-- 1. Drop SMS columns from shop_settings
ALTER TABLE shop_settings DROP COLUMN IF EXISTS notification_sms;
ALTER TABLE shop_settings DROP COLUMN IF EXISTS sms_sent_this_month;
ALTER TABLE shop_settings DROP COLUMN IF EXISTS sms_reset_date;

-- 2. Drop SMS column from bank_settings
ALTER TABLE bank_settings DROP COLUMN IF EXISTS notification_sms;

-- 3. Add extra columns to credit_score_config to absorb system_settings fields
ALTER TABLE credit_score_config ADD COLUMN IF NOT EXISTS category VARCHAR(50);
ALTER TABLE credit_score_config ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;

-- 4. Migrate system_settings rows into credit_score_config (0 rows currently, safe to run)
INSERT INTO credit_score_config (config_key, config_value, value_type, description, category, is_public, is_editable, created_at)
SELECT
    setting_key,
    setting_value,
    CASE setting_type
        WHEN 'STRING'  THEN 'string'
        WHEN 'NUMBER'  THEN 'number'
        WHEN 'BOOLEAN' THEN 'boolean'
        WHEN 'JSON'    THEN 'json'
        ELSE 'string'
    END,
    description,
    category,
    COALESCE(is_public, false),
    COALESCE(is_editable, true),
    COALESCE(created_at, NOW())
FROM system_settings
ON CONFLICT (config_key) DO NOTHING;

-- 5. Drop system_settings
DROP TABLE IF EXISTS system_settings;

-- 6. Rename credit_score_config → app_config
ALTER TABLE credit_score_config RENAME TO app_config;
ALTER SEQUENCE credit_score_config_id_seq RENAME TO app_config_id_seq;
ALTER INDEX credit_score_config_config_key_key RENAME TO app_config_config_key_key;
ALTER INDEX idx_credit_score_config_key RENAME TO idx_app_config_key;
ALTER INDEX credit_score_config_pkey RENAME TO app_config_pkey;
ALTER TABLE app_config RENAME CONSTRAINT fk_config_modified_by TO fk_app_config_modified_by;
