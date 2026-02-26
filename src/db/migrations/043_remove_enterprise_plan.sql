-- Migration: Remove ENTERPRISE plan, keep only FREE and PRO
-- Shops have only two plans: FREE and PRO

-- Step 1: Safety check - confirm no shops are on ENTERPRISE
DO $$
DECLARE
  enterprise_sub_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO enterprise_sub_count
  FROM shop_subscriptions ss
  JOIN subscription_plans sp ON ss.plan_id = sp.id
  WHERE sp.plan_code = 'ENTERPRISE' AND ss.status IN ('ACTIVE', 'TRIAL', 'GRACE');
  
  IF enterprise_sub_count > 0 THEN
    RAISE EXCEPTION 'Cannot remove ENTERPRISE plan: % active shop subscription(s) exist', enterprise_sub_count;
  END IF;
END $$;

-- Step 2: Delete ENTERPRISE plan row
DELETE FROM subscription_plans WHERE plan_code = 'ENTERPRISE';

-- Step 3: Drop old check constraint (FREE | PRO | ENTERPRISE)
ALTER TABLE subscription_plans
  DROP CONSTRAINT subscription_plans_plan_code_check;

-- Step 4: Recreate constraint with only FREE and PRO
ALTER TABLE subscription_plans
  ADD CONSTRAINT subscription_plans_plan_code_check
  CHECK (plan_code IN ('FREE', 'PRO'));
