-- =====================================================
-- Credit Score Configuration Seed Data
-- =====================================================
-- This file contains the default configuration for:
-- 1. Credit Score Factors (7 factors with weights)
-- 2. Credit Tiers (6 tiers with benefits)
-- 3. Score Range Configuration (from credit_score_config table)
-- 
-- Score Range: 0 - 1000 (configurable via credit_score_config)
-- =====================================================

-- =====================================================
-- PREREQUISITE: Run migration 005_credit_score_config_table.sql first
-- =====================================================

-- =====================================================
-- CREDIT SCORE FACTORS (7 Factors = 100% weight)
-- =====================================================

-- Clear existing factors
DELETE FROM credit_score_factors;

-- Insert 7 factors with default weights
INSERT INTO credit_score_factors (factor_name, factor_code, weight_percentage, description, calculation_formula, is_active) VALUES
('Payment History', 'payment_history', 35.00, 
 'Most important factor. Measures on-time vs late/default payments over 24 months. Higher on-time ratio = higher score.',
 '(on_time_payments / total_payments) * 100 - (late_ratio * 30) - (default_ratio * 60)',
 true),

('Credit Utilization', 'credit_utilization', 20.00, 
 'Ratio of used credit to available credit limit. Lower utilization = better score. Target: keep below 30%.',
 'Score based on utilization brackets: 0-10%=100, 10-30%=90, 30-50%=70, 50-70%=50, 70-90%=30, 90-100%=10',
 true),

('Account Age', 'account_age', 15.00, 
 'How long the user has been on the platform. Older accounts demonstrate longer trust relationship.',
 'Score based on account age: <30d=20, 30-90d=40, 90-180d=60, 180-365d=80, >365d=100',
 true),

('Total Transactions', 'total_transactions', 10.00, 
 'Total number of completed transactions in last 24 months. More transactions = more data = more reliable score.',
 'Score based on count: 0-5=30, 5-20=50, 20-50=70, 50-100=85, >100=100',
 true),

('Credit Mix', 'credit_mix', 10.00, 
 'Variety of credit types used - dues from different shops, loan applications. Diverse credit mix shows broader trustworthiness.',
 'Base 30 + shop_bonus (up to 45) + loan_bonus (15) + due_bonus (10)',
 true),

('Recent Activity', 'recent_activity', 5.00, 
 'Activity level in the last 30 days. Active users who make regular transactions show engagement.',
 'Score based on recent activity: 0=40, 1-2=60, 3-5=80, >5=100',
 true),

('Shop Diversity', 'shop_diversity', 5.00, 
 'Number of unique shops transacted with in last 12 months. More shops = broader trust network.',
 'Score based on unique shops: 0=30, 1=50, 2-3=70, 4-5=85, >5=100',
 true);


-- =====================================================
-- CREDIT TIERS (6 Tiers, Score Range 0-1000)
-- =====================================================

-- Clear existing tiers
DELETE FROM credit_tier_benefits;

-- Insert 6 tiers with progressive benefits
INSERT INTO credit_tier_benefits (
  tier_name, min_score, max_score, credit_limit_multiplier, 
  interest_rate_discount, max_due_amount, max_loan_amount, benefits
) VALUES

-- Tier 1: VERY POOR (0-199)
('VERY_POOR', 0, 199, 0.50, 0.00, 1000.00, 0.00, 
 '{"color": "red", "icon": "alert-circle", "features": ["Basic account access", "View credit score", "Limited to 1 merchant"], "restrictions": ["No loan eligibility", "Max ৳1,000 due limit", "Requires deposit for some merchants"], "improvement_tips": ["Make on-time payments", "Build transaction history", "Avoid defaults"]}'),

-- Tier 2: POOR (200-399)
('POOR', 200, 399, 0.75, 0.00, 5000.00, 10000.00, 
 '{"color": "orange", "icon": "alert-triangle", "features": ["Basic credit access", "Up to 3 merchants", "Small loan eligibility"], "restrictions": ["High interest rates", "Limited credit amount", "Frequent review required"], "improvement_tips": ["Consistent on-time payments", "Reduce credit utilization", "Increase transaction frequency"]}'),

-- Tier 3: FAIR (400-549)
('FAIR', 400, 549, 1.00, 1.00, 15000.00, 50000.00, 
 '{"color": "yellow", "icon": "minus-circle", "features": ["Standard credit access", "Up to 5 merchants", "Moderate loan amounts", "1% interest discount"], "restrictions": ["Standard terms apply", "Monthly limit resets"], "improvement_tips": ["Maintain payment streak", "Diversify merchant relationships", "Apply for larger loans responsibly"]}'),

-- Tier 4: GOOD (550-699)
('GOOD', 550, 699, 1.50, 2.50, 50000.00, 200000.00, 
 '{"color": "lightgreen", "icon": "check-circle", "features": ["Enhanced credit limits", "Unlimited merchants", "Priority loan processing", "2.5% interest discount", "Quarterly credit reports"], "restrictions": ["Standard verification for large amounts"], "improvement_tips": ["Maintain diverse credit mix", "Keep utilization below 30%", "Build longer account history"]}'),

-- Tier 5: VERY GOOD (700-849)
('VERY_GOOD', 700, 849, 2.00, 4.00, 100000.00, 500000.00, 
 '{"color": "green", "icon": "award", "features": ["Premium credit limits", "4% interest discount", "Instant loan approval up to ৳100,000", "Dedicated support", "Monthly insights reports", "Early access to new features"], "restrictions": ["None for standard transactions"], "improvement_tips": ["Maintain excellent record", "Consider higher credit products", "Help build community trust"]}'),

-- Tier 6: EXCELLENT (850-1000)
('EXCELLENT', 850, 1000, 3.00, 5.00, 200000.00, 1000000.00, 
 '{"color": "gold", "icon": "crown", "features": ["Maximum credit limits", "5% interest discount", "VIP loan processing", "Dedicated relationship manager", "Free credit monitoring", "Investment opportunities", "Partner bank priority access", "Annual credit review waiver"], "restrictions": ["None"], "improvement_tips": ["Maintain excellent score", "Explore premium financial products", "Consider becoming a merchant"]}');


-- =====================================================
-- VERIFY CONFIGURATION (Run manually in psql/pgAdmin)
-- =====================================================

-- Check total factor weights (should equal 100)
-- SELECT
--   'Factor Weights Total' as check_type,
--   SUM(weight_percentage) as total_weight,
--   CASE WHEN SUM(weight_percentage) = 100 THEN '✅ VALID' ELSE '❌ INVALID' END as status
-- FROM credit_score_factors
-- WHERE is_active = true;

-- Check tier coverage (should have no gaps from 0-1000)
-- SELECT
--   'Tier Coverage' as check_type,
--   MIN(min_score) as min,
--   MAX(max_score) as max,
--   CASE
--     WHEN MIN(min_score) = 0 AND MAX(max_score) = 1000
--     THEN '✅ COMPLETE'
--     ELSE '❌ INCOMPLETE'
--   END as status
-- FROM credit_tier_benefits;

-- Display all factors
-- SELECT factor_code, factor_name, weight_percentage || '%' as weight, is_active
-- FROM credit_score_factors
-- ORDER BY weight_percentage DESC;

-- Display all tiers
-- SELECT
--   tier_name,
--   min_score || '-' || max_score as score_range,
--   '৳' || max_due_amount as max_due,
--   '৳' || max_loan_amount as max_loan,
--   interest_rate_discount || '%' as discount
-- FROM credit_tier_benefits
-- ORDER BY min_score ASC;
