-- ============================================================================
-- Migration: 009_shop_tier_system.sql
-- Description: Enhance shop subscription system with full tier management
-- ============================================================================

-- 1. Add trial_end_date and cancellation columns to shop_subscriptions
ALTER TABLE shop_subscriptions 
ADD COLUMN IF NOT EXISTS trial_end_date DATE,
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
ADD COLUMN IF NOT EXISTS last_payment_date DATE,
ADD COLUMN IF NOT EXISTS next_billing_date DATE,
ADD COLUMN IF NOT EXISTS grace_period_end DATE;

-- 2. Create subscription_payments table for payment history
CREATE TABLE IF NOT EXISTS subscription_payments (
    id SERIAL PRIMARY KEY,
    subscription_id INT NOT NULL REFERENCES shop_subscriptions(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    plan_id INT NOT NULL REFERENCES subscription_plans(id),
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_gateway VARCHAR(50),
    transaction_id VARCHAR(100) UNIQUE,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    billing_cycle VARCHAR(10) NOT NULL CHECK (billing_cycle IN ('MONTHLY', 'YEARLY')),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    invoice_number VARCHAR(50),
    receipt_url TEXT,
    failure_reason TEXT,
    refund_amount DECIMAL(10,2),
    refunded_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create tier_feature_usage table for tracking feature limits
CREATE TABLE IF NOT EXISTS tier_feature_usage (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    feature_key VARCHAR(50) NOT NULL,
    usage_count INT DEFAULT 0,
    usage_limit INT,
    last_reset_at TIMESTAMPTZ DEFAULT NOW(),
    reset_period VARCHAR(20) DEFAULT 'MONTHLY' CHECK (reset_period IN ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'NEVER')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, feature_key)
);

-- 4. Create tier_upgrade_history table for tracking plan changes
CREATE TABLE IF NOT EXISTS tier_upgrade_history (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    from_plan_id INT REFERENCES subscription_plans(id),
    to_plan_id INT NOT NULL REFERENCES subscription_plans(id),
    change_type VARCHAR(20) NOT NULL CHECK (change_type IN ('UPGRADE', 'DOWNGRADE', 'INITIAL', 'RENEWAL', 'TRIAL_START', 'TRIAL_END')),
    prorate_amount DECIMAL(10,2),
    effective_date DATE NOT NULL,
    reason TEXT,
    initiated_by VARCHAR(20) DEFAULT 'SHOP' CHECK (initiated_by IN ('SHOP', 'ADMIN', 'SYSTEM')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Add usage tracking columns to shop_settings
ALTER TABLE shop_settings
ADD COLUMN IF NOT EXISTS sms_sent_this_month INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS sms_reset_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS api_calls_this_month INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS api_reset_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS exports_this_month INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS exports_reset_date DATE DEFAULT CURRENT_DATE;

-- 6. Update subscription_plans to add more feature details
ALTER TABLE subscription_plans
ADD COLUMN IF NOT EXISTS max_staff_accounts INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS max_sms_per_month INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS has_advanced_analytics BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_api_access BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_export_feature BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_multi_branch BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_bulk_operations BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_custom_reports BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS has_dedicated_support BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS priority_level INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS popular BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS badge_color VARCHAR(20),
ADD COLUMN IF NOT EXISTS badge_text VARCHAR(50),
ADD COLUMN IF NOT EXISTS trial_days INT DEFAULT 0;

-- 7. Update status check constraint for TRIAL and GRACE status
ALTER TABLE shop_subscriptions 
DROP CONSTRAINT IF EXISTS shop_subscriptions_status_check;

ALTER TABLE shop_subscriptions
ADD CONSTRAINT shop_subscriptions_status_check 
CHECK (status IN ('TRIAL', 'ACTIVE', 'EXPIRED', 'CANCELLED', 'SUSPENDED', 'GRACE'));

-- 8. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscription_payments_shop ON subscription_payments(shop_id);
CREATE INDEX IF NOT EXISTS idx_subscription_payments_status ON subscription_payments(status);
CREATE INDEX IF NOT EXISTS idx_subscription_payments_date ON subscription_payments(paid_at);
CREATE INDEX IF NOT EXISTS idx_tier_feature_usage_shop ON tier_feature_usage(shop_id);
CREATE INDEX IF NOT EXISTS idx_tier_upgrade_history_shop ON tier_upgrade_history(shop_id);
CREATE INDEX IF NOT EXISTS idx_tier_upgrade_history_date ON tier_upgrade_history(effective_date);
CREATE INDEX IF NOT EXISTS idx_shop_subscriptions_status ON shop_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_shop_subscriptions_end_date ON shop_subscriptions(end_date);

-- 9. Create trigger for updating timestamps
DROP TRIGGER IF EXISTS update_subscription_payments_timestamp ON subscription_payments;
CREATE TRIGGER update_subscription_payments_timestamp
    BEFORE UPDATE ON subscription_payments
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS update_tier_feature_usage_timestamp ON tier_feature_usage;
CREATE TRIGGER update_tier_feature_usage_timestamp
    BEFORE UPDATE ON tier_feature_usage
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- 10. Function to check if shop is on trial
CREATE OR REPLACE FUNCTION is_shop_on_trial(p_shop_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM shop_subscriptions
        WHERE shop_id = p_shop_id
        AND status = 'TRIAL'
        AND trial_end_date >= CURRENT_DATE
    );
END;
$$ LANGUAGE plpgsql;

-- 11. Function to get shop's current plan code
CREATE OR REPLACE FUNCTION get_shop_plan_code(p_shop_id UUID)
RETURNS VARCHAR(15) AS $$
DECLARE
    v_plan_code VARCHAR(15);
BEGIN
    SELECT sp.plan_code INTO v_plan_code
    FROM shop_subscriptions ss
    JOIN subscription_plans sp ON ss.plan_id = sp.id
    WHERE ss.shop_id = p_shop_id
    AND ss.status IN ('TRIAL', 'ACTIVE', 'GRACE')
    ORDER BY ss.created_at DESC
    LIMIT 1;
    
    RETURN COALESCE(v_plan_code, 'FREE');
END;
$$ LANGUAGE plpgsql;

-- 12. Function to check feature access
CREATE OR REPLACE FUNCTION can_access_feature(p_shop_id UUID, p_feature_key VARCHAR(50))
RETURNS BOOLEAN AS $$
DECLARE
    v_plan_code VARCHAR(15);
    v_features JSONB;
BEGIN
    -- Get current plan features
    SELECT sp.features INTO v_features
    FROM shop_subscriptions ss
    JOIN subscription_plans sp ON ss.plan_id = sp.id
    WHERE ss.shop_id = p_shop_id
    AND ss.status IN ('TRIAL', 'ACTIVE', 'GRACE')
    ORDER BY ss.created_at DESC
    LIMIT 1;
    
    IF v_features IS NULL THEN
        RETURN FALSE;
    END IF;
    
    RETURN (v_features->p_feature_key) IS NOT NULL 
           AND (v_features->>p_feature_key)::boolean = true;
END;
$$ LANGUAGE plpgsql;
