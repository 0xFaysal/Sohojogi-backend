-- =====================================================
-- Credit Score Disputes Table
-- =====================================================
-- This table stores user disputes against their credit scores
-- Users can dispute their scores with evidence and reasoning
-- Admins can review and resolve disputes
-- =====================================================

-- Create sequence for dispute IDs
CREATE SEQUENCE IF NOT EXISTS credit_score_disputes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Main disputes table
CREATE TABLE IF NOT EXISTS credit_score_disputes (
    id BIGINT NOT NULL DEFAULT nextval('credit_score_disputes_id_seq'::regclass),
    user_id UUID NOT NULL,
    reason VARCHAR(500) NOT NULL,
    evidence_url TEXT,
    contact_method VARCHAR(20) DEFAULT 'email',
    status VARCHAR(15) DEFAULT 'PENDING',
    admin_notes TEXT,
    resolved_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT credit_score_disputes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT credit_score_disputes_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES admins(id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_credit_score_disputes_user_id ON credit_score_disputes(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_score_disputes_status ON credit_score_disputes(status);
CREATE INDEX IF NOT EXISTS idx_credit_score_disputes_created_at ON credit_score_disputes(created_at);
CREATE INDEX IF NOT EXISTS idx_credit_score_disputes_resolved_by ON credit_score_disputes(resolved_by);
