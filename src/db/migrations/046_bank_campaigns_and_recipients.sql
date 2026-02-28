-- Migration: 046_bank_campaigns_and_recipients.sql
-- Description: Add bank campaigns and campaign recipients tables for targeted marketing

-- Create bank_campaigns table
CREATE TABLE IF NOT EXISTS bank_campaigns (
    id SERIAL PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    campaign_type VARCHAR(20) NOT NULL DEFAULT 'NOTIFICATION' CHECK (campaign_type IN ('NOTIFICATION', 'EMAIL', 'BOTH')),
    target_audience JSONB DEFAULT '{}',
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'SENT', 'FAILED')),
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create campaign_recipients table
CREATE TABLE IF NOT EXISTS campaign_recipients (
    id SERIAL PRIMARY KEY,
    campaign_id INTEGER NOT NULL REFERENCES bank_campaigns(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING', 'SENT', 'FAILED', 'READ')),
    sent_at TIMESTAMP,
    read_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(campaign_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bank_campaigns_bank_id ON bank_campaigns(bank_id);
CREATE INDEX IF NOT EXISTS idx_bank_campaigns_status ON bank_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_bank_campaigns_campaign_type ON bank_campaigns(campaign_type);
CREATE INDEX IF NOT EXISTS idx_campaign_recipients_campaign_id ON campaign_recipients(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_recipients_user_id ON campaign_recipients(user_id);
CREATE INDEX IF NOT EXISTS idx_campaign_recipients_delivery_status ON campaign_recipients(delivery_status);

-- Add triggers for updated_at
CREATE OR REPLACE TRIGGER trigger_bank_campaigns_updated
    BEFORE UPDATE ON bank_campaigns
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

-- Add generated_reports table for storing report metadata
CREATE TABLE IF NOT EXISTS generated_reports (
    id SERIAL PRIMARY KEY,
    generated_by_type VARCHAR(20) NOT NULL DEFAULT 'BANK' CHECK (generated_by_type IN ('BANK', 'ADMIN')),
    generated_by_id UUID NOT NULL,
    parameters_used JSONB DEFAULT '{}',
    file_path TEXT,
    file_size INTEGER DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    error_message TEXT,
    expires_at TIMESTAMP NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_generated_reports_generated_by ON generated_reports(generated_by_type, generated_by_id);
CREATE INDEX IF NOT EXISTS idx_generated_reports_status ON generated_reports(status);
CREATE INDEX IF NOT EXISTS idx_generated_reports_expires_at ON generated_reports(expires_at);

COMMENT ON TABLE bank_campaigns IS 'Store bank marketing campaigns for targeted notifications and emails';
COMMENT ON TABLE campaign_recipients IS 'Track recipients and delivery status for each campaign';
COMMENT ON TABLE generated_reports IS 'Store metadata for generated bank reports';
