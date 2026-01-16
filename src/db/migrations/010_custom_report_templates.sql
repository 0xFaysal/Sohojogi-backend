-- =============================================
-- Migration: 010_custom_report_templates.sql
-- Description: Create custom_report_templates table for Enterprise users
-- Author: Sohojogi Team
-- Created: 2025-01-XX
-- =============================================

BEGIN;

-- =============================================
-- Custom Report Templates Table
-- =============================================
CREATE TABLE IF NOT EXISTS custom_report_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    -- Template Info
    name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Template Configuration
    config JSONB NOT NULL DEFAULT '{}',
    -- Config structure:
    -- {
    --   "sections": ["sales", "inventory", "customers", "payments"],
    --   "filters": {
    --     "dateRange": "custom|last_7_days|last_30_days|last_90_days",
    --     "categories": ["uuid1", "uuid2"],
    --     "customerTypes": ["regular", "udhar"]
    --   },
    --   "columns": ["product_name", "quantity", "revenue", "profit"],
    --   "groupBy": "category|product|customer|date",
    --   "sortBy": "revenue|quantity|profit|date",
    --   "sortOrder": "asc|desc",
    --   "chartTypes": ["bar", "pie", "line"],
    --   "exportFormat": "pdf|excel|csv"
    -- }
    
    -- Template State
    is_active BOOLEAN DEFAULT true,
    last_generated_at TIMESTAMPTZ,
    generation_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Custom Report Generated History
-- =============================================
CREATE TABLE IF NOT EXISTS custom_report_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES custom_report_templates(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    
    -- Report Parameters
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    filters JSONB DEFAULT '{}',
    
    -- Generated Report Data
    report_data JSONB NOT NULL DEFAULT '{}',
    
    -- Timestamps
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Early Access Features Table
-- =============================================
CREATE TABLE IF NOT EXISTS early_access_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Feature Info
    name VARCHAR(100) NOT NULL,
    key VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    
    -- Feature Status
    status VARCHAR(20) DEFAULT 'beta' CHECK (status IN ('alpha', 'beta', 'preview', 'released')),
    release_date DATE,
    
    -- Access Control
    is_active BOOLEAN DEFAULT true,
    enterprise_only BOOLEAN DEFAULT true,
    
    -- Metadata
    documentation_url TEXT,
    changelog JSONB DEFAULT '[]',
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Shop Early Access Enrollments
-- =============================================
CREATE TABLE IF NOT EXISTS shop_early_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    feature_id UUID NOT NULL REFERENCES early_access_features(id) ON DELETE CASCADE,
    
    -- Enrollment Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'opted_out')),
    
    -- Feedback
    feedback_rating INTEGER CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
    feedback_text TEXT,
    
    -- Timestamps
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    last_used_at TIMESTAMPTZ,
    
    -- Unique constraint: one enrollment per shop per feature
    UNIQUE(shop_id, feature_id)
);

-- =============================================
-- Account Manager Assignments (Enterprise)
-- =============================================
CREATE TABLE IF NOT EXISTS account_managers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Manager Info
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    
    -- Working Hours
    timezone VARCHAR(50) DEFAULT 'Asia/Dhaka',
    working_hours JSONB DEFAULT '{"start": "09:00", "end": "18:00", "days": [1,2,3,4,5]}',
    
    -- Capacity
    max_accounts INTEGER DEFAULT 20,
    current_accounts INTEGER DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Shop Account Manager Assignments
-- =============================================
CREATE TABLE IF NOT EXISTS shop_account_manager (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    manager_id UUID NOT NULL REFERENCES account_managers(id) ON DELETE SET NULL,
    
    -- Assignment Info
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'vip')),
    
    -- Communication Preferences
    preferred_contact VARCHAR(20) DEFAULT 'email' CHECK (preferred_contact IN ('email', 'phone', 'whatsapp')),
    
    -- Notes
    notes TEXT,
    
    -- Unique: one manager per shop
    UNIQUE(shop_id)
);

-- =============================================
-- Industry Benchmarks (for Competitor Trends)
-- =============================================
CREATE TABLE IF NOT EXISTS industry_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Category Info
    business_category VARCHAR(50) NOT NULL,
    district VARCHAR(100),
    
    -- Benchmark Metrics
    avg_monthly_revenue DECIMAL(15, 2),
    avg_transaction_count INTEGER,
    avg_transaction_value DECIMAL(12, 2),
    avg_customer_count INTEGER,
    avg_product_count INTEGER,
    avg_inventory_turnover DECIMAL(5, 2),
    avg_profit_margin DECIMAL(5, 2),
    
    -- Growth Metrics
    revenue_growth_rate DECIMAL(5, 2),
    customer_growth_rate DECIMAL(5, 2),
    
    -- Time Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Data Quality
    sample_size INTEGER,
    confidence_level DECIMAL(3, 2),
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Unique constraint per category/district/period
    UNIQUE(business_category, district, period_start, period_end)
);

