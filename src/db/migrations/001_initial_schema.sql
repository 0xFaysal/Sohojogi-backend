-- =============================================
-- SHOJOGI Database Schema
-- Initial Migration - All Tables
-- =============================================

-- =============================================
-- SECTION 0: Functions & Extensions
-- =============================================

CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- =============================================
-- SECTION 1: Location Tables
-- =============================================

-- Divisions
CREATE TABLE IF NOT EXISTS divisions (
    division_id SERIAL PRIMARY KEY,
    division_name VARCHAR(50) UNIQUE NOT NULL,
    division_name_bn VARCHAR(50) NOT NULL,
    division_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Districts
CREATE TABLE IF NOT EXISTS districts (
    district_id SERIAL PRIMARY KEY,
    division_id INT NOT NULL REFERENCES divisions(division_id),
    district_name VARCHAR(50) NOT NULL,
    district_name_bn VARCHAR(50) NOT NULL,
    district_code VARCHAR(10) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Thanas
CREATE TABLE IF NOT EXISTS thanas (
    thana_id SERIAL PRIMARY KEY,
    district_id INT NOT NULL REFERENCES districts(district_id),
    thana_name VARCHAR(50) NOT NULL,
    thana_name_bn VARCHAR(50) NOT NULL,
    thana_code VARCHAR(10),
    thana_type VARCHAR(20) NOT NULL CHECK (thana_type IN ('THANA', 'UPAZILA', 'CITY_CORPORATION', 'MUNICIPALITY')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post Offices
CREATE TABLE IF NOT EXISTS post_offices (
    post_office_id SERIAL PRIMARY KEY,
    thana_id INT NOT NULL REFERENCES thanas(thana_id),
    post_office_name VARCHAR(100) NOT NULL,
    post_office_name_bn VARCHAR(100),
    postal_code VARCHAR(10) UNIQUE NOT NULL,
    post_office_type VARCHAR(5) DEFAULT 'BPO' CHECK (post_office_type IN ('GPO', 'HPO', 'SPO', 'BPO', 'EPO')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Addresses (Polymorphic)
CREATE TABLE IF NOT EXISTS addresses (
    address_id SERIAL PRIMARY KEY,
    entity_type VARCHAR(20) NOT NULL CHECK (entity_type IN ('USER_PRESENT', 'USER_PERMANENT', 'SHOP', 'BANK_HEAD_OFFICE', 'BANK_BRANCH')),
    entity_id INT NOT NULL,
    division_id INT NOT NULL REFERENCES divisions(division_id),
    district_id INT NOT NULL REFERENCES districts(district_id),
    thana_id INT NOT NULL REFERENCES thanas(thana_id),
    post_office_id INT REFERENCES post_offices(post_office_id),
    detailed_address TEXT NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- SECTION 2: User Tables
-- =============================================

-- Users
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
    present_address_id INT REFERENCES addresses(address_id),
    permanent_address_id INT REFERENCES addresses(address_id),
    nid_number VARCHAR(17) UNIQUE NOT NULL,
    profile_photo VARCHAR(255),
    qr_code VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'BANNED', 'DEACTIVATED')),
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

-- User Sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    session_id VARCHAR(255) PRIMARY KEY,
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

-- OTP Verifications
CREATE TABLE IF NOT EXISTS otp_verifications (
    otp_id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'MODERATOR')),
    entity_id INT NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    otp_type VARCHAR(20) NOT NULL CHECK (otp_type IN ('EMAIL_VERIFY', 'PHONE_VERIFY', 'LOGIN_2FA', 'PASSWORD_RESET')),
    sent_to VARCHAR(100) NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Password Resets
CREATE TABLE IF NOT EXISTS password_resets (
    reset_id SERIAL PRIMARY KEY,
    entity_type VARCHAR(10) NOT NULL CHECK (entity_type IN ('USER', 'SHOP', 'BANK', 'ADMIN', 'MODERATOR')),
    entity_id UUID NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
    preference_id SERIAL PRIMARY KEY,
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language VARCHAR(5) DEFAULT 'bn',
    currency CHAR(3) DEFAULT 'BDT',
    notification_email BOOLEAN DEFAULT TRUE,
    notification_sms BOOLEAN DEFAULT FALSE,
    notification_push BOOLEAN DEFAULT TRUE,
    dark_mode BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- SECTION 3: Shop Tables
-- =============================================

-- Shop Types
CREATE TABLE IF NOT EXISTS shop_types (
    type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shops
CREATE TABLE IF NOT EXISTS shops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_code VARCHAR(20) UNIQUE NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    shop_name VARCHAR(100) NOT NULL,
    shop_email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    shop_phone VARCHAR(15) UNIQUE NOT NULL,
    shop_type_id INT NOT NULL REFERENCES shop_types(type_id),
    address_id INT REFERENCES addresses(address_id),
    tin_number VARCHAR(12) UNIQUE,
    trade_license_no VARCHAR(50) UNIQUE,
    shop_logo VARCHAR(255),
    qr_code VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('SUBMITTED', 'EMAIL_VERIFIED', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'CLOSED')),
    rejection_reason TEXT,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    email_verified BOOLEAN DEFAULT FALSE,
    failed_login_attempts INT DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    last_login_ip INET,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shop Customers (User-Shop relationship)
CREATE TABLE IF NOT EXISTS shop_customers (
    relation_id SERIAL PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id),
    user_id UUID NOT NULL REFERENCES users(id),
    custom_credit_limit DECIMAL(10,2),
    total_due_given DECIMAL(12,2) DEFAULT 0.00,
    total_due_paid DECIMAL(12,2) DEFAULT 0.00,
    current_due_balance DECIMAL(10,2) DEFAULT 0.00,
    transaction_count INT DEFAULT 0,
    last_transaction_date TIMESTAMPTZ,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shop_id, user_id)
);


-- =============================================
-- SECTION 4: Transaction Tables (Dues & Payments)
-- =============================================

-- Dues
CREATE TABLE IF NOT EXISTS dues (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    shop_id UUID NOT NULL REFERENCES shops(id),
    user_id UUID NOT NULL REFERENCES users(id),
    original_amount DECIMAL(10,2) NOT NULL,
    current_amount DECIMAL(10,2) NOT NULL,
    late_fee DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) GENERATED ALWAYS AS (current_amount + late_fee) STORED,
    description TEXT,
    due_date DATE NOT NULL,
    grace_period_days INT DEFAULT 0,
    status VARCHAR(15) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED', 'DISPUTED')),
    notes TEXT,
    created_by_type VARCHAR(10) CHECK (created_by_type IN ('SHOP', 'STAFF')),
    created_by_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    payment_id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
    due_id INT NOT NULL REFERENCES dues(due_id),
    shop_id INT NOT NULL REFERENCES shops(shop_id),
    user_id INT NOT NULL REFERENCES users(user_id),
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('CASH', 'BKASH', 'NAGAD', 'ROCKET', 'BANK', 'CARD', 'OTHER')),
    transaction_id VARCHAR(100),
    status VARCHAR(15) DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED')),
    received_by_type VARCHAR(10) CHECK (received_by_type IN ('SHOP', 'STAFF')),
    received_by_id INT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- SECTION 5: Credit Score Tables
-- =============================================

-- Credit Scores
CREATE TABLE IF NOT EXISTS credit_scores (
    score_id SERIAL PRIMARY KEY,
    user_id INT UNIQUE NOT NULL REFERENCES users(user_id),
    current_score INT NOT NULL DEFAULT 500,
    previous_score INT,
    score_tier VARCHAR(15) CHECK (score_tier IN ('POOR', 'FAIR', 'GOOD', 'VERY_GOOD', 'EXCELLENT')),
    total_transactions INT DEFAULT 0,
    on_time_payments INT DEFAULT 0,
    late_payments INT DEFAULT 0,
    defaults INT DEFAULT 0,
    last_calculated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =============================================
-- SECTION 6: Indexes
-- =============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_status ON users(status);

CREATE INDEX idx_shops_owner ON shops(owner_id);
CREATE INDEX idx_shops_status ON shops(status);

CREATE INDEX idx_dues_shop ON dues(shop_id);
CREATE INDEX idx_dues_user ON dues(user_id);
CREATE INDEX idx_dues_status ON dues(status);
CREATE INDEX idx_dues_date ON dues(due_date);

CREATE INDEX idx_payments_due ON payments(due_id);
CREATE INDEX idx_payments_user ON payments(user_id);

CREATE INDEX idx_otp_entity ON otp_verifications(entity_type, entity_id);
CREATE INDEX idx_sessions_user ON user_sessions(user_id);


-- =============================================
-- SECTION 7: Triggers
-- =============================================

CREATE TRIGGER trigger_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_addresses_updated BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shops_updated BEFORE UPDATE ON shops FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_shop_customers_updated BEFORE UPDATE ON shop_customers FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_dues_updated BEFORE UPDATE ON dues FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_credit_scores_updated BEFORE UPDATE ON credit_scores FOR EACH ROW EXECUTE FUNCTION update_timestamp();
CREATE TRIGGER trigger_user_preferences_updated BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_timestamp();