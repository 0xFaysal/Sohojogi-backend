-- =============================================
-- Migration 014: Create Chat Tables
-- =============================================
-- Creates conversations and messages tables for
-- real-time chat between USER, SHOP, BANK, ADMIN
-- =============================================

-- Step 1: Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id SERIAL PRIMARY KEY,
    participant1_type VARCHAR(10) NOT NULL CHECK (participant1_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    participant1_id UUID NOT NULL,
    participant2_type VARCHAR(10) NOT NULL CHECK (participant2_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    participant2_id UUID NOT NULL,
    last_message_id BIGINT NULL,
    last_message_at TIMESTAMPTZ NULL,
    participant1_unread INT DEFAULT 0,
    participant2_unread INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique constraint to prevent duplicate conversations
CREATE UNIQUE INDEX IF NOT EXISTS idx_conversations_participants
    ON conversations (participant1_type, participant1_id, participant2_type, participant2_id);

-- Index for fast lookup by either participant
CREATE INDEX IF NOT EXISTS idx_conversations_p1
    ON conversations (participant1_type, participant1_id);
CREATE INDEX IF NOT EXISTS idx_conversations_p2
    ON conversations (participant2_type, participant2_id);

-- Step 2: Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id INT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    sender_id UUID NOT NULL,
    message_type VARCHAR(10) DEFAULT 'TEXT' CHECK (message_type IN ('TEXT', 'IMAGE', 'FILE', 'VOICE', 'SYSTEM')),
    message_content TEXT NOT NULL,
    attachments JSONB NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast message retrieval by conversation
CREATE INDEX IF NOT EXISTS idx_messages_conversation
    ON messages (conversation_id, created_at DESC);

-- Index for unread message queries
CREATE INDEX IF NOT EXISTS idx_messages_unread
    ON messages (conversation_id, is_read) WHERE is_read = FALSE;

-- Step 3: Add FK from conversations.last_message_id to messages.id
ALTER TABLE conversations
    ADD CONSTRAINT fk_conversations_last_message
    FOREIGN KEY (last_message_id) REFERENCES messages(id) ON DELETE SET NULL;

-- Done!
-- Tables created: conversations, messages
-- Indexes for fast participant and message lookups