-- =============================================
-- Indexes
-- =============================================
CREATE INDEX IF NOT EXISTS idx_custom_report_templates_shop ON custom_report_templates(shop_id);
CREATE INDEX IF NOT EXISTS idx_custom_report_templates_active ON custom_report_templates(shop_id, is_active);
CREATE INDEX IF NOT EXISTS idx_custom_report_history_template ON custom_report_history(template_id);
CREATE INDEX IF NOT EXISTS idx_custom_report_history_shop ON custom_report_history(shop_id);
CREATE INDEX IF NOT EXISTS idx_custom_report_history_date ON custom_report_history(generated_at);

CREATE INDEX IF NOT EXISTS idx_early_access_features_key ON early_access_features(key);
CREATE INDEX IF NOT EXISTS idx_early_access_features_active ON early_access_features(is_active, enterprise_only);
CREATE INDEX IF NOT EXISTS idx_shop_early_access_shop ON shop_early_access(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_early_access_feature ON shop_early_access(feature_id);

CREATE INDEX IF NOT EXISTS idx_account_managers_active ON account_managers(is_active);
CREATE INDEX IF NOT EXISTS idx_shop_account_manager_shop ON shop_account_manager(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_account_manager_manager ON shop_account_manager(manager_id);

CREATE INDEX IF NOT EXISTS idx_industry_benchmarks_category ON industry_benchmarks(business_category);
CREATE INDEX IF NOT EXISTS idx_industry_benchmarks_district ON industry_benchmarks(district);
CREATE INDEX IF NOT EXISTS idx_industry_benchmarks_period ON industry_benchmarks(period_start, period_end);

-- =============================================
-- Seed Data: Initial Early Access Features
-- =============================================
INSERT INTO early_access_features (name, key, description, status, enterprise_only) VALUES
    ('AI Product Recommendations', 'ai_recommendations', 'AI-powered product recommendations based on customer behavior', 'beta', true),
    ('Voice Commands', 'voice_commands', 'Control your shop dashboard with voice commands', 'alpha', true),
    ('Smart Reordering', 'smart_reorder', 'Automatic inventory reorder suggestions based on demand patterns', 'beta', true),
    ('Customer Sentiment Analysis', 'sentiment_analysis', 'Analyze customer feedback and reviews sentiment', 'preview', true),
    ('Predictive Analytics', 'predictive_analytics', 'ML-powered sales and demand predictions', 'beta', true)
ON CONFLICT (key) DO NOTHING;

-- =============================================
-- Seed Data: Initial Account Managers
-- =============================================
INSERT INTO account_managers (name, email, phone) VALUES
    ('Rafiq Ahmed', 'rafiq.ahmed@sohojogi.com', '+8801712345678'),
    ('Fatima Rahman', 'fatima.rahman@sohojogi.com', '+8801712345679'),
    ('Karim Hossain', 'karim.hossain@sohojogi.com', '+8801712345680')
ON CONFLICT (email) DO NOTHING;

-- =============================================
-- Seed Data: Initial Industry Benchmarks
-- =============================================
INSERT INTO industry_benchmarks (
    business_category, district, 
    avg_monthly_revenue, avg_transaction_count, avg_transaction_value,
    avg_customer_count, avg_product_count, avg_inventory_turnover, avg_profit_margin,
    revenue_growth_rate, customer_growth_rate,
    period_start, period_end, sample_size, confidence_level
) VALUES
    ('grocery', 'Dhaka', 250000.00, 450, 555.56, 120, 200, 4.5, 15.00, 5.5, 3.2, '2024-01-01', '2024-12-31', 500, 0.95),
    ('grocery', 'Chittagong', 180000.00, 350, 514.29, 90, 150, 4.0, 14.00, 4.8, 2.8, '2024-01-01', '2024-12-31', 300, 0.92),
    ('pharmacy', 'Dhaka', 350000.00, 600, 583.33, 200, 500, 6.0, 18.00, 6.2, 4.0, '2024-01-01', '2024-12-31', 400, 0.94),
    ('pharmacy', 'Chittagong', 280000.00, 500, 560.00, 160, 400, 5.5, 17.00, 5.5, 3.5, '2024-01-01', '2024-12-31', 250, 0.91),
    ('electronics', 'Dhaka', 500000.00, 150, 3333.33, 80, 100, 3.0, 12.00, 7.0, 2.5, '2024-01-01', '2024-12-31', 200, 0.90),
    ('clothing', 'Dhaka', 320000.00, 200, 1600.00, 100, 300, 3.5, 25.00, 4.5, 3.0, '2024-01-01', '2024-12-31', 350, 0.93),
    ('restaurant', 'Dhaka', 400000.00, 800, 500.00, 250, 50, 15.0, 20.00, 6.0, 4.5, '2024-01-01', '2024-12-31', 450, 0.94)
ON CONFLICT (business_category, district, period_start, period_end) DO NOTHING;

COMMIT;

-- =============================================
-- Rollback Script (if needed)
-- =============================================
-- DROP TABLE IF EXISTS shop_account_manager;
-- DROP TABLE IF EXISTS account_managers;
-- DROP TABLE IF EXISTS shop_early_access;
-- DROP TABLE IF EXISTS early_access_features;
-- DROP TABLE IF EXISTS custom_report_history;
-- DROP TABLE IF EXISTS custom_report_templates;
-- DROP TABLE IF EXISTS industry_benchmarks;
