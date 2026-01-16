-- =============================================
-- Migration 008: Add Feedback & Block Lists
-- Version: 1.2
-- Date: January 2026
-- Description: 
--   1. Create feedback table for user/shop/bank feedback
--   2. Create block_lists table for chat functionality
--   3. Add indexes for performance
-- =============================================

-- =============================================
-- 1. FEEDBACK TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS feedback (
    id SERIAL PRIMARY KEY,
    submitter_type VARCHAR(10) NOT NULL CHECK (submitter_type IN ('USER', 'SHOP', 'BANK')),
    submitter_id UUID NOT NULL,
    submitter_name VARCHAR(200),
    category VARCHAR(20) NOT NULL CHECK (category IN ('BUG_REPORT', 'FEATURE_REQUEST', 'GENERAL', 'USABILITY', 'PERFORMANCE', 'SUGGESTION', 'COMPLAINT', 'APPRECIATION')),
    rating INT CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'RESPONDED', 'RESOLVED', 'DISMISSED')),
    admin_response TEXT,
    responded_by UUID,
    responded_at TIMESTAMPTZ,
    app_version VARCHAR(50),
    device_info JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for feedback
CREATE INDEX IF NOT EXISTS idx_feedback_submitter ON feedback(submitter_type, submitter_id);
CREATE INDEX IF NOT EXISTS idx_feedback_category ON feedback(category);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_rating ON feedback(rating);

-- Add trigger for feedback updated_at
DROP TRIGGER IF EXISTS update_feedback_timestamp ON feedback;
CREATE TRIGGER update_feedback_timestamp
    BEFORE UPDATE ON feedback
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- =============================================
-- 2. BLOCK LISTS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS block_lists (
    id SERIAL PRIMARY KEY,
    blocker_type VARCHAR(10) NOT NULL CHECK (blocker_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    blocker_id UUID NOT NULL,
    blocked_type VARCHAR(10) NOT NULL CHECK (blocked_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    blocked_id UUID NOT NULL,
    reason VARCHAR(200),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(blocker_type, blocker_id, blocked_type, blocked_id)
);

-- Create indexes for block_lists
CREATE INDEX IF NOT EXISTS idx_block_lists_blocker ON block_lists(blocker_type, blocker_id);
CREATE INDEX IF NOT EXISTS idx_block_lists_blocked ON block_lists(blocked_type, blocked_id);
CREATE INDEX IF NOT EXISTS idx_block_lists_created ON block_lists(created_at DESC);

-- =============================================
-- 3. CONVERSATION ENHANCEMENTS
-- =============================================

-- Add block status tracking to conversations
-- This helps track if participants have blocked each other
ALTER TABLE IF EXISTS conversations 
ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;

-- Add conversation labels for organizing chats
ALTER TABLE IF EXISTS conversations 
ADD COLUMN IF NOT EXISTS label VARCHAR(50);

-- Add mute notifications flag
ALTER TABLE IF EXISTS conversations 
ADD COLUMN IF NOT EXISTS participant1_muted BOOLEAN DEFAULT FALSE;

ALTER TABLE IF EXISTS conversations 
ADD COLUMN IF NOT EXISTS participant2_muted BOOLEAN DEFAULT FALSE;

-- Add indexes for conversation queries
CREATE INDEX IF NOT EXISTS idx_conversations_participant1 ON conversations(participant1_type, participant1_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_participant2 ON conversations(participant2_type, participant2_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_active ON conversations(is_active) WHERE is_active = TRUE;

-- =============================================
-- 4. MESSAGE ENHANCEMENTS
-- =============================================

-- Add voice message support
ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS duration_seconds INT;

-- Add file metadata for attachments
ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS file_metadata JSONB;

-- Add edit tracking
ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;

ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS edit_count INT DEFAULT 0;

-- Add reaction/emoji support
ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS reactions JSONB;

-- Add message status for delivery tracking
ALTER TABLE IF EXISTS messages 
ADD COLUMN IF NOT EXISTS delivery_status VARCHAR(15) DEFAULT 'SENT' CHECK (delivery_status IN ('SENT', 'DELIVERED', 'READ', 'FAILED'));

-- Create indexes for message queries
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_type, sender_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_read_status ON messages(is_read, conversation_id) WHERE is_read = FALSE;

-- =============================================
-- 5. VERIFICATION COMMENTS
-- =============================================

-- After running this migration, verify:
-- 1. Run: SELECT COUNT(*) FROM feedback; -- Should return 0
-- 2. Run: SELECT COUNT(*) FROM block_lists; -- Should return 0
-- 3. Run: SELECT * FROM conversations LIMIT 1; -- Check new columns exist
-- 4. Run: SELECT * FROM messages LIMIT 1; -- Check new columns exist

-- =============================================
-- End of Migration 008
-- =============================================
