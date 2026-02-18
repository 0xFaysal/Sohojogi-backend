-- Migration: Add blocked_chats JSONB column to settings/preferences tables for chat blocking
-- This column stores an array of blocked chat participants as JSONB

ALTER TABLE shop_settings ADD COLUMN IF NOT EXISTS blocked_chats JSONB DEFAULT '[]';
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS blocked_chats JSONB DEFAULT '[]';
ALTER TABLE bank_settings ADD COLUMN IF NOT EXISTS blocked_chats JSONB DEFAULT '[]';
