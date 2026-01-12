-- Sohojogi Database Schema
-- Generated on: 2026-01-11T17:50:31.739Z
-- Database: sohojogi

-- =====================
-- TABLES
-- =====================

-- Table: addresses
CREATE TABLE addresses (
    id INTEGER NOT NULL DEFAULT nextval('addresses_id_seq'::regclass),
    entity_type VARCHAR(20) NOT NULL,
    entity_id UUID NOT NULL,
    division_id INTEGER NOT NULL,
    district_id INTEGER NOT NULL,
    thana_id INTEGER NOT NULL,
    post_office_id INTEGER,
    detailed_address TEXT NOT NULL,
    latitude NUMERIC(10, 8),
    longitude NUMERIC(11, 8),
    accuracy NUMERIC(10, 2),
    location_timestamp TIMESTAMP WITH TIME ZONE,
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT addresses_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id),
    CONSTRAINT addresses_division_id_fkey FOREIGN KEY (division_id) REFERENCES divisions(id),
    CONSTRAINT addresses_post_office_id_fkey FOREIGN KEY (post_office_id) REFERENCES post_offices(id),
    CONSTRAINT addresses_thana_id_fkey FOREIGN KEY (thana_id) REFERENCES thanas(id)
);

-- Table: admin_audit_logs
CREATE TABLE admin_audit_logs (
    id BIGINT NOT NULL DEFAULT nextval('admin_audit_logs_id_seq'::regclass),
    admin_id UUID NOT NULL,
    action_type VARCHAR(15) NOT NULL,
    target_type VARCHAR(15) NOT NULL,
    target_id UUID,
    old_value JSONB,
    new_value JSONB,
    description TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT admin_audit_logs_admin_id_fkey FOREIGN KEY (admin_id) REFERENCES admins(id)
);

-- Table: admin_sessions
CREATE TABLE admin_sessions (
    id VARCHAR(255) NOT NULL,
    admin_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT admin_sessions_admin_id_fkey FOREIGN KEY (admin_id) REFERENCES admins(id)
);

