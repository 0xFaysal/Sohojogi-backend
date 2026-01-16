-- Migration: Add shop_message_templates table
-- Date: 2026-01-16
-- Description: Creates table for custom shop message templates (S-COM-007)

CREATE TABLE IF NOT EXISTS shop_message_templates (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    template_name VARCHAR(100) NOT NULL,
    template_type VARCHAR(30) NOT NULL CHECK (template_type IN ('DUE_REMINDER', 'PAYMENT_CONFIRMATION', 'OVERDUE_ALERT', 'WELCOME', 'PROMOTIONAL', 'CUSTOM')),
    channel VARCHAR(10) NOT NULL DEFAULT 'SMS' CHECK (channel IN ('SMS', 'EMAIL', 'PUSH')),
    subject VARCHAR(200),
    body_template TEXT NOT NULL,
    variables JSONB DEFAULT '[]'::jsonb,
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_shop_message_templates_shop_id ON shop_message_templates(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_message_templates_type ON shop_message_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_shop_message_templates_active ON shop_message_templates(is_active) WHERE is_active = true;

-- Add unique constraint for shop + template name combination
CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_message_templates_name_unique 
ON shop_message_templates(shop_id, template_name) WHERE is_active = true;

-- Add comment for documentation
COMMENT ON TABLE shop_message_templates IS 'Custom message templates created by shops for bulk SMS, reminders, etc.';
