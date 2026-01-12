-- =============================================
-- SHOJOGI Database Schema - Complete
-- Version: 1.1
-- Total Tables: 92
-- =============================================

-- =============================================
-- SECTION 0: Functions & Extensions
-- =============================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- =============================================
-- SECTION 1: Location Tables (5 tables)
-- =============================================

-- 1.1 Divisions (8 divisions of Bangladesh)
CREATE TABLE IF NOT EXISTS divisions (
    id SERIAL PRIMARY KEY,
    division_name VARCHAR(50) UNIQUE NOT NULL,
    division_name_bn VARCHAR(50) NOT NULL,
    division_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.2 Districts
CREATE TABLE IF NOT EXISTS districts (
    id SERIAL PRIMARY KEY,
    division_id INT NOT NULL REFERENCES divisions(id) ON DELETE RESTRICT,
    district_name VARCHAR(50) NOT NULL,
    district_name_bn VARCHAR(50) NOT NULL,
    district_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.3 Thanas/Upazilas
CREATE TABLE IF NOT EXISTS thanas (
    id SERIAL PRIMARY KEY,
    district_id INT NOT NULL REFERENCES districts(id) ON DELETE RESTRICT,
    thana_name VARCHAR(50) NOT NULL,
    thana_name_bn VARCHAR(50) NOT NULL,
    thana_code VARCHAR(10),
    thana_type VARCHAR(20) NOT NULL CHECK (thana_type IN ('THANA', 'UPAZILA', 'CITY_CORPORATION', 'MUNICIPALITY')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.4 Post Offices
CREATE TABLE IF NOT EXISTS post_offices (
    id SERIAL PRIMARY KEY,
    thana_id INT NOT NULL REFERENCES thanas(id) ON DELETE RESTRICT,
    post_office_name VARCHAR(100) NOT NULL,
    post_office_name_bn VARCHAR(100),
    postal_code VARCHAR(10) UNIQUE NOT NULL,
    post_office_type VARCHAR(5) DEFAULT 'BPO' CHECK (post_office_type IN ('GPO', 'HPO', 'SPO', 'BPO', 'EPO')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 1.5 Addresses (Polymorphic - used by users, shops, banks)
CREATE TABLE IF NOT EXISTS addresses (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(20) NOT NULL CHECK (entity_type IN ('USER_PRESENT', 'USER_PERMANENT', 'SHOP', 'BANK_HEAD_OFFICE', 'BANK_BRANCH')),
    entity_id UUID NOT NULL,
    division_id INT NOT NULL REFERENCES divisions(id),
    district_id INT NOT NULL REFERENCES districts(id),
    thana_id INT NOT NULL REFERENCES thanas(id),
    post_office_id INT REFERENCES post_offices(id),
    detailed_address TEXT NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    accuracy DECIMAL(10,2),
    location_timestamp TIMESTAMPTZ,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- SECTION 2: User & Authentication Tables (14 tables)
-- =============================================

-- 2.1 Users (Main user table)
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    date_of_birth DATE NOT NULL,
    present_address_id INT REFERENCES addresses(id),
    permanent_address_id INT REFERENCES addresses(id),
    nid_number VARCHAR(17) UNIQUE NOT NULL,
    profile_photo VARCHAR(255),
    qr_code VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'BANNED', 'DEACTIVATED')),
    referral_code VARCHAR(20) UNIQUE,
    referred_by UUID REFERENCES users(id),
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    nid_verified BOOLEAN DEFAULT FALSE,
    terms_accepted_at TIMESTAMPTZ,
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    last_login_ip INET,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.2 User Documents (NID, Photos)
CREATE TABLE IF NOT EXISTS user_documents (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type VARCHAR(15) NOT NULL CHECK (document_type IN ('NID_FRONT', 'NID_BACK', 'PROFILE_PHOTO')),
    file_path VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    verified_by UUID,
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.3 User Sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(255) PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    remember_me BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- 2.4 OTP Verifications
CREATE TABLE IF NOT EXISTS otp_verifications (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'MODERATOR')),
    entity_id UUID NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    otp_type VARCHAR(20) NOT NULL CHECK (otp_type IN ('EMAIL_VERIFY', 'PHONE_VERIFY', 'LOGIN_2FA', 'PASSWORD_RESET')),
    sent_to VARCHAR(100) NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.5 Password Resets
CREATE TABLE IF NOT EXISTS password_resets (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'MODERATOR')),
    entity_id UUID NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.6 User Bank Accounts (for receiving loan refunds)
CREATE TABLE IF NOT EXISTS user_bank_accounts (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_type VARCHAR(10) NOT NULL CHECK (account_type IN ('BANK', 'BKASH', 'NAGAD', 'ROCKET')),
    account_holder_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    bank_name VARCHAR(100),
    branch_name VARCHAR(100),
    routing_number VARCHAR(9),
    is_primary BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, account_type, account_number)
);

-- 2.7 User Devices
CREATE TABLE IF NOT EXISTS user_devices (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(10) NOT NULL CHECK (device_type IN ('MOBILE', 'TABLET', 'DESKTOP', 'OTHER')),
    device_os VARCHAR(50),
    device_token VARCHAR(255),
    push_token VARCHAR(255),
    browser VARCHAR(50),
    ip_address INET,
    is_trusted BOOLEAN DEFAULT FALSE,
    last_active_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2.8 User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
    id SERIAL PRIMARY KEY,
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language VARCHAR(5) DEFAULT 'bn',
    currency CHAR(3) DEFAULT 'BDT',
    notification_email BOOLEAN DEFAULT TRUE,
    notification_sms BOOLEAN DEFAULT FALSE,
    notification_push BOOLEAN DEFAULT TRUE,
    notification_due_reminder BOOLEAN DEFAULT TRUE,
    notification_payment_confirm BOOLEAN DEFAULT TRUE,
    notification_score_update BOOLEAN DEFAULT TRUE,
    notification_loan_updates BOOLEAN DEFAULT TRUE,
    notification_promotional BOOLEAN DEFAULT FALSE,
    dark_mode BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 3: Shop Tables (13 tables)
-- =============================================

-- 3.1 Shop Types (Grocery, Pharmacy, etc.)
CREATE TABLE IF NOT EXISTS shop_types (
    id SERIAL PRIMARY KEY,
    type_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.2 Shops (Main shop table)
CREATE TABLE IF NOT EXISTS shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_code VARCHAR(20) UNIQUE NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    shop_name VARCHAR(100) NOT NULL,
    shop_email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    shop_phone VARCHAR(15) UNIQUE NOT NULL,
    shop_type_id INT NOT NULL REFERENCES shop_types(id),
    address_id INT REFERENCES addresses(id),
    tin_number VARCHAR(12) UNIQUE,
    trade_license_no VARCHAR(50) UNIQUE,
    shop_logo VARCHAR(255),
    qr_code VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'EMAIL_VERIFIED', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'CLOSED')),
    rejection_reason TEXT,
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    email_verified BOOLEAN DEFAULT FALSE,
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    last_login_ip INET,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.3 Shop Documents
CREATE TABLE IF NOT EXISTS shop_documents (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('TIN_CERTIFICATE', 'TRADE_LICENSE', 'SHOP_PHOTO', 'OWNER_NID')),
    file_path VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    verified_by UUID,
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.4 Subscription Plans
CREATE TABLE IF NOT EXISTS subscription_plans (
    id SERIAL PRIMARY KEY,
    plan_name VARCHAR(50) UNIQUE NOT NULL,
    plan_code VARCHAR(15) UNIQUE NOT NULL CHECK (plan_code IN ('FREE', 'PRO', 'ENTERPRISE')),
    price_monthly DECIMAL(10,2) NOT NULL,
    price_yearly DECIMAL(10,2),
    max_customers INT NOT NULL,
    max_products INT,
    features JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.5 Shop Subscriptions
CREATE TABLE IF NOT EXISTS shop_subscriptions (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    plan_id INT NOT NULL REFERENCES subscription_plans(id),
    billing_cycle VARCHAR(10) DEFAULT 'MONTHLY' CHECK (billing_cycle IN ('MONTHLY', 'YEARLY')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CANCELLED', 'SUSPENDED')),
    auto_renew BOOLEAN DEFAULT TRUE,
    payment_method VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.6 Shop Customers (User-Shop relationship)
CREATE TABLE IF NOT EXISTS shop_customers (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    custom_credit_limit DECIMAL(10,2),
    total_due_given DECIMAL(12,2) DEFAULT 0.00,
    total_due_paid DECIMAL(12,2) DEFAULT 0.00,
    current_due_balance DECIMAL(10,2) DEFAULT 0.00,
    transaction_count INT DEFAULT 0,
    average_payment_days DECIMAL(5,2),
    last_transaction_date TIMESTAMPTZ,
    shop_rating_for_user DECIMAL(2,1) CHECK (shop_rating_for_user BETWEEN 1.0 AND 5.0),
    notes TEXT,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, user_id)
);

-- 3.7 Shop Sessions
CREATE TABLE IF NOT EXISTS shop_sessions (
    id VARCHAR(255) PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    remember_me BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- 3.8 Shop Settings
CREATE TABLE IF NOT EXISTS shop_settings (
    id SERIAL PRIMARY KEY,
    shop_id UUID UNIQUE NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    default_due_days INT DEFAULT 7,
    max_due_amount DECIMAL(10,2) DEFAULT 5000.00,
    auto_reminder_enabled BOOLEAN DEFAULT TRUE,
    reminder_days_before INT DEFAULT 1,
    allow_partial_payment BOOLEAN DEFAULT TRUE,
    min_credit_score_required INT DEFAULT 400,
    notification_email BOOLEAN DEFAULT TRUE,
    notification_sms BOOLEAN DEFAULT FALSE,
    notification_push BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.9 Shop Staff
CREATE TABLE IF NOT EXISTS shop_staff (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    staff_name VARCHAR(100) NOT NULL,
    staff_email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    staff_phone VARCHAR(15),
    role VARCHAR(10) DEFAULT 'STAFF' CHECK (role IN ('MANAGER', 'CASHIER', 'STAFF')),
    permissions JSONB NOT NULL DEFAULT '{}',
    can_create_due BOOLEAN DEFAULT TRUE,
    can_receive_payment BOOLEAN DEFAULT TRUE,
    can_view_reports BOOLEAN DEFAULT FALSE,
    can_manage_inventory BOOLEAN DEFAULT FALSE,
    max_due_amount DECIMAL(10,2),
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, staff_email)
);

-- 3.10 Shop Staff Sessions
CREATE TABLE IF NOT EXISTS shop_staff_sessions (
    id VARCHAR(255) PRIMARY KEY,
    staff_id UUID NOT NULL REFERENCES shop_staff(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- 3.11 Shop Working Hours
CREATE TABLE IF NOT EXISTS shop_working_hours (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    day_of_week VARCHAR(10) NOT NULL CHECK (day_of_week IN ('SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY')),
    is_open BOOLEAN DEFAULT TRUE,
    open_time TIME,
    close_time TIME,
    break_start TIME,
    break_end TIME,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, day_of_week)
);

-- 3.12 Late Fee Rules
CREATE TABLE IF NOT EXISTS late_fee_rules (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    rule_name VARCHAR(100) NOT NULL,
    fee_type VARCHAR(20) NOT NULL CHECK (fee_type IN ('FIXED', 'PERCENTAGE', 'DAILY_FIXED', 'DAILY_PERCENTAGE')),
    fee_value DECIMAL(10,2) NOT NULL,
    grace_period_days INT DEFAULT 0,
    max_fee_amount DECIMAL(10,2),
    max_fee_percentage DECIMAL(5,2),
    apply_after_days INT DEFAULT 1,
    is_compound BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.13 Saved Shops (User favorites)
CREATE TABLE IF NOT EXISTS saved_shops (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    nickname VARCHAR(50),
    notes TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, shop_id)
);

-- =============================================
-- SECTION 4: Bank Tables (7 tables)
-- =============================================

-- 4.1 Banks
CREATE TABLE IF NOT EXISTS banks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bank_code VARCHAR(20) UNIQUE NOT NULL,
    bank_name VARCHAR(100) UNIQUE NOT NULL,
    bank_short_code VARCHAR(10) UNIQUE NOT NULL,
    bank_email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    bank_phone VARCHAR(15) NOT NULL,
    hotline_number VARCHAR(15),
    website_url VARCHAR(255),
    head_office_address_id INT REFERENCES addresses(id),
    bank_license_no VARCHAR(50) UNIQUE NOT NULL,
    license_issue_date DATE NOT NULL,
    license_expiry_date DATE NOT NULL,
    regulatory_authority VARCHAR(100) DEFAULT 'Bangladesh Bank',
    swift_code VARCHAR(11),
    routing_number VARCHAR(9) NOT NULL,
    bank_logo VARCHAR(255),
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'INACTIVE')),
    email_verified BOOLEAN DEFAULT FALSE,
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    last_login_ip INET,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.2 Bank Contacts
CREATE TABLE IF NOT EXISTS bank_contacts (
    id SERIAL PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    contact_name VARCHAR(100) NOT NULL,
    contact_email VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.3 Bank Documents
CREATE TABLE IF NOT EXISTS bank_documents (
    id SERIAL PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('BANK_LICENSE', 'AGREEMENT', 'LOGO', 'OTHER')),
    document_name VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    uploaded_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.4 Loan Products
CREATE TABLE IF NOT EXISTS loan_products (
    id SERIAL PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    product_name VARCHAR(100) NOT NULL,
    product_code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    min_amount DECIMAL(12,2) NOT NULL,
    max_amount DECIMAL(12,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    interest_type VARCHAR(10) DEFAULT 'FLAT' CHECK (interest_type IN ('FLAT', 'REDUCING')),
    min_tenure_months INT NOT NULL,
    max_tenure_months INT NOT NULL,
    processing_fee_percent DECIMAL(4,2) DEFAULT 0.00,
    processing_fee_fixed DECIMAL(10,2) DEFAULT 0.00,
    min_credit_score INT NOT NULL CHECK (min_credit_score BETWEEN 300 AND 850),
    min_age INT DEFAULT 18,
    max_age INT DEFAULT 60,
    required_documents JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.5 Bank Sessions
CREATE TABLE IF NOT EXISTS bank_sessions (
    id VARCHAR(255) PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- 4.6 Bank Settings
CREATE TABLE IF NOT EXISTS bank_settings (
    id SERIAL PRIMARY KEY,
    bank_id UUID UNIQUE NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    default_min_loan DECIMAL(12,2) DEFAULT 3000.00,
    default_max_loan DECIMAL(12,2) DEFAULT 50000.00,
    default_interest_rate DECIMAL(5,2) DEFAULT 15.00,
    default_tenure_months INT DEFAULT 12,
    default_min_credit_score INT DEFAULT 500,
    auto_approve_enabled BOOLEAN DEFAULT FALSE,
    auto_approve_max_amount DECIMAL(12,2),
    auto_approve_min_score INT,
    notification_email BOOLEAN DEFAULT TRUE,
    notification_sms BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4.7 Bank Branches
CREATE TABLE IF NOT EXISTS bank_branches (
    id SERIAL PRIMARY KEY,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    branch_code VARCHAR(20) UNIQUE NOT NULL,
    branch_name VARCHAR(100) NOT NULL,
    address_id INT REFERENCES addresses(id),
    branch_phone VARCHAR(15),
    branch_email VARCHAR(100),
    branch_manager VARCHAR(100),
    routing_number VARCHAR(9),
    is_main_branch BOOLEAN DEFAULT FALSE,
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'CLOSED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 5: Transaction & Due Tables (8 tables)
-- =============================================

-- 5.1 Dues (Baki Transactions)
CREATE TABLE IF NOT EXISTS dues (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    due_code VARCHAR(20) UNIQUE NOT NULL,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_amount DECIMAL(10,2) NOT NULL,
    current_balance DECIMAL(10,2) NOT NULL,
    late_fee DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    grace_period_days INT DEFAULT 3,
    status VARCHAR(20) DEFAULT 'PENDING_APPROVAL' CHECK (status IN ('PENDING_APPROVAL', 'ACTIVE', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED', 'DISPUTED')),
    user_approved BOOLEAN DEFAULT FALSE,
    user_approved_at TIMESTAMPTZ,
    user_rejection_reason TEXT,
    is_overdue BOOLEAN DEFAULT FALSE,
    overdue_days INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    paid_at TIMESTAMPTZ
);

-- 5.2 Due Items
CREATE TABLE IF NOT EXISTS due_items (
    id SERIAL PRIMARY KEY,
    due_id UUID NOT NULL REFERENCES dues(id) ON DELETE CASCADE,
    product_id INT,  -- FK added later after products table is created
    item_name VARCHAR(100) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5.3 Payments
CREATE TABLE IF NOT EXISTS payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    payment_code VARCHAR(20) UNIQUE NOT NULL,
    due_id UUID NOT NULL REFERENCES dues(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(15) NOT NULL CHECK (payment_method IN ('CASH', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER', 'SSL_COMMERZ')),
    payment_type VARCHAR(10) NOT NULL CHECK (payment_type IN ('FULL', 'PARTIAL')),
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    marked_by VARCHAR(10) NOT NULL CHECK (marked_by IN ('SHOP', 'USER', 'SYSTEM')),
    verified_at TIMESTAMPTZ,
    receipt_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5.4 Payment Receipts
CREATE TABLE IF NOT EXISTS payment_receipts (
    id SERIAL PRIMARY KEY,
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_number VARCHAR(50) UNIQUE NOT NULL,
    receipt_data JSONB NOT NULL,
    file_path VARCHAR(255),
    sent_to_email BOOLEAN DEFAULT FALSE,
    sent_to_sms BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5.5 Shop Bank Accounts
CREATE TABLE IF NOT EXISTS shop_bank_accounts (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    account_type VARCHAR(10) NOT NULL CHECK (account_type IN ('BANK', 'BKASH', 'NAGAD', 'ROCKET')),
    account_holder_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    bank_name VARCHAR(100),
    branch_name VARCHAR(100),
    routing_number VARCHAR(9),
    is_primary BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, account_type, account_number)
);

-- 5.6 Shop Settlements
CREATE TABLE IF NOT EXISTS shop_settlements (
    id SERIAL PRIMARY KEY,
    settlement_code VARCHAR(20) UNIQUE NOT NULL,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    shop_bank_account_id INT NOT NULL REFERENCES shop_bank_accounts(id),
    total_amount DECIMAL(12,2) NOT NULL,
    platform_fee DECIMAL(10,2) NOT NULL,
    net_amount DECIMAL(12,2) NOT NULL,
    payment_count INT NOT NULL,
    settlement_period_start DATE NOT NULL,
    settlement_period_end DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    transaction_reference VARCHAR(100),
    processed_at TIMESTAMPTZ,
    failure_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5.7 Settlement Items
CREATE TABLE IF NOT EXISTS settlement_items (
    id SERIAL PRIMARY KEY,
    settlement_id INT NOT NULL REFERENCES shop_settlements(id) ON DELETE CASCADE,
    payment_id UUID NOT NULL REFERENCES payments(id),
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5.8 Transaction Logs
CREATE TABLE IF NOT EXISTS transaction_logs (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(15) NOT NULL CHECK (entity_type IN ('DUE', 'PAYMENT', 'LOAN', 'SETTLEMENT')),
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    old_amount DECIMAL(12,2),
    new_amount DECIMAL(12,2),
    changed_by_type VARCHAR(10) NOT NULL CHECK (changed_by_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')),
    changed_by_id UUID,
    ip_address INET,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 6: Credit Score Tables (6 tables)
-- =============================================

-- 6.1 Credit Scores
CREATE TABLE IF NOT EXISTS credit_scores (
    id SERIAL PRIMARY KEY,
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    current_score INT NOT NULL CHECK (current_score BETWEEN 300 AND 850),
    previous_score INT,
    score_tier VARCHAR(15) NOT NULL CHECK (score_tier IN ('POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT')),
    credit_limit DECIMAL(12,2) NOT NULL,
    used_credit DECIMAL(12,2) DEFAULT 0.00,
    available_credit DECIMAL(12,2) NOT NULL,
    total_transactions INT DEFAULT 0,
    on_time_payments INT DEFAULT 0,
    late_payments INT DEFAULT 0,
    defaults INT DEFAULT 0,
    oldest_account_date DATE,
    last_calculated_at TIMESTAMPTZ NOT NULL,
    next_calculation_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.2 Credit Score Factors
CREATE TABLE IF NOT EXISTS credit_score_factors (
    id SERIAL PRIMARY KEY,
    factor_name VARCHAR(50) UNIQUE NOT NULL,
    factor_code VARCHAR(20) UNIQUE NOT NULL,
    weight_percentage DECIMAL(5,2) NOT NULL,
    description TEXT,
    calculation_formula TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.3 User Credit Factors
CREATE TABLE IF NOT EXISTS user_credit_factors (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    factor_id INT NOT NULL REFERENCES credit_score_factors(id),
    factor_score DECIMAL(5,2) NOT NULL,
    weighted_score DECIMAL(5,2) NOT NULL,
    raw_value DECIMAL(12,2),
    calculated_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.4 Credit Score History
CREATE TABLE IF NOT EXISTS credit_score_history (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    old_score INT NOT NULL,
    new_score INT NOT NULL,
    score_change INT NOT NULL,
    change_reason VARCHAR(100) NOT NULL,
    trigger_type VARCHAR(15) NOT NULL CHECK (trigger_type IN ('PAYMENT', 'NEW_DUE', 'OVERDUE', 'DEFAULT', 'ACCOUNT_AGE', 'MANUAL', 'SYSTEM')),
    trigger_id UUID,
    factor_breakdown JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.5 Credit Tier Benefits
CREATE TABLE IF NOT EXISTS credit_tier_benefits (
    id SERIAL PRIMARY KEY,
    tier_name VARCHAR(15) UNIQUE NOT NULL CHECK (tier_name IN ('POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT')),
    min_score INT NOT NULL,
    max_score INT NOT NULL,
    credit_limit_multiplier DECIMAL(4,2) NOT NULL,
    interest_rate_discount DECIMAL(4,2) DEFAULT 0.00,
    max_due_amount DECIMAL(12,2) NOT NULL,
    max_loan_amount DECIMAL(12,2) NOT NULL,
    benefits JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6.6 Score Verification Logs
CREATE TABLE IF NOT EXISTS score_verification_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verified_by_type VARCHAR(10) NOT NULL CHECK (verified_by_type IN ('SHOP', 'BANK')),
    verified_by_id UUID NOT NULL,
    score_at_verification INT NOT NULL,
    tier_at_verification VARCHAR(20) NOT NULL,
    credit_limit_shown DECIMAL(12,2) NOT NULL,
    verification_method VARCHAR(15) NOT NULL CHECK (verification_method IN ('QR_SCAN', 'PHONE_SEARCH', 'NID_SEARCH')),
    ip_address INET,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 7: Loan Tables (7 tables)
-- =============================================

-- 7.1 Loan Applications
CREATE TABLE IF NOT EXISTS loan_applications (
    id SERIAL PRIMARY KEY,
    application_code VARCHAR(20) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES loan_products(id),
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    requested_amount DECIMAL(12,2) NOT NULL,
    approved_amount DECIMAL(12,2),
    monthly_income DECIMAL(12,2) NOT NULL,
    employment_type VARCHAR(15) NOT NULL CHECK (employment_type IN ('SALARIED', 'SELF_EMPLOYED', 'BUSINESS', 'FREELANCER', 'OTHER')),
    employer_name VARCHAR(100),
    purpose TEXT NOT NULL,
    tenure_months INT NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    processing_fee DECIMAL(10,2) DEFAULT 0.00,
    credit_score_at_application INT NOT NULL,
    status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISBURSED')),
    rejection_reason TEXT,
    reviewed_by VARCHAR(100),
    reviewed_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    user_agreement_signed BOOLEAN DEFAULT FALSE,
    agreement_signed_at TIMESTAMPTZ,
    e_signature TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7.2 Loan Application Documents
CREATE TABLE IF NOT EXISTS loan_application_documents (
    id SERIAL PRIMARY KEY,
    application_id INT NOT NULL REFERENCES loan_applications(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    document_name VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    verification_status VARCHAR(15) DEFAULT 'PENDING' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    rejection_reason TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7.3 Loans
CREATE TABLE IF NOT EXISTS loans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    loan_code VARCHAR(20) UNIQUE NOT NULL,
    application_id INT UNIQUE NOT NULL REFERENCES loan_applications(id),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    principal_amount DECIMAL(12,2) NOT NULL,
    interest_amount DECIMAL(12,2) NOT NULL,
    processing_fee DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    disbursed_amount DECIMAL(12,2) NOT NULL,
    outstanding_amount DECIMAL(12,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    tenure_months INT NOT NULL,
    emi_amount DECIMAL(10,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    next_emi_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED', 'DEFAULTED', 'WRITTEN_OFF')),
    paid_emis INT DEFAULT 0,
    total_emis INT NOT NULL,
    total_paid DECIMAL(12,2) DEFAULT 0.00,
    late_fees_accumulated DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ
);

-- 7.4 Loan Disbursements
CREATE TABLE IF NOT EXISTS loan_disbursements (
    id SERIAL PRIMARY KEY,
    disbursement_code VARCHAR(20) UNIQUE NOT NULL,
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    shop_bank_account_id INT NOT NULL REFERENCES shop_bank_accounts(id),
    amount DECIMAL(12,2) NOT NULL,
    disbursement_method VARCHAR(15) NOT NULL CHECK (disbursement_method IN ('BANK_TRANSFER', 'BKASH', 'NAGAD', 'ROCKET')),
    bank_reference VARCHAR(100),
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    processed_at TIMESTAMPTZ,
    failure_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7.5 EMI Schedules
CREATE TABLE IF NOT EXISTS emi_schedules (
    id SERIAL PRIMARY KEY,
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    emi_number INT NOT NULL,
    principal_component DECIMAL(10,2) NOT NULL,
    interest_component DECIMAL(10,2) NOT NULL,
    emi_amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(15) DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'DUE', 'PAID', 'OVERDUE', 'PARTIALLY_PAID')),
    paid_amount DECIMAL(10,2) DEFAULT 0.00,
    late_fee DECIMAL(10,2) DEFAULT 0.00,
    paid_date DATE,
    payment_id INT,
    reminder_sent_at TIMESTAMPTZ,
    reminder_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7.6 Loan Repayments
CREATE TABLE IF NOT EXISTS loan_repayments (
    id SERIAL PRIMARY KEY,
    repayment_code VARCHAR(20) UNIQUE NOT NULL,
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    emi_id INT REFERENCES emi_schedules(id),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    principal_paid DECIMAL(10,2) NOT NULL,
    interest_paid DECIMAL(10,2) NOT NULL,
    late_fee_paid DECIMAL(10,2) DEFAULT 0.00,
    payment_method VARCHAR(15) NOT NULL CHECK (payment_method IN ('BKASH', 'NAGAD', 'ROCKET', 'CARD', 'BANK_TRANSFER', 'SSL_COMMERZ')),
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    receipt_number VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7.7 Bank Commissions
CREATE TABLE IF NOT EXISTS bank_commissions (
    id SERIAL PRIMARY KEY,
    loan_id UUID NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    bank_id UUID NOT NULL REFERENCES banks(id) ON DELETE CASCADE,
    loan_amount DECIMAL(12,2) NOT NULL,
    commission_rate DECIMAL(4,2) NOT NULL,
    commission_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(10) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'WAIVED')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 8: Product & POS Tables (12 tables)
-- =============================================

-- 8.1 Product Categories
CREATE TABLE IF NOT EXISTS product_categories (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    parent_category_id INT REFERENCES product_categories(id),
    description TEXT,
    image VARCHAR(255),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.2 Products
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    category_id INT REFERENCES product_categories(id),
    product_name VARCHAR(150) NOT NULL,
    product_code VARCHAR(50),
    sku VARCHAR(50),
    barcode VARCHAR(50),
    barcode_type VARCHAR(10) CHECK (barcode_type IN ('CODE128', 'EAN13', 'UPC_A', 'QR_CODE')),
    description TEXT,
    cost_price DECIMAL(10,2),
    selling_price DECIMAL(10,2) NOT NULL,
    discount_price DECIMAL(10,2),
    discount_percent DECIMAL(5,2),
    unit VARCHAR(20) DEFAULT 'piece',
    tax_rate DECIMAL(5,2) DEFAULT 0.00,
    is_taxable BOOLEAN DEFAULT FALSE,
    track_inventory BOOLEAN DEFAULT TRUE,
    low_stock_threshold INT DEFAULT 10,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, barcode),
    UNIQUE(shop_id, sku)
);

-- 8.3 Product Images
CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_path VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.4 Product Variants
CREATE TABLE IF NOT EXISTS product_variants (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_name VARCHAR(100) NOT NULL,
    variant_value VARCHAR(100) NOT NULL,
    sku VARCHAR(50),
    barcode VARCHAR(50),
    additional_price DECIMAL(10,2) DEFAULT 0.00,
    stock_quantity INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.5 Inventory
CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id INT REFERENCES product_variants(id),
    stock_quantity INT NOT NULL DEFAULT 0,
    reserved_quantity INT DEFAULT 0,
    available_quantity INT GENERATED ALWAYS AS (stock_quantity - reserved_quantity) STORED,
    last_restock_date TIMESTAMPTZ,
    last_restock_quantity INT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, product_id, variant_id)
);

-- 8.6 Inventory Movements
CREATE TABLE IF NOT EXISTS inventory_movements (
    id BIGSERIAL PRIMARY KEY,
    inventory_id INT NOT NULL REFERENCES inventory(id),
    product_id INT NOT NULL REFERENCES products(id),
    shop_id UUID NOT NULL REFERENCES shops(id),
    movement_type VARCHAR(15) NOT NULL CHECK (movement_type IN ('STOCK_IN', 'STOCK_OUT', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'TRANSFER')),
    quantity INT NOT NULL,
    quantity_before INT NOT NULL,
    quantity_after INT NOT NULL,
    reference_type VARCHAR(15) CHECK (reference_type IN ('POS_SALE', 'DUE', 'MANUAL', 'PURCHASE', 'RETURN')),
    reference_id UUID,
    unit_cost DECIMAL(10,2),
    notes TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.7 POS Sales
CREATE TABLE IF NOT EXISTS pos_sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sale_code VARCHAR(20) UNIQUE NOT NULL,
    shop_id UUID NOT NULL REFERENCES shops(id),
    user_id UUID REFERENCES users(id),
    customer_name VARCHAR(100),
    customer_phone VARCHAR(15),
    subtotal DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    discount_type VARCHAR(15) CHECK (discount_type IN ('FIXED', 'PERCENTAGE')),
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,
    payment_status VARCHAR(15) DEFAULT 'PAID' CHECK (payment_status IN ('PAID', 'PARTIAL', 'DUE', 'CANCELLED')),
    sale_status VARCHAR(15) DEFAULT 'COMPLETED' CHECK (sale_status IN ('COMPLETED', 'HOLD', 'VOID', 'RETURNED')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.8 POS Sale Items
CREATE TABLE IF NOT EXISTS pos_sale_items (
    id SERIAL PRIMARY KEY,
    sale_id UUID NOT NULL REFERENCES pos_sales(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id),
    variant_id INT REFERENCES product_variants(id),
    product_name VARCHAR(150) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.9 POS Payments
CREATE TABLE IF NOT EXISTS pos_payments (
    id SERIAL PRIMARY KEY,
    sale_id UUID NOT NULL REFERENCES pos_sales(id) ON DELETE CASCADE,
    payment_method VARCHAR(15) NOT NULL CHECK (payment_method IN ('CASH', 'BKASH', 'NAGAD', 'ROCKET', 'CARD', 'SSL_COMMERZ', 'DUE', 'SPLIT')),
    amount DECIMAL(10,2) NOT NULL,
    transaction_id VARCHAR(100),
    gateway_response JSONB,
    due_id UUID REFERENCES dues(id),
    status VARCHAR(15) DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.10 POS Held Transactions
CREATE TABLE IF NOT EXISTS pos_held_transactions (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    hold_name VARCHAR(100),
    cart_data JSONB NOT NULL,
    customer_id UUID REFERENCES users(id),
    customer_name VARCHAR(100),
    notes TEXT,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8.11 Coupons
CREATE TABLE IF NOT EXISTS coupons (
    id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    coupon_code VARCHAR(50) NOT NULL,
    description TEXT,
    discount_type VARCHAR(15) NOT NULL CHECK (discount_type IN ('FIXED', 'PERCENTAGE')),
    discount_value DECIMAL(10,2) NOT NULL,
    min_purchase_amount DECIMAL(10,2) DEFAULT 0.00,
    max_discount_amount DECIMAL(10,2),
    usage_limit INT,
    used_count INT DEFAULT 0,
    valid_from TIMESTAMPTZ NOT NULL,
    valid_until TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, coupon_code)
);

-- 8.12 Coupon Usages
CREATE TABLE IF NOT EXISTS coupon_usages (
    id SERIAL PRIMARY KEY,
    coupon_id INT NOT NULL REFERENCES coupons(id),
    user_id UUID REFERENCES users(id),
    sale_id UUID REFERENCES pos_sales(id),
    due_id UUID REFERENCES dues(id),
    discount_amount DECIMAL(10,2) NOT NULL,
    original_amount DECIMAL(10,2) NOT NULL,
    final_amount DECIMAL(10,2) NOT NULL,
    used_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add deferred foreign key for due_items.product_id (products table now exists)
ALTER TABLE due_items ADD CONSTRAINT fk_due_items_product 
    FOREIGN KEY (product_id) REFERENCES products(id);

-- =============================================
-- SECTION 9: Admin & System Tables (9 tables)
-- =============================================

-- 9.1 Admins
CREATE TABLE IF NOT EXISTS admins (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    role VARCHAR(15) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'MODERATOR')),
    permissions JSONB,
    profile_photo VARCHAR(255),
    status VARCHAR(15) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'INACTIVE')),
    last_login TIMESTAMPTZ,
    last_login_ip INET,
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    created_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.2 Admin Sessions
CREATE TABLE IF NOT EXISTS admin_sessions (
    id VARCHAR(255) PRIMARY KEY,
    admin_id UUID NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    device_info TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity TIMESTAMPTZ DEFAULT NOW()
);

-- 9.3 Admin Audit Logs
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    admin_id UUID NOT NULL REFERENCES admins(id),
    action_type VARCHAR(15) NOT NULL CHECK (action_type IN ('LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'SUSPEND', 'RESOLVE', 'EXPORT')),
    target_type VARCHAR(15) NOT NULL CHECK (target_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'DISPUTE', 'SETTING', 'LOAN', 'TRANSACTION')),
    target_id UUID,
    old_value JSONB,
    new_value JSONB,
    description TEXT,
    ip_address INET NOT NULL,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.4 Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    recipient_type VARCHAR(10) NOT NULL CHECK (recipient_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    recipient_id UUID NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    channel VARCHAR(10) NOT NULL CHECK (channel IN ('PUSH', 'EMAIL', 'SMS', 'IN_APP')),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    delivery_status VARCHAR(15) DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING', 'SENT', 'DELIVERED', 'FAILED')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.5 Notification Templates
CREATE TABLE IF NOT EXISTS notification_templates (
    id SERIAL PRIMARY KEY,
    template_code VARCHAR(50) UNIQUE NOT NULL,
    template_name VARCHAR(100) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    channel VARCHAR(10) NOT NULL CHECK (channel IN ('PUSH', 'EMAIL', 'SMS', 'IN_APP')),
    subject VARCHAR(200),
    body_template TEXT NOT NULL,
    variables JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.6 Disputes
CREATE TABLE IF NOT EXISTS disputes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dispute_code VARCHAR(20) UNIQUE NOT NULL,
    filed_by_type VARCHAR(10) NOT NULL CHECK (filed_by_type IN ('USER', 'SHOP')),
    filed_by_id UUID NOT NULL,
    against_type VARCHAR(10) NOT NULL CHECK (against_type IN ('USER', 'SHOP')),
    against_id UUID NOT NULL,
    dispute_type VARCHAR(25) NOT NULL CHECK (dispute_type IN ('PAYMENT_NOT_RECORDED', 'WRONG_AMOUNT', 'FAKE_TRANSACTION', 'NON_PAYMENT', 'QUALITY_ISSUE', 'ACCOUNT_COMPROMISE', 'OTHER')),
    related_entity_type VARCHAR(10) CHECK (related_entity_type IN ('DUE', 'PAYMENT', 'LOAN')),
    related_entity_id UUID,
    amount_disputed DECIMAL(10,2),
    description TEXT NOT NULL,
    evidence_files JSONB,
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'PENDING_RESPONSE', 'RESOLVED', 'CLOSED', 'ESCALATED')),
    priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    assigned_to UUID REFERENCES admins(id),
    resolution VARCHAR(15) CHECK (resolution IN ('FAVOR_USER', 'FAVOR_SHOP', 'PARTIAL', 'NO_ACTION', 'REFUND')),
    resolution_notes TEXT,
    resolved_by UUID REFERENCES admins(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.7 Dispute Messages
CREATE TABLE IF NOT EXISTS dispute_messages (
    id SERIAL PRIMARY KEY,
    dispute_id UUID NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('USER', 'SHOP', 'ADMIN')),
    sender_id UUID NOT NULL,
    message TEXT NOT NULL,
    attachments JSONB,
    is_internal BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.8 Scheduled Jobs
CREATE TABLE IF NOT EXISTS scheduled_jobs (
    id SERIAL PRIMARY KEY,
    job_name VARCHAR(100) UNIQUE NOT NULL,
    job_type VARCHAR(50) NOT NULL,
    cron_expression VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_run_at TIMESTAMPTZ,
    last_run_status VARCHAR(10) CHECK (last_run_status IN ('SUCCESS', 'FAILED', 'RUNNING')),
    last_run_duration_ms INT,
    next_run_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.9 Scheduled Job Logs
CREATE TABLE IF NOT EXISTS scheduled_job_logs (
    id BIGSERIAL PRIMARY KEY,
    job_id INT NOT NULL REFERENCES scheduled_jobs(id),
    started_at TIMESTAMPTZ NOT NULL,
    ended_at TIMESTAMPTZ,
    status VARCHAR(10) NOT NULL CHECK (status IN ('RUNNING', 'SUCCESS', 'FAILED')),
    records_processed INT DEFAULT 0,
    error_message TEXT,
    execution_details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 10: Communication Tables (8 tables)
-- =============================================

-- 10.1 Conversations
CREATE TABLE IF NOT EXISTS conversations (
    id SERIAL PRIMARY KEY,
    participant1_type VARCHAR(10) NOT NULL CHECK (participant1_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    participant1_id UUID NOT NULL,
    participant2_type VARCHAR(10) NOT NULL CHECK (participant2_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    participant2_id UUID NOT NULL,
    last_message_id BIGINT,
    last_message_at TIMESTAMPTZ,
    participant1_unread INT DEFAULT 0,
    participant2_unread INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.2 Messages
CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id INT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    sender_id UUID NOT NULL,
    message_type VARCHAR(10) DEFAULT 'TEXT' CHECK (message_type IN ('TEXT', 'IMAGE', 'FILE', 'SYSTEM')),
    message_content TEXT NOT NULL,
    attachments JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.3 Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    reviewer_type VARCHAR(10) NOT NULL CHECK (reviewer_type IN ('USER', 'SHOP')),
    reviewer_id UUID NOT NULL,
    reviewed_type VARCHAR(10) NOT NULL CHECK (reviewed_type IN ('USER', 'SHOP')),
    reviewed_id UUID NOT NULL,
    due_id UUID REFERENCES dues(id),
    rating DECIMAL(2,1) NOT NULL CHECK (rating BETWEEN 1.0 AND 5.0),
    review_text TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    status VARCHAR(15) DEFAULT 'PUBLISHED' CHECK (status IN ('PENDING', 'PUBLISHED', 'HIDDEN', 'REPORTED')),
    response_text TEXT,
    responded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.4 Review Reports
CREATE TABLE IF NOT EXISTS review_reports (
    id SERIAL PRIMARY KEY,
    review_id INT NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    reported_by_type VARCHAR(10) NOT NULL CHECK (reported_by_type IN ('USER', 'SHOP')),
    reported_by_id UUID NOT NULL,
    reason VARCHAR(15) NOT NULL CHECK (reason IN ('INAPPROPRIATE', 'SPAM', 'FAKE', 'HARASSMENT', 'OTHER')),
    description TEXT,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN')),
    reviewed_by UUID REFERENCES admins(id),
    reviewed_at TIMESTAMPTZ,
    action_taken TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.5 Support Ticket Categories
CREATE TABLE IF NOT EXISTS support_ticket_categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id INT REFERENCES support_ticket_categories(id),
    applicable_to VARCHAR(30) NOT NULL,
    priority_default VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority_default IN ('LOW', 'MEDIUM', 'HIGH')),
    sla_hours INT DEFAULT 24,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.6 Support Tickets
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_code VARCHAR(20) UNIQUE NOT NULL,
    category_id INT NOT NULL REFERENCES support_ticket_categories(id),
    submitted_by_type VARCHAR(10) NOT NULL CHECK (submitted_by_type IN ('USER', 'SHOP', 'BANK')),
    submitted_by_id UUID NOT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    attachments JSONB,
    priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'WAITING_RESPONSE', 'RESOLVED', 'CLOSED', 'REOPENED')),
    assigned_to UUID REFERENCES admins(id),
    sla_deadline TIMESTAMPTZ,
    first_response_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    satisfaction_rating INT CHECK (satisfaction_rating BETWEEN 1 AND 5),
    satisfaction_feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.7 Support Ticket Replies
CREATE TABLE IF NOT EXISTS support_ticket_replies (
    id SERIAL PRIMARY KEY,
    ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    replied_by_type VARCHAR(10) NOT NULL CHECK (replied_by_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')),
    replied_by_id UUID,
    message TEXT NOT NULL,
    attachments JSONB,
    is_internal BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10.8 FAQs
CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    category_id INT REFERENCES support_ticket_categories(id),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    applicable_to VARCHAR(30) NOT NULL,
    sort_order INT DEFAULT 0,
    view_count INT DEFAULT 0,
    helpful_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 11: System Configuration Tables (16 tables)
-- =============================================

-- 11.1 System Settings
CREATE TABLE IF NOT EXISTS system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(10) DEFAULT 'STRING' CHECK (setting_type IN ('STRING', 'NUMBER', 'BOOLEAN', 'JSON')),
    category VARCHAR(50) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    is_editable BOOLEAN DEFAULT TRUE,
    updated_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.2 Commission Rates
CREATE TABLE IF NOT EXISTS commission_rates (
    id SERIAL PRIMARY KEY,
    commission_type VARCHAR(20) NOT NULL CHECK (commission_type IN ('LOAN_PROCESSING', 'PAYMENT_GATEWAY', 'SUBSCRIPTION', 'POS_TRANSACTION', 'DUE_SETTLEMENT')),
    applicable_to VARCHAR(10) NOT NULL CHECK (applicable_to IN ('USER', 'SHOP', 'BANK', 'ALL')),
    rate_type VARCHAR(15) NOT NULL CHECK (rate_type IN ('PERCENTAGE', 'FIXED', 'TIERED')),
    rate_value DECIMAL(10,4),
    tier_config JSONB,
    min_amount DECIMAL(15,2) DEFAULT 0,
    max_amount DECIMAL(15,2),
    effective_from DATE NOT NULL,
    effective_until DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.3 Platform Revenue
CREATE TABLE IF NOT EXISTS platform_revenue (
    id BIGSERIAL PRIMARY KEY,
    revenue_type VARCHAR(20) NOT NULL CHECK (revenue_type IN ('LOAN_COMMISSION', 'SUBSCRIPTION', 'POS_FEE', 'PAYMENT_FEE', 'PENALTY', 'OTHER')),
    source_type VARCHAR(10) NOT NULL CHECK (source_type IN ('USER', 'SHOP', 'BANK')),
    source_id UUID NOT NULL,
    reference_type VARCHAR(50),
    reference_id UUID,
    gross_amount DECIMAL(15,2) NOT NULL,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    net_amount DECIMAL(15,2) NOT NULL,
    currency CHAR(3) DEFAULT 'BDT',
    transaction_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.4 Announcements
CREATE TABLE IF NOT EXISTS announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    announcement_type VARCHAR(15) NOT NULL CHECK (announcement_type IN ('INFO', 'WARNING', 'MAINTENANCE', 'UPDATE', 'PROMOTION')),
    target_audience VARCHAR(30) NOT NULL,
    priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    display_type VARCHAR(10) DEFAULT 'INLINE' CHECK (display_type IN ('BANNER', 'POPUP', 'INLINE')),
    link_url VARCHAR(500),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.5 API Keys
CREATE TABLE IF NOT EXISTS api_keys (
    id SERIAL PRIMARY KEY,
    owner_type VARCHAR(15) NOT NULL CHECK (owner_type IN ('SHOP', 'BANK', 'THIRD_PARTY')),
    owner_id UUID,
    key_name VARCHAR(100) NOT NULL,
    api_key VARCHAR(64) UNIQUE NOT NULL,
    api_secret_hash VARCHAR(255) NOT NULL,
    permissions JSONB NOT NULL,
    rate_limit INT DEFAULT 1000,
    rate_limit_period VARCHAR(10) DEFAULT 'HOUR' CHECK (rate_limit_period IN ('MINUTE', 'HOUR', 'DAY')),
    ip_whitelist JSONB,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.6 API Request Logs
CREATE TABLE IF NOT EXISTS api_request_logs (
    id BIGSERIAL PRIMARY KEY,
    key_id INT REFERENCES api_keys(id),
    endpoint VARCHAR(200) NOT NULL,
    method VARCHAR(10) NOT NULL CHECK (method IN ('GET', 'POST', 'PUT', 'DELETE', 'PATCH')),
    request_ip INET NOT NULL,
    request_headers JSONB,
    request_body JSONB,
    response_status INT NOT NULL,
    response_time_ms INT NOT NULL,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.7 Audit Trails
CREATE TABLE IF NOT EXISTS audit_trails (
    id BIGSERIAL PRIMARY KEY,
    actor_type VARCHAR(10) NOT NULL CHECK (actor_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'SYSTEM')),
    actor_id UUID,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.8 Feature Flags
CREATE TABLE IF NOT EXISTS feature_flags (
    id SERIAL PRIMARY KEY,
    flag_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_enabled BOOLEAN DEFAULT FALSE,
    rollout_percentage INT DEFAULT 100 CHECK (rollout_percentage BETWEEN 0 AND 100),
    target_audience JSONB,
    conditions JSONB,
    expires_at TIMESTAMPTZ,
    created_by UUID REFERENCES admins(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.9 App Versions
CREATE TABLE IF NOT EXISTS app_versions (
    id SERIAL PRIMARY KEY,
    platform VARCHAR(10) NOT NULL CHECK (platform IN ('ANDROID', 'IOS', 'WEB')),
    app_type VARCHAR(15) NOT NULL CHECK (app_type IN ('USER_APP', 'SHOP_APP', 'BANK_APP')),
    version_number VARCHAR(20) NOT NULL,
    version_code INT NOT NULL,
    release_notes TEXT,
    download_url VARCHAR(500),
    min_os_version VARCHAR(20),
    is_mandatory BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    release_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.10 Currency Rates
CREATE TABLE IF NOT EXISTS currency_rates (
    id SERIAL PRIMARY KEY,
    base_currency CHAR(3) DEFAULT 'BDT',
    target_currency CHAR(3) NOT NULL,
    buy_rate DECIMAL(15,6) NOT NULL,
    sell_rate DECIMAL(15,6) NOT NULL,
    effective_date DATE NOT NULL,
    source VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.11 Report Definitions
CREATE TABLE IF NOT EXISTS report_definitions (
    id SERIAL PRIMARY KEY,
    report_name VARCHAR(100) NOT NULL,
    report_code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    query_template TEXT NOT NULL,
    parameters JSONB,
    output_format VARCHAR(30) NOT NULL,
    accessible_by VARCHAR(30) NOT NULL,
    is_scheduled BOOLEAN DEFAULT FALSE,
    schedule_config JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.12 Generated Reports
CREATE TABLE IF NOT EXISTS generated_reports (
    id BIGSERIAL PRIMARY KEY,
    report_id INT NOT NULL REFERENCES report_definitions(id),
    generated_by_type VARCHAR(10) NOT NULL CHECK (generated_by_type IN ('ADMIN', 'BANK', 'SYSTEM')),
    generated_by_id UUID,
    parameters_used JSONB,
    file_path VARCHAR(500) NOT NULL,
    file_size INT NOT NULL,
    status VARCHAR(15) NOT NULL CHECK (status IN ('GENERATING', 'COMPLETED', 'FAILED')),
    error_message TEXT,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.13 Notification Queue
CREATE TABLE IF NOT EXISTS notification_queue (
    id BIGSERIAL PRIMARY KEY,
    recipient_type VARCHAR(10) NOT NULL CHECK (recipient_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    recipient_id UUID NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    channel VARCHAR(10) NOT NULL CHECK (channel IN ('PUSH', 'SMS', 'EMAIL', 'IN_APP')),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data_payload JSONB,
    priority INT DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED')),
    scheduled_at TIMESTAMPTZ DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    retry_count INT DEFAULT 0,
    max_retries INT DEFAULT 3,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.14 Login Attempts
CREATE TABLE IF NOT EXISTS login_attempts (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    entity_id UUID,
    identifier VARCHAR(100) NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT,
    device_fingerprint VARCHAR(255),
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(50) CHECK (failure_reason IN ('INVALID_PASSWORD', 'ACCOUNT_LOCKED', 'ACCOUNT_SUSPENDED', 'ACCOUNT_NOT_FOUND', 'OTP_FAILED', 'RATE_LIMITED')),
    country_code CHAR(2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.15 Security Alerts
CREATE TABLE IF NOT EXISTS security_alerts (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN')),
    entity_id UUID NOT NULL,
    alert_type VARCHAR(30) NOT NULL CHECK (alert_type IN ('BRUTE_FORCE', 'NEW_DEVICE', 'NEW_LOCATION', 'SUSPICIOUS_TRANSACTION', 'ACCOUNT_TAKEOVER', 'MULTIPLE_FAILED_OTP', 'IP_BLACKLISTED', 'UNUSUAL_ACTIVITY')),
    severity VARCHAR(10) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description TEXT NOT NULL,
    metadata JSONB,
    ip_address INET,
    device_info TEXT,
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_by UUID REFERENCES admins(id),
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    notified_user BOOLEAN DEFAULT FALSE,
    notified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11.16 Blacklist
CREATE TABLE IF NOT EXISTS blacklist (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'IP', 'DEVICE', 'PHONE', 'EMAIL', 'NID')),
    entity_id UUID,
    entity_value VARCHAR(255),
    ip_address INET,
    reason VARCHAR(50) NOT NULL CHECK (reason IN ('FRAUD', 'BRUTE_FORCE', 'SPAM', 'ABUSE', 'DEFAULT', 'MANUAL_BAN', 'SYSTEM_BAN')),
    description TEXT,
    evidence JSONB,
    blacklisted_by UUID REFERENCES admins(id),
    is_permanent BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECTION 12: Indexes
-- =============================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_nid ON users(nid_number);

-- Shop indexes
CREATE INDEX idx_shops_owner ON shops(owner_id);
CREATE INDEX idx_shops_status ON shops(status);
CREATE INDEX idx_shops_code ON shops(shop_code);
CREATE INDEX idx_shops_type ON shops(shop_type_id);

-- Due indexes
CREATE INDEX idx_dues_shop ON dues(shop_id);
CREATE INDEX idx_dues_user ON dues(user_id);
CREATE INDEX idx_dues_status ON dues(status);
CREATE INDEX idx_dues_date ON dues(due_date);
CREATE INDEX idx_dues_code ON dues(due_code);

-- Payment indexes
CREATE INDEX idx_payments_due ON payments(due_id);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_shop ON payments(shop_id);
CREATE INDEX idx_payments_status ON payments(status);

-- Credit score indexes
CREATE INDEX idx_credit_scores_user ON credit_scores(user_id);
CREATE INDEX idx_credit_score_history_user ON credit_score_history(user_id);

-- Loan indexes
CREATE INDEX idx_loans_user ON loans(user_id);
CREATE INDEX idx_loans_bank ON loans(bank_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_loan_applications_user ON loan_applications(user_id);
CREATE INDEX idx_loan_applications_status ON loan_applications(status);

-- Session indexes
CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_shop_sessions_shop ON shop_sessions(shop_id);
CREATE INDEX idx_bank_sessions_bank ON bank_sessions(bank_id);
CREATE INDEX idx_admin_sessions_admin ON admin_sessions(admin_id);

-- OTP & Auth indexes
CREATE INDEX idx_otp_entity ON otp_verifications(entity_type, entity_id);
CREATE INDEX idx_password_resets_entity ON password_resets(entity_type, entity_id);
CREATE INDEX idx_login_attempts_identifier ON login_attempts(identifier);
CREATE INDEX idx_login_attempts_ip ON login_attempts(ip_address);

-- Product & Inventory indexes
CREATE INDEX idx_products_shop ON products(shop_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_inventory_shop_product ON inventory(shop_id, product_id);

-- POS indexes
CREATE INDEX idx_pos_sales_shop ON pos_sales(shop_id);
CREATE INDEX idx_pos_sales_user ON pos_sales(user_id);

-- Notification indexes
CREATE INDEX idx_notifications_recipient ON notifications(recipient_type, recipient_id);
CREATE INDEX idx_notification_queue_status ON notification_queue(status);
CREATE INDEX idx_notification_queue_scheduled ON notification_queue(scheduled_at);

-- Transaction log indexes
CREATE INDEX idx_transaction_logs_entity ON transaction_logs(entity_type, entity_id);
CREATE INDEX idx_audit_trails_entity ON audit_trails(entity_type, entity_id);
CREATE INDEX idx_audit_trails_actor ON audit_trails(actor_type, actor_id);

-- Support & Dispute indexes
CREATE INDEX idx_disputes_filed_by ON disputes(filed_by_type, filed_by_id);
CREATE INDEX idx_disputes_status ON disputes(status);
CREATE INDEX idx_support_tickets_submitted_by ON support_tickets(submitted_by_type, submitted_by_id);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);

-- Security indexes
CREATE INDEX idx_security_alerts_entity ON security_alerts(entity_type, entity_id);
CREATE INDEX idx_blacklist_entity ON blacklist(entity_type, entity_value);


-- =============================================
-- SECTION 13: Triggers for updated_at
-- =============================================

-- User & Auth triggers
CREATE TRIGGER trigger_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_user_bank_accounts_updated BEFORE UPDATE ON user_bank_accounts FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_user_devices_updated BEFORE UPDATE ON user_devices FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_user_preferences_updated BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Location triggers
CREATE TRIGGER trigger_addresses_updated BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Shop triggers
CREATE TRIGGER trigger_shops_updated BEFORE UPDATE ON shops FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_subscriptions_updated BEFORE UPDATE ON shop_subscriptions FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_customers_updated BEFORE UPDATE ON shop_customers FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_settings_updated BEFORE UPDATE ON shop_settings FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_staff_updated BEFORE UPDATE ON shop_staff FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_working_hours_updated BEFORE UPDATE ON shop_working_hours FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_late_fee_rules_updated BEFORE UPDATE ON late_fee_rules FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Bank triggers
CREATE TRIGGER trigger_banks_updated BEFORE UPDATE ON banks FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_bank_contacts_updated BEFORE UPDATE ON bank_contacts FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_loan_products_updated BEFORE UPDATE ON loan_products FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_bank_settings_updated BEFORE UPDATE ON bank_settings FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_bank_branches_updated BEFORE UPDATE ON bank_branches FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Transaction triggers
CREATE TRIGGER trigger_dues_updated BEFORE UPDATE ON dues FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_payments_updated BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_bank_accounts_updated BEFORE UPDATE ON shop_bank_accounts FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Credit score triggers
CREATE TRIGGER trigger_credit_scores_updated BEFORE UPDATE ON credit_scores FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_credit_score_factors_updated BEFORE UPDATE ON credit_score_factors FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_credit_tier_benefits_updated BEFORE UPDATE ON credit_tier_benefits FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Loan triggers
CREATE TRIGGER trigger_loan_applications_updated BEFORE UPDATE ON loan_applications FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_loans_updated BEFORE UPDATE ON loans FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_emi_schedules_updated BEFORE UPDATE ON emi_schedules FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_loan_repayments_updated BEFORE UPDATE ON loan_repayments FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Product & Inventory triggers
CREATE TRIGGER trigger_product_categories_updated BEFORE UPDATE ON product_categories FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_inventory_updated BEFORE UPDATE ON inventory FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_pos_sales_updated BEFORE UPDATE ON pos_sales FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Admin triggers
CREATE TRIGGER trigger_admins_updated BEFORE UPDATE ON admins FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_notification_templates_updated BEFORE UPDATE ON notification_templates FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_disputes_updated BEFORE UPDATE ON disputes FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_scheduled_jobs_updated BEFORE UPDATE ON scheduled_jobs FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Communication triggers
CREATE TRIGGER trigger_conversations_updated BEFORE UPDATE ON conversations FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_reviews_updated BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_support_tickets_updated BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_faqs_updated BEFORE UPDATE ON faqs FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- System config triggers
CREATE TRIGGER trigger_system_settings_updated BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_commission_rates_updated BEFORE UPDATE ON commission_rates FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_announcements_updated BEFORE UPDATE ON announcements FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_feature_flags_updated BEFORE UPDATE ON feature_flags FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_blacklist_updated BEFORE UPDATE ON blacklist FOR EACH ROW EXECUTE FUNCTION update_timestamp();


-- =============================================
-- SCHEMA COMPLETE!
-- Total Tables: 92
-- =============================================