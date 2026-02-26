-- Migration 036: Remove api/export counter columns from shop_settings
-- These 4 columns duplicate tier_feature_usage (feature_key='API_CALLS' and
-- feature_key='EXPORTS'). No code references them. Drop them entirely.

ALTER TABLE shop_settings
    DROP COLUMN api_calls_this_month,
    DROP COLUMN api_reset_date,
    DROP COLUMN exports_this_month,
    DROP COLUMN exports_reset_date;
