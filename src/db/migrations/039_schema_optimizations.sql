-- Migration: 039_schema_optimizations.sql
-- Purpose: Remove redundant indexes and fix a referential integrity bug
--
-- Changes:
--   1. Fix documents.verified_by FK: was referencing users(id), should reference admins(id)
--      (Only admins verify/reject documents — never regular users)
--   2. Drop redundant index idx_conversations_p1
--      (subsumed by idx_conversations_participant1 which includes created_at DESC)
--   3. Drop redundant index idx_conversations_p2
--      (subsumed by idx_conversations_participant2 which includes created_at DESC)
--   4. Drop redundant index idx_messages_read_status
--      (idx_messages_unread covers the same rows with better column order: conversation_id first)
--   5. Drop redundant index idx_app_config_key
--      (exact duplicate of the unique constraint index app_config_config_key_key on same column)

-- 1. Fix documents.verified_by: drop wrong FK, add correct one pointing to admins
ALTER TABLE documents
  DROP CONSTRAINT IF EXISTS documents_verified_by_fkey;

ALTER TABLE documents
  ADD CONSTRAINT documents_verified_by_fkey
  FOREIGN KEY (verified_by) REFERENCES admins(id) ON DELETE SET NULL;

-- 2. Drop redundant conversation indexes (covered by the longer _participant1/2 variants)
DROP INDEX IF EXISTS idx_conversations_p1;
DROP INDEX IF EXISTS idx_conversations_p2;

-- 3. Drop redundant messages unread index (idx_messages_unread is better ordered)
DROP INDEX IF EXISTS idx_messages_read_status;

-- 4. Drop duplicate plain index on app_config.config_key (unique constraint already indexes this)
DROP INDEX IF EXISTS idx_app_config_key;
