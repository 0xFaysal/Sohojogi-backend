-- Migration 022: Communication tables for admin broadcast, campaigns, and queue
-- Required by: admin communication.service.js (A-COM-005 to A-COM-008)

-- Notification Broadcasts (bulk notifications to all/segment)
CREATE TABLE IF NOT EXISTS notification_broadcasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    target_audience VARCHAR(30) NOT NULL,
    channels JSONB NOT NULL DEFAULT '["IN_APP"]',
    priority VARCHAR(10) DEFAULT 'MEDIUM',
    scheduled_at TIMESTAMP WITH TIME ZONE,
    recipient_count INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    created_by UUID NOT NULL REFERENCES admins(id),
    status VARCHAR(15) DEFAULT 'PENDING',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT notification_broadcasts_status_check CHECK (
        status IN ('PENDING', 'SCHEDULED', 'SENDING', 'COMPLETED', 'PARTIAL', 'FAILED', 'CANCELLED')
    ),
    CONSTRAINT notification_broadcasts_priority_check CHECK (
        priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    )
);

-- Targeted Notifications (notifications to specific segments/users)
CREATE TABLE IF NOT EXISTS targeted_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    target_type VARCHAR(10) NOT NULL,
    target_criteria JSONB,
    channels JSONB NOT NULL DEFAULT '["IN_APP"]',
    priority VARCHAR(10) DEFAULT 'MEDIUM',
    recipient_count INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    created_by UUID NOT NULL REFERENCES admins(id),
    status VARCHAR(15) DEFAULT 'SENDING',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT targeted_notifications_status_check CHECK (
        status IN ('SENDING', 'COMPLETED', 'PARTIAL', 'FAILED')
    ),
    CONSTRAINT targeted_notifications_target_type_check CHECK (
        target_type IN ('USER', 'SHOP', 'BANK')
    ),
    CONSTRAINT targeted_notifications_priority_check CHECK (
        priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    )
);

-- Email Campaigns (mass email records)
CREATE TABLE IF NOT EXISTS email_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject VARCHAR(200) NOT NULL,
    html_content TEXT,
    text_content TEXT,
    target_audience VARCHAR(30) NOT NULL,
    filters JSONB DEFAULT '{}',
    template_id VARCHAR(100),
    template_vars JSONB DEFAULT '{}',
    recipient_count INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    open_count INTEGER DEFAULT 0,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_by UUID NOT NULL REFERENCES admins(id),
    status VARCHAR(15) DEFAULT 'PENDING',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT email_campaigns_status_check CHECK (
        status IN ('PENDING', 'SCHEDULED', 'SENDING', 'COMPLETED', 'PARTIAL', 'FAILED', 'CANCELLED')
    )
);

-- SMS Campaigns (mass SMS records)
CREATE TABLE IF NOT EXISTS sms_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message VARCHAR(320) NOT NULL,
    target_audience VARCHAR(30) NOT NULL,
    filters JSONB DEFAULT '{}',
    recipient_count INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    priority VARCHAR(10) DEFAULT 'MEDIUM',
    created_by UUID NOT NULL REFERENCES admins(id),
    status VARCHAR(15) DEFAULT 'PENDING',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT sms_campaigns_status_check CHECK (
        status IN ('PENDING', 'SCHEDULED', 'SENDING', 'COMPLETED', 'PARTIAL', 'FAILED', 'CANCELLED')
    ),
    CONSTRAINT sms_campaigns_priority_check CHECK (
        priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    )
);

-- Email Queue (individual queued emails from campaigns)
CREATE TABLE IF NOT EXISTS email_queue (
    id BIGSERIAL PRIMARY KEY,
    campaign_id UUID REFERENCES email_campaigns(id) ON DELETE CASCADE,
    recipient_email VARCHAR(255) NOT NULL,
    recipient_type VARCHAR(10) NOT NULL,
    recipient_id UUID NOT NULL,
    subject VARCHAR(200) NOT NULL,
    html_content TEXT,
    text_content TEXT,
    status VARCHAR(15) DEFAULT 'PENDING',
    attempts INTEGER DEFAULT 0,
    last_error TEXT,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT email_queue_status_check CHECK (
        status IN ('PENDING', 'SENT', 'FAILED', 'BOUNCED')
    ),
    CONSTRAINT email_queue_recipient_type_check CHECK (
        recipient_type IN ('USER', 'SHOP', 'BANK')
    )
);

-- SMS Queue (individual queued SMS from campaigns)
CREATE TABLE IF NOT EXISTS sms_queue (
    id BIGSERIAL PRIMARY KEY,
    campaign_id UUID REFERENCES sms_campaigns(id) ON DELETE CASCADE,
    recipient_phone VARCHAR(20) NOT NULL,
    recipient_type VARCHAR(10) NOT NULL,
    recipient_id UUID NOT NULL,
    message VARCHAR(320) NOT NULL,
    priority VARCHAR(10) DEFAULT 'MEDIUM',
    status VARCHAR(15) DEFAULT 'PENDING',
    attempts INTEGER DEFAULT 0,
    last_error TEXT,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT sms_queue_status_check CHECK (
        status IN ('PENDING', 'SENT', 'FAILED')
    ),
    CONSTRAINT sms_queue_recipient_type_check CHECK (
        recipient_type IN ('USER', 'SHOP', 'BANK')
    ),
    CONSTRAINT sms_queue_priority_check CHECK (
        priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')
    )
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_notification_broadcasts_status ON notification_broadcasts(status);
CREATE INDEX IF NOT EXISTS idx_notification_broadcasts_created_by ON notification_broadcasts(created_by);
CREATE INDEX IF NOT EXISTS idx_targeted_notifications_status ON targeted_notifications(status);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON email_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_sms_campaigns_status ON sms_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_email_queue_status ON email_queue(status);
CREATE INDEX IF NOT EXISTS idx_email_queue_campaign ON email_queue(campaign_id);
CREATE INDEX IF NOT EXISTS idx_sms_queue_status ON sms_queue(status);
CREATE INDEX IF NOT EXISTS idx_sms_queue_campaign ON sms_queue(campaign_id);
