-- ============================================================
-- Migration 033: Inline bank_settings into banks
-- ============================================================
-- bank_settings is strictly 1:1 with banks (UNIQUE bank_id).
-- Merging eliminates a JOIN on every bank-related query.
--
-- Changes:
--   1. Add 10 columns from bank_settings into banks
--   2. Copy existing bank_settings data into banks
--   3. DROP TABLE bank_settings
-- ============================================================

BEGIN;

-- ============================================================
-- STEP 1: Add bank_settings columns to banks
-- ============================================================

ALTER TABLE banks
    ADD COLUMN default_min_loan          NUMERIC(12,2)  NOT NULL DEFAULT 3000.00,
    ADD COLUMN default_max_loan          NUMERIC(12,2)  NOT NULL DEFAULT 50000.00,
    ADD COLUMN default_interest_rate     NUMERIC(5,2)   NOT NULL DEFAULT 15.00,
    ADD COLUMN default_tenure_months     INTEGER        NOT NULL DEFAULT 12,
    ADD COLUMN default_min_credit_score  INTEGER        NOT NULL DEFAULT 500,
    ADD COLUMN auto_approve_enabled      BOOLEAN        NOT NULL DEFAULT false,
    ADD COLUMN auto_approve_max_amount   NUMERIC(12,2),
    ADD COLUMN auto_approve_min_score    INTEGER,
    ADD COLUMN notification_email        BOOLEAN        NOT NULL DEFAULT true,
    ADD COLUMN blocked_chats             JSONB          NOT NULL DEFAULT '[]';

-- ============================================================
-- STEP 2: Copy existing bank_settings data into banks
-- ============================================================

UPDATE banks b
SET
    default_min_loan         = bs.default_min_loan,
    default_max_loan         = bs.default_max_loan,
    default_interest_rate    = bs.default_interest_rate,
    default_tenure_months    = bs.default_tenure_months,
    default_min_credit_score = bs.default_min_credit_score,
    auto_approve_enabled     = bs.auto_approve_enabled,
    auto_approve_max_amount  = bs.auto_approve_max_amount,
    auto_approve_min_score   = bs.auto_approve_min_score,
    notification_email       = bs.notification_email,
    blocked_chats            = COALESCE(bs.blocked_chats, '[]')
FROM bank_settings bs
WHERE bs.bank_id = b.id;

-- ============================================================
-- STEP 3: Drop bank_settings (trigger drops automatically)
-- ============================================================

DROP TABLE bank_settings;

COMMIT;
