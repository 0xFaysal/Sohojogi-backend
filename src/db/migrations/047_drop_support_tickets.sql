-- Migration 047: Drop support ticket tables
-- Removes support_tickets, support_ticket_replies, and support_ticket_categories tables.
-- Also removes the FK and column from faqs that referenced support_ticket_categories.

-- Step 1: Drop FK constraint from faqs (category_id → support_ticket_categories)
ALTER TABLE faqs DROP CONSTRAINT IF EXISTS faqs_category_id_fkey;

-- Step 2: Drop category_id column from faqs (no longer needed)
ALTER TABLE faqs DROP COLUMN IF EXISTS category_id;

-- Step 3: Drop support ticket replies (depends on support_tickets)
DROP TABLE IF EXISTS support_ticket_replies;

-- Step 4: Drop trigger on support_tickets before dropping the table
DROP TRIGGER IF EXISTS trigger_support_tickets_updated ON support_tickets;

-- Step 5: Drop support tickets (depends on support_ticket_categories and admins)
DROP TABLE IF EXISTS support_tickets;

-- Step 6: Drop support ticket categories (self-referential, safe to drop last)
DROP TABLE IF EXISTS support_ticket_categories;
