-- ============================================================================
-- Seed: 003_subscription_plans.sql
-- Description: Seed subscription plans with features for shop tier system
-- ============================================================================

-- Clear existing plans (if any)
DELETE FROM subscription_plans;

-- Reset sequence
ALTER SEQUENCE subscription_plans_id_seq RESTART WITH 1;

-- Insert FREE Plan
INSERT INTO subscription_plans (
    plan_name,
    plan_code,
    price_monthly,
    price_yearly,
    max_customers,
    max_products,
    max_staff_accounts,
    max_sms_per_month,
    has_advanced_analytics,
    has_api_access,
    has_export_feature,
    has_multi_branch,
    has_bulk_operations,
    has_custom_reports,
    has_dedicated_support,
    priority_level,
    description,
    popular,
    badge_color,
    badge_text,
    trial_days,
    is_active,
    features
) VALUES (
    'Free',
    'FREE',
    0.00,
    0.00,
    -1, -- Unlimited customers
    -1, -- Unlimited products
    0,  -- No staff accounts
    0,  -- No SMS
    FALSE,
    FALSE,
    FALSE,
    FALSE,
    FALSE,
    FALSE,
    FALSE,
    0,
    'Perfect for small shops just getting started. Includes all essential features at no cost.',
    FALSE,
    'green',
    '🆓 FREE',
    0,
    TRUE,
    '{
        "digital_khata": true,
        "qr_verification": true,
        "basic_stats": true,
        "view_credit_scores": true,
        "manual_entry": true,
        "basic_reports": true,
        "email_support": true,
        "customer_limit": -1,
        "product_limit": -1,
        "staff_accounts": 0,
        "sms_per_month": 0,
        "export_pdf": false,
        "export_excel": false,
        "advanced_analytics": false,
        "trending_products": false,
        "area_demand_insights": false,
        "multi_branch": false,
        "api_access": false,
        "bulk_sms": false,
        "auto_reminders": false,
        "custom_reports": false,
        "dedicated_support": false,
        "priority_support": false,
        "sales_insights": false,
        "demand_forecasting": false,
        "customer_behavior_patterns": false,
        "competitor_trends": false,
        "weekly_reports": false,
        "early_feature_access": false,
        "white_label_reports": false
    }'::jsonb
);

-- Insert PROFESSIONAL Plan
INSERT INTO subscription_plans (
    plan_name,
    plan_code,
    price_monthly,
    price_yearly,
    max_customers,
    max_products,
    max_staff_accounts,
    max_sms_per_month,
    has_advanced_analytics,
    has_api_access,
    has_export_feature,
    has_multi_branch,
    has_bulk_operations,
    has_custom_reports,
    has_dedicated_support,
    priority_level,
    description,
    popular,
    badge_color,
    badge_text,
    trial_days,
    is_active,
    features
) VALUES (
    'Professional',
    'PRO',
    199.00,
    1999.00, -- ~17% discount for yearly
    -1, -- Unlimited customers
    -1, -- Unlimited products
    3,  -- 3 staff accounts
    50, -- 50 free SMS per month
    TRUE,
    FALSE,
    TRUE,
    FALSE,
    TRUE,
    FALSE,
    FALSE,
    1,
    'For growing businesses. Unlock advanced analytics, insights, and bulk operations.',
    TRUE,
    'orange',
    '🔷 POPULAR',
    14, -- 14 days trial
    TRUE,
    '{
        "digital_khata": true,
        "qr_verification": true,
        "basic_stats": true,
        "view_credit_scores": true,
        "manual_entry": true,
        "basic_reports": true,
        "email_support": true,
        "customer_limit": -1,
        "product_limit": -1,
        "staff_accounts": 3,
        "sms_per_month": 50,
        "export_pdf": true,
        "export_excel": true,
        "advanced_analytics": true,
        "trending_products": true,
        "area_demand_insights": true,
        "multi_branch": false,
        "api_access": false,
        "bulk_sms": true,
        "auto_reminders": true,
        "custom_reports": false,
        "dedicated_support": false,
        "priority_support": true,
        "sales_insights": true,
        "demand_forecasting": true,
        "customer_behavior_patterns": true,
        "competitor_trends": false,
        "weekly_reports": true
    }'::jsonb
);

-- Insert ENTERPRISE Plan
INSERT INTO subscription_plans (
    plan_name,
    plan_code,
    price_monthly,
    price_yearly,
    max_customers,
    max_products,
    max_staff_accounts,
    max_sms_per_month,
    has_advanced_analytics,
    has_api_access,
    has_export_feature,
    has_multi_branch,
    has_bulk_operations,
    has_custom_reports,
    has_dedicated_support,
    priority_level,
    description,
    popular,
    badge_color,
    badge_text,
    trial_days,
    is_active,
    features
) VALUES (
    'Enterprise',
    'ENTERPRISE',
    499.00,
    4999.00, -- ~17% discount for yearly
    -1, -- Unlimited customers
    -1, -- Unlimited products
    -1, -- Unlimited staff accounts
    -1, -- Unlimited SMS
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    2,
    'Full power for established businesses. Multi-branch, API access, and dedicated support.',
    FALSE,
    'purple',
    '🔶 ENTERPRISE',
    30, -- 30 days trial
    TRUE,
    '{
        "digital_khata": true,
        "qr_verification": true,
        "basic_stats": true,
        "view_credit_scores": true,
        "manual_entry": true,
        "basic_reports": true,
        "email_support": true,
        "customer_limit": -1,
        "product_limit": -1,
        "staff_accounts": -1,
        "sms_per_month": -1,
        "export_pdf": true,
        "export_excel": true,
        "advanced_analytics": true,
        "trending_products": true,
        "area_demand_insights": true,
        "multi_branch": true,
        "api_access": true,
        "bulk_sms": true,
        "auto_reminders": true,
        "custom_reports": true,
        "dedicated_support": true,
        "priority_support": true,
        "sales_insights": true,
        "demand_forecasting": true,
        "customer_behavior_patterns": true,
        "competitor_trends": true,
        "weekly_reports": true,
        "early_feature_access": true,
        "account_manager": true,
        "custom_integrations": true,
        "white_label_reports": true,
        "multi_location_analytics": true
    }'::jsonb
);

-- Verify insertion
SELECT id, plan_name, plan_code, price_monthly, price_yearly, 
       max_customers, max_staff_accounts, max_sms_per_month, trial_days
FROM subscription_plans
ORDER BY price_monthly;
