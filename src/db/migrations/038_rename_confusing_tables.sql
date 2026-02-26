-- Migration: 038_rename_confusing_tables.sql
-- Purpose: Rename tables with confusing/inaccurate names for clarity
--
-- Renames:
--   audit_logs          → transaction_logs   (original name per constraint names; logs DUE/PAYMENT/LOAN/SETTLEMENT/POS_SALE events)
--   tier_feature_usage  → plan_feature_usage (tracks subscription PLAN feature quotas, not credit score tiers)
--   tier_upgrade_history→ plan_change_history (tracks subscription PLAN changes, not credit score tier movements)
--   credit_tier_benefits→ credit_tiers       (fully defines credit score tiers: ranges, limits, rates)
--   blacklist           → blocked_entities   (plural, descriptive; covers USER/SHOP/IP/DEVICE/PHONE/EMAIL/NID)

-- 1. audit_logs → transaction_logs
--    Original table name revealed by surviving constraint: transaction_logs_entity_type_check
--    Stores: DUE, PAYMENT, LOAN, SETTLEMENT, POS_SALE changes — all financial transactions
ALTER TABLE audit_logs RENAME TO transaction_logs;

-- 2. tier_feature_usage → plan_feature_usage
--    "tier" is ambiguous (subscription tier vs credit score tier)
--    This table tracks subscription plan feature quota usage (api calls, exports per month)
ALTER TABLE tier_feature_usage RENAME TO plan_feature_usage;

-- 3. tier_upgrade_history → plan_change_history
--    Same "tier" ambiguity. This tracks subscription plan lifecycle events:
--    UPGRADE, DOWNGRADE, INITIAL, RENEWAL, TRIAL_START, TRIAL_END
ALTER TABLE tier_upgrade_history RENAME TO plan_change_history;

-- 4. credit_tier_benefits → credit_tiers
--    This IS the credit tier definition table (score ranges + credit limits + interest discounts).
--    "benefits" undersells it — the table defines the tiers entirely.
ALTER TABLE credit_tier_benefits RENAME TO credit_tiers;

-- 5. blacklist → blocked_entities
--    Current name is vague, singular, and domain-specific jargon.
--    Covers entity_type: USER, SHOP, IP, DEVICE, PHONE, EMAIL, NID
ALTER TABLE blacklist RENAME TO blocked_entities;