-- Table: admins
CREATE TABLE admins (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    role VARCHAR(15) NOT NULL,
    permissions JSONB,
    profile_photo VARCHAR(255),
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    last_login TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    failed_login_attempts INTEGER DEFAULT 0,
    lockout_until TIMESTAMP WITH TIME ZONE,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT admins_email_key UNIQUE (email),
    CONSTRAINT admins_username_key UNIQUE (username),
    CONSTRAINT admins_created_by_fkey FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Table: announcements
CREATE TABLE announcements (
    id INTEGER NOT NULL DEFAULT nextval('announcements_id_seq'::regclass),
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    announcement_type VARCHAR(15) NOT NULL,
    target_audience VARCHAR(30) NOT NULL,
    priority VARCHAR(10) DEFAULT 'MEDIUM'::character varying,
    display_type VARCHAR(10) DEFAULT 'INLINE'::character varying,
    link_url VARCHAR(500),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Table: api_keys
CREATE TABLE api_keys (
    id INTEGER NOT NULL DEFAULT nextval('api_keys_id_seq'::regclass),
    owner_type VARCHAR(15) NOT NULL,
    owner_id UUID,
    key_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(64) NOT NULL,
    api_secret_hash VARCHAR(255) NOT NULL,
    permissions JSONB NOT NULL,
    rate_limit INTEGER DEFAULT 1000,
    rate_limit_period VARCHAR(10) DEFAULT 'HOUR'::character varying,
    ip_whitelist JSONB,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT api_keys_api_key_key UNIQUE (api_key),
    CONSTRAINT api_keys_created_by_fkey FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Table: api_request_logs
CREATE TABLE api_request_logs (
    id BIGINT NOT NULL DEFAULT nextval('api_request_logs_id_seq'::regclass),
    key_id INTEGER,
    endpoint VARCHAR(200) NOT NULL,
    method VARCHAR(10) NOT NULL,
    request_ip INET NOT NULL,
    request_headers JSONB,
    request_body JSONB,
    response_status INTEGER NOT NULL,
    response_time_ms INTEGER NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT api_request_logs_key_id_fkey FOREIGN KEY (key_id) REFERENCES api_keys(id)
);

-- Table: app_versions
CREATE TABLE app_versions (
    id INTEGER NOT NULL DEFAULT nextval('app_versions_id_seq'::regclass),
    platform VARCHAR(10) NOT NULL,
    app_type VARCHAR(15) NOT NULL,
    version_number VARCHAR(20) NOT NULL,
    version_code INTEGER NOT NULL,
    release_notes TEXT,
    download_url VARCHAR(500),
    min_os_version VARCHAR(20),
    is_mandatory BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    release_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: audit_trails
CREATE TABLE audit_trails (
    id BIGINT NOT NULL DEFAULT nextval('audit_trails_id_seq'::regclass),
    actor_type VARCHAR(10) NOT NULL,
    actor_id UUID,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: bank_branches
CREATE TABLE bank_branches (
    id INTEGER NOT NULL DEFAULT nextval('bank_branches_id_seq'::regclass),
    bank_id UUID NOT NULL,
    branch_code VARCHAR(20) NOT NULL,
    branch_name VARCHAR(100) NOT NULL,
    address_id INTEGER,
    branch_phone VARCHAR(15),
    branch_email VARCHAR(100),
    branch_manager VARCHAR(100),
    routing_number VARCHAR(9),
    is_main_branch BOOLEAN DEFAULT false,
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_branches_branch_code_key UNIQUE (branch_code),
    CONSTRAINT bank_branches_address_id_fkey FOREIGN KEY (address_id) REFERENCES addresses(id),
    CONSTRAINT bank_branches_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: bank_commissions
CREATE TABLE bank_commissions (
    id INTEGER NOT NULL DEFAULT nextval('bank_commissions_id_seq'::regclass),
    loan_id UUID NOT NULL,
    bank_id UUID NOT NULL,
    loan_amount NUMERIC(12, 2) NOT NULL,
    commission_rate NUMERIC(4, 2) NOT NULL,
    commission_amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(10) DEFAULT 'PENDING'::character varying,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_commissions_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id),
    CONSTRAINT bank_commissions_loan_id_fkey FOREIGN KEY (loan_id) REFERENCES loans(id)
);

-- Table: bank_contacts
CREATE TABLE bank_contacts (
    id INTEGER NOT NULL DEFAULT nextval('bank_contacts_id_seq'::regclass),
    bank_id UUID NOT NULL,
    contact_name VARCHAR(100) NOT NULL,
    contact_email VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_contacts_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: bank_documents
CREATE TABLE bank_documents (
    id INTEGER NOT NULL DEFAULT nextval('bank_documents_id_seq'::regclass),
    bank_id UUID NOT NULL,
    document_type VARCHAR(20) NOT NULL,
    document_name VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    uploaded_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_documents_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: bank_sessions
CREATE TABLE bank_sessions (
    id VARCHAR(255) NOT NULL,
    bank_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_sessions_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: bank_settings
CREATE TABLE bank_settings (
    id INTEGER NOT NULL DEFAULT nextval('bank_settings_id_seq'::regclass),
    bank_id UUID NOT NULL,
    default_min_loan NUMERIC(12, 2) DEFAULT 3000.00,
    default_max_loan NUMERIC(12, 2) DEFAULT 50000.00,
    default_interest_rate NUMERIC(5, 2) DEFAULT 15.00,
    default_tenure_months INTEGER DEFAULT 12,
    default_min_credit_score INTEGER DEFAULT 500,
    auto_approve_enabled BOOLEAN DEFAULT false,
    auto_approve_max_amount NUMERIC(12, 2),
    auto_approve_min_score INTEGER,
    notification_email BOOLEAN DEFAULT true,
    notification_sms BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT bank_settings_bank_id_key UNIQUE (bank_id),
    CONSTRAINT bank_settings_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: banks
CREATE TABLE banks (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    bank_code VARCHAR(20) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    bank_short_code VARCHAR(10) NOT NULL,
    bank_email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    bank_phone VARCHAR(15) NOT NULL,
    hotline_number VARCHAR(15),
    website_url VARCHAR(255),
    head_office_address_id INTEGER,
    bank_license_no VARCHAR(50) NOT NULL,
    license_issue_date DATE NOT NULL,
    license_expiry_date DATE NOT NULL,
    regulatory_authority VARCHAR(100) DEFAULT 'Bangladesh Bank'::character varying,
    swift_code VARCHAR(11),
    routing_number VARCHAR(9) NOT NULL,
    bank_logo VARCHAR(255),
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    email_verified BOOLEAN DEFAULT false,
    failed_login_attempts INTEGER DEFAULT 0,
    lockout_until TIMESTAMP WITH TIME ZONE,
    last_login TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT banks_bank_code_key UNIQUE (bank_code),
    CONSTRAINT banks_bank_email_key UNIQUE (bank_email),
    CONSTRAINT banks_bank_license_no_key UNIQUE (bank_license_no),
    CONSTRAINT banks_bank_name_key UNIQUE (bank_name),
    CONSTRAINT banks_bank_short_code_key UNIQUE (bank_short_code),
    CONSTRAINT banks_head_office_address_id_fkey FOREIGN KEY (head_office_address_id) REFERENCES addresses(id)
);

-- Table: blacklist
CREATE TABLE blacklist (
    id INTEGER NOT NULL DEFAULT nextval('blacklist_id_seq'::regclass),
    entity_type VARCHAR(10) NOT NULL,
    entity_id UUID,
    entity_value VARCHAR(255),
    ip_address INET,
    reason VARCHAR(50) NOT NULL,
    description TEXT,
    evidence JSONB,
    blacklisted_by UUID,
    is_permanent BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT blacklist_blacklisted_by_fkey FOREIGN KEY (blacklisted_by) REFERENCES admins(id)
);

-- Table: commission_rates
CREATE TABLE commission_rates (
    id INTEGER NOT NULL DEFAULT nextval('commission_rates_id_seq'::regclass),
    commission_type VARCHAR(20) NOT NULL,
    applicable_to VARCHAR(10) NOT NULL,
    rate_type VARCHAR(15) NOT NULL,
    rate_value NUMERIC(10, 4),
    tier_config JSONB,
    min_amount NUMERIC(15, 2) DEFAULT 0,
    max_amount NUMERIC(15, 2),
    effective_from DATE NOT NULL,
    effective_until DATE,
    is_active BOOLEAN DEFAULT true,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT commission_rates_created_by_fkey FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Table: conversations
CREATE TABLE conversations (
    id INTEGER NOT NULL DEFAULT nextval('conversations_id_seq'::regclass),
    participant1_type VARCHAR(10) NOT NULL,
    participant1_id UUID NOT NULL,
    participant2_type VARCHAR(10) NOT NULL,
    participant2_id UUID NOT NULL,
    last_message_id BIGINT,
    last_message_at TIMESTAMP WITH TIME ZONE,
    participant1_unread INTEGER DEFAULT 0,
    participant2_unread INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: coupon_usages
CREATE TABLE coupon_usages (
    id INTEGER NOT NULL DEFAULT nextval('coupon_usages_id_seq'::regclass),
    coupon_id INTEGER NOT NULL,
    user_id UUID,
    sale_id UUID,
    due_id UUID,
    discount_amount NUMERIC(10, 2) NOT NULL,
    original_amount NUMERIC(10, 2) NOT NULL,
    final_amount NUMERIC(10, 2) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT coupon_usages_coupon_id_fkey FOREIGN KEY (coupon_id) REFERENCES coupons(id),
    CONSTRAINT coupon_usages_due_id_fkey FOREIGN KEY (due_id) REFERENCES dues(id),
    CONSTRAINT coupon_usages_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES pos_sales(id),
    CONSTRAINT coupon_usages_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: coupons
CREATE TABLE coupons (
    id INTEGER NOT NULL DEFAULT nextval('coupons_id_seq'::regclass),
    shop_id UUID NOT NULL,
    coupon_code VARCHAR(50) NOT NULL,
    description TEXT,
    discount_type VARCHAR(15) NOT NULL,
    discount_value NUMERIC(10, 2) NOT NULL,
    min_purchase_amount NUMERIC(10, 2) DEFAULT 0.00,
    max_discount_amount NUMERIC(10, 2),
    usage_limit INTEGER,
    used_count INTEGER DEFAULT 0,
    valid_from TIMESTAMP WITH TIME ZONE NOT NULL,
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT coupons_shop_id_coupon_code_key UNIQUE (shop_id, coupon_code),
    CONSTRAINT coupons_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: credit_score_factors
CREATE TABLE credit_score_factors (
    id INTEGER NOT NULL DEFAULT nextval('credit_score_factors_id_seq'::regclass),
    factor_name VARCHAR(50) NOT NULL,
    factor_code VARCHAR(20) NOT NULL,
    weight_percentage NUMERIC(5, 2) NOT NULL,
    description TEXT,
    calculation_formula TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT credit_score_factors_factor_code_key UNIQUE (factor_code),
    CONSTRAINT credit_score_factors_factor_name_key UNIQUE (factor_name)
);

-- Table: credit_score_history
CREATE TABLE credit_score_history (
    id BIGINT NOT NULL DEFAULT nextval('credit_score_history_id_seq'::regclass),
    user_id UUID NOT NULL,
    old_score INTEGER NOT NULL,
    new_score INTEGER NOT NULL,
    score_change INTEGER NOT NULL,
    change_reason VARCHAR(100) NOT NULL,
    trigger_type VARCHAR(15) NOT NULL,
    trigger_id UUID,
    factor_breakdown JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT credit_score_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: credit_scores
CREATE TABLE credit_scores (
    id INTEGER NOT NULL DEFAULT nextval('credit_scores_id_seq'::regclass),
    user_id UUID NOT NULL,
    current_score INTEGER NOT NULL,
    previous_score INTEGER,
    score_tier VARCHAR(15) NOT NULL,
    credit_limit NUMERIC(12, 2) NOT NULL,
    used_credit NUMERIC(12, 2) DEFAULT 0.00,
    available_credit NUMERIC(12, 2) NOT NULL,
    total_transactions INTEGER DEFAULT 0,
    on_time_payments INTEGER DEFAULT 0,
    late_payments INTEGER DEFAULT 0,
    defaults INTEGER DEFAULT 0,
    oldest_account_date DATE,
    last_calculated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    next_calculation_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT credit_scores_user_id_key UNIQUE (user_id),
    CONSTRAINT credit_scores_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: credit_tier_benefits
CREATE TABLE credit_tier_benefits (
    id INTEGER NOT NULL DEFAULT nextval('credit_tier_benefits_id_seq'::regclass),
    tier_name VARCHAR(15) NOT NULL,
    min_score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    credit_limit_multiplier NUMERIC(4, 2) NOT NULL,
    interest_rate_discount NUMERIC(4, 2) DEFAULT 0.00,
    max_due_amount NUMERIC(12, 2) NOT NULL,
    max_loan_amount NUMERIC(12, 2) NOT NULL,
    benefits JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT credit_tier_benefits_tier_name_key UNIQUE (tier_name)
);

-- Table: currency_rates
CREATE TABLE currency_rates (
    id INTEGER NOT NULL DEFAULT nextval('currency_rates_id_seq'::regclass),
    base_currency CHAR(3) DEFAULT 'BDT'::bpchar,
    target_currency CHAR(3) NOT NULL,
    buy_rate NUMERIC(15, 6) NOT NULL,
    sell_rate NUMERIC(15, 6) NOT NULL,
    effective_date DATE NOT NULL,
    source VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: dispute_messages
CREATE TABLE dispute_messages (
    id INTEGER NOT NULL DEFAULT nextval('dispute_messages_id_seq'::regclass),
    dispute_id UUID NOT NULL,
    sender_type VARCHAR(10) NOT NULL,
    sender_id UUID NOT NULL,
    message TEXT NOT NULL,
    attachments JSONB,
    is_internal BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT dispute_messages_dispute_id_fkey FOREIGN KEY (dispute_id) REFERENCES disputes(id)
);

-- Table: disputes
CREATE TABLE disputes (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    dispute_code VARCHAR(20) NOT NULL,
    filed_by_type VARCHAR(10) NOT NULL,
    filed_by_id UUID NOT NULL,
    against_type VARCHAR(10) NOT NULL,
    against_id UUID NOT NULL,
    dispute_type VARCHAR(25) NOT NULL,
    related_entity_type VARCHAR(10),
    related_entity_id UUID,
    amount_disputed NUMERIC(10, 2),
    description TEXT NOT NULL,
    evidence_files JSONB,
    status VARCHAR(20) DEFAULT 'OPEN'::character varying,
    priority VARCHAR(10) DEFAULT 'MEDIUM'::character varying,
    assigned_to UUID,
    resolution VARCHAR(15),
    resolution_notes TEXT,
    resolved_by UUID,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT disputes_dispute_code_key UNIQUE (dispute_code),
    CONSTRAINT disputes_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES admins(id),
    CONSTRAINT disputes_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES admins(id)
);

-- Table: districts
CREATE TABLE districts (
    id INTEGER NOT NULL DEFAULT nextval('districts_id_seq'::regclass),
    division_id INTEGER NOT NULL,
    district_name VARCHAR(50) NOT NULL,
    district_name_bn VARCHAR(50) NOT NULL,
    district_code VARCHAR(10) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT districts_district_code_key UNIQUE (district_code),
    CONSTRAINT districts_division_id_fkey FOREIGN KEY (division_id) REFERENCES divisions(id)
);

-- Table: divisions
CREATE TABLE divisions (
    id INTEGER NOT NULL DEFAULT nextval('divisions_id_seq'::regclass),
    division_name VARCHAR(50) NOT NULL,
    division_name_bn VARCHAR(50) NOT NULL,
    division_code VARCHAR(10) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT divisions_division_code_key UNIQUE (division_code),
    CONSTRAINT divisions_division_name_key UNIQUE (division_name)
);

-- Table: due_items
CREATE TABLE due_items (
    id INTEGER NOT NULL DEFAULT nextval('due_items_id_seq'::regclass),
    due_id UUID NOT NULL,
    product_id INTEGER,
    item_name VARCHAR(100) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT due_items_due_id_fkey FOREIGN KEY (due_id) REFERENCES dues(id),
    CONSTRAINT fk_due_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Table: dues
CREATE TABLE dues (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    due_code VARCHAR(20) NOT NULL,
    shop_id UUID NOT NULL,
    user_id UUID NOT NULL,
    original_amount NUMERIC(10, 2) NOT NULL,
    current_balance NUMERIC(10, 2) NOT NULL,
    late_fee NUMERIC(10, 2) DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    grace_period_days INTEGER DEFAULT 3,
    status VARCHAR(20) DEFAULT 'PENDING_APPROVAL'::character varying,
    user_approved BOOLEAN DEFAULT false,
    user_approved_at TIMESTAMP WITH TIME ZONE,
    user_rejection_reason TEXT,
    is_overdue BOOLEAN DEFAULT false,
    overdue_days INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    paid_at TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT dues_due_code_key UNIQUE (due_code),
    CONSTRAINT dues_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT dues_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: emi_schedules
CREATE TABLE emi_schedules (
    id INTEGER NOT NULL DEFAULT nextval('emi_schedules_id_seq'::regclass),
    loan_id UUID NOT NULL,
    emi_number INTEGER NOT NULL,
    principal_component NUMERIC(10, 2) NOT NULL,
    interest_component NUMERIC(10, 2) NOT NULL,
    emi_amount NUMERIC(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'UPCOMING'::character varying,
    paid_amount NUMERIC(10, 2) DEFAULT 0.00,
    late_fee NUMERIC(10, 2) DEFAULT 0.00,
    paid_date DATE,
    payment_id INTEGER,
    reminder_sent_at TIMESTAMP WITH TIME ZONE,
    reminder_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT emi_schedules_loan_id_fkey FOREIGN KEY (loan_id) REFERENCES loans(id)
);

-- Table: faqs
CREATE TABLE faqs (
    id INTEGER NOT NULL DEFAULT nextval('faqs_id_seq'::regclass),
    category_id INTEGER,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    applicable_to VARCHAR(30) NOT NULL,
    sort_order INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    helpful_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT faqs_category_id_fkey FOREIGN KEY (category_id) REFERENCES support_ticket_categories(id)
);

-- Table: feature_flags
CREATE TABLE feature_flags (
    id INTEGER NOT NULL DEFAULT nextval('feature_flags_id_seq'::regclass),
    flag_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_enabled BOOLEAN DEFAULT false,
    rollout_percentage INTEGER DEFAULT 100,
    target_audience JSONB,
    conditions JSONB,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT feature_flags_flag_name_key UNIQUE (flag_name),
    CONSTRAINT feature_flags_created_by_fkey FOREIGN KEY (created_by) REFERENCES admins(id)
);

-- Table: generated_reports
CREATE TABLE generated_reports (
    id BIGINT NOT NULL DEFAULT nextval('generated_reports_id_seq'::regclass),
    report_id INTEGER NOT NULL,
    generated_by_type VARCHAR(10) NOT NULL,
    generated_by_id UUID,
    parameters_used JSONB,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    status VARCHAR(15) NOT NULL,
    error_message TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT generated_reports_report_id_fkey FOREIGN KEY (report_id) REFERENCES report_definitions(id)
);

-- Table: inventory
CREATE TABLE inventory (
    id INTEGER NOT NULL DEFAULT nextval('inventory_id_seq'::regclass),
    shop_id UUID NOT NULL,
    product_id INTEGER NOT NULL,
    variant_id INTEGER,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    available_quantity INTEGER,
    last_restock_date TIMESTAMP WITH TIME ZONE,
    last_restock_quantity INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT inventory_shop_id_product_id_variant_id_key UNIQUE (shop_id, product_id, variant_id),
    CONSTRAINT inventory_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT inventory_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT inventory_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES product_variants(id)
);

-- Table: inventory_movements
CREATE TABLE inventory_movements (
    id BIGINT NOT NULL DEFAULT nextval('inventory_movements_id_seq'::regclass),
    inventory_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    shop_id UUID NOT NULL,
    movement_type VARCHAR(15) NOT NULL,
    quantity INTEGER NOT NULL,
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,
    reference_type VARCHAR(15),
    reference_id UUID,
    unit_cost NUMERIC(10, 2),
    notes TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT inventory_movements_inventory_id_fkey FOREIGN KEY (inventory_id) REFERENCES inventory(id),
    CONSTRAINT inventory_movements_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT inventory_movements_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: late_fee_rules
CREATE TABLE late_fee_rules (
    id INTEGER NOT NULL DEFAULT nextval('late_fee_rules_id_seq'::regclass),
    shop_id UUID NOT NULL,
    rule_name VARCHAR(100) NOT NULL,
    fee_type VARCHAR(20) NOT NULL,
    fee_value NUMERIC(10, 2) NOT NULL,
    grace_period_days INTEGER DEFAULT 0,
    max_fee_amount NUMERIC(10, 2),
    max_fee_percentage NUMERIC(5, 2),
    apply_after_days INTEGER DEFAULT 1,
    is_compound BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT late_fee_rules_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: loan_application_documents
CREATE TABLE loan_application_documents (
    id INTEGER NOT NULL DEFAULT nextval('loan_application_documents_id_seq'::regclass),
    application_id INTEGER NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_name VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    rejection_reason TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT loan_application_documents_application_id_fkey FOREIGN KEY (application_id) REFERENCES loan_applications(id)
);

-- Table: loan_applications
CREATE TABLE loan_applications (
    id INTEGER NOT NULL DEFAULT nextval('loan_applications_id_seq'::regclass),
    application_code VARCHAR(20) NOT NULL,
    user_id UUID NOT NULL,
    bank_id UUID NOT NULL,
    product_id INTEGER NOT NULL,
    shop_id UUID NOT NULL,
    requested_amount NUMERIC(12, 2) NOT NULL,
    approved_amount NUMERIC(12, 2),
    monthly_income NUMERIC(12, 2) NOT NULL,
    employment_type VARCHAR(15) NOT NULL,
    employer_name VARCHAR(100),
    purpose TEXT NOT NULL,
    tenure_months INTEGER NOT NULL,
    interest_rate NUMERIC(5, 2) NOT NULL,
    processing_fee NUMERIC(10, 2) DEFAULT 0.00,
    credit_score_at_application INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'DRAFT'::character varying,
    rejection_reason TEXT,
    reviewed_by VARCHAR(100),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    user_agreement_signed BOOLEAN DEFAULT false,
    agreement_signed_at TIMESTAMP WITH TIME ZONE,
    e_signature TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT loan_applications_application_code_key UNIQUE (application_code),
    CONSTRAINT loan_applications_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id),
    CONSTRAINT loan_applications_product_id_fkey FOREIGN KEY (product_id) REFERENCES loan_products(id),
    CONSTRAINT loan_applications_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT loan_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: loan_disbursements
CREATE TABLE loan_disbursements (
    id INTEGER NOT NULL DEFAULT nextval('loan_disbursements_id_seq'::regclass),
    disbursement_code VARCHAR(20) NOT NULL,
    loan_id UUID NOT NULL,
    shop_id UUID NOT NULL,
    shop_bank_account_id INTEGER NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    disbursement_method VARCHAR(15) NOT NULL,
    bank_reference VARCHAR(100),
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT loan_disbursements_disbursement_code_key UNIQUE (disbursement_code),
    CONSTRAINT loan_disbursements_loan_id_fkey FOREIGN KEY (loan_id) REFERENCES loans(id),
    CONSTRAINT loan_disbursements_shop_bank_account_id_fkey FOREIGN KEY (shop_bank_account_id) REFERENCES shop_bank_accounts(id),
    CONSTRAINT loan_disbursements_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: loan_products
CREATE TABLE loan_products (
    id INTEGER NOT NULL DEFAULT nextval('loan_products_id_seq'::regclass),
    bank_id UUID NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    product_code VARCHAR(20) NOT NULL,
    description TEXT,
    min_amount NUMERIC(12, 2) NOT NULL,
    max_amount NUMERIC(12, 2) NOT NULL,
    interest_rate NUMERIC(5, 2) NOT NULL,
    interest_type VARCHAR(10) DEFAULT 'FLAT'::character varying,
    min_tenure_months INTEGER NOT NULL,
    max_tenure_months INTEGER NOT NULL,
    processing_fee_percent NUMERIC(4, 2) DEFAULT 0.00,
    processing_fee_fixed NUMERIC(10, 2) DEFAULT 0.00,
    min_credit_score INTEGER NOT NULL,
    min_age INTEGER DEFAULT 18,
    max_age INTEGER DEFAULT 60,
    required_documents JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT loan_products_product_code_key UNIQUE (product_code),
    CONSTRAINT loan_products_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id)
);

-- Table: loan_repayments
CREATE TABLE loan_repayments (
    id INTEGER NOT NULL DEFAULT nextval('loan_repayments_id_seq'::regclass),
    repayment_code VARCHAR(20) NOT NULL,
    loan_id UUID NOT NULL,
    emi_id INTEGER,
    user_id UUID NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    principal_paid NUMERIC(10, 2) NOT NULL,
    interest_paid NUMERIC(10, 2) NOT NULL,
    late_fee_paid NUMERIC(10, 2) DEFAULT 0.00,
    payment_method VARCHAR(15) NOT NULL,
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    receipt_number VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT loan_repayments_repayment_code_key UNIQUE (repayment_code),
    CONSTRAINT loan_repayments_emi_id_fkey FOREIGN KEY (emi_id) REFERENCES emi_schedules(id),
    CONSTRAINT loan_repayments_loan_id_fkey FOREIGN KEY (loan_id) REFERENCES loans(id),
    CONSTRAINT loan_repayments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: loans
CREATE TABLE loans (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    loan_code VARCHAR(20) NOT NULL,
    application_id INTEGER NOT NULL,
    user_id UUID NOT NULL,
    bank_id UUID NOT NULL,
    shop_id UUID NOT NULL,
    principal_amount NUMERIC(12, 2) NOT NULL,
    interest_amount NUMERIC(12, 2) NOT NULL,
    processing_fee NUMERIC(10, 2) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    disbursed_amount NUMERIC(12, 2) NOT NULL,
    outstanding_amount NUMERIC(12, 2) NOT NULL,
    interest_rate NUMERIC(5, 2) NOT NULL,
    tenure_months INTEGER NOT NULL,
    emi_amount NUMERIC(10, 2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    next_emi_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    paid_emis INTEGER DEFAULT 0,
    total_emis INTEGER NOT NULL,
    total_paid NUMERIC(12, 2) DEFAULT 0.00,
    late_fees_accumulated NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    closed_at TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (id),
    CONSTRAINT loans_application_id_key UNIQUE (application_id),
    CONSTRAINT loans_loan_code_key UNIQUE (loan_code),
    CONSTRAINT loans_application_id_fkey FOREIGN KEY (application_id) REFERENCES loan_applications(id),
    CONSTRAINT loans_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES banks(id),
    CONSTRAINT loans_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT loans_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: login_attempts
CREATE TABLE login_attempts (
    id BIGINT NOT NULL DEFAULT nextval('login_attempts_id_seq'::regclass),
    entity_type VARCHAR(10) NOT NULL,
    entity_id UUID,
    identifier VARCHAR(100) NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT,
    device_fingerprint VARCHAR(255),
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(50),
    country_code CHAR(2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: messages
CREATE TABLE messages (
    id BIGINT NOT NULL DEFAULT nextval('messages_id_seq'::regclass),
    conversation_id INTEGER NOT NULL,
    sender_type VARCHAR(10) NOT NULL,
    sender_id UUID NOT NULL,
    message_type VARCHAR(10) DEFAULT 'TEXT'::character varying,
    message_content TEXT NOT NULL,
    attachments JSONB,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT messages_conversation_id_fkey FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);

-- Table: notification_queue
CREATE TABLE notification_queue (
    id BIGINT NOT NULL DEFAULT nextval('notification_queue_id_seq'::regclass),
    recipient_type VARCHAR(10) NOT NULL,
    recipient_id UUID NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    channel VARCHAR(10) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data_payload JSONB,
    priority INTEGER DEFAULT 5,
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: notification_templates
CREATE TABLE notification_templates (
    id INTEGER NOT NULL DEFAULT nextval('notification_templates_id_seq'::regclass),
    template_code VARCHAR(50) NOT NULL,
    template_name VARCHAR(100) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    channel VARCHAR(10) NOT NULL,
    subject VARCHAR(200),
    body_template TEXT NOT NULL,
    variables JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT notification_templates_template_code_key UNIQUE (template_code)
);

-- Table: notifications
CREATE TABLE notifications (
    id BIGINT NOT NULL DEFAULT nextval('notifications_id_seq'::regclass),
    recipient_type VARCHAR(10) NOT NULL,
    recipient_id UUID NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    channel VARCHAR(10) NOT NULL,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivery_status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: otp_verifications
CREATE TABLE otp_verifications (
    id INTEGER NOT NULL DEFAULT nextval('otp_verifications_id_seq'::regclass),
    entity_type VARCHAR(10) NOT NULL,
    entity_id UUID NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    otp_type VARCHAR(20) NOT NULL,
    sent_to VARCHAR(100) NOT NULL,
    is_used BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    purpose VARCHAR(20),
    channel VARCHAR(10),
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    PRIMARY KEY (id)
);

-- Table: password_resets
CREATE TABLE password_resets (
    id INTEGER NOT NULL DEFAULT nextval('password_resets_id_seq'::regclass),
    entity_type VARCHAR(10) NOT NULL,
    entity_id UUID NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_used BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT password_resets_token_key UNIQUE (token)
);

-- Table: payment_receipts
CREATE TABLE payment_receipts (
    id INTEGER NOT NULL DEFAULT nextval('payment_receipts_id_seq'::regclass),
    payment_id UUID NOT NULL,
    receipt_number VARCHAR(50) NOT NULL,
    receipt_data JSONB NOT NULL,
    file_path VARCHAR(255),
    sent_to_email BOOLEAN DEFAULT false,
    sent_to_sms BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT payment_receipts_receipt_number_key UNIQUE (receipt_number),
    CONSTRAINT payment_receipts_payment_id_fkey FOREIGN KEY (payment_id) REFERENCES payments(id)
);

-- Table: payments
CREATE TABLE payments (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    payment_code VARCHAR(20) NOT NULL,
    due_id UUID NOT NULL,
    user_id UUID NOT NULL,
    shop_id UUID NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    payment_method VARCHAR(15) NOT NULL,
    payment_type VARCHAR(10) NOT NULL,
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    marked_by VARCHAR(10) NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    receipt_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT payments_payment_code_key UNIQUE (payment_code),
    CONSTRAINT payments_due_id_fkey FOREIGN KEY (due_id) REFERENCES dues(id),
    CONSTRAINT payments_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: platform_revenue
CREATE TABLE platform_revenue (
    id BIGINT NOT NULL DEFAULT nextval('platform_revenue_id_seq'::regclass),
    revenue_type VARCHAR(20) NOT NULL,
    source_type VARCHAR(10) NOT NULL,
    source_id UUID NOT NULL,
    reference_type VARCHAR(50),
    reference_id UUID,
    gross_amount NUMERIC(15, 2) NOT NULL,
    tax_amount NUMERIC(15, 2) DEFAULT 0,
    net_amount NUMERIC(15, 2) NOT NULL,
    currency CHAR(3) DEFAULT 'BDT'::bpchar,
    transaction_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: pos_held_transactions
CREATE TABLE pos_held_transactions (
    id INTEGER NOT NULL DEFAULT nextval('pos_held_transactions_id_seq'::regclass),
    shop_id UUID NOT NULL,
    hold_name VARCHAR(100),
    cart_data JSONB NOT NULL,
    customer_id UUID,
    customer_name VARCHAR(100),
    notes TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT pos_held_transactions_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES users(id),
    CONSTRAINT pos_held_transactions_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: pos_payments
CREATE TABLE pos_payments (
    id INTEGER NOT NULL DEFAULT nextval('pos_payments_id_seq'::regclass),
    sale_id UUID NOT NULL,
    payment_method VARCHAR(15) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    due_id UUID,
    status VARCHAR(15) DEFAULT 'COMPLETED'::character varying,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT pos_payments_due_id_fkey FOREIGN KEY (due_id) REFERENCES dues(id),
    CONSTRAINT pos_payments_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES pos_sales(id)
);

-- Table: pos_sale_items
CREATE TABLE pos_sale_items (
    id INTEGER NOT NULL DEFAULT nextval('pos_sale_items_id_seq'::regclass),
    sale_id UUID NOT NULL,
    product_id INTEGER NOT NULL,
    variant_id INTEGER,
    product_name VARCHAR(150) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    discount_amount NUMERIC(10, 2) DEFAULT 0.00,
    tax_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT pos_sale_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT pos_sale_items_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES pos_sales(id),
    CONSTRAINT pos_sale_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES product_variants(id)
);

-- Table: pos_sales
CREATE TABLE pos_sales (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    sale_code VARCHAR(20) NOT NULL,
    shop_id UUID NOT NULL,
    user_id UUID,
    customer_name VARCHAR(100),
    customer_phone VARCHAR(15),
    subtotal NUMERIC(12, 2) NOT NULL,
    discount_amount NUMERIC(10, 2) DEFAULT 0.00,
    discount_type VARCHAR(15),
    tax_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_amount NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(15) DEFAULT 'PAID'::character varying,
    sale_status VARCHAR(15) DEFAULT 'COMPLETED'::character varying,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT pos_sales_sale_code_key UNIQUE (sale_code),
    CONSTRAINT pos_sales_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT pos_sales_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: post_offices
CREATE TABLE post_offices (
    id INTEGER NOT NULL DEFAULT nextval('post_offices_id_seq'::regclass),
    thana_id INTEGER NOT NULL,
    post_office_name VARCHAR(100) NOT NULL,
    post_office_name_bn VARCHAR(100),
    postal_code VARCHAR(10) NOT NULL,
    post_office_type VARCHAR(5) DEFAULT 'BPO'::character varying,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT post_offices_postal_code_key UNIQUE (postal_code),
    CONSTRAINT post_offices_thana_id_fkey FOREIGN KEY (thana_id) REFERENCES thanas(id)
);

-- Table: product_categories
CREATE TABLE product_categories (
    id INTEGER NOT NULL DEFAULT nextval('product_categories_id_seq'::regclass),
    shop_id UUID NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    parent_category_id INTEGER,
    description TEXT,
    image VARCHAR(255),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT product_categories_parent_category_id_fkey FOREIGN KEY (parent_category_id) REFERENCES product_categories(id),
    CONSTRAINT product_categories_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: product_images
CREATE TABLE product_images (
    id INTEGER NOT NULL DEFAULT nextval('product_images_id_seq'::regclass),
    product_id INTEGER NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Table: product_variants
CREATE TABLE product_variants (
    id INTEGER NOT NULL DEFAULT nextval('product_variants_id_seq'::regclass),
    product_id INTEGER NOT NULL,
    variant_name VARCHAR(100) NOT NULL,
    variant_value VARCHAR(100) NOT NULL,
    sku VARCHAR(50),
    barcode VARCHAR(50),
    additional_price NUMERIC(10, 2) DEFAULT 0.00,
    stock_quantity INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Table: products
CREATE TABLE products (
    id INTEGER NOT NULL DEFAULT nextval('products_id_seq'::regclass),
    shop_id UUID NOT NULL,
    category_id INTEGER,
    product_name VARCHAR(150) NOT NULL,
    product_code VARCHAR(50),
    sku VARCHAR(50),
    barcode VARCHAR(50),
    barcode_type VARCHAR(10),
    description TEXT,
    cost_price NUMERIC(10, 2),
    selling_price NUMERIC(10, 2) NOT NULL,
    discount_price NUMERIC(10, 2),
    discount_percent NUMERIC(5, 2),
    unit VARCHAR(20) DEFAULT 'piece'::character varying,
    tax_rate NUMERIC(5, 2) DEFAULT 0.00,
    is_taxable BOOLEAN DEFAULT false,
    track_inventory BOOLEAN DEFAULT true,
    low_stock_threshold INTEGER DEFAULT 10,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT products_shop_id_barcode_key UNIQUE (shop_id, barcode),
    CONSTRAINT products_shop_id_sku_key UNIQUE (shop_id, sku),
    CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES product_categories(id),
    CONSTRAINT products_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: report_definitions
CREATE TABLE report_definitions (
    id INTEGER NOT NULL DEFAULT nextval('report_definitions_id_seq'::regclass),
    report_name VARCHAR(100) NOT NULL,
    report_code VARCHAR(50) NOT NULL,
    description TEXT,
    query_template TEXT NOT NULL,
    parameters JSONB,
    output_format VARCHAR(30) NOT NULL,
    accessible_by VARCHAR(30) NOT NULL,
    is_scheduled BOOLEAN DEFAULT false,
    schedule_config JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT report_definitions_report_code_key UNIQUE (report_code)
);

-- Table: review_reports
CREATE TABLE review_reports (
    id INTEGER NOT NULL DEFAULT nextval('review_reports_id_seq'::regclass),
    review_id INTEGER NOT NULL,
    reported_by_type VARCHAR(10) NOT NULL,
    reported_by_id UUID NOT NULL,
    reason VARCHAR(15) NOT NULL,
    description TEXT,
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    reviewed_by UUID,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    action_taken TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT review_reports_review_id_fkey FOREIGN KEY (review_id) REFERENCES reviews(id),
    CONSTRAINT review_reports_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES admins(id)
);

-- Table: reviews
CREATE TABLE reviews (
    id INTEGER NOT NULL DEFAULT nextval('reviews_id_seq'::regclass),
    reviewer_type VARCHAR(10) NOT NULL,
    reviewer_id UUID NOT NULL,
    reviewed_type VARCHAR(10) NOT NULL,
    reviewed_id UUID NOT NULL,
    due_id UUID,
    rating NUMERIC(2, 1) NOT NULL,
    review_text TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    status VARCHAR(15) DEFAULT 'PUBLISHED'::character varying,
    response_text TEXT,
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT reviews_due_id_fkey FOREIGN KEY (due_id) REFERENCES dues(id)
);

-- Table: saved_shops
CREATE TABLE saved_shops (
    id INTEGER NOT NULL DEFAULT nextval('saved_shops_id_seq'::regclass),
    user_id UUID NOT NULL,
    shop_id UUID NOT NULL,
    nickname VARCHAR(50),
    notes TEXT,
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT saved_shops_user_id_shop_id_key UNIQUE (user_id, shop_id),
    CONSTRAINT saved_shops_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT saved_shops_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: scheduled_job_logs
CREATE TABLE scheduled_job_logs (
    id BIGINT NOT NULL DEFAULT nextval('scheduled_job_logs_id_seq'::regclass),
    job_id INTEGER NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(10) NOT NULL,
    records_processed INTEGER DEFAULT 0,
    error_message TEXT,
    execution_details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT scheduled_job_logs_job_id_fkey FOREIGN KEY (job_id) REFERENCES scheduled_jobs(id)
);

-- Table: scheduled_jobs
CREATE TABLE scheduled_jobs (
    id INTEGER NOT NULL DEFAULT nextval('scheduled_jobs_id_seq'::regclass),
    job_name VARCHAR(100) NOT NULL,
    job_type VARCHAR(50) NOT NULL,
    cron_expression VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    last_run_at TIMESTAMP WITH TIME ZONE,
    last_run_status VARCHAR(10),
    last_run_duration_ms INTEGER,
    next_run_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT scheduled_jobs_job_name_key UNIQUE (job_name)
);

-- Table: schema_migrations
CREATE TABLE schema_migrations (
    id INTEGER NOT NULL DEFAULT nextval('schema_migrations_id_seq'::regclass),
    filename VARCHAR(255) NOT NULL,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    checksum VARCHAR(64),
    execution_time_ms INTEGER,
    PRIMARY KEY (id),
    CONSTRAINT schema_migrations_filename_key UNIQUE (filename)
);

-- Table: score_verification_logs
CREATE TABLE score_verification_logs (
    id BIGINT NOT NULL DEFAULT nextval('score_verification_logs_id_seq'::regclass),
    user_id UUID NOT NULL,
    verified_by_type VARCHAR(10) NOT NULL,
    verified_by_id UUID NOT NULL,
    score_at_verification INTEGER NOT NULL,
    tier_at_verification VARCHAR(20) NOT NULL,
    credit_limit_shown NUMERIC(12, 2) NOT NULL,
    verification_method VARCHAR(15) NOT NULL,
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT score_verification_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: security_alerts
CREATE TABLE security_alerts (
    id BIGINT NOT NULL DEFAULT nextval('security_alerts_id_seq'::regclass),
    entity_type VARCHAR(10) NOT NULL,
    entity_id UUID NOT NULL,
    alert_type VARCHAR(30) NOT NULL,
    severity VARCHAR(10) NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    ip_address INET,
    device_info TEXT,
    is_resolved BOOLEAN DEFAULT false,
    resolved_by UUID,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    notified_user BOOLEAN DEFAULT false,
    notified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT security_alerts_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES admins(id)
);

-- Table: settlement_items
CREATE TABLE settlement_items (
    id INTEGER NOT NULL DEFAULT nextval('settlement_items_id_seq'::regclass),
    settlement_id INTEGER NOT NULL,
    payment_id UUID NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT settlement_items_payment_id_fkey FOREIGN KEY (payment_id) REFERENCES payments(id),
    CONSTRAINT settlement_items_settlement_id_fkey FOREIGN KEY (settlement_id) REFERENCES shop_settlements(id)
);

-- Table: shop_bank_accounts
CREATE TABLE shop_bank_accounts (
    id INTEGER NOT NULL DEFAULT nextval('shop_bank_accounts_id_seq'::regclass),
    shop_id UUID NOT NULL,
    account_type VARCHAR(10) NOT NULL,
    account_holder_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    bank_name VARCHAR(100),
    branch_name VARCHAR(100),
    routing_number VARCHAR(9),
    is_primary BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_bank_accounts_shop_id_account_type_account_number_key UNIQUE (shop_id, account_type, account_number),
    CONSTRAINT shop_bank_accounts_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_customers
CREATE TABLE shop_customers (
    id INTEGER NOT NULL DEFAULT nextval('shop_customers_id_seq'::regclass),
    shop_id UUID NOT NULL,
    user_id UUID NOT NULL,
    custom_credit_limit NUMERIC(10, 2),
    total_due_given NUMERIC(12, 2) DEFAULT 0.00,
    total_due_paid NUMERIC(12, 2) DEFAULT 0.00,
    current_due_balance NUMERIC(10, 2) DEFAULT 0.00,
    transaction_count INTEGER DEFAULT 0,
    average_payment_days NUMERIC(5, 2),
    last_transaction_date TIMESTAMP WITH TIME ZONE,
    shop_rating_for_user NUMERIC(2, 1),
    notes TEXT,
    is_blocked BOOLEAN DEFAULT false,
    blocked_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_customers_shop_id_user_id_key UNIQUE (shop_id, user_id),
    CONSTRAINT shop_customers_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT shop_customers_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: shop_documents
CREATE TABLE shop_documents (
    id INTEGER NOT NULL DEFAULT nextval('shop_documents_id_seq'::regclass),
    shop_id UUID NOT NULL,
    document_type VARCHAR(20) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    verified_by UUID,
    verified_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_documents_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_sessions
CREATE TABLE shop_sessions (
    id VARCHAR(255) NOT NULL,
    shop_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    remember_me BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_sessions_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_settings
CREATE TABLE shop_settings (
    id INTEGER NOT NULL DEFAULT nextval('shop_settings_id_seq'::regclass),
    shop_id UUID NOT NULL,
    default_due_days INTEGER DEFAULT 7,
    max_due_amount NUMERIC(10, 2) DEFAULT 5000.00,
    auto_reminder_enabled BOOLEAN DEFAULT true,
    reminder_days_before INTEGER DEFAULT 1,
    allow_partial_payment BOOLEAN DEFAULT true,
    min_credit_score_required INTEGER DEFAULT 400,
    notification_email BOOLEAN DEFAULT true,
    notification_sms BOOLEAN DEFAULT false,
    notification_push BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_settings_shop_id_key UNIQUE (shop_id),
    CONSTRAINT shop_settings_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_settlements
CREATE TABLE shop_settlements (
    id INTEGER NOT NULL DEFAULT nextval('shop_settlements_id_seq'::regclass),
    settlement_code VARCHAR(20) NOT NULL,
    shop_id UUID NOT NULL,
    shop_bank_account_id INTEGER NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    platform_fee NUMERIC(10, 2) NOT NULL,
    net_amount NUMERIC(12, 2) NOT NULL,
    payment_count INTEGER NOT NULL,
    settlement_period_start DATE NOT NULL,
    settlement_period_end DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    transaction_reference VARCHAR(100),
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_settlements_settlement_code_key UNIQUE (settlement_code),
    CONSTRAINT shop_settlements_shop_bank_account_id_fkey FOREIGN KEY (shop_bank_account_id) REFERENCES shop_bank_accounts(id),
    CONSTRAINT shop_settlements_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_staff
CREATE TABLE shop_staff (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    shop_id UUID NOT NULL,
    user_id UUID,
    staff_name VARCHAR(100) NOT NULL,
    staff_email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    staff_phone VARCHAR(15),
    role VARCHAR(10) DEFAULT 'STAFF'::character varying,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    can_create_due BOOLEAN DEFAULT true,
    can_receive_payment BOOLEAN DEFAULT true,
    can_view_reports BOOLEAN DEFAULT false,
    can_manage_inventory BOOLEAN DEFAULT false,
    max_due_amount NUMERIC(10, 2),
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_staff_shop_id_staff_email_key UNIQUE (shop_id, staff_email),
    CONSTRAINT shop_staff_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT shop_staff_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: shop_staff_sessions
CREATE TABLE shop_staff_sessions (
    id VARCHAR(255) NOT NULL,
    staff_id UUID NOT NULL,
    shop_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_staff_sessions_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id),
    CONSTRAINT shop_staff_sessions_staff_id_fkey FOREIGN KEY (staff_id) REFERENCES shop_staff(id)
);

-- Table: shop_subscriptions
CREATE TABLE shop_subscriptions (
    id INTEGER NOT NULL DEFAULT nextval('shop_subscriptions_id_seq'::regclass),
    shop_id UUID NOT NULL,
    plan_id INTEGER NOT NULL,
    billing_cycle VARCHAR(10) DEFAULT 'MONTHLY'::character varying,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'ACTIVE'::character varying,
    auto_renew BOOLEAN DEFAULT true,
    payment_method VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_subscriptions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES subscription_plans(id),
    CONSTRAINT shop_subscriptions_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shop_types
CREATE TABLE shop_types (
    id INTEGER NOT NULL DEFAULT nextval('shop_types_id_seq'::regclass),
    type_name VARCHAR(50) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_types_type_name_key UNIQUE (type_name)
);

-- Table: shop_working_hours
CREATE TABLE shop_working_hours (
    id INTEGER NOT NULL DEFAULT nextval('shop_working_hours_id_seq'::regclass),
    shop_id UUID NOT NULL,
    day_of_week VARCHAR(10) NOT NULL,
    is_open BOOLEAN DEFAULT true,
    open_time TIME WITHOUT TIME ZONE,
    close_time TIME WITHOUT TIME ZONE,
    break_start TIME WITHOUT TIME ZONE,
    break_end TIME WITHOUT TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shop_working_hours_shop_id_day_of_week_key UNIQUE (shop_id, day_of_week),
    CONSTRAINT shop_working_hours_shop_id_fkey FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Table: shops
CREATE TABLE shops (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    shop_code VARCHAR(20) NOT NULL,
    owner_id UUID NOT NULL,
    shop_name VARCHAR(100) NOT NULL,
    shop_email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    shop_phone VARCHAR(15) NOT NULL,
    shop_type_id INTEGER NOT NULL,
    address_id INTEGER,
    tin_number VARCHAR(12),
    trade_license_no VARCHAR(50),
    shop_logo VARCHAR(255),
    qr_code VARCHAR(255),
    status VARCHAR(20) DEFAULT 'SUBMITTED'::character varying,
    rejection_reason TEXT,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    email_verified BOOLEAN DEFAULT false,
    failed_login_attempts INTEGER DEFAULT 0,
    lockout_until TIMESTAMP WITH TIME ZONE,
    last_login TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT shops_qr_code_key UNIQUE (qr_code),
    CONSTRAINT shops_shop_code_key UNIQUE (shop_code),
    CONSTRAINT shops_shop_email_key UNIQUE (shop_email),
    CONSTRAINT shops_shop_phone_key UNIQUE (shop_phone),
    CONSTRAINT shops_tin_number_key UNIQUE (tin_number),
    CONSTRAINT shops_trade_license_no_key UNIQUE (trade_license_no),
    CONSTRAINT shops_address_id_fkey FOREIGN KEY (address_id) REFERENCES addresses(id),
    CONSTRAINT shops_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES users(id),
    CONSTRAINT shops_shop_type_id_fkey FOREIGN KEY (shop_type_id) REFERENCES shop_types(id)
);

-- Table: subscription_plans
CREATE TABLE subscription_plans (
    id INTEGER NOT NULL DEFAULT nextval('subscription_plans_id_seq'::regclass),
    plan_name VARCHAR(50) NOT NULL,
    plan_code VARCHAR(15) NOT NULL,
    price_monthly NUMERIC(10, 2) NOT NULL,
    price_yearly NUMERIC(10, 2),
    max_customers INTEGER NOT NULL,
    max_products INTEGER,
    features JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT subscription_plans_plan_code_key UNIQUE (plan_code),
    CONSTRAINT subscription_plans_plan_name_key UNIQUE (plan_name)
);

-- Table: support_ticket_categories
CREATE TABLE support_ticket_categories (
    id INTEGER NOT NULL DEFAULT nextval('support_ticket_categories_id_seq'::regclass),
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id INTEGER,
    applicable_to VARCHAR(30) NOT NULL,
    priority_default VARCHAR(10) DEFAULT 'MEDIUM'::character varying,
    sla_hours INTEGER DEFAULT 24,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT support_ticket_categories_parent_category_id_fkey FOREIGN KEY (parent_category_id) REFERENCES support_ticket_categories(id)
);

-- Table: support_ticket_replies
CREATE TABLE support_ticket_replies (
    id INTEGER NOT NULL DEFAULT nextval('support_ticket_replies_id_seq'::regclass),
    ticket_id UUID NOT NULL,
    replied_by_type VARCHAR(10) NOT NULL,
    replied_by_id UUID,
    message TEXT NOT NULL,
    attachments JSONB,
    is_internal BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT support_ticket_replies_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES support_tickets(id)
);

-- Table: support_tickets
CREATE TABLE support_tickets (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    ticket_code VARCHAR(20) NOT NULL,
    category_id INTEGER NOT NULL,
    submitted_by_type VARCHAR(10) NOT NULL,
    submitted_by_id UUID NOT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    attachments JSONB,
    priority VARCHAR(10) DEFAULT 'MEDIUM'::character varying,
    status VARCHAR(20) DEFAULT 'OPEN'::character varying,
    assigned_to UUID,
    sla_deadline TIMESTAMP WITH TIME ZONE,
    first_response_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    satisfaction_rating INTEGER,
    satisfaction_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT support_tickets_ticket_code_key UNIQUE (ticket_code),
    CONSTRAINT support_tickets_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES admins(id),
    CONSTRAINT support_tickets_category_id_fkey FOREIGN KEY (category_id) REFERENCES support_ticket_categories(id)
);

-- Table: system_settings
CREATE TABLE system_settings (
    id INTEGER NOT NULL DEFAULT nextval('system_settings_id_seq'::regclass),
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(10) DEFAULT 'STRING'::character varying,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    is_editable BOOLEAN DEFAULT true,
    updated_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT system_settings_setting_key_key UNIQUE (setting_key),
    CONSTRAINT system_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES admins(id)
);

-- Table: thanas
CREATE TABLE thanas (
    id INTEGER NOT NULL DEFAULT nextval('thanas_id_seq'::regclass),
    district_id INTEGER NOT NULL,
    thana_name VARCHAR(50) NOT NULL,
    thana_name_bn VARCHAR(50) NOT NULL,
    thana_code VARCHAR(10),
    thana_type VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT thanas_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id)
);

-- Table: transaction_logs
CREATE TABLE transaction_logs (
    id BIGINT NOT NULL DEFAULT nextval('transaction_logs_id_seq'::regclass),
    entity_type VARCHAR(15) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    old_amount NUMERIC(12, 2),
    new_amount NUMERIC(12, 2),
    changed_by_type VARCHAR(10) NOT NULL,
    changed_by_id UUID,
    ip_address INET,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id)
);

-- Table: user_bank_accounts
CREATE TABLE user_bank_accounts (
    id INTEGER NOT NULL DEFAULT nextval('user_bank_accounts_id_seq'::regclass),
    user_id UUID NOT NULL,
    account_type VARCHAR(10) NOT NULL,
    account_holder_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    bank_name VARCHAR(100),
    branch_name VARCHAR(100),
    routing_number VARCHAR(9),
    is_primary BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_bank_accounts_user_id_account_type_account_number_key UNIQUE (user_id, account_type, account_number),
    CONSTRAINT user_bank_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: user_credit_factors
CREATE TABLE user_credit_factors (
    id INTEGER NOT NULL DEFAULT nextval('user_credit_factors_id_seq'::regclass),
    user_id UUID NOT NULL,
    factor_id INTEGER NOT NULL,
    factor_score NUMERIC(5, 2) NOT NULL,
    weighted_score NUMERIC(5, 2) NOT NULL,
    raw_value NUMERIC(12, 2),
    calculated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_credit_factors_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES credit_score_factors(id),
    CONSTRAINT user_credit_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: user_devices
CREATE TABLE user_devices (
    id INTEGER NOT NULL DEFAULT nextval('user_devices_id_seq'::regclass),
    user_id UUID NOT NULL,
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(10) NOT NULL,
    device_os VARCHAR(50),
    device_token VARCHAR(255),
    push_token VARCHAR(255),
    browser VARCHAR(50),
    ip_address INET,
    is_trusted BOOLEAN DEFAULT false,
    last_active_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_devices_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: user_documents
CREATE TABLE user_documents (
    id INTEGER NOT NULL DEFAULT nextval('user_documents_id_seq'::regclass),
    user_id UUID NOT NULL,
    document_type VARCHAR(15) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING'::character varying,
    verified_by UUID,
    verified_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_documents_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: user_preferences
CREATE TABLE user_preferences (
    id INTEGER NOT NULL DEFAULT nextval('user_preferences_id_seq'::regclass),
    user_id UUID NOT NULL,
    language VARCHAR(5) DEFAULT 'bn'::character varying,
    currency CHAR(3) DEFAULT 'BDT'::bpchar,
    notification_email BOOLEAN DEFAULT true,
    notification_sms BOOLEAN DEFAULT false,
    notification_push BOOLEAN DEFAULT true,
    notification_due_reminder BOOLEAN DEFAULT true,
    notification_payment_confirm BOOLEAN DEFAULT true,
    notification_score_update BOOLEAN DEFAULT true,
    notification_loan_updates BOOLEAN DEFAULT true,
    notification_promotional BOOLEAN DEFAULT false,
    dark_mode BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_preferences_user_id_key UNIQUE (user_id),
    CONSTRAINT user_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: user_sessions
CREATE TABLE user_sessions (
    id VARCHAR(255) NOT NULL,
    user_id UUID NOT NULL,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    remember_me BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT now(),
    PRIMARY KEY (id),
    CONSTRAINT user_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table: users
CREATE TABLE users (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    date_of_birth DATE NOT NULL,
    present_address_id INTEGER,
    permanent_address_id INTEGER,
    nid_number VARCHAR(17) NOT NULL,
    profile_photo VARCHAR(255),
    qr_code VARCHAR(255),
    status VARCHAR(20) DEFAULT 'PENDING_VERIFICATION'::character varying,
    referral_code VARCHAR(20),
    referred_by UUID,
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    nid_verified BOOLEAN DEFAULT false,
    terms_accepted_at TIMESTAMP WITH TIME ZONE,
    failed_login_attempts INTEGER DEFAULT 0,
    lockout_until TIMESTAMP WITH TIME ZONE,
    last_login TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    cover_photo VARCHAR(255),
    PRIMARY KEY (id),
    CONSTRAINT users_email_key UNIQUE (email),
    CONSTRAINT users_nid_number_key UNIQUE (nid_number),
    CONSTRAINT users_phone_key UNIQUE (phone),
    CONSTRAINT users_qr_code_key UNIQUE (qr_code),
    CONSTRAINT users_referral_code_key UNIQUE (referral_code),
    CONSTRAINT users_username_key UNIQUE (username),
    CONSTRAINT users_permanent_address_id_fkey FOREIGN KEY (permanent_address_id) REFERENCES addresses(id),
    CONSTRAINT users_present_address_id_fkey FOREIGN KEY (present_address_id) REFERENCES addresses(id),
    CONSTRAINT users_referred_by_fkey FOREIGN KEY (referred_by) REFERENCES users(id)
);

-- =====================
-- INDEXES
-- =====================

CREATE INDEX idx_admin_sessions_admin ON public.admin_sessions USING btree (admin_id);
CREATE INDEX idx_audit_trails_actor ON public.audit_trails USING btree (actor_type, actor_id);
CREATE INDEX idx_audit_trails_entity ON public.audit_trails USING btree (entity_type, entity_id);
CREATE INDEX idx_bank_sessions_bank ON public.bank_sessions USING btree (bank_id);
CREATE INDEX idx_blacklist_entity ON public.blacklist USING btree (entity_type, entity_value);
CREATE INDEX idx_credit_score_history_user ON public.credit_score_history USING btree (user_id);
CREATE INDEX idx_credit_scores_user ON public.credit_scores USING btree (user_id);
CREATE INDEX idx_disputes_filed_by ON public.disputes USING btree (filed_by_type, filed_by_id);
CREATE INDEX idx_disputes_status ON public.disputes USING btree (status);
CREATE INDEX idx_dues_code ON public.dues USING btree (due_code);
CREATE INDEX idx_dues_date ON public.dues USING btree (due_date);
CREATE INDEX idx_dues_shop ON public.dues USING btree (shop_id);
CREATE INDEX idx_dues_status ON public.dues USING btree (status);
CREATE INDEX idx_dues_user ON public.dues USING btree (user_id);
CREATE INDEX idx_inventory_shop_product ON public.inventory USING btree (shop_id, product_id);
CREATE INDEX idx_loan_applications_status ON public.loan_applications USING btree (status);
CREATE INDEX idx_loan_applications_user ON public.loan_applications USING btree (user_id);
CREATE INDEX idx_loans_bank ON public.loans USING btree (bank_id);
CREATE INDEX idx_loans_status ON public.loans USING btree (status);
CREATE INDEX idx_loans_user ON public.loans USING btree (user_id);
CREATE INDEX idx_login_attempts_identifier ON public.login_attempts USING btree (identifier);
CREATE INDEX idx_login_attempts_ip ON public.login_attempts USING btree (ip_address);
CREATE INDEX idx_notification_queue_scheduled ON public.notification_queue USING btree (scheduled_at);
CREATE INDEX idx_notification_queue_status ON public.notification_queue USING btree (status);
CREATE INDEX idx_notifications_recipient ON public.notifications USING btree (recipient_type, recipient_id);
CREATE INDEX idx_otp_entity ON public.otp_verifications USING btree (entity_type, entity_id);
CREATE INDEX idx_otp_entity_purpose ON public.otp_verifications USING btree (entity_type, entity_id, purpose);
CREATE INDEX idx_otp_purpose ON public.otp_verifications USING btree (purpose);
CREATE INDEX idx_password_resets_entity ON public.password_resets USING btree (entity_type, entity_id);
CREATE INDEX idx_payments_due ON public.payments USING btree (due_id);
CREATE INDEX idx_payments_shop ON public.payments USING btree (shop_id);
CREATE INDEX idx_payments_status ON public.payments USING btree (status);
CREATE INDEX idx_payments_user ON public.payments USING btree (user_id);
CREATE INDEX idx_pos_sales_shop ON public.pos_sales USING btree (shop_id);
CREATE INDEX idx_pos_sales_user ON public.pos_sales USING btree (user_id);
CREATE INDEX idx_products_category ON public.products USING btree (category_id);
CREATE INDEX idx_products_shop ON public.products USING btree (shop_id);
CREATE INDEX idx_security_alerts_entity ON public.security_alerts USING btree (entity_type, entity_id);
CREATE INDEX idx_shop_sessions_shop ON public.shop_sessions USING btree (shop_id);
CREATE INDEX idx_shops_code ON public.shops USING btree (shop_code);
CREATE INDEX idx_shops_owner ON public.shops USING btree (owner_id);
CREATE INDEX idx_shops_status ON public.shops USING btree (status);
CREATE INDEX idx_shops_type ON public.shops USING btree (shop_type_id);
CREATE INDEX idx_support_tickets_status ON public.support_tickets USING btree (status);
CREATE INDEX idx_support_tickets_submitted_by ON public.support_tickets USING btree (submitted_by_type, submitted_by_id);
CREATE INDEX idx_transaction_logs_entity ON public.transaction_logs USING btree (entity_type, entity_id);
CREATE INDEX idx_user_sessions_user ON public.user_sessions USING btree (user_id);
CREATE INDEX idx_users_email ON public.users USING btree (email);
CREATE INDEX idx_users_nid ON public.users USING btree (nid_number);
CREATE INDEX idx_users_phone ON public.users USING btree (phone);
CREATE INDEX idx_users_referral_code ON public.users USING btree (referral_code);
CREATE INDEX idx_users_status ON public.users USING btree (status);
CREATE INDEX idx_users_username ON public.users USING btree (username);

