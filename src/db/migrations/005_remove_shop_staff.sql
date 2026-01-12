-- Migration: Remove Shop Staff functionality
-- Date: 2026-01-13
-- Author: Copilot
-- Description: Removes shop_staff and shop_staff_sessions tables as shop management will be owner-only

-- 1. Drop shop_staff_sessions first (foreign key dependency)
DROP TABLE IF EXISTS shop_staff_sessions;

-- 2. Drop shop_staff
DROP TABLE IF EXISTS shop_staff;

-- 3. Drop trigger if it wasn't dropped automatically (it usually is)
DROP TRIGGER IF EXISTS trigger_shop_staff_updated ON shop_staff;
