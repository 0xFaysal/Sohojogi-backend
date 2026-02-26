-- Migration 034: Merge user_documents + shop_documents → documents
-- Both tables are structurally identical (id, owner_fk, document_type, file_path,
-- file_size, mime_type, verification_status, verified_by, verified_at,
-- rejection_reason, created_at). They differ only in their owner FK column name
-- (user_id vs shop_id). Replace both with a single polymorphic documents table
-- using (entity_type, entity_id).

-- Create unified documents table
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP')),
    entity_id UUID NOT NULL,
    document_type VARCHAR(20) NOT NULL CHECK (document_type IN (
        'NID_FRONT', 'NID_BACK', 'PROFILE_PHOTO',
        'TIN_CERTIFICATE', 'TRADE_LICENSE', 'SHOP_PHOTO', 'OWNER_NID'
    )),
    file_path VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Copy user documents
INSERT INTO documents (
    entity_type, entity_id, document_type,
    file_path, file_size, mime_type,
    verification_status, verified_by, verified_at, rejection_reason, created_at
)
SELECT
    'USER', user_id, document_type,
    file_path, file_size, mime_type,
    verification_status, verified_by, verified_at, rejection_reason, created_at
FROM user_documents;

-- Copy shop documents
INSERT INTO documents (
    entity_type, entity_id, document_type,
    file_path, file_size, mime_type,
    verification_status, verified_by, verified_at, rejection_reason, created_at
)
SELECT
    'SHOP', shop_id, document_type,
    file_path, file_size, mime_type,
    verification_status, verified_by, verified_at, rejection_reason, created_at
FROM shop_documents;

-- Indexes
CREATE INDEX idx_documents_entity ON documents (entity_type, entity_id);
CREATE INDEX idx_documents_status ON documents (verification_status);

-- Drop old tables (CASCADE removes any dependent objects)
DROP TABLE user_documents CASCADE;
DROP TABLE shop_documents CASCADE;
