-- Migration 035: Remove redundant has_* boolean columns from subscription_plans
-- The features JSONB column already contains all this information (and more).
-- has_advanced_analytics, has_api_access, has_export_feature, has_multi_branch,
-- has_bulk_operations, has_custom_reports, has_dedicated_support are a strict
-- subset of what features stores. Drop the duplicates to have a single source.

ALTER TABLE subscription_plans
    DROP COLUMN has_advanced_analytics,
    DROP COLUMN has_api_access,
    DROP COLUMN has_export_feature,
    DROP COLUMN has_multi_branch,
    DROP COLUMN has_bulk_operations,
    DROP COLUMN has_custom_reports,
    DROP COLUMN has_dedicated_support;
