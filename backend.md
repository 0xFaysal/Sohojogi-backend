# SHOJOGI Backend Architecture

## Technology Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| Runtime | Node.js 20 LTS | Server runtime |
| Framework | Express.js 4.x | Web framework |
| Database | PostgreSQL 16+ | Primary database |
| DB Client | pg-promise | PostgreSQL client with connection pooling |
| Auth | JWT + bcrypt | Authentication & password hashing |
| Validation | Joi | Request validation |
| Security | Helmet, CORS, express-rate-limit | Security middleware |
| Logging | Winston + Morgan | Application & HTTP logging |
| Queue | node-cron | Scheduled jobs |
| File Upload | Multer + Sharp | Image processing |
| Email | Nodemailer | Email service |
| Testing | Jest + Supertest | Unit & integration tests |

---

## Project Structure

```
shojogi-backend/
├── src/
│   ├── config/
│   │   ├── index.js              # Config aggregator
│   │   ├── database.js           # pg-promise setup
│   │   ├── jwt.js                # JWT configuration
│   │   ├── cors.js               # CORS settings
│   │   └── constants.js          # App constants
│   │
│   ├── db/
│   │   ├── index.js              # Database instance export
│   │   ├── repos/                # Repository classes
│   │   │   ├── index.js          # Repository aggregator
│   │   │   ├── users.repo.js
│   │   │   ├── shops.repo.js
│   │   │   ├── banks.repo.js
│   │   │   ├── admins.repo.js
│   │   │   ├── dues.repo.js
│   │   │   ├── payments.repo.js
│   │   │   ├── loans.repo.js
│   │   │   ├── credit-scores.repo.js
│   │   │   ├── products.repo.js
│   │   │   ├── notifications.repo.js
│   │   │   └── audit.repo.js
│   │   │
│   │   └── sql/                  # SQL query files
│   │       ├── users/
│   │       ├── shops/
│   │       ├── banks/
│   │       ├── dues/
│   │       ├── payments/
│   │       ├── loans/
│   │       └── credit-scores/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.validation.js
│   │   │   └── strategies/
│   │   │       ├── jwt.strategy.js
│   │   │       └── refresh.strategy.js
│   │   │
│   │   ├── users/
│   │   │   ├── users.controller.js
│   │   │   ├── users.service.js
│   │   │   ├── users.routes.js
│   │   │   └── users.validation.js
│   │   │
│   │   ├── shops/
│   │   │   ├── shops.controller.js
│   │   │   ├── shops.service.js
│   │   │   ├── shops.routes.js
│   │   │   ├── shops.validation.js
│   │   │   └── staff/
│   │   │       ├── staff.controller.js
│   │   │       ├── staff.service.js
│   │   │       └── staff.routes.js
│   │   │
│   │   ├── banks/
│   │   │   ├── banks.controller.js
│   │   │   ├── banks.service.js
│   │   │   ├── banks.routes.js
│   │   │   └── banks.validation.js
│   │   │
│   │   ├── admin/
│   │   │   ├── admin.controller.js
│   │   │   ├── admin.service.js
│   │   │   ├── admin.routes.js
│   │   │   └── admin.validation.js
│   │   │
│   │   ├── dues/
│   │   │   ├── dues.controller.js
│   │   │   ├── dues.service.js
│   │   │   ├── dues.routes.js
│   │   │   └── dues.validation.js
│   │   │
│   │   ├── payments/
│   │   │   ├── payments.controller.js
│   │   │   ├── payments.service.js
│   │   │   ├── payments.routes.js
│   │   │   ├── payments.validation.js
│   │   │   └── gateways/
│   │   │       ├── sslcommerz.gateway.js
│   │   │       ├── bkash.gateway.js
│   │   │       └── nagad.gateway.js
│   │   │
│   │   ├── loans/
│   │   │   ├── loans.controller.js
│   │   │   ├── loans.service.js
│   │   │   ├── loans.routes.js
│   │   │   └── loans.validation.js
│   │   │
│   │   ├── credit-score/
│   │   │   ├── credit-score.controller.js
│   │   │   ├── credit-score.service.js
│   │   │   ├── credit-score.routes.js
│   │   │   └── credit-score.engine.js
│   │   │
│   │   ├── products/
│   │   │   ├── products.controller.js
│   │   │   ├── products.service.js
│   │   │   ├── products.routes.js
│   │   │   └── products.validation.js
│   │   │
│   │   ├── notifications/
│   │   │   ├── notifications.controller.js
│   │   │   ├── notifications.service.js
│   │   │   ├── notifications.routes.js
│   │   │   └── channels/
│   │   │       ├── email.channel.js
│   │   │       └── push.channel.js
│   │   │
│   │   └── reports/
│   │       ├── reports.controller.js
│   │       ├── reports.service.js
│   │       └── reports.routes.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js        # JWT verification
│   │   ├── role.middleware.js        # Role-based access
│   │   ├── validate.middleware.js    # Joi validation
│   │   ├── rateLimiter.middleware.js # Rate limiting
│   │   ├── upload.middleware.js      # File uploads
│   │   ├── audit.middleware.js       # Audit logging
│   │   ├── error.middleware.js       # Error handler
│   │   └── security.middleware.js    # Security headers
│   │
│   ├── utils/
│   │   ├── ApiError.js           # Custom error class
│   │   ├── ApiResponse.js        # Standard response
│   │   ├── asyncHandler.js       # Async wrapper
│   │   ├── logger.js             # Winston logger
│   │   ├── helpers.js            # Utility functions
│   │   ├── crypto.js             # Encryption helpers
│   │   ├── otp.js                # OTP generation
│   │   ├── qrcode.js             # QR code generation
│   │   ├── pagination.js         # Pagination helper
│   │   └── validators.js         # Custom validators
│   │
│   ├── jobs/
│   │   ├── index.js              # Scheduled jobs setup
│   │   ├── processors/
│   │   │   ├── email.processor.js
│   │   │   ├── notification.processor.js
│   │   │   ├── creditScore.processor.js
│   │   │   ├── dueReminder.processor.js
│   │   │   └── report.processor.js
│   │   └── schedulers/
│   │       ├── overdueCheck.scheduler.js
│   │       ├── scoreRecalculation.scheduler.js
│   │       └── cleanup.scheduler.js
│   │
│   ├── app.js                    # Express app setup
│   └── server.js                 # Server entry point
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
│
├── scripts/
│   ├── seed.js                   # Database seeder
│   └── migrate.js                # Migration runner
│
├── uploads/                      # File uploads (gitignored)
├── logs/                         # Log files (gitignored)
├── .env.example
├── .env
├── .gitignore
├── package.json
├── jest.config.js
└── README.md
```

---

## Package.json

```json
{
  "name": "shojogi-backend",
  "version": "1.0.0",
  "description": "SHOJOGI - Decentralized Credit Scoring & Micro-Finance Platform Backend",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "seed": "node scripts/seed.js",
    "migrate": "node scripts/migrate.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg-promise": "^11.5.4",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "joi": "^17.11.0",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.1.5",
    "compression": "^1.7.4",
    "morgan": "^1.10.0",
    "winston": "^3.11.0",
    "winston-daily-rotate-file": "^4.7.1",
    "node-cron": "^3.0.3",
    "nodemailer": "^6.9.7",
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.1",
    "qrcode": "^1.5.3",
    "uuid": "^9.0.1",
    "nanoid": "^3.3.7",
    "dotenv": "^16.3.1",
    "dayjs": "^1.11.10",
    "lodash": "^4.17.21",
    "axios": "^1.6.2",
    "express-validator": "^7.0.1",
    "hpp": "^0.2.3",
    "xss-clean": "^0.1.4",
    "cookie-parser": "^1.4.6"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "eslint": "^8.56.0",
    "eslint-config-prettier": "^9.1.0",
    "prettier": "^3.1.1"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
```

---

## Environment Configuration

### .env.example

```env
# ===========================================
# SHOJOGI Backend Environment Configuration
# ===========================================

# Application
NODE_ENV=development
PORT=5000
API_VERSION=v1
APP_NAME=SHOJOGI
APP_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# Database - PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shojogi_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_POOL_MIN=2
DB_POOL_MAX=10

# JWT Configuration
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
JWT_ISSUER=shojogi.com.bd

# Bcrypt
BCRYPT_SALT_ROUNDS=12

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=SHOJOGI <noreply@shojogi.com.bd>

# Payment Gateways
SSLCOMMERZ_STORE_ID=your-store-id
SSLCOMMERZ_STORE_PASSWORD=your-store-password
SSLCOMMERZ_IS_SANDBOX=true

BKASH_APP_KEY=your-bkash-app-key
BKASH_APP_SECRET=your-bkash-app-secret
BKASH_USERNAME=your-bkash-username
BKASH_PASSWORD=your-bkash-password
BKASH_IS_SANDBOX=true

# Security
ENCRYPTION_KEY=32-character-encryption-key-here
SESSION_SECRET=your-session-secret-key

# Logging
LOG_LEVEL=debug
LOG_FILE_PATH=./logs

# Credit Score Configuration
CREDIT_SCORE_MIN=300
CREDIT_SCORE_MAX=850
CREDIT_SCORE_DEFAULT=500
```

---

## Core Configuration Files

### src/config/index.js

```javascript
/**
 * SHOJOGI - Central Configuration
 * Aggregates all configuration modules
 */

require('dotenv').config();

const config = {
  // Application
  app: {
    name: process.env.APP_NAME || 'SHOJOGI',
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 5000,
    apiVersion: process.env.API_VERSION || 'v1',
    url: process.env.APP_URL || 'http://localhost:5000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development',
  },

  // Database
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'shojogi_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    poolMin: parseInt(process.env.DB_POOL_MIN, 10) || 2,
    poolMax: parseInt(process.env.DB_POOL_MAX, 10) || 10,
  },

  // JWT
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
    issuer: process.env.JWT_ISSUER || 'shojogi.com.bd',
  },

  // Security
  security: {
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12,
    encryptionKey: process.env.ENCRYPTION_KEY,
    sessionSecret: process.env.SESSION_SECRET,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880,
    path: process.env.UPLOAD_PATH || './uploads',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },

  // Email
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.EMAIL_FROM || 'SHOJOGI <noreply@shojogi.com.bd>',
  },

  // Payment Gateways
  payment: {
    sslcommerz: {
      storeId: process.env.SSLCOMMERZ_STORE_ID,
      storePassword: process.env.SSLCOMMERZ_STORE_PASSWORD,
      isSandbox: process.env.SSLCOMMERZ_IS_SANDBOX === 'true',
    },
    bkash: {
      appKey: process.env.BKASH_APP_KEY,
      appSecret: process.env.BKASH_APP_SECRET,
      username: process.env.BKASH_USERNAME,
      password: process.env.BKASH_PASSWORD,
      isSandbox: process.env.BKASH_IS_SANDBOX === 'true',
    },
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    filePath: process.env.LOG_FILE_PATH || './logs',
  },

  // Credit Score
  creditScore: {
    min: parseInt(process.env.CREDIT_SCORE_MIN, 10) || 300,
    max: parseInt(process.env.CREDIT_SCORE_MAX, 10) || 850,
    default: parseInt(process.env.CREDIT_SCORE_DEFAULT, 10) || 500,
  },
};

// Validate required configurations
const validateConfig = () => {
  const required = [
    'jwt.accessSecret',
    'jwt.refreshSecret',
    'db.password',
  ];

  const missing = [];
  required.forEach((key) => {
    const keys = key.split('.');
    let value = config;
    keys.forEach((k) => {
      value = value?.[k];
    });
    if (!value) {
      missing.push(key);
    }
  });

  if (missing.length > 0 && config.app.isProduction) {
    throw new Error(`Missing required config: ${missing.join(', ')}`);
  }
};

validateConfig();

module.exports = config;
```

---

### src/config/database.js

```javascript
/**
 * SHOJOGI - PostgreSQL Database Configuration
 * Using pg-promise with advanced features
 */

const pgPromise = require('pg-promise');
const config = require('./index');
const logger = require('../utils/logger');

// pg-promise initialization options
const initOptions = {
  // Called when a new connection is created
  connect(e) {
    logger.debug(`Connected to database: ${e.connectionParameters.database}`);
  },

  // Called when a connection is released
  disconnect(e) {
    logger.debug(`Disconnected from database: ${e.connectionParameters.database}`);
  },

  // Query execution event
  query(e) {
    if (config.app.isDevelopment) {
      logger.debug(`QUERY: ${e.query}`);
    }
  },

  // Query execution error
  error(err, e) {
    if (e.cn) {
      logger.error(`Connection error: ${err.message}`);
    }
    if (e.query) {
      logger.error(`Query error: ${err.message}`, { query: e.query });
    }
  },

  // Extend database protocol with custom repositories
  extend(obj, dc) {
    // Repositories will be attached here
    obj.users = require('../db/repos/users.repo')(obj, pgp);
    obj.shops = require('../db/repos/shops.repo')(obj, pgp);
    obj.banks = require('../db/repos/banks.repo')(obj, pgp);
    obj.admins = require('../db/repos/admins.repo')(obj, pgp);
    obj.dues = require('../db/repos/dues.repo')(obj, pgp);
    obj.payments = require('../db/repos/payments.repo')(obj, pgp);
    obj.loans = require('../db/repos/loans.repo')(obj, pgp);
    obj.creditScores = require('../db/repos/credit-scores.repo')(obj, pgp);
    obj.notifications = require('../db/repos/notifications.repo')(obj, pgp);
    obj.audit = require('../db/repos/audit.repo')(obj, pgp);
  },
};

// Initialize pg-promise
const pgp = pgPromise(initOptions);

// PostgreSQL type parsers for proper data handling
// Parse BIGINT as JavaScript number (safe for IDs up to 2^53)
pgp.pg.types.setTypeParser(20, (value) => parseInt(value, 10));

// Parse NUMERIC/DECIMAL as float
pgp.pg.types.setTypeParser(1700, (value) => parseFloat(value));

// Connection configuration
const connectionConfig = {
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  max: config.db.poolMax,
  min: config.db.poolMin,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  // SSL configuration for production
  ...(config.app.isProduction && {
    ssl: {
      rejectUnauthorized: false,
    },
  }),
};

// Create database instance
const db = pgp(connectionConfig);

// Test database connection
const testConnection = async () => {
  try {
    const connection = await db.connect();
    logger.info(`✅ Database connected: ${config.db.database}@${config.db.host}:${config.db.port}`);
    connection.done();
    return true;
  } catch (error) {
    logger.error(`❌ Database connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = {
  db,
  pgp,
  testConnection,
};
```

---

### src/config/cache.js

```javascript
/**
 * SHOJOGI - In-Memory Cache
 * Simple caching without Redis dependency
 */

const logger = require('../utils/logger');

// In-memory cache store
const cacheStore = new Map();
const expiryStore = new Map();

// Cleanup expired entries every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, expiry] of expiryStore.entries()) {
    if (expiry && expiry < now) {
      cacheStore.delete(key);
      expiryStore.delete(key);
    }
  }
}, 60000);

const cache = {
  /**
   * Get value from cache
   */
  get(key) {
    const expiry = expiryStore.get(key);
    if (expiry && expiry < Date.now()) {
      cacheStore.delete(key);
      expiryStore.delete(key);
      return null;
    }
    return cacheStore.get(key) || null;
  },

  /**
   * Set value in cache with TTL
   */
  set(key, value, ttlSeconds = 3600) {
    cacheStore.set(key, value);
    if (ttlSeconds > 0) {
      expiryStore.set(key, Date.now() + (ttlSeconds * 1000));
    }
  },

  /**
   * Delete key from cache
   */
  del(key) {
    cacheStore.delete(key);
    expiryStore.delete(key);
  },

  /**
   * Delete keys matching pattern (simple prefix match)
   */
  delPattern(pattern) {
    const prefix = pattern.replace(/\*/g, '');
    for (const key of cacheStore.keys()) {
      if (key.startsWith(prefix)) {
        cacheStore.delete(key);
        expiryStore.delete(key);
      }
    }
  },

  /**
   * Check if key exists
   */
  exists(key) {
    const expiry = expiryStore.get(key);
    if (expiry && expiry < Date.now()) {
      cacheStore.delete(key);
      expiryStore.delete(key);
      return false;
    }
    return cacheStore.has(key);
  },

  /**
   * Clear all cache
   */
  clear() {
    cacheStore.clear();
    expiryStore.clear();
    logger.debug('Cache cleared');
  },

  /**
   * Get cache size
   */
  size() {
    return cacheStore.size;
  },
};

// Session store helpers (database-backed recommended for production)
const sessionStore = {
  setSession(sessionId, data, ttlSeconds = 86400) {
    cache.set(`session:${sessionId}`, data, ttlSeconds);
  },

  getSession(sessionId) {
    return cache.get(`session:${sessionId}`);
  },

  deleteSession(sessionId) {
    cache.del(`session:${sessionId}`);
  },

  deleteUserSessions(userId, entityType = 'user') {
    cache.delPattern(`session:${entityType}:${userId}:`);
  },
};

module.exports = {
  cache,
  sessionStore,
};
```

---

### src/config/constants.js

```javascript
/**
 * SHOJOGI - Application Constants
 * Centralized constant definitions
 */

module.exports = {
  // Entity Types
  ENTITY_TYPES: {
    USER: 'USER',
    SHOP: 'SHOP',
    BANK: 'BANK',
    ADMIN: 'ADMIN',
    SHOP_STAFF: 'SHOP_STAFF',
    BANK_STAFF: 'BANK_STAFF',
  },

  // User Status
  USER_STATUS: {
    ACTIVE: 'ACTIVE',
    SUSPENDED: 'SUSPENDED',
    BANNED: 'BANNED',
    DEACTIVATED: 'DEACTIVATED',
  },

  // Shop Status
  SHOP_STATUS: {
    SUBMITTED: 'SUBMITTED',
    EMAIL_VERIFIED: 'EMAIL_VERIFIED',
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    SUSPENDED: 'SUSPENDED',
    CLOSED: 'CLOSED',
  },

  // Bank Status
  BANK_STATUS: {
    ACTIVE: 'ACTIVE',
    SUSPENDED: 'SUSPENDED',
    INACTIVE: 'INACTIVE',
  },

  // Admin Roles
  ADMIN_ROLES: {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    MODERATOR: 'MODERATOR',
    SUPPORT: 'SUPPORT',
    AUDITOR: 'AUDITOR',
  },

  // Due Status
  DUE_STATUS: {
    ACTIVE: 'ACTIVE',
    PARTIALLY_PAID: 'PARTIALLY_PAID',
    PAID: 'PAID',
    OVERDUE: 'OVERDUE',
    DEFAULTED: 'DEFAULTED',
    DISPUTED: 'DISPUTED',
    CANCELLED: 'CANCELLED',
    WRITTEN_OFF: 'WRITTEN_OFF',
  },

  // Payment Status
  PAYMENT_STATUS: {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
    REFUNDED: 'REFUNDED',
    CANCELLED: 'CANCELLED',
  },

  // Payment Methods
  PAYMENT_METHODS: {
    CASH: 'CASH',
    BKASH: 'BKASH',
    NAGAD: 'NAGAD',
    ROCKET: 'ROCKET',
    CARD: 'CARD',
    BANK_TRANSFER: 'BANK_TRANSFER',
    SSLCOMMERZ: 'SSLCOMMERZ',
  },

  // Loan Status
  LOAN_STATUS: {
    DRAFT: 'DRAFT',
    SUBMITTED: 'SUBMITTED',
    UNDER_REVIEW: 'UNDER_REVIEW',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    DISBURSED: 'DISBURSED',
    ACTIVE: 'ACTIVE',
    PAID: 'PAID',
    OVERDUE: 'OVERDUE',
    DEFAULTED: 'DEFAULTED',
    CLOSED: 'CLOSED',
  },

  // Credit Score Tiers
  CREDIT_TIERS: {
    POOR: { min: 300, max: 499, name: 'POOR' },
    FAIR: { min: 500, max: 599, name: 'FAIR' },
    GOOD: { min: 600, max: 699, name: 'GOOD' },
    VERY_GOOD: { min: 700, max: 799, name: 'VERY_GOOD' },
    EXCELLENT: { min: 800, max: 850, name: 'EXCELLENT' },
  },

  // Score Event Types
  SCORE_EVENT_TYPES: {
    DUE_CREATED: 'DUE_CREATED',
    PAYMENT_ONTIME: 'PAYMENT_ONTIME',
    PAYMENT_EARLY: 'PAYMENT_EARLY',
    PAYMENT_LATE: 'PAYMENT_LATE',
    PAYMENT_MISSED: 'PAYMENT_MISSED',
    LOAN_REPAID: 'LOAN_REPAID',
    LOAN_DEFAULTED: 'LOAN_DEFAULTED',
    ACCOUNT_AGE: 'ACCOUNT_AGE',
    DISPUTE_RESOLVED: 'DISPUTE_RESOLVED',
  },

  // OTP Types
  OTP_TYPES: {
    EMAIL_VERIFY: 'EMAIL_VERIFY',
    PHONE_VERIFY: 'PHONE_VERIFY',
    LOGIN_2FA: 'LOGIN_2FA',
    PASSWORD_RESET: 'PASSWORD_RESET',
  },

  // Document Types
  DOCUMENT_TYPES: {
    USER: {
      NID_FRONT: 'NID_FRONT',
      NID_BACK: 'NID_BACK',
      PROFILE_PHOTO: 'PROFILE_PHOTO',
    },
    SHOP: {
      TIN_CERTIFICATE: 'TIN_CERTIFICATE',
      TRADE_LICENSE: 'TRADE_LICENSE',
      SHOP_PHOTO: 'SHOP_PHOTO',
      OWNER_NID: 'OWNER_NID',
    },
    BANK: {
      LICENSE: 'LICENSE',
      LOGO: 'LOGO',
    },
  },

  // Verification Status
  VERIFICATION_STATUS: {
    PENDING: 'PENDING',
    VERIFIED: 'VERIFIED',
    REJECTED: 'REJECTED',
  },

  // Notification Types
  NOTIFICATION_TYPES: {
    DUE_CREATED: 'DUE_CREATED',
    DUE_REMINDER: 'DUE_REMINDER',
    DUE_OVERDUE: 'DUE_OVERDUE',
    PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
    PAYMENT_CONFIRMED: 'PAYMENT_CONFIRMED',
    SCORE_UPDATE: 'SCORE_UPDATE',
    LOAN_STATUS: 'LOAN_STATUS',
    ACCOUNT_ALERT: 'ACCOUNT_ALERT',
    PROMOTIONAL: 'PROMOTIONAL',
  },

  // Notification Channels
  NOTIFICATION_CHANNELS: {
    EMAIL: 'EMAIL',
    SMS: 'SMS',
    PUSH: 'PUSH',
    IN_APP: 'IN_APP',
  },

  // Subscription Plans
  SUBSCRIPTION_PLANS: {
    FREE: 'FREE',
    PRO: 'PRO',
    ENTERPRISE: 'ENTERPRISE',
  },

  // Gender
  GENDER: {
    MALE: 'MALE',
    FEMALE: 'FEMALE',
    OTHER: 'OTHER',
  },

  // Device Types
  DEVICE_TYPES: {
    MOBILE: 'MOBILE',
    TABLET: 'TABLET',
    DESKTOP: 'DESKTOP',
    OTHER: 'OTHER',
  },

  // Address Types
  ADDRESS_TYPES: {
    USER_PRESENT: 'USER_PRESENT',
    USER_PERMANENT: 'USER_PERMANENT',
    SHOP: 'SHOP',
    BANK_HEAD_OFFICE: 'BANK_HEAD_OFFICE',
    BANK_BRANCH: 'BANK_BRANCH',
  },

  // Days of Week
  DAYS_OF_WEEK: [
    'SUNDAY',
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
  ],

  // Shop Staff Roles
  SHOP_STAFF_ROLES: {
    MANAGER: 'MANAGER',
    CASHIER: 'CASHIER',
    STAFF: 'STAFF',
  },

  // Bank Account Types
  BANK_ACCOUNT_TYPES: {
    BANK: 'BANK',
    BKASH: 'BKASH',
    NAGAD: 'NAGAD',
    ROCKET: 'ROCKET',
  },

  // Late Fee Types
  LATE_FEE_TYPES: {
    FIXED: 'FIXED',
    PERCENTAGE: 'PERCENTAGE',
    DAILY_FIXED: 'DAILY_FIXED',
    DAILY_PERCENTAGE: 'DAILY_PERCENTAGE',
  },

  // API Response Codes
  RESPONSE_CODES: {
    SUCCESS: 'SUCCESS',
    CREATED: 'CREATED',
    UPDATED: 'UPDATED',
    DELETED: 'DELETED',
    BAD_REQUEST: 'BAD_REQUEST',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  },

  // Pagination Defaults
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },

  // Cache TTL (in seconds)
  CACHE_TTL: {
    SHORT: 300,        // 5 minutes
    MEDIUM: 1800,      // 30 minutes
    LONG: 3600,        // 1 hour
    DAY: 86400,        // 24 hours
    WEEK: 604800,      // 7 days
  },

  // OTP Configuration
  OTP_CONFIG: {
    LENGTH: 6,
    EXPIRY_MINUTES: 10,
    MAX_ATTEMPTS: 3,
    RESEND_COOLDOWN_SECONDS: 60,
  },

  // Security
  SECURITY: {
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION_MINUTES: 30,
    PASSWORD_MIN_LENGTH: 8,
    SESSION_EXPIRY_HOURS: 24,
  },

  // File Upload Limits
  FILE_LIMITS: {
    IMAGE_MAX_SIZE: 5 * 1024 * 1024,    // 5MB
    DOCUMENT_MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_DOC_TYPES: ['application/pdf'],
  },

  // Currency
  CURRENCY: {
    CODE: 'BDT',
    SYMBOL: '৳',
    DECIMAL_PLACES: 2,
  },

  // Bangladesh Specific
  BANGLADESH: {
    COUNTRY_CODE: 'BD',
    PHONE_CODE: '+880',
    NID_LENGTHS: [10, 13, 17],
    TIN_LENGTH: 12,
  },
};
```

---

## Utility Classes

### src/utils/ApiError.js

```javascript
/**
 * SHOJOGI - Custom API Error Class
 * Standardized error handling across the application
 */

class ApiError extends Error {
  constructor(statusCode, message, errors = [], stack = '', code = null) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.errors = errors;
    this.code = code || this.getDefaultCode(statusCode);
    this.success = false;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  getDefaultCode(statusCode) {
    const codes = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'VALIDATION_ERROR',
      429: 'TOO_MANY_REQUESTS',
      500: 'INTERNAL_ERROR',
      503: 'SERVICE_UNAVAILABLE',
    };
    return codes[statusCode] || 'ERROR';
  }

  // Static factory methods for common errors
  static badRequest(message = 'Bad request', errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Unauthorized access') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Access forbidden') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Resource already exists') {
    return new ApiError(409, message);
  }

  static validation(errors = []) {
    return new ApiError(422, 'Validation failed', errors, '', 'VALIDATION_ERROR');
  }

  static tooManyRequests(message = 'Too many requests, please try again later') {
    return new ApiError(429, message);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, message);
  }

  static serviceUnavailable(message = 'Service temporarily unavailable') {
    return new ApiError(503, message);
  }

  // Database specific errors
  static dbError(message = 'Database operation failed') {
    return new ApiError(500, message, [], '', 'DATABASE_ERROR');
  }

  static duplicateEntry(field = 'field') {
    return new ApiError(409, `${field} already exists`, [], '', 'DUPLICATE_ENTRY');
  }

  // Authentication errors
  static invalidCredentials() {
    return new ApiError(401, 'Invalid email or password', [], '', 'INVALID_CREDENTIALS');
  }

  static tokenExpired() {
    return new ApiError(401, 'Token has expired', [], '', 'TOKEN_EXPIRED');
  }

  static invalidToken() {
    return new ApiError(401, 'Invalid token', [], '', 'INVALID_TOKEN');
  }

  static accountLocked(minutes = 30) {
    return new ApiError(423, `Account locked. Try again after ${minutes} minutes`, [], '', 'ACCOUNT_LOCKED');
  }

  static accountNotVerified() {
    return new ApiError(403, 'Account not verified', [], '', 'ACCOUNT_NOT_VERIFIED');
  }

  static accountSuspended() {
    return new ApiError(403, 'Account has been suspended', [], '', 'ACCOUNT_SUSPENDED');
  }

  // Business logic errors
  static insufficientCredit() {
    return new ApiError(400, 'Insufficient credit limit', [], '', 'INSUFFICIENT_CREDIT');
  }

  static lowCreditScore(minRequired) {
    return new ApiError(400, `Credit score too low. Minimum required: ${minRequired}`, [], '', 'LOW_CREDIT_SCORE');
  }

  static dueAlreadyPaid() {
    return new ApiError(400, 'Due has already been paid', [], '', 'DUE_ALREADY_PAID');
  }

  static loanNotEligible(reason) {
    return new ApiError(400, `Not eligible for loan: ${reason}`, [], '', 'LOAN_NOT_ELIGIBLE');
  }
}

module.exports = ApiError;
```

---

### src/utils/ApiResponse.js

```javascript
/**
 * SHOJOGI - Standardized API Response Class
 * Consistent response format across all endpoints
 */

class ApiResponse {
  constructor(statusCode, message, data = null, meta = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.meta = meta;
    this.timestamp = new Date().toISOString();
  }

  // Send response
  send(res) {
    const response = {
      success: this.success,
      message: this.message,
      ...(this.data !== null && { data: this.data }),
      ...(this.meta !== null && { meta: this.meta }),
      timestamp: this.timestamp,
    };
    return res.status(this.statusCode).json(response);
  }

  // Static factory methods
  static success(res, message = 'Success', data = null, meta = null) {
    return new ApiResponse(200, message, data, meta).send(res);
  }

  static created(res, message = 'Resource created successfully', data = null) {
    return new ApiResponse(201, message, data).send(res);
  }

  static updated(res, message = 'Resource updated successfully', data = null) {
    return new ApiResponse(200, message, data).send(res);
  }

  static deleted(res, message = 'Resource deleted successfully') {
    return new ApiResponse(200, message).send(res);
  }

  static noContent(res) {
    return res.status(204).send();
  }

  // Paginated response
  static paginated(res, message, data, pagination) {
    const meta = {
      pagination: {
        currentPage: pagination.page,
        totalPages: Math.ceil(pagination.total / pagination.limit),
        totalItems: pagination.total,
        itemsPerPage: pagination.limit,
        hasNextPage: pagination.page * pagination.limit < pagination.total,
        hasPrevPage: pagination.page > 1,
      },
    };
    return new ApiResponse(200, message, data, meta).send(res);
  }

  // Auth responses
  static loginSuccess(res, data, tokens) {
    return new ApiResponse(200, 'Login successful', {
      ...data,
      tokens,
    }).send(res);
  }

  static logoutSuccess(res) {
    return new ApiResponse(200, 'Logout successful').send(res);
  }

  static tokenRefreshed(res, tokens) {
    return new ApiResponse(200, 'Token refreshed successfully', { tokens }).send(res);
  }
}

module.exports = ApiResponse;
```

---

### src/utils/asyncHandler.js

```javascript
/**
 * SHOJOGI - Async Handler Wrapper
 * Eliminates try-catch blocks in controllers
 */

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// For service methods that need transaction handling
const asyncTransaction = (fn) => async (...args) => {
  try {
    return await fn(...args);
  } catch (error) {
    throw error;
  }
};

module.exports = {
  asyncHandler,
  asyncTransaction,
};
```

---

### src/utils/logger.js

```javascript
/**
 * SHOJOGI - Winston Logger Configuration
 * Comprehensive logging with file rotation
 */

const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');
const config = require('../config');

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...metadata }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(metadata).length > 0) {
      log += ` ${JSON.stringify(metadata)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Console format with colors
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let log = `${timestamp} ${level}: ${message}`;
    
    if (Object.keys(metadata).length > 0 && config.app.isDevelopment) {
      log += ` ${JSON.stringify(metadata, null, 2)}`;
    }
    
    return log;
  })
);

// Create transports
const transports = [
  // Console transport
  new winston.transports.Console({
    format: consoleFormat,
    level: config.app.isDevelopment ? 'debug' : 'info',
  }),
];

// File transports for production
if (config.app.isProduction || config.app.isDevelopment) {
  const logDir = path.resolve(config.logging.filePath);

  // Combined log
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, 'combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d',
      format: logFormat,
    })
  );

  // Error log
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, 'error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '30d',
      level: 'error',
      format: logFormat,
    })
  );

  // Access log for HTTP requests
  transports.push(
    new DailyRotateFile({
      filename: path.join(logDir, 'access-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '7d',
      level: 'http',
      format: logFormat,
    })
  );
}

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level,
  format: logFormat,
  transports,
  exitOnError: false,
});

// Stream for Morgan HTTP logging
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

// Helper methods for structured logging
logger.logRequest = (req, message = 'Incoming request') => {
  logger.http(message, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
  });
};

logger.logError = (error, req = null) => {
  const errorLog = {
    message: error.message,
    stack: error.stack,
    code: error.code,
  };

  if (req) {
    errorLog.request = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userId: req.user?.id,
    };
  }

  logger.error('Application error', errorLog);
};

logger.logDb = (query, params = [], duration = null) => {
  logger.debug('Database query', {
    query: query.substring(0, 200),
    params: params.length,
    duration: duration ? `${duration}ms` : undefined,
  });
};

logger.logAuth = (action, userId, entityType, success, ip) => {
  logger.info(`Auth: ${action}`, {
    userId,
    entityType,
    success,
    ip,
  });
};

module.exports = logger;
```

---

### src/utils/helpers.js

```javascript
/**
 * SHOJOGI - Utility Helper Functions
 */

const crypto = require('crypto');
const { nanoid } = require('nanoid');
const dayjs = require('dayjs');
const { CREDIT_TIERS, BANGLADESH } = require('../config/constants');

const helpers = {
  /**
   * Generate unique identifiers
   */
  generateId: (length = 21) => nanoid(length),
  
  generateShortId: () => nanoid(10),
  
  generateSessionId: () => `sess_${nanoid(32)}`,
  
  generateRefreshToken: () => crypto.randomBytes(64).toString('hex'),

  /**
   * Generate shop/bank codes
   */
  generateShopCode: (prefix = 'SHP') => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = nanoid(4).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  },

  generateBankCode: (shortCode) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `${shortCode}-${timestamp}`;
  },

  /**
   * Generate QR code data
   */
  generateQRData: (entityType, uuid) => {
    return JSON.stringify({
      type: entityType,
      id: uuid,
      platform: 'SHOJOGI',
      version: 1,
    });
  },

  /**
   * Phone number formatting (Bangladesh)
   */
  formatPhone: (phone) => {
    // Remove all non-digits
    let cleaned = phone.replace(/\D/g, '');
    
    // Handle different formats
    if (cleaned.startsWith('880')) {
      cleaned = cleaned.substring(3);
    } else if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    
    // Validate length (10 digits for BD numbers)
    if (cleaned.length !== 10) {
      return null;
    }
    
    return `+880${cleaned}`;
  },

  validateBDPhone: (phone) => {
    const formatted = helpers.formatPhone(phone);
    if (!formatted) return false;
    
    // BD mobile operators: 13,14,15,16,17,18,19
    const operatorCode = formatted.substring(4, 6);
    const validOperators = ['13', '14', '15', '16', '17', '18', '19'];
    return validOperators.includes(operatorCode);
  },

  /**
   * NID validation (Bangladesh)
   */
  validateNID: (nid) => {
    const cleaned = nid.replace(/\D/g, '');
    return BANGLADESH.NID_LENGTHS.includes(cleaned.length);
  },

  /**
   * TIN validation (Bangladesh)
   */
  validateTIN: (tin) => {
    const cleaned = tin.replace(/\D/g, '');
    return cleaned.length === BANGLADESH.TIN_LENGTH;
  },

  /**
   * Credit score tier calculation
   */
  getCreditTier: (score) => {
    for (const [key, tier] of Object.entries(CREDIT_TIERS)) {
      if (score >= tier.min && score <= tier.max) {
        return tier.name;
      }
    }
    return 'POOR';
  },

  /**
   * Date/Time helpers
   */
  now: () => dayjs().toDate(),
  
  addMinutes: (date, minutes) => dayjs(date).add(minutes, 'minute').toDate(),
  
  addHours: (date, hours) => dayjs(date).add(hours, 'hour').toDate(),
  
  addDays: (date, days) => dayjs(date).add(days, 'day').toDate(),
  
  isExpired: (date) => dayjs(date).isBefore(dayjs()),
  
  daysBetween: (date1, date2) => dayjs(date2).diff(dayjs(date1), 'day'),
  
  formatDate: (date, format = 'YYYY-MM-DD') => dayjs(date).format(format),
  
  formatDateTime: (date) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),

  /**
   * Calculate due date
   */
  calculateDueDate: (days = 7) => {
    return dayjs().add(days, 'day').endOf('day').toDate();
  },

  /**
   * Calculate overdue days
   */
  calculateOverdueDays: (dueDate) => {
    const now = dayjs();
    const due = dayjs(dueDate);
    if (now.isAfter(due)) {
      return now.diff(due, 'day');
    }
    return 0;
  },

  /**
   * Money formatting
   */
  formatMoney: (amount, symbol = '৳') => {
    return `${symbol}${parseFloat(amount).toLocaleString('en-BD', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  },

  /**
   * Calculate late fee
   */
  calculateLateFee: (amount, rule) => {
    const overdueDays = rule.overdueDays || 0;
    
    if (overdueDays < rule.gracePeriodDays) {
      return 0;
    }

    let fee = 0;
    const applicableDays = overdueDays - rule.gracePeriodDays;

    switch (rule.feeType) {
      case 'FIXED':
        fee = rule.feeValue;
        break;
      case 'PERCENTAGE':
        fee = amount * (rule.feeValue / 100);
        break;
      case 'DAILY_FIXED':
        fee = rule.feeValue * applicableDays;
        break;
      case 'DAILY_PERCENTAGE':
        fee = amount * (rule.feeValue / 100) * applicableDays;
        break;
    }

    // Apply max limits
    if (rule.maxFeeAmount && fee > rule.maxFeeAmount) {
      fee = rule.maxFeeAmount;
    }
    if (rule.maxFeePercentage) {
      const maxByPercentage = amount * (rule.maxFeePercentage / 100);
      if (fee > maxByPercentage) {
        fee = maxByPercentage;
      }
    }

    return Math.round(fee * 100) / 100;
  },

  /**
   * Pagination helper
   */
  paginate: (page = 1, limit = 20, maxLimit = 100) => {
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(maxLimit, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (parsedPage - 1) * parsedLimit;

    return {
      page: parsedPage,
      limit: parsedLimit,
      offset,
    };
  },

  /**
   * Object helpers
   */
  pick: (obj, keys) => {
    return keys.reduce((acc, key) => {
      if (obj && Object.prototype.hasOwnProperty.call(obj, key)) {
        acc[key] = obj[key];
      }
      return acc;
    }, {});
  },

  omit: (obj, keys) => {
    const keysToRemove = new Set(keys);
    return Object.fromEntries(
      Object.entries(obj).filter(([key]) => !keysToRemove.has(key))
    );
  },

  /**
   * String helpers
   */
  slugify: (str) => {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  capitalizeFirst: (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  },

  maskEmail: (email) => {
    const [name, domain] = email.split('@');
    const masked = name.substring(0, 2) + '***' + name.slice(-1);
    return `${masked}@${domain}`;
  },

  maskPhone: (phone) => {
    if (!phone) return '';
    return phone.substring(0, 7) + '****' + phone.slice(-2);
  },

  /**
   * IP address extraction
   */
  getClientIP: (req) => {
    return (
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      req.ip ||
      '0.0.0.0'
    );
  },

  /**
   * Safe JSON parse
   */
  safeJsonParse: (str, defaultValue = null) => {
    try {
      return JSON.parse(str);
    } catch {
      return defaultValue;
    }
  },

  /**
   * Sleep/delay helper
   */
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  /**
   * Retry helper for external services
   */
  retry: async (fn, maxRetries = 3, delay = 1000) => {
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        if (i < maxRetries - 1) {
          await helpers.sleep(delay * Math.pow(2, i));
        }
      }
    }
    throw lastError;
  },
};

module.exports = helpers;
```

---

### src/utils/crypto.js

```javascript
/**
 * SHOJOGI - Cryptographic Utilities
 * Password hashing, encryption, and token generation
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const config = require('../config');

const cryptoUtils = {
  /**
   * Password hashing with bcrypt
   */
  hashPassword: async (password) => {
    const salt = await bcrypt.genSalt(config.security.bcryptSaltRounds);
    return bcrypt.hash(password, salt);
  },

  comparePassword: async (password, hash) => {
    return bcrypt.compare(password, hash);
  },

  /**
   * Generate secure random tokens
   */
  generateToken: (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
  },

  generateUrlSafeToken: (length = 32) => {
    return crypto.randomBytes(length).toString('base64url');
  },

  /**
   * Hash tokens for storage (one-way)
   */
  hashToken: (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
  },

  /**
   * AES-256-GCM encryption for sensitive data
   */
  encrypt: (text) => {
    const iv = crypto.randomBytes(16);
    const key = Buffer.from(config.security.encryptionKey, 'hex');
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
    };
  },

  decrypt: (encryptedData) => {
    const { encrypted, iv, authTag } = encryptedData;
    const key = Buffer.from(config.security.encryptionKey, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(iv, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  },

  /**
   * HMAC signature for webhooks/callbacks
   */
  generateHmac: (data, secret = config.security.sessionSecret) => {
    return crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(data))
      .digest('hex');
  },

  verifyHmac: (data, signature, secret = config.security.sessionSecret) => {
    const expectedSignature = cryptoUtils.generateHmac(data, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  },

  /**
   * Generate verification hash for email/phone
   */
  generateVerificationHash: (email, expiry) => {
    const data = `${email}:${expiry}`;
    return crypto
      .createHmac('sha256', config.security.sessionSecret)
      .update(data)
      .digest('hex');
  },
};

module.exports = cryptoUtils;
```

---

### src/utils/otp.js

```javascript
/**
 * SHOJOGI - OTP Generation and Validation
 */

const crypto = require('crypto');
const { OTP_CONFIG } = require('../config/constants');

const otpUtils = {
  /**
   * Generate numeric OTP
   */
  generate: (length = OTP_CONFIG.LENGTH) => {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return crypto.randomInt(min, max).toString();
  },

  /**
   * Generate alphanumeric OTP (for extra security)
   */
  generateAlphanumeric: (length = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
      otp += chars.charAt(crypto.randomInt(0, chars.length));
    }
    return otp;
  },

  /**
   * Calculate OTP expiry time
   */
  getExpiry: (minutes = OTP_CONFIG.EXPIRY_MINUTES) => {
    return new Date(Date.now() + minutes * 60 * 1000);
  },

  /**
   * Check if OTP is expired
   */
  isExpired: (expiryDate) => {
    return new Date() > new Date(expiryDate);
  },

  /**
   * Validate OTP format
   */
  isValidFormat: (otp, length = OTP_CONFIG.LENGTH) => {
    const regex = new RegExp(`^\\d{${length}}$`);
    return regex.test(otp);
  },

  /**
   * Create OTP record data
   */
  createOtpRecord: (entityType, entityId, otpType, sentTo) => {
    return {
      entityType,
      entityId,
      otpCode: otpUtils.generate(),
      otpType,
      sentTo,
      expiresAt: otpUtils.getExpiry(),
      attempts: 0,
      isUsed: false,
    };
  },

  /**
   * Calculate cooldown remaining (for resend)
   */
  getCooldownRemaining: (lastSentAt) => {
    if (!lastSentAt) return 0;
    
    const elapsed = Math.floor((Date.now() - new Date(lastSentAt).getTime()) / 1000);
    const remaining = OTP_CONFIG.RESEND_COOLDOWN_SECONDS - elapsed;
    
    return Math.max(0, remaining);
  },
};

module.exports = otpUtils;
```

---

### src/utils/pagination.js

```javascript
/**
 * SHOJOGI - Pagination Utility
 */

const { PAGINATION } = require('../config/constants');

class Pagination {
  constructor(page, limit, total) {
    this.page = parseInt(page, 10) || PAGINATION.DEFAULT_PAGE;
    this.limit = Math.min(
      parseInt(limit, 10) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );
    this.total = total;
    this.totalPages = Math.ceil(total / this.limit);
    this.offset = (this.page - 1) * this.limit;
  }

  get hasNextPage() {
    return this.page < this.totalPages;
  }

  get hasPrevPage() {
    return this.page > 1;
  }

  get nextPage() {
    return this.hasNextPage ? this.page + 1 : null;
  }

  get prevPage() {
    return this.hasPrevPage ? this.page - 1 : null;
  }

  toJSON() {
    return {
      currentPage: this.page,
      totalPages: this.totalPages,
      totalItems: this.total,
      itemsPerPage: this.limit,
      hasNextPage: this.hasNextPage,
      hasPrevPage: this.hasPrevPage,
      nextPage: this.nextPage,
      prevPage: this.prevPage,
    };
  }

  // Static method for SQL query building
  static getSqlParams(page, limit) {
    const p = parseInt(page, 10) || PAGINATION.DEFAULT_PAGE;
    const l = Math.min(
      parseInt(limit, 10) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );
    return {
      limit: l,
      offset: (p - 1) * l,
    };
  }
}

module.exports = Pagination;
```

---

## Database Layer - Repositories

### src/db/index.js

```javascript
/**
 * SHOJOGI - Database Instance Export
 */

const { db, pgp, testConnection } = require('../config/database');

module.exports = {
  db,
  pgp,
  testConnection,
};
```

---

### src/db/repos/users.repo.js

```javascript
/**
 * SHOJOGI - Users Repository
 * Database operations for users table
 */

const sql = require('../sql/users');

module.exports = (db, pgp) => {
  return {
    // Create new user
    async create(data) {
      return db.one(sql.create, data);
    },

    // Find by ID
    async findById(userId) {
      return db.oneOrNone(sql.findById, { userId });
    },

    // Find by UUID (public identifier)
    async findByUuid(uuid) {
      return db.oneOrNone(sql.findByUuid, { uuid });
    },

    // Find by email
    async findByEmail(email) {
      return db.oneOrNone(sql.findByEmail, { email: email.toLowerCase() });
    },

    // Find by phone
    async findByPhone(phone) {
      return db.oneOrNone(sql.findByPhone, { phone });
    },

    // Find by username
    async findByUsername(username) {
      return db.oneOrNone(sql.findByUsername, { username: username.toLowerCase() });
    },

    // Find by NID
    async findByNid(nidNumber) {
      return db.oneOrNone(sql.findByNid, { nidNumber });
    },

    // Check if email exists
    async emailExists(email, excludeUserId = null) {
      const result = await db.one(sql.emailExists, { 
        email: email.toLowerCase(), 
        excludeUserId 
      });
      return result.exists;
    },

    // Check if phone exists
    async phoneExists(phone, excludeUserId = null) {
      const result = await db.one(sql.phoneExists, { phone, excludeUserId });
      return result.exists;
    },

    // Check if username exists
    async usernameExists(username, excludeUserId = null) {
      const result = await db.one(sql.usernameExists, { 
        username: username.toLowerCase(), 
        excludeUserId 
      });
      return result.exists;
    },

    // Update user
    async update(userId, data) {
      const updateFields = [];
      const values = { userId };

      Object.keys(data).forEach((key, index) => {
        if (data[key] !== undefined) {
          updateFields.push(`${pgp.as.name(key)} = $${key}`);
          values[key] = data[key];
        }
      });

      if (updateFields.length === 0) return null;

      const query = `
        UPDATE users 
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE user_id = $<userId>
        RETURNING *
      `;

      return db.oneOrNone(query, values);
    },

    // Update password
    async updatePassword(userId, passwordHash) {
      return db.none(sql.updatePassword, { userId, passwordHash });
    },

    // Update login info
    async updateLoginInfo(userId, ip) {
      return db.none(sql.updateLoginInfo, { userId, ip });
    },

    // Increment failed login attempts
    async incrementFailedAttempts(userId) {
      return db.one(sql.incrementFailedAttempts, { userId });
    },

    // Reset failed login attempts
    async resetFailedAttempts(userId) {
      return db.none(sql.resetFailedAttempts, { userId });
    },

    // Lock account
    async lockAccount(userId, lockoutUntil) {
      return db.none(sql.lockAccount, { userId, lockoutUntil });
    },

    // Verify email
    async verifyEmail(userId) {
      return db.none(sql.verifyEmail, { userId });
    },

    // Verify phone
    async verifyPhone(userId) {
      return db.none(sql.verifyPhone, { userId });
    },

    // Update status
    async updateStatus(userId, status) {
      return db.none(sql.updateStatus, { userId, status });
    },

    // Soft delete
    async softDelete(userId) {
      return db.none(sql.softDelete, { userId });
    },

    // List users with pagination
    async findAll({ page = 1, limit = 20, status, search, sortBy = 'created_at', sortOrder = 'DESC' }) {
      const offset = (page - 1) * limit;
      const params = { limit, offset, status, search: search ? `%${search}%` : null };

      const [users, countResult] = await Promise.all([
        db.manyOrNone(sql.findAll, { ...params, sortBy, sortOrder }),
        db.one(sql.countAll, params),
      ]);

      return {
        data: users,
        total: parseInt(countResult.count, 10),
        page,
        limit,
      };
    },

    // Get user with full details (for profile)
    async getFullProfile(userId) {
      return db.oneOrNone(sql.getFullProfile, { userId });
    },

    // Get user preferences
    async getPreferences(userId) {
      return db.oneOrNone(sql.getPreferences, { userId });
    },

    // Update preferences
    async updatePreferences(userId, data) {
      return db.oneOrNone(sql.updatePreferences, { userId, ...data });
    },

    // Create or update preferences
    async upsertPreferences(userId, data) {
      return db.one(sql.upsertPreferences, { userId, ...data });
    },

    // Get user's credit score summary
    async getCreditScoreSummary(userId) {
      return db.oneOrNone(sql.getCreditScoreSummary, { userId });
    },

    // Get user's due summary
    async getDueSummary(userId) {
      return db.oneOrNone(sql.getDueSummary, { userId });
    },
  };
};
```

---

### src/db/sql/users/index.js

```javascript
/**
 * SHOJOGI - Users SQL Queries
 */

const { QueryFile } = require('pg-promise');
const path = require('path');

// Helper function to load SQL files
const sql = (file) => {
  const fullPath = path.join(__dirname, file);
  return new QueryFile(fullPath, { minify: true });
};

module.exports = {
  // Inline queries for simpler operations
  create: `
    INSERT INTO users (
      username, email, password_hash, phone, first_name, last_name,
      gender, date_of_birth, present_address_id, permanent_address_id,
      nid_number, qr_code
    ) VALUES (
      $<username>, $<email>, $<passwordHash>, $<phone>, $<firstName>, $<lastName>,
      $<gender>, $<dateOfBirth>, $<presentAddressId>, $<permanentAddressId>,
      $<nidNumber>, $<qrCode>
    )
    RETURNING user_id, uuid, username, email, phone, first_name, last_name, created_at
  `,

  findById: `
    SELECT u.*, 
           cs.current_score as credit_score, 
           cs.credit_tier
    FROM users u
    LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
    WHERE u.user_id = $<userId> AND u.deleted_at IS NULL
  `,

  findByUuid: `
    SELECT u.*, 
           cs.current_score as credit_score, 
           cs.credit_tier
    FROM users u
    LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
    WHERE u.uuid = $<uuid> AND u.deleted_at IS NULL
  `,

  findByEmail: `
    SELECT * FROM users 
    WHERE LOWER(email) = $<email> AND deleted_at IS NULL
  `,

  findByPhone: `
    SELECT * FROM users 
    WHERE phone = $<phone> AND deleted_at IS NULL
  `,

  findByUsername: `
    SELECT * FROM users 
    WHERE LOWER(username) = $<username> AND deleted_at IS NULL
  `,

  findByNid: `
    SELECT * FROM users 
    WHERE nid_number = $<nidNumber> AND deleted_at IS NULL
  `,

  emailExists: `
    SELECT EXISTS(
      SELECT 1 FROM users 
      WHERE LOWER(email) = $<email> 
      AND deleted_at IS NULL
      AND ($<excludeUserId> IS NULL OR user_id != $<excludeUserId>)
    ) as exists
  `,

  phoneExists: `
    SELECT EXISTS(
      SELECT 1 FROM users 
      WHERE phone = $<phone> 
      AND deleted_at IS NULL
      AND ($<excludeUserId> IS NULL OR user_id != $<excludeUserId>)
    ) as exists
  `,

  usernameExists: `
    SELECT EXISTS(
      SELECT 1 FROM users 
      WHERE LOWER(username) = $<username> 
      AND deleted_at IS NULL
      AND ($<excludeUserId> IS NULL OR user_id != $<excludeUserId>)
    ) as exists
  `,

  updatePassword: `
    UPDATE users 
    SET password_hash = $<passwordHash>, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  updateLoginInfo: `
    UPDATE users 
    SET last_login = NOW(), 
        last_login_ip = $<ip>,
        failed_login_attempts = 0,
        lockout_until = NULL,
        updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  incrementFailedAttempts: `
    UPDATE users 
    SET failed_login_attempts = failed_login_attempts + 1,
        updated_at = NOW()
    WHERE user_id = $<userId>
    RETURNING failed_login_attempts
  `,

  resetFailedAttempts: `
    UPDATE users 
    SET failed_login_attempts = 0, lockout_until = NULL, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  lockAccount: `
    UPDATE users 
    SET lockout_until = $<lockoutUntil>, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  verifyEmail: `
    UPDATE users 
    SET email_verified = TRUE, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  verifyPhone: `
    UPDATE users 
    SET phone_verified = TRUE, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  updateStatus: `
    UPDATE users 
    SET status = $<status>, updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  softDelete: `
    UPDATE users 
    SET deleted_at = NOW(), status = 'DEACTIVATED', updated_at = NOW()
    WHERE user_id = $<userId>
  `,

  findAll: `
    SELECT u.user_id, u.uuid, u.username, u.email, u.phone,
           u.first_name, u.last_name, u.status, u.email_verified,
           u.phone_verified, u.nid_verified, u.created_at,
           cs.current_score as credit_score, cs.credit_tier
    FROM users u
    LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
    WHERE u.deleted_at IS NULL
    AND ($<status> IS NULL OR u.status = $<status>)
    AND ($<search> IS NULL OR 
         u.username ILIKE $<search> OR 
         u.email ILIKE $<search> OR 
         u.phone ILIKE $<search> OR
         u.first_name ILIKE $<search> OR
         u.last_name ILIKE $<search>)
    ORDER BY u.created_at DESC
    LIMIT $<limit> OFFSET $<offset>
  `,

  countAll: `
    SELECT COUNT(*) as count
    FROM users u
    WHERE u.deleted_at IS NULL
    AND ($<status> IS NULL OR u.status = $<status>)
    AND ($<search> IS NULL OR 
         u.username ILIKE $<search> OR 
         u.email ILIKE $<search> OR 
         u.phone ILIKE $<search> OR
         u.first_name ILIKE $<search> OR
         u.last_name ILIKE $<search>)
  `,

  getFullProfile: `
    SELECT u.*,
           cs.current_score as credit_score,
           cs.credit_tier,
           cs.total_dues_count,
           cs.ontime_payment_count,
           cs.late_payment_count,
           pa.detailed_address as present_address,
           pa.division_id as present_division_id,
           pa.district_id as present_district_id,
           pa.thana_id as present_thana_id,
           perm.detailed_address as permanent_address,
           perm.division_id as permanent_division_id,
           perm.district_id as permanent_district_id,
           perm.thana_id as permanent_thana_id
    FROM users u
    LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
    LEFT JOIN addresses pa ON u.present_address_id = pa.address_id
    LEFT JOIN addresses perm ON u.permanent_address_id = perm.address_id
    WHERE u.user_id = $<userId> AND u.deleted_at IS NULL
  `,

  getPreferences: `
    SELECT * FROM user_preferences WHERE user_id = $<userId>
  `,

  updatePreferences: `
    UPDATE user_preferences 
    SET language = COALESCE($<language>, language),
        currency = COALESCE($<currency>, currency),
        notification_email = COALESCE($<notificationEmail>, notification_email),
        notification_sms = COALESCE($<notificationSms>, notification_sms),
        notification_push = COALESCE($<notificationPush>, notification_push),
        notification_due_reminder = COALESCE($<notificationDueReminder>, notification_due_reminder),
        notification_payment_confirm = COALESCE($<notificationPaymentConfirm>, notification_payment_confirm),
        notification_score_update = COALESCE($<notificationScoreUpdate>, notification_score_update),
        notification_loan_updates = COALESCE($<notificationLoanUpdates>, notification_loan_updates),
        notification_promotional = COALESCE($<notificationPromotional>, notification_promotional),
        dark_mode = COALESCE($<darkMode>, dark_mode),
        updated_at = NOW()
    WHERE user_id = $<userId>
    RETURNING *
  `,

  upsertPreferences: `
    INSERT INTO user_preferences (user_id)
    VALUES ($<userId>)
    ON CONFLICT (user_id) DO UPDATE
    SET updated_at = NOW()
    RETURNING *
  `,

  getCreditScoreSummary: `
    SELECT 
      cs.current_score,
      cs.credit_tier,
      cs.total_dues_count,
      cs.ontime_payment_count,
      cs.late_payment_count,
      cs.default_count,
      cs.average_payment_days,
      cs.total_credit_utilized,
      cs.score_updated_at
    FROM credit_scores cs
    WHERE cs.user_id = $<userId>
  `,

  getDueSummary: `
    SELECT 
      COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_dues,
      COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_dues,
      COALESCE(SUM(remaining_amount) FILTER (WHERE status IN ('ACTIVE', 'OVERDUE', 'PARTIALLY_PAID')), 0) as total_outstanding,
      COALESCE(SUM(original_amount), 0) as total_borrowed,
      COALESCE(SUM(paid_amount), 0) as total_repaid
    FROM dues
    WHERE user_id = $<userId>
  `,
};
```

---

### src/db/repos/shops.repo.js

```javascript
/**
 * SHOJOGI - Shops Repository
 */

module.exports = (db, pgp) => {
  return {
    // Create new shop
    async create(data) {
      const query = `
        INSERT INTO shops (
          shop_code, owner_id, shop_name, shop_email, password_hash,
          shop_phone, shop_type_id, address_id, tin_number, trade_license_no, qr_code
        ) VALUES (
          $<shopCode>, $<ownerId>, $<shopName>, $<shopEmail>, $<passwordHash>,
          $<shopPhone>, $<shopTypeId>, $<addressId>, $<tinNumber>, $<tradeLicenseNo>, $<qrCode>
        )
        RETURNING shop_id, uuid, shop_code, shop_name, shop_email, status, created_at
      `;
      return db.one(query, data);
    },

    // Find by ID
    async findById(shopId) {
      const query = `
        SELECT s.*, st.type_name as shop_type_name,
               a.detailed_address, a.division_id, a.district_id, a.thana_id
        FROM shops s
        LEFT JOIN shop_types st ON s.shop_type_id = st.type_id
        LEFT JOIN addresses a ON s.address_id = a.address_id
        WHERE s.shop_id = $<shopId>
      `;
      return db.oneOrNone(query, { shopId });
    },

    // Find by UUID
    async findByUuid(uuid) {
      const query = `
        SELECT s.*, st.type_name as shop_type_name
        FROM shops s
        LEFT JOIN shop_types st ON s.shop_type_id = st.type_id
        WHERE s.uuid = $<uuid>
      `;
      return db.oneOrNone(query, { uuid });
    },

    // Find by email
    async findByEmail(email) {
      const query = `SELECT * FROM shops WHERE LOWER(shop_email) = $<email>`;
      return db.oneOrNone(query, { email: email.toLowerCase() });
    },

    // Find by shop code
    async findByCode(shopCode) {
      const query = `SELECT * FROM shops WHERE shop_code = $<shopCode>`;
      return db.oneOrNone(query, { shopCode });
    },

    // Check email exists
    async emailExists(email, excludeShopId = null) {
      const query = `
        SELECT EXISTS(
          SELECT 1 FROM shops 
          WHERE LOWER(shop_email) = $<email>
          AND ($<excludeShopId> IS NULL OR shop_id != $<excludeShopId>)
        ) as exists
      `;
      const result = await db.one(query, { email: email.toLowerCase(), excludeShopId });
      return result.exists;
    },

    // Update shop
    async update(shopId, data) {
      const updateFields = [];
      const values = { shopId };

      Object.keys(data).forEach((key) => {
        if (data[key] !== undefined) {
          updateFields.push(`${pgp.as.name(key)} = $<${key}>`);
          values[key] = data[key];
        }
      });

      if (updateFields.length === 0) return null;

      const query = `
        UPDATE shops 
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE shop_id = $<shopId>
        RETURNING *
      `;

      return db.oneOrNone(query, values);
    },

    // Update status
    async updateStatus(shopId, status, rejectionReason = null) {
      const query = `
        UPDATE shops 
        SET status = $<status>, 
            rejection_reason = $<rejectionReason>,
            updated_at = NOW()
        WHERE shop_id = $<shopId>
        RETURNING *
      `;
      return db.oneOrNone(query, { shopId, status, rejectionReason });
    },

    // Approve shop
    async approve(shopId, adminId) {
      const query = `
        UPDATE shops 
        SET status = 'APPROVED', 
            approved_by = $<adminId>,
            approved_at = NOW(),
            updated_at = NOW()
        WHERE shop_id = $<shopId>
        RETURNING *
      `;
      return db.oneOrNone(query, { shopId, adminId });
    },

    // Get shop settings
    async getSettings(shopId) {
      const query = `SELECT * FROM shop_settings WHERE shop_id = $<shopId>`;
      return db.oneOrNone(query, { shopId });
    },

    // Create/update settings
    async upsertSettings(shopId, data) {
      const query = `
        INSERT INTO shop_settings (shop_id, default_due_days, max_due_amount, 
          auto_reminder_enabled, reminder_days_before, allow_partial_payment,
          min_credit_score_required)
        VALUES ($<shopId>, $<defaultDueDays>, $<maxDueAmount>, 
          $<autoReminderEnabled>, $<reminderDaysBefore>, $<allowPartialPayment>,
          $<minCreditScoreRequired>)
        ON CONFLICT (shop_id) DO UPDATE SET
          default_due_days = EXCLUDED.default_due_days,
          max_due_amount = EXCLUDED.max_due_amount,
          auto_reminder_enabled = EXCLUDED.auto_reminder_enabled,
          reminder_days_before = EXCLUDED.reminder_days_before,
          allow_partial_payment = EXCLUDED.allow_partial_payment,
          min_credit_score_required = EXCLUDED.min_credit_score_required,
          updated_at = NOW()
        RETURNING *
      `;
      return db.one(query, { shopId, ...data });
    },

    // Get shop customers
    async getCustomers(shopId, { page = 1, limit = 20, search, isBlocked }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT sc.*, u.uuid as user_uuid, u.username, u.email, u.phone,
               u.first_name, u.last_name, u.profile_photo,
               cs.current_score as credit_score, cs.credit_tier
        FROM shop_customers sc
        JOIN users u ON sc.user_id = u.user_id
        LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
        WHERE sc.shop_id = $<shopId>
        AND ($<search> IS NULL OR 
             u.username ILIKE $<search> OR 
             u.phone ILIKE $<search> OR
             u.first_name ILIKE $<search>)
        AND ($<isBlocked> IS NULL OR sc.is_blocked = $<isBlocked>)
        ORDER BY sc.last_transaction_date DESC NULLS LAST
        LIMIT $<limit> OFFSET $<offset>
      `;

      const countQuery = `
        SELECT COUNT(*) as count
        FROM shop_customers sc
        JOIN users u ON sc.user_id = u.user_id
        WHERE sc.shop_id = $<shopId>
        AND ($<search> IS NULL OR 
             u.username ILIKE $<search> OR 
             u.phone ILIKE $<search> OR
             u.first_name ILIKE $<search>)
        AND ($<isBlocked> IS NULL OR sc.is_blocked = $<isBlocked>)
      `;

      const params = { 
        shopId, 
        limit, 
        offset, 
        search: search ? `%${search}%` : null,
        isBlocked 
      };

      const [customers, countResult] = await Promise.all([
        db.manyOrNone(query, params),
        db.one(countQuery, params),
      ]);

      return {
        data: customers,
        total: parseInt(countResult.count, 10),
        page,
        limit,
      };
    },

    // Add customer relationship
    async addCustomer(shopId, userId, customCreditLimit = null) {
      const query = `
        INSERT INTO shop_customers (shop_id, user_id, custom_credit_limit)
        VALUES ($<shopId>, $<userId>, $<customCreditLimit>)
        ON CONFLICT (shop_id, user_id) DO NOTHING
        RETURNING *
      `;
      return db.oneOrNone(query, { shopId, userId, customCreditLimit });
    },

    // Block/unblock customer
    async setCustomerBlocked(shopId, userId, isBlocked, reason = null) {
      const query = `
        UPDATE shop_customers
        SET is_blocked = $<isBlocked>, 
            blocked_reason = $<reason>,
            updated_at = NOW()
        WHERE shop_id = $<shopId> AND user_id = $<userId>
        RETURNING *
      `;
      return db.oneOrNone(query, { shopId, userId, isBlocked, reason });
    },

    // Get shop analytics
    async getAnalytics(shopId, startDate, endDate) {
      const query = `
        SELECT 
          COUNT(DISTINCT d.due_id) as total_dues,
          COUNT(DISTINCT d.user_id) as unique_customers,
          COALESCE(SUM(d.original_amount), 0) as total_due_amount,
          COALESCE(SUM(d.paid_amount), 0) as total_collected,
          COALESCE(SUM(d.remaining_amount), 0) as total_outstanding,
          COUNT(*) FILTER (WHERE d.status = 'PAID') as paid_count,
          COUNT(*) FILTER (WHERE d.status = 'OVERDUE') as overdue_count,
          AVG(EXTRACT(DAY FROM (d.paid_at - d.created_at))) FILTER (WHERE d.paid_at IS NOT NULL) as avg_payment_days
        FROM dues d
        WHERE d.shop_id = $<shopId>
        AND d.created_at >= $<startDate>
        AND d.created_at < $<endDate>
      `;
      return db.one(query, { shopId, startDate, endDate });
    },

    // List all shops (admin)
    async findAll({ page = 1, limit = 20, status, search, shopTypeId }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT s.shop_id, s.uuid, s.shop_code, s.shop_name, s.shop_email,
               s.shop_phone, s.status, s.created_at, s.approved_at,
               st.type_name as shop_type_name,
               u.first_name as owner_first_name, u.last_name as owner_last_name
        FROM shops s
        LEFT JOIN shop_types st ON s.shop_type_id = st.type_id
        LEFT JOIN users u ON s.owner_id = u.user_id
        WHERE ($<status> IS NULL OR s.status = $<status>)
        AND ($<shopTypeId> IS NULL OR s.shop_type_id = $<shopTypeId>)
        AND ($<search> IS NULL OR 
             s.shop_name ILIKE $<search> OR 
             s.shop_code ILIKE $<search> OR
             s.shop_email ILIKE $<search>)
        ORDER BY s.created_at DESC
        LIMIT $<limit> OFFSET $<offset>
      `;

      const countQuery = `
        SELECT COUNT(*) as count
        FROM shops s
        WHERE ($<status> IS NULL OR s.status = $<status>)
        AND ($<shopTypeId> IS NULL OR s.shop_type_id = $<shopTypeId>)
        AND ($<search> IS NULL OR 
             s.shop_name ILIKE $<search> OR 
             s.shop_code ILIKE $<search> OR
             s.shop_email ILIKE $<search>)
      `;

      const params = { 
        limit, 
        offset, 
        status, 
        shopTypeId,
        search: search ? `%${search}%` : null 
      };

      const [shops, countResult] = await Promise.all([
        db.manyOrNone(query, params),
        db.one(countQuery, params),
      ]);

      return {
        data: shops,
        total: parseInt(countResult.count, 10),
        page,
        limit,
      };
    },
  };
};
```

---

### src/db/repos/dues.repo.js

```javascript
/**
 * SHOJOGI - Dues Repository
 */

module.exports = (db, pgp) => {
  return {
    // Create new due
    async create(data) {
      const query = `
        INSERT INTO dues (
          shop_id, user_id, original_amount, remaining_amount,
          due_date, description, created_by_staff_id
        ) VALUES (
          $<shopId>, $<userId>, $<amount>, $<amount>,
          $<dueDate>, $<description>, $<createdByStaffId>
        )
        RETURNING *
      `;
      return db.one(query, data);
    },

    // Find by ID
    async findById(dueId) {
      const query = `
        SELECT d.*,
               s.shop_name, s.shop_code, s.uuid as shop_uuid,
               u.username, u.first_name, u.last_name, u.uuid as user_uuid, u.phone as user_phone
        FROM dues d
        JOIN shops s ON d.shop_id = s.shop_id
        JOIN users u ON d.user_id = u.user_id
        WHERE d.due_id = $<dueId>
      `;
      return db.oneOrNone(query, { dueId });
    },

    // Find by UUID
    async findByUuid(uuid) {
      const query = `
        SELECT d.*,
               s.shop_name, s.shop_code, s.uuid as shop_uuid,
               u.username, u.first_name, u.last_name, u.uuid as user_uuid
        FROM dues d
        JOIN shops s ON d.shop_id = s.shop_id
        JOIN users u ON d.user_id = u.user_id
        WHERE d.uuid = $<uuid>
      `;
      return db.oneOrNone(query, { uuid });
    },

    // Get user's dues
    async findByUser(userId, { page = 1, limit = 20, status, shopId }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT d.*,
               s.shop_name, s.shop_code, s.uuid as shop_uuid, s.shop_logo
        FROM dues d
        JOIN shops s ON d.shop_id = s.shop_id
        WHERE d.user_id = $<userId>
        AND ($<status> IS NULL OR d.status = $<status>)
        AND ($<shopId> IS NULL OR d.shop_id = $<shopId>)
        ORDER BY 
          CASE WHEN d.status IN ('ACTIVE', 'OVERDUE', 'PARTIALLY_PAID') THEN 0 ELSE 1 END,
          d.due_date ASC
        LIMIT $<limit> OFFSET $<offset>
      `;

      const countQuery = `
        SELECT COUNT(*) as count
        FROM dues d
        WHERE d.user_id = $<userId>
        AND ($<status> IS NULL OR d.status = $<status>)
        AND ($<shopId> IS NULL OR d.shop_id = $<shopId>)
      `;

      const params = { userId, limit, offset, status, shopId };

      const [dues, countResult] = await Promise.all([
        db.manyOrNone(query, params),
        db.one(countQuery, params),
      ]);

      return {
        data: dues,
        total: parseInt(countResult.count, 10),
        page,
        limit,
      };
    },

    // Get shop's dues
    async findByShop(shopId, { page = 1, limit = 20, status, userId, search }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT d.*,
               u.username, u.first_name, u.last_name, u.uuid as user_uuid, 
               u.phone as user_phone, u.profile_photo,
               cs.current_score as credit_score
        FROM dues d
        JOIN users u ON d.user_id = u.user_id
        LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
        WHERE d.shop_id = $<shopId>
        AND ($<status> IS NULL OR d.status = $<status>)
        AND ($<userId> IS NULL OR d.user_id = $<userId>)
        AND ($<search> IS NULL OR 
             u.username ILIKE $<search> OR 
             u.phone ILIKE $<search> OR
             d.description ILIKE $<search>)
        ORDER BY 
          CASE WHEN d.status = 'OVERDUE' THEN 0
               WHEN d.status = 'ACTIVE' THEN 1
               WHEN d.status = 'PARTIALLY_PAID' THEN 2
               ELSE 3 END,
          d.due_date ASC
        LIMIT $<limit> OFFSET $<offset>
      `;

      const countQuery = `
        SELECT COUNT(*) as count
        FROM dues d
        JOIN users u ON d.user_id = u.user_id
        WHERE d.shop_id = $<shopId>
        AND ($<status> IS NULL OR d.status = $<status>)
        AND ($<userId> IS NULL OR d.user_id = $<userId>)
        AND ($<search> IS NULL OR 
             u.username ILIKE $<search> OR 
             u.phone ILIKE $<search> OR
             d.description ILIKE $<search>)
      `;

      const params = { 
        shopId, limit, offset, status, userId,
        search: search ? `%${search}%` : null 
      };

      const [dues, countResult] = await Promise.all([
        db.manyOrNone(query, params),
        db.one(countQuery, params),
      ]);

      return {
        data: dues,
        total: parseInt(countResult.count, 10),
        page,
        limit,
      };
    },

    // Update due status
    async updateStatus(dueId, status) {
      const query = `
        UPDATE dues 
        SET status = $<status>, updated_at = NOW()
        WHERE due_id = $<dueId>
        RETURNING *
      `;
      return db.oneOrNone(query, { dueId, status });
    },

    // Record payment
    async recordPayment(dueId, amount) {
      const query = `
        UPDATE dues 
        SET paid_amount = paid_amount + $<amount>,
            remaining_amount = remaining_amount - $<amount>,
            status = CASE 
              WHEN remaining_amount - $<amount> <= 0 THEN 'PAID'
              ELSE 'PARTIALLY_PAID'
            END,
            paid_at = CASE 
              WHEN remaining_amount - $<amount> <= 0 THEN NOW()
              ELSE paid_at
            END,
            updated_at = NOW()
        WHERE due_id = $<dueId>
        RETURNING *
      `;
      return db.oneOrNone(query, { dueId, amount });
    },

    // Get overdue dues
    async findOverdue({ page = 1, limit = 100 }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT d.*,
               s.shop_name, s.shop_id,
               u.user_id, u.username, u.email, u.phone
        FROM dues d
        JOIN shops s ON d.shop_id = s.shop_id
        JOIN users u ON d.user_id = u.user_id
        WHERE d.status IN ('ACTIVE', 'PARTIALLY_PAID')
        AND d.due_date < NOW()
        ORDER BY d.due_date ASC
        LIMIT $<limit> OFFSET $<offset>
      `;
      return db.manyOrNone(query, { limit, offset });
    },

    // Mark as overdue (batch)
    async markOverdue() {
      const query = `
        UPDATE dues 
        SET status = 'OVERDUE', updated_at = NOW()
        WHERE status IN ('ACTIVE', 'PARTIALLY_PAID')
        AND due_date < NOW()
        AND status != 'OVERDUE'
        RETURNING due_id, user_id, shop_id
      `;
      return db.manyOrNone(query);
    },

    // Get dues summary for user
    async getUserSummary(userId) {
      const query = `
        SELECT 
          COUNT(*) as total_dues,
          COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_dues,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_dues,
          COUNT(*) FILTER (WHERE status = 'PAID') as paid_dues,
          COALESCE(SUM(remaining_amount) FILTER (WHERE status IN ('ACTIVE', 'OVERDUE', 'PARTIALLY_PAID')), 0) as total_outstanding,
          COALESCE(SUM(original_amount), 0) as lifetime_due_amount,
          COALESCE(SUM(paid_amount), 0) as lifetime_paid_amount
        FROM dues
        WHERE user_id = $<userId>
      `;
      return db.one(query, { userId });
    },

    // Get dues summary for shop
    async getShopSummary(shopId) {
      const query = `
        SELECT 
          COUNT(*) as total_dues,
          COUNT(DISTINCT user_id) as total_customers,
          COUNT(*) FILTER (WHERE status = 'ACTIVE') as active_dues,
          COUNT(*) FILTER (WHERE status = 'OVERDUE') as overdue_dues,
          COALESCE(SUM(remaining_amount) FILTER (WHERE status IN ('ACTIVE', 'OVERDUE', 'PARTIALLY_PAID')), 0) as total_receivable,
          COALESCE(SUM(original_amount), 0) as total_due_given,
          COALESCE(SUM(paid_amount), 0) as total_collected
        FROM dues
        WHERE shop_id = $<shopId>
      `;
      return db.one(query, { shopId });
    },

    // Get upcoming dues (for reminders)
    async findUpcoming(daysBefore = 1) {
      const query = `
        SELECT d.*,
               s.shop_name, s.shop_id,
               u.user_id, u.username, u.email, u.phone,
               up.notification_due_reminder, up.notification_sms, up.notification_push
        FROM dues d
        JOIN shops s ON d.shop_id = s.shop_id
        JOIN users u ON d.user_id = u.user_id
        LEFT JOIN user_preferences up ON u.user_id = up.user_id
        WHERE d.status IN ('ACTIVE', 'PARTIALLY_PAID')
        AND d.due_date BETWEEN NOW() AND NOW() + INTERVAL '${daysBefore} days'
        ORDER BY d.due_date ASC
      `;
      return db.manyOrNone(query);
    },
  };
};
```

---

### src/db/repos/credit-scores.repo.js

```javascript
/**
 * SHOJOGI - Credit Scores Repository
 */

module.exports = (db, pgp) => {
  return {
    // Get or create credit score for user
    async getOrCreate(userId) {
      const query = `
        INSERT INTO credit_scores (user_id, current_score, credit_tier)
        VALUES ($<userId>, 500, 'FAIR')
        ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
        RETURNING *
      `;
      return db.one(query, { userId });
    },

    // Get credit score
    async findByUserId(userId) {
      const query = `SELECT * FROM credit_scores WHERE user_id = $<userId>`;
      return db.oneOrNone(query, { userId });
    },

    // Update score
    async updateScore(userId, newScore, tier, changeReason) {
      const query = `
        UPDATE credit_scores
        SET previous_score = current_score,
            current_score = $<newScore>,
            credit_tier = $<tier>,
            last_score_change = current_score - $<newScore>,
            score_change_reason = $<changeReason>,
            score_updated_at = NOW(),
            updated_at = NOW()
        WHERE user_id = $<userId>
        RETURNING *
      `;
      return db.oneOrNone(query, { userId, newScore, tier, changeReason });
    },

    // Record score event
    async recordEvent(data) {
      const query = `
        INSERT INTO credit_score_events (
          user_id, event_type, score_before, score_after,
          score_change, event_source, related_entity_type,
          related_entity_id, description
        ) VALUES (
          $<userId>, $<eventType>, $<scoreBefore>, $<scoreAfter>,
          $<scoreChange>, $<eventSource>, $<relatedEntityType>,
          $<relatedEntityId>, $<description>
        )
        RETURNING *
      `;
      return db.one(query, data);
    },

    // Get score history
    async getHistory(userId, { page = 1, limit = 20 }) {
      const offset = (page - 1) * limit;
      const query = `
        SELECT *
        FROM credit_score_events
        WHERE user_id = $<userId>
        ORDER BY created_at DESC
        LIMIT $<limit> OFFSET $<offset>
      `;
      return db.manyOrNone(query, { userId, limit, offset });
    },

    // Update payment statistics
    async updatePaymentStats(userId, isOnTime, paymentDays) {
      let query;
      if (isOnTime) {
        query = `
          UPDATE credit_scores
          SET total_dues_count = total_dues_count + 1,
              ontime_payment_count = ontime_payment_count + 1,
              average_payment_days = (
                (average_payment_days * total_dues_count + $<paymentDays>) / (total_dues_count + 1)
              ),
              updated_at = NOW()
          WHERE user_id = $<userId>
          RETURNING *
        `;
      } else {
        query = `
          UPDATE credit_scores
          SET total_dues_count = total_dues_count + 1,
              late_payment_count = late_payment_count + 1,
              average_payment_days = (
                (average_payment_days * total_dues_count + $<paymentDays>) / (total_dues_count + 1)
              ),
              updated_at = NOW()
          WHERE user_id = $<userId>
          RETURNING *
        `;
      }
      return db.oneOrNone(query, { userId, paymentDays });
    },

    // Increment default count
    async incrementDefault(userId) {
      const query = `
        UPDATE credit_scores
        SET default_count = default_count + 1,
            updated_at = NOW()
        WHERE user_id = $<userId>
        RETURNING *
      `;
      return db.oneOrNone(query, { userId });
    },

    // Update credit utilized
    async updateCreditUtilized(userId, amount, isIncrease = true) {
      const query = `
        UPDATE credit_scores
        SET total_credit_utilized = total_credit_utilized ${isIncrease ? '+' : '-'} $<amount>,
            updated_at = NOW()
        WHERE user_id = $<userId>
        RETURNING *
      `;
      return db.oneOrNone(query, { userId, amount: Math.abs(amount) });
    },

    // Get tier benefits
    async getTierBenefits(tier) {
      const query = `SELECT * FROM credit_tier_benefits WHERE tier_name = $<tier>`;
      return db.oneOrNone(query, { tier });
    },

    // Get all tier benefits
    async getAllTierBenefits() {
      const query = `SELECT * FROM credit_tier_benefits ORDER BY min_score ASC`;
      return db.manyOrNone(query);
    },

    // Get credit limit for user (based on tier)
    async getCreditLimit(userId) {
      const query = `
        SELECT cs.current_score, cs.credit_tier,
               ctb.max_due_limit, ctb.max_loan_amount,
               ctb.interest_rate_discount
        FROM credit_scores cs
        JOIN credit_tier_benefits ctb ON cs.credit_tier = ctb.tier_name
        WHERE cs.user_id = $<userId>
      `;
      return db.oneOrNone(query, { userId });
    },
  };
};
```

---

## Authentication System

### src/modules/auth/auth.service.js

```javascript
/**
 * SHOJOGI - Authentication Service
 * Handles multi-entity authentication (User, Shop, Bank, Admin)
 */

const jwt = require('jsonwebtoken');
const config = require('../../config');
const { db } = require('../../db');
const ApiError = require('../../utils/ApiError');
const cryptoUtils = require('../../utils/crypto');
const otpUtils = require('../../utils/otp');
const helpers = require('../../utils/helpers');
const logger = require('../../utils/logger');
const { cache, sessionStore } = require('../../config/cache');
const {
  ENTITY_TYPES,
  USER_STATUS,
  SHOP_STATUS,
  SECURITY,
  OTP_TYPES,
} = require('../../config/constants');

class AuthService {
  /**
   * Generate JWT tokens
   */
  generateTokens(payload) {
    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry,
      issuer: config.jwt.issuer,
    });

    const refreshToken = jwt.sign(
      { ...payload, type: 'refresh' },
      config.jwt.refreshSecret,
      {
        expiresIn: config.jwt.refreshExpiry,
        issuer: config.jwt.issuer,
      }
    );

    return { accessToken, refreshToken };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, config.jwt.accessSecret, {
        issuer: config.jwt.issuer,
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw ApiError.tokenExpired();
      }
      throw ApiError.invalidToken();
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret, {
        issuer: config.jwt.issuer,
      });
      if (decoded.type !== 'refresh') {
        throw ApiError.invalidToken();
      }
      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw ApiError.tokenExpired();
      }
      throw ApiError.invalidToken();
    }
  }

  /**
   * User Registration
   */
  async registerUser(data) {
    const {
      username, email, password, phone, firstName, lastName,
      gender, dateOfBirth, presentAddress, permanentAddress, nidNumber,
    } = data;

    // Check for existing user
    const [emailExists, phoneExists, usernameExists, nidExists] = await Promise.all([
      db.users.emailExists(email),
      db.users.phoneExists(phone),
      db.users.usernameExists(username),
      db.users.findByNid(nidNumber),
    ]);

    if (emailExists) throw ApiError.conflict('Email already registered');
    if (phoneExists) throw ApiError.conflict('Phone number already registered');
    if (usernameExists) throw ApiError.conflict('Username already taken');
    if (nidExists) throw ApiError.conflict('NID already registered');

    // Hash password
    const passwordHash = await cryptoUtils.hashPassword(password);

    // Generate QR code data
    const qrCode = helpers.generateId();

    // Create addresses first (transaction)
    const user = await db.tx(async (t) => {
      // Create present address
      const presentAddr = await t.one(`
        INSERT INTO addresses (entity_type, entity_id, division_id, district_id, thana_id, post_office_id, detailed_address)
        VALUES ('USER_PRESENT', 0, $<divisionId>, $<districtId>, $<thanaId>, $<postOfficeId>, $<detailedAddress>)
        RETURNING address_id
      `, presentAddress);

      // Create permanent address
      const permanentAddr = await t.one(`
        INSERT INTO addresses (entity_type, entity_id, division_id, district_id, thana_id, post_office_id, detailed_address)
        VALUES ('USER_PERMANENT', 0, $<divisionId>, $<districtId>, $<thanaId>, $<postOfficeId>, $<detailedAddress>)
        RETURNING address_id
      `, permanentAddress);

      // Create user
      const newUser = await t.one(`
        INSERT INTO users (
          username, email, password_hash, phone, first_name, last_name,
          gender, date_of_birth, present_address_id, permanent_address_id,
          nid_number, qr_code
        ) VALUES (
          $<username>, $<email>, $<passwordHash>, $<phone>, $<firstName>, $<lastName>,
          $<gender>, $<dateOfBirth>, $<presentAddressId>, $<permanentAddressId>,
          $<nidNumber>, $<qrCode>
        )
        RETURNING user_id, uuid, username, email, phone, first_name, last_name, created_at
      `, {
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        passwordHash,
        phone: helpers.formatPhone(phone),
        firstName,
        lastName,
        gender,
        dateOfBirth,
        presentAddressId: presentAddr.address_id,
        permanentAddressId: permanentAddr.address_id,
        nidNumber,
        qrCode,
      });

      // Update address entity_id
      await t.none(`UPDATE addresses SET entity_id = $1 WHERE address_id IN ($2, $3)`,
        [newUser.user_id, presentAddr.address_id, permanentAddr.address_id]);

      // Create default preferences
      await t.none(`INSERT INTO user_preferences (user_id) VALUES ($1)`, [newUser.user_id]);

      // Initialize credit score
      await t.none(`
        INSERT INTO credit_scores (user_id, current_score, credit_tier)
        VALUES ($1, $2, 'FAIR')
      `, [newUser.user_id, config.creditScore.default]);

      return newUser;
    });

    // Generate and send verification OTP
    await this.sendVerificationOtp(user.user_id, ENTITY_TYPES.USER, email, OTP_TYPES.EMAIL_VERIFY);

    logger.logAuth('REGISTER', user.user_id, ENTITY_TYPES.USER, true, null);

    return {
      user: helpers.omit(user, ['password_hash']),
      message: 'Registration successful. Please verify your email.',
    };
  }

  /**
   * User Login
   */
  async loginUser(email, password, ip, deviceInfo) {
    const user = await db.users.findByEmail(email);

    if (!user) {
      throw ApiError.invalidCredentials();
    }

    // Check if account is locked
    if (user.lockout_until && new Date(user.lockout_until) > new Date()) {
      const minutesLeft = Math.ceil((new Date(user.lockout_until) - new Date()) / 60000);
      throw ApiError.accountLocked(minutesLeft);
    }

    // Verify password
    const isValidPassword = await cryptoUtils.comparePassword(password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed attempts
      const { failed_login_attempts } = await db.users.incrementFailedAttempts(user.user_id);

      if (failed_login_attempts >= SECURITY.MAX_LOGIN_ATTEMPTS) {
        const lockoutUntil = helpers.addMinutes(new Date(), SECURITY.LOCKOUT_DURATION_MINUTES);
        await db.users.lockAccount(user.user_id, lockoutUntil);
        
        // Record security alert
        await this.recordSecurityAlert(user.user_id, ENTITY_TYPES.USER, 'ACCOUNT_LOCKED', ip);
        
        throw ApiError.accountLocked(SECURITY.LOCKOUT_DURATION_MINUTES);
      }

      logger.logAuth('LOGIN_FAILED', user.user_id, ENTITY_TYPES.USER, false, ip);
      throw ApiError.invalidCredentials();
    }

    // Check account status
    if (user.status === USER_STATUS.SUSPENDED) {
      throw ApiError.accountSuspended();
    }
    if (user.status === USER_STATUS.BANNED) {
      throw ApiError.forbidden('Account has been banned');
    }
    if (user.status === USER_STATUS.DEACTIVATED) {
      throw ApiError.forbidden('Account has been deactivated');
    }

    // Check email verification
    if (!user.email_verified) {
      throw ApiError.accountNotVerified();
    }

    // Update login info and reset failed attempts
    await db.users.updateLoginInfo(user.user_id, ip);

    // Generate tokens
    const tokenPayload = {
      id: user.user_id,
      uuid: user.uuid,
      entityType: ENTITY_TYPES.USER,
      email: user.email,
    };

    const tokens = this.generateTokens(tokenPayload);

    // Create session
    const sessionId = helpers.generateSessionId();
    await this.createSession(sessionId, user.user_id, ENTITY_TYPES.USER, ip, deviceInfo, tokens.refreshToken);

    logger.logAuth('LOGIN', user.user_id, ENTITY_TYPES.USER, true, ip);

    // Get credit score
    const creditScore = await db.creditScores.findByUserId(user.user_id);

    return {
      user: {
        id: user.user_id,
        uuid: user.uuid,
        username: user.username,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        profilePhoto: user.profile_photo,
        creditScore: creditScore?.current_score || config.creditScore.default,
        creditTier: creditScore?.credit_tier || 'FAIR',
      },
      tokens,
      sessionId,
    };
  }

  /**
   * Shop Login
   */
  async loginShop(email, password, ip, deviceInfo) {
    const shop = await db.shops.findByEmail(email);

    if (!shop) {
      throw ApiError.invalidCredentials();
    }

    // Check if account is locked
    if (shop.lockout_until && new Date(shop.lockout_until) > new Date()) {
      const minutesLeft = Math.ceil((new Date(shop.lockout_until) - new Date()) / 60000);
      throw ApiError.accountLocked(minutesLeft);
    }

    // Verify password
    const isValidPassword = await cryptoUtils.comparePassword(password, shop.password_hash);

    if (!isValidPassword) {
      await db.tx(async (t) => {
        const result = await t.one(`
          UPDATE shops 
          SET failed_login_attempts = failed_login_attempts + 1
          WHERE shop_id = $1
          RETURNING failed_login_attempts
        `, [shop.shop_id]);

        if (result.failed_login_attempts >= SECURITY.MAX_LOGIN_ATTEMPTS) {
          const lockoutUntil = helpers.addMinutes(new Date(), SECURITY.LOCKOUT_DURATION_MINUTES);
          await t.none(`UPDATE shops SET lockout_until = $1 WHERE shop_id = $2`, [lockoutUntil, shop.shop_id]);
        }
      });

      throw ApiError.invalidCredentials();
    }

    // Check shop status
    if (shop.status !== SHOP_STATUS.APPROVED) {
      const statusMessages = {
        [SHOP_STATUS.SUBMITTED]: 'Shop registration is pending email verification',
        [SHOP_STATUS.EMAIL_VERIFIED]: 'Shop is pending approval',
        [SHOP_STATUS.PENDING]: 'Shop is under review',
        [SHOP_STATUS.REJECTED]: `Shop registration was rejected: ${shop.rejection_reason}`,
        [SHOP_STATUS.SUSPENDED]: 'Shop has been suspended',
        [SHOP_STATUS.CLOSED]: 'Shop has been closed',
      };
      throw ApiError.forbidden(statusMessages[shop.status] || 'Shop is not active');
    }

    // Update login info
    await db.tx(async (t) => {
      await t.none(`
        UPDATE shops 
        SET last_login = NOW(), 
            last_login_ip = $1,
            failed_login_attempts = 0,
            lockout_until = NULL
        WHERE shop_id = $2
      `, [ip, shop.shop_id]);
    });

    // Generate tokens
    const tokenPayload = {
      id: shop.shop_id,
      uuid: shop.uuid,
      entityType: ENTITY_TYPES.SHOP,
      email: shop.shop_email,
      shopCode: shop.shop_code,
    };

    const tokens = this.generateTokens(tokenPayload);

    // Create session
    const sessionId = helpers.generateSessionId();
    await this.createShopSession(sessionId, shop.shop_id, ip, deviceInfo, tokens.refreshToken);

    logger.logAuth('LOGIN', shop.shop_id, ENTITY_TYPES.SHOP, true, ip);

    return {
      shop: {
        id: shop.shop_id,
        uuid: shop.uuid,
        shopCode: shop.shop_code,
        shopName: shop.shop_name,
        email: shop.shop_email,
        phone: shop.shop_phone,
        logo: shop.shop_logo,
        status: shop.status,
      },
      tokens,
      sessionId,
    };
  }

  /**
   * Refresh tokens
   */
  async refreshTokens(refreshToken, entityType) {
    const decoded = this.verifyRefreshToken(refreshToken);

    // Verify entity still exists and is active
    let entity;
    if (entityType === ENTITY_TYPES.USER) {
      entity = await db.users.findById(decoded.id);
      if (!entity || entity.status !== USER_STATUS.ACTIVE) {
        throw ApiError.unauthorized('Account is not active');
      }
    } else if (entityType === ENTITY_TYPES.SHOP) {
      entity = await db.shops.findById(decoded.id);
      if (!entity || entity.status !== SHOP_STATUS.APPROVED) {
        throw ApiError.unauthorized('Shop is not active');
      }
    }

    // Generate new tokens
    const tokenPayload = {
      id: decoded.id,
      uuid: decoded.uuid,
      entityType: decoded.entityType,
      email: decoded.email,
    };

    return this.generateTokens(tokenPayload);
  }

  /**
   * Logout
   */
  async logout(sessionId, entityType, entityId) {
    if (entityType === ENTITY_TYPES.USER) {
      await db.none(`UPDATE user_sessions SET is_active = FALSE WHERE session_id = $1`, [sessionId]);
    } else if (entityType === ENTITY_TYPES.SHOP) {
      await db.none(`UPDATE shop_sessions SET is_active = FALSE WHERE session_id = $1`, [sessionId]);
    }

    await sessionStore.deleteSession(sessionId);
    logger.logAuth('LOGOUT', entityId, entityType, true, null);

    return { message: 'Logged out successfully' };
  }

  /**
   * Send verification OTP
   */
  async sendVerificationOtp(entityId, entityType, destination, otpType) {
    // Check cooldown
    const lastOtp = await db.oneOrNone(`
      SELECT created_at FROM otp_verifications
      WHERE entity_type = $1 AND entity_id = $2 AND otp_type = $3
      ORDER BY created_at DESC LIMIT 1
    `, [entityType, entityId, otpType]);

    if (lastOtp) {
      const cooldownRemaining = otpUtils.getCooldownRemaining(lastOtp.created_at);
      if (cooldownRemaining > 0) {
        throw ApiError.tooManyRequests(`Please wait ${cooldownRemaining} seconds before requesting a new OTP`);
      }
    }

    // Generate OTP
    const otp = otpUtils.generate();
    const expiresAt = otpUtils.getExpiry();

    // Store OTP
    await db.none(`
      INSERT INTO otp_verifications (entity_type, entity_id, otp_code, otp_type, sent_to, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [entityType, entityId, otp, otpType, destination, expiresAt]);

    // Send OTP via email
    // await emailService.sendOTP(destination, otp);

    logger.info(`OTP sent to ${helpers.maskEmail(destination)}`, { entityType, entityId, otpType });

    return { message: 'OTP sent successfully', expiresIn: 600 };
  }

  /**
   * Verify OTP
   */
  async verifyOtp(entityId, entityType, otp, otpType) {
    const otpRecord = await db.oneOrNone(`
      SELECT * FROM otp_verifications
      WHERE entity_type = $1 AND entity_id = $2 AND otp_type = $3
      AND is_used = FALSE
      ORDER BY created_at DESC LIMIT 1
    `, [entityType, entityId, otpType]);

    if (!otpRecord) {
      throw ApiError.badRequest('No OTP found. Please request a new one.');
    }

    if (otpUtils.isExpired(otpRecord.expires_at)) {
      throw ApiError.badRequest('OTP has expired. Please request a new one.');
    }

    if (otpRecord.attempts >= 3) {
      throw ApiError.tooManyRequests('Too many failed attempts. Please request a new OTP.');
    }

    if (otpRecord.otp_code !== otp) {
      // Increment attempts
      await db.none(`UPDATE otp_verifications SET attempts = attempts + 1 WHERE otp_id = $1`, [otpRecord.otp_id]);
      throw ApiError.badRequest('Invalid OTP');
    }

    // Mark as used
    await db.none(`UPDATE otp_verifications SET is_used = TRUE WHERE otp_id = $1`, [otpRecord.otp_id]);

    // Perform verification action
    if (otpType === OTP_TYPES.EMAIL_VERIFY) {
      if (entityType === ENTITY_TYPES.USER) {
        await db.users.verifyEmail(entityId);
      } else if (entityType === ENTITY_TYPES.SHOP) {
        await db.none(`UPDATE shops SET email_verified = TRUE, status = 'PENDING' WHERE shop_id = $1`, [entityId]);
      }
    } else if (otpType === OTP_TYPES.PHONE_VERIFY) {
      if (entityType === ENTITY_TYPES.USER) {
        await db.users.verifyPhone(entityId);
      }
    }

    return { message: 'Verification successful', verified: true };
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email, entityType) {
    let entity;
    if (entityType === ENTITY_TYPES.USER) {
      entity = await db.users.findByEmail(email);
    } else if (entityType === ENTITY_TYPES.SHOP) {
      entity = await db.shops.findByEmail(email);
    }

    // Always return success to prevent email enumeration
    if (!entity) {
      return { message: 'If the email exists, you will receive a password reset link.' };
    }

    // Generate reset token
    const token = cryptoUtils.generateUrlSafeToken();
    const hashedToken = cryptoUtils.hashToken(token);
    const expiresAt = helpers.addHours(new Date(), 1);

    // Store token
    await db.none(`
      INSERT INTO password_resets (entity_type, entity_id, token, expires_at)
      VALUES ($1, $2, $3, $4)
    `, [entityType, entity.user_id || entity.shop_id, hashedToken, expiresAt]);

    // Send email (queue job)
    const resetLink = `${config.app.frontendUrl}/reset-password?token=${token}&type=${entityType.toLowerCase()}`;
    // await emailQueue.add('sendPasswordReset', { email, resetLink });

    logger.info('Password reset requested', { entityType, email: helpers.maskEmail(email) });

    return { message: 'If the email exists, you will receive a password reset link.' };
  }

  /**
   * Reset password
   */
  async resetPassword(token, newPassword, entityType) {
    const hashedToken = cryptoUtils.hashToken(token);

    const resetRecord = await db.oneOrNone(`
      SELECT * FROM password_resets
      WHERE token = $1 AND entity_type = $2 AND is_used = FALSE
    `, [hashedToken, entityType]);

    if (!resetRecord) {
      throw ApiError.badRequest('Invalid or expired reset token');
    }

    if (helpers.isExpired(resetRecord.expires_at)) {
      throw ApiError.badRequest('Reset token has expired');
    }

    // Hash new password
    const passwordHash = await cryptoUtils.hashPassword(newPassword);

    // Update password and mark token as used
    await db.tx(async (t) => {
      if (entityType === ENTITY_TYPES.USER) {
        await t.none(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE user_id = $2`,
          [passwordHash, resetRecord.entity_id]);
      } else if (entityType === ENTITY_TYPES.SHOP) {
        await t.none(`UPDATE shops SET password_hash = $1, updated_at = NOW() WHERE shop_id = $2`,
          [passwordHash, resetRecord.entity_id]);
      }

      await t.none(`UPDATE password_resets SET is_used = TRUE WHERE reset_id = $1`, [resetRecord.reset_id]);

      // Invalidate all sessions
      if (entityType === ENTITY_TYPES.USER) {
        await t.none(`UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1`, [resetRecord.entity_id]);
      }
    });

    logger.logAuth('PASSWORD_RESET', resetRecord.entity_id, entityType, true, null);

    return { message: 'Password reset successful. Please login with your new password.' };
  }

  /**
   * Change password (authenticated)
   */
  async changePassword(entityId, entityType, currentPassword, newPassword) {
    let entity;
    if (entityType === ENTITY_TYPES.USER) {
      entity = await db.users.findById(entityId);
    } else if (entityType === ENTITY_TYPES.SHOP) {
      entity = await db.shops.findById(entityId);
    }

    if (!entity) {
      throw ApiError.notFound('Account not found');
    }

    // Verify current password
    const isValid = await cryptoUtils.comparePassword(currentPassword, entity.password_hash);
    if (!isValid) {
      throw ApiError.badRequest('Current password is incorrect');
    }

    // Hash new password
    const passwordHash = await cryptoUtils.hashPassword(newPassword);

    // Update password
    if (entityType === ENTITY_TYPES.USER) {
      await db.users.updatePassword(entityId, passwordHash);
    } else if (entityType === ENTITY_TYPES.SHOP) {
      await db.none(`UPDATE shops SET password_hash = $1, updated_at = NOW() WHERE shop_id = $2`,
        [passwordHash, entityId]);
    }

    logger.logAuth('PASSWORD_CHANGE', entityId, entityType, true, null);

    return { message: 'Password changed successfully' };
  }

  /**
   * Create user session
   */
  async createSession(sessionId, userId, entityType, ip, deviceInfo, refreshToken) {
    const expiresAt = helpers.addDays(new Date(), 7);

    await db.none(`
      INSERT INTO user_sessions (session_id, user_id, ip_address, device_info, user_agent, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [sessionId, userId, ip, JSON.stringify(deviceInfo), deviceInfo?.userAgent, expiresAt]);

    await sessionStore.setSession(sessionId, {
      userId,
      entityType,
      refreshToken: cryptoUtils.hashToken(refreshToken),
      createdAt: new Date().toISOString(),
    }, 7 * 24 * 60 * 60);
  }

  /**
   * Create shop session
   */
  async createShopSession(sessionId, shopId, ip, deviceInfo, refreshToken) {
    const expiresAt = helpers.addDays(new Date(), 7);

    await db.none(`
      INSERT INTO shop_sessions (session_id, shop_id, ip_address, device_info, user_agent, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [sessionId, shopId, ip, JSON.stringify(deviceInfo), deviceInfo?.userAgent, expiresAt]);

    await sessionStore.setSession(sessionId, {
      shopId,
      entityType: ENTITY_TYPES.SHOP,
      refreshToken: cryptoUtils.hashToken(refreshToken),
      createdAt: new Date().toISOString(),
    }, 7 * 24 * 60 * 60);
  }

  /**
   * Record security alert
   */
  async recordSecurityAlert(entityId, entityType, alertType, ip) {
    await db.none(`
      INSERT INTO security_alerts (entity_type, entity_id, alert_type, ip_address, severity)
      VALUES ($1, $2, $3, $4, 'HIGH')
    `, [entityType, entityId, alertType, ip]);
  }
}

module.exports = new AuthService();
```

---

### src/modules/auth/auth.controller.js

```javascript
/**
 * SHOJOGI - Authentication Controller
 */

const authService = require('./auth.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');
const helpers = require('../../utils/helpers');
const { ENTITY_TYPES, OTP_TYPES } = require('../../config/constants');

const authController = {
  /**
   * User Registration
   * POST /api/v1/auth/user/register
   */
  registerUser: asyncHandler(async (req, res) => {
    const result = await authService.registerUser(req.body);
    ApiResponse.created(res, result.message, result.user);
  }),

  /**
   * User Login
   * POST /api/v1/auth/user/login
   */
  loginUser: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const ip = helpers.getClientIP(req);
    const deviceInfo = {
      userAgent: req.get('user-agent'),
      platform: req.body.platform,
      deviceId: req.body.deviceId,
    };

    const result = await authService.loginUser(email, password, ip, deviceInfo);

    // Set refresh token in HTTP-only cookie
    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    ApiResponse.loginSuccess(res, { user: result.user, sessionId: result.sessionId }, {
      accessToken: result.tokens.accessToken,
      expiresIn: '15m',
    });
  }),

  /**
   * Shop Login
   * POST /api/v1/auth/shop/login
   */
  loginShop: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const ip = helpers.getClientIP(req);
    const deviceInfo = {
      userAgent: req.get('user-agent'),
      platform: req.body.platform,
    };

    const result = await authService.loginShop(email, password, ip, deviceInfo);

    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    ApiResponse.loginSuccess(res, { shop: result.shop, sessionId: result.sessionId }, {
      accessToken: result.tokens.accessToken,
      expiresIn: '15m',
    });
  }),

  /**
   * Refresh Token
   * POST /api/v1/auth/refresh
   */
  refreshToken: asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    const entityType = req.body.entityType || ENTITY_TYPES.USER;

    const tokens = await authService.refreshTokens(refreshToken, entityType);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    ApiResponse.tokenRefreshed(res, {
      accessToken: tokens.accessToken,
      expiresIn: '15m',
    });
  }),

  /**
   * Logout
   * POST /api/v1/auth/logout
   */
  logout: asyncHandler(async (req, res) => {
    const { sessionId, id, entityType } = req.user;
    
    await authService.logout(sessionId, entityType, id);

    res.clearCookie('refreshToken');
    ApiResponse.logoutSuccess(res);
  }),

  /**
   * Verify Email OTP
   * POST /api/v1/auth/verify-email
   */
  verifyEmail: asyncHandler(async (req, res) => {
    const { entityId, entityType, otp } = req.body;
    
    const result = await authService.verifyOtp(entityId, entityType, otp, OTP_TYPES.EMAIL_VERIFY);
    ApiResponse.success(res, result.message, { verified: result.verified });
  }),

  /**
   * Resend Verification OTP
   * POST /api/v1/auth/resend-otp
   */
  resendOtp: asyncHandler(async (req, res) => {
    const { entityId, entityType, destination, otpType } = req.body;
    
    const result = await authService.sendVerificationOtp(entityId, entityType, destination, otpType);
    ApiResponse.success(res, result.message, { expiresIn: result.expiresIn });
  }),

  /**
   * Request Password Reset
   * POST /api/v1/auth/forgot-password
   */
  forgotPassword: asyncHandler(async (req, res) => {
    const { email, entityType } = req.body;
    
    const result = await authService.requestPasswordReset(email, entityType || ENTITY_TYPES.USER);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Reset Password
   * POST /api/v1/auth/reset-password
   */
  resetPassword: asyncHandler(async (req, res) => {
    const { token, password, entityType } = req.body;
    
    const result = await authService.resetPassword(token, password, entityType || ENTITY_TYPES.USER);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Change Password (Authenticated)
   * POST /api/v1/auth/change-password
   */
  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const { id, entityType } = req.user;
    
    const result = await authService.changePassword(id, entityType, currentPassword, newPassword);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Get Current User/Shop Profile
   * GET /api/v1/auth/me
   */
  getMe: asyncHandler(async (req, res) => {
    const { id, entityType } = req.user;

    let profile;
    if (entityType === ENTITY_TYPES.USER) {
      profile = await require('../../db').db.users.getFullProfile(id);
    } else if (entityType === ENTITY_TYPES.SHOP) {
      profile = await require('../../db').db.shops.findById(id);
    }

    if (!profile) {
      return ApiResponse.notFound(res, 'Profile not found');
    }

    ApiResponse.success(res, 'Profile retrieved', helpers.omit(profile, ['password_hash']));
  }),
};

module.exports = authController;
```

---

### src/modules/auth/auth.routes.js

```javascript
/**
 * SHOJOGI - Authentication Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const authValidation = require('./auth.validation');
const validate = require('../../middleware/validate.middleware');
const auth = require('../../middleware/auth.middleware');
const rateLimiter = require('../../middleware/rateLimiter.middleware');

// Rate limiters
const authLimiter = rateLimiter.createLimiter(15, 60); // 15 requests per minute
const otpLimiter = rateLimiter.createLimiter(5, 60);   // 5 requests per minute

// Public routes
router.post(
  '/user/register',
  authLimiter,
  validate(authValidation.registerUser),
  authController.registerUser
);

router.post(
  '/user/login',
  authLimiter,
  validate(authValidation.login),
  authController.loginUser
);

router.post(
  '/shop/login',
  authLimiter,
  validate(authValidation.login),
  authController.loginShop
);

router.post(
  '/refresh',
  authLimiter,
  authController.refreshToken
);

router.post(
  '/verify-email',
  otpLimiter,
  validate(authValidation.verifyOtp),
  authController.verifyEmail
);

router.post(
  '/resend-otp',
  otpLimiter,
  validate(authValidation.resendOtp),
  authController.resendOtp
);

router.post(
  '/forgot-password',
  authLimiter,
  validate(authValidation.forgotPassword),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  authLimiter,
  validate(authValidation.resetPassword),
  authController.resetPassword
);

// Protected routes
router.post('/logout', auth(), authController.logout);

router.post(
  '/change-password',
  auth(),
  validate(authValidation.changePassword),
  authController.changePassword
);

router.get('/me', auth(), authController.getMe);

module.exports = router;
```

---

### src/modules/auth/auth.validation.js

```javascript
/**
 * SHOJOGI - Authentication Validation Schemas
 */

const Joi = require('joi');
const { ENTITY_TYPES, GENDER, OTP_TYPES } = require('../../config/constants');

const password = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  .messages({
    'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number and one special character',
  });

const phone = Joi.string()
  .pattern(/^(\+880|880|0)?1[3-9]\d{8}$/)
  .messages({
    'string.pattern.base': 'Please enter a valid Bangladesh phone number',
  });

const nid = Joi.string()
  .pattern(/^\d{10}$|^\d{13}$|^\d{17}$/)
  .messages({
    'string.pattern.base': 'NID must be 10, 13, or 17 digits',
  });

const addressSchema = Joi.object({
  divisionId: Joi.number().integer().positive().required(),
  districtId: Joi.number().integer().positive().required(),
  thanaId: Joi.number().integer().positive().required(),
  postOfficeId: Joi.number().integer().positive().allow(null),
  detailedAddress: Joi.string().min(10).max(500).required(),
});

module.exports = {
  registerUser: {
    body: Joi.object({
      username: Joi.string()
        .alphanum()
        .min(3)
        .max(30)
        .required()
        .messages({
          'string.alphanum': 'Username can only contain letters and numbers',
        }),
      email: Joi.string().email().required(),
      password: password.required(),
      phone: phone.required(),
      firstName: Joi.string().min(2).max(50).required(),
      lastName: Joi.string().min(2).max(50).required(),
      gender: Joi.string().valid(...Object.values(GENDER)).required(),
      dateOfBirth: Joi.date().max('now').required(),
      presentAddress: addressSchema.required(),
      permanentAddress: addressSchema.required(),
      nidNumber: nid.required(),
    }),
  },

  login: {
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
      platform: Joi.string().valid('web', 'android', 'ios').default('web'),
      deviceId: Joi.string().max(255),
    }),
  },

  verifyOtp: {
    body: Joi.object({
      entityId: Joi.number().integer().positive().required(),
      entityType: Joi.string().valid(...Object.values(ENTITY_TYPES)).required(),
      otp: Joi.string().length(6).pattern(/^\d+$/).required(),
    }),
  },

  resendOtp: {
    body: Joi.object({
      entityId: Joi.number().integer().positive().required(),
      entityType: Joi.string().valid(...Object.values(ENTITY_TYPES)).required(),
      destination: Joi.string().required(),
      otpType: Joi.string().valid(...Object.values(OTP_TYPES)).required(),
    }),
  },

  forgotPassword: {
    body: Joi.object({
      email: Joi.string().email().required(),
      entityType: Joi.string().valid(ENTITY_TYPES.USER, ENTITY_TYPES.SHOP).default(ENTITY_TYPES.USER),
    }),
  },

  resetPassword: {
    body: Joi.object({
      token: Joi.string().required(),
      password: password.required(),
      entityType: Joi.string().valid(ENTITY_TYPES.USER, ENTITY_TYPES.SHOP).default(ENTITY_TYPES.USER),
    }),
  },

  changePassword: {
    body: Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: password.required(),
    }),
  },
};
```

---

## Middleware & Security

### src/middleware/auth.middleware.js

```javascript
/**
 * SHOJOGI - Authentication Middleware
 * JWT token verification and user attachment
 */

const authService = require('../modules/auth/auth.service');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');
const { ENTITY_TYPES } = require('../config/constants');

/**
 * Protect routes - verify JWT token
 * @param {Array} allowedEntityTypes - Entity types allowed to access route
 */
const auth = (allowedEntityTypes = null) => {
  return asyncHandler(async (req, res, next) => {
    // Get token from header
    const authHeader = req.headers.authorization;
    let token;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      throw ApiError.unauthorized('Access token required');
    }

    // Verify token
    const decoded = authService.verifyAccessToken(token);

    // Check if entity type is allowed
    if (allowedEntityTypes && !allowedEntityTypes.includes(decoded.entityType)) {
      throw ApiError.forbidden('You do not have permission to access this resource');
    }

    // Attach user/entity to request
    req.user = {
      id: decoded.id,
      uuid: decoded.uuid,
      entityType: decoded.entityType,
      email: decoded.email,
      sessionId: req.headers['x-session-id'],
    };

    next();
  });
};

/**
 * Optional auth - attach user if token exists
 */
const optionalAuth = () => {
  return asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    let token;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = authService.verifyAccessToken(token);
        req.user = {
          id: decoded.id,
          uuid: decoded.uuid,
          entityType: decoded.entityType,
          email: decoded.email,
        };
      } catch (error) {
        // Ignore invalid token for optional auth
        req.user = null;
      }
    } else {
      req.user = null;
    }

    next();
  });
};

/**
 * User only auth
 */
const userAuth = () => auth([ENTITY_TYPES.USER]);

/**
 * Shop only auth
 */
const shopAuth = () => auth([ENTITY_TYPES.SHOP]);

/**
 * Bank only auth
 */
const bankAuth = () => auth([ENTITY_TYPES.BANK]);

/**
 * Admin only auth
 */
const adminAuth = () => auth([ENTITY_TYPES.ADMIN]);

/**
 * Shop or Staff auth
 */
const shopOrStaffAuth = () => auth([ENTITY_TYPES.SHOP, ENTITY_TYPES.SHOP_STAFF]);

module.exports = auth;
module.exports.auth = auth;
module.exports.optionalAuth = optionalAuth;
module.exports.userAuth = userAuth;
module.exports.shopAuth = shopAuth;
module.exports.bankAuth = bankAuth;
module.exports.adminAuth = adminAuth;
module.exports.shopOrStaffAuth = shopOrStaffAuth;
```

---

### src/middleware/role.middleware.js

```javascript
/**
 * SHOJOGI - Role-Based Access Control Middleware
 */

const ApiError = require('../utils/ApiError');
const { db } = require('../db');
const { ENTITY_TYPES, ADMIN_ROLES, SHOP_STAFF_ROLES } = require('../config/constants');

/**
 * Check if admin has required role
 */
const requireAdminRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (req.user.entityType !== ENTITY_TYPES.ADMIN) {
        throw ApiError.forbidden('Admin access required');
      }

      const admin = await db.oneOrNone(
        'SELECT role, permissions FROM admins WHERE admin_id = $1 AND status = $2',
        [req.user.id, 'ACTIVE']
      );

      if (!admin) {
        throw ApiError.forbidden('Admin account not found or inactive');
      }

      // Super admin has all permissions
      if (admin.role === ADMIN_ROLES.SUPER_ADMIN) {
        req.user.role = admin.role;
        req.user.permissions = admin.permissions;
        return next();
      }

      if (!allowedRoles.includes(admin.role)) {
        throw ApiError.forbidden('Insufficient role permissions');
      }

      req.user.role = admin.role;
      req.user.permissions = admin.permissions;
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if admin has specific permission
 */
const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      if (!req.user.permissions) {
        throw ApiError.forbidden('Permissions not loaded');
      }

      // Super admin has all permissions
      if (req.user.role === ADMIN_ROLES.SUPER_ADMIN) {
        return next();
      }

      const permissions = req.user.permissions;
      
      if (!permissions[permission]) {
        throw ApiError.forbidden(`Missing permission: ${permission}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check shop staff permissions
 */
const requireShopStaffPermission = (permission) => {
  return async (req, res, next) => {
    try {
      // Shop owner has all permissions
      if (req.user.entityType === ENTITY_TYPES.SHOP) {
        return next();
      }

      if (req.user.entityType !== ENTITY_TYPES.SHOP_STAFF) {
        throw ApiError.forbidden('Shop access required');
      }

      const staff = await db.oneOrNone(
        'SELECT * FROM shop_staff WHERE staff_id = $1 AND status = $2',
        [req.user.id, 'ACTIVE']
      );

      if (!staff) {
        throw ApiError.forbidden('Staff account not found or inactive');
      }

      // Check specific permission
      const permissionMap = {
        create_due: staff.can_create_due,
        receive_payment: staff.can_receive_payment,
        view_reports: staff.can_view_reports,
        manage_inventory: staff.can_manage_inventory,
      };

      if (permission && !permissionMap[permission]) {
        throw ApiError.forbidden(`Missing permission: ${permission}`);
      }

      req.user.staffRole = staff.role;
      req.user.shopId = staff.shop_id;
      req.user.maxDueAmount = staff.max_due_amount;
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Verify shop ownership
 */
const verifyShopOwnership = () => {
  return async (req, res, next) => {
    try {
      const shopId = req.params.shopId || req.body.shopId;
      
      if (!shopId) {
        throw ApiError.badRequest('Shop ID required');
      }

      if (req.user.entityType === ENTITY_TYPES.SHOP && req.user.id == shopId) {
        return next();
      }

      if (req.user.entityType === ENTITY_TYPES.SHOP_STAFF && req.user.shopId == shopId) {
        return next();
      }

      throw ApiError.forbidden('You do not have access to this shop');
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  requireAdminRole,
  requirePermission,
  requireShopStaffPermission,
  verifyShopOwnership,
};
```

---

### src/middleware/validate.middleware.js

```javascript
/**
 * SHOJOGI - Request Validation Middleware
 * Using Joi for schema validation
 */

const Joi = require('joi');
const ApiError = require('../utils/ApiError');

const validate = (schema) => {
  return (req, res, next) => {
    const validSchema = {};
    const validKeys = ['params', 'query', 'body'];

    validKeys.forEach((key) => {
      if (schema[key]) {
        validSchema[key] = schema[key];
      }
    });

    const validationOptions = {
      abortEarly: false, // Return all errors
      allowUnknown: true, // Ignore unknown keys
      stripUnknown: true, // Remove unknown keys
    };

    const { value, error } = Joi.compile(validSchema)
      .prefs({ errors: { label: 'key' } })
      .validate(
        {
          params: req.params,
          query: req.query,
          body: req.body,
        },
        validationOptions
      );

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));

      return next(ApiError.validation(errors));
    }

    // Replace request data with validated data
    Object.assign(req, value);
    next();
  };
};

module.exports = validate;
```

---

### src/middleware/rateLimiter.middleware.js

```javascript
/**
 * SHOJOGI - Rate Limiting Middleware
 * Using express-rate-limit (in-memory store)
 */

const rateLimit = require('express-rate-limit');
const config = require('../config');
const helpers = require('../utils/helpers');

/**
 * Create rate limiter with custom options
 */
const createLimiter = (maxRequests, windowMinutes = 15) => {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
      code: 'TOO_MANY_REQUESTS',
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      return helpers.getClientIP(req);
    },
    skip: (req) => {
      // Skip rate limiting in development
      return config.app.isDevelopment && process.env.SKIP_RATE_LIMIT === 'true';
    },
  });
};

/**
 * Default API rate limiter
 */
const apiLimiter = createLimiter(
  config.security.rateLimitMaxRequests,
  config.security.rateLimitWindowMs / 60000
);

/**
 * Strict rate limiter for sensitive endpoints
 */
const strictLimiter = createLimiter(5, 15); // 5 requests per 15 minutes

/**
 * Auth rate limiter
 */
const authLimiter = createLimiter(10, 15); // 10 requests per 15 minutes

/**
 * OTP rate limiter - very strict
 */
const otpLimiter = createLimiter(3, 5); // 3 requests per 5 minutes

/**
 * Password reset limiter
 */
const passwordResetLimiter = createLimiter(3, 60); // 3 requests per hour

module.exports = {
  createLimiter,
  apiLimiter,
  strictLimiter,
  authLimiter,
  otpLimiter,
  passwordResetLimiter,
};
```

---

### src/middleware/error.middleware.js

```javascript
/**
 * SHOJOGI - Global Error Handler Middleware
 */

const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const config = require('../config');

/**
 * Convert non-ApiError errors
 */
const errorConverter = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal server error';
    error = new ApiError(statusCode, message, [], err.stack);
    error.isOperational = false;
  }

  next(error);
};

/**
 * Handle errors and send response
 */
const errorHandler = (err, req, res, next) => {
  const { statusCode = 500, message, errors = [], code, stack } = err;

  // Log error
  if (statusCode >= 500) {
    logger.logError(err, req);
  } else if (config.app.isDevelopment) {
    logger.warn(`${statusCode} - ${message}`, {
      path: req.path,
      method: req.method,
    });
  }

  const response = {
    success: false,
    message,
    code: code || getErrorCode(statusCode),
    ...(errors.length > 0 && { errors }),
    ...(config.app.isDevelopment && { stack }),
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(response);
};

/**
 * Get error code from status
 */
const getErrorCode = (statusCode) => {
  const codes = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'VALIDATION_ERROR',
    429: 'TOO_MANY_REQUESTS',
    500: 'INTERNAL_ERROR',
    503: 'SERVICE_UNAVAILABLE',
  };
  return codes[statusCode] || 'ERROR';
};

/**
 * Handle 404 Not Found
 */
const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.originalUrl}`));
};

module.exports = {
  errorConverter,
  errorHandler,
  notFound,
};
```

---

### src/middleware/security.middleware.js

```javascript
/**
 * SHOJOGI - Security Middleware
 */

const helmet = require('helmet');
const cors = require('cors');
const hpp = require('hpp');
const config = require('../config');

/**
 * Helmet security headers
 */
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

/**
 * CORS configuration
 */
const corsConfig = cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      config.app.frontendUrl,
      'http://localhost:3000',
      'http://localhost:5173',
    ];

    // Allow requests with no origin (mobile apps, Postman)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (config.app.isDevelopment) {
      callback(null, true); // Allow all in development
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Session-Id',
    'X-Device-Id',
  ],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  maxAge: 86400, // 24 hours
});

/**
 * HTTP Parameter Pollution protection
 */
const hppConfig = hpp({
  whitelist: ['sort', 'filter', 'page', 'limit'],
});

/**
 * XSS Clean (simple implementation)
 */
const xssClean = (req, res, next) => {
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  next();
};

const sanitizeObject = (obj) => {
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  if (obj && typeof obj === 'object') {
    const sanitized = {};
    for (const key in obj) {
      sanitized[key] = sanitizeObject(obj[key]);
    }
    return sanitized;
  }
  return obj;
};

const sanitizeString = (str) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

module.exports = {
  helmetConfig,
  corsConfig,
  hppConfig,
  xssClean,
};
```

---

### src/middleware/upload.middleware.js

```javascript
/**
 * SHOJOGI - File Upload Middleware
 */

const multer = require('multer');
const path = require('path');
const { nanoid } = require('nanoid');
const config = require('../config');
const ApiError = require('../utils/ApiError');
const { FILE_LIMITS } = require('../config/constants');

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = config.upload.path;
    
    // Organize uploads by type
    if (file.fieldname.includes('nid')) {
      uploadPath = path.join(uploadPath, 'documents', 'nid');
    } else if (file.fieldname.includes('profile')) {
      uploadPath = path.join(uploadPath, 'profiles');
    } else if (file.fieldname.includes('shop')) {
      uploadPath = path.join(uploadPath, 'shops');
    } else if (file.fieldname.includes('product')) {
      uploadPath = path.join(uploadPath, 'products');
    } else {
      uploadPath = path.join(uploadPath, 'misc');
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueId = nanoid(16);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueId}${ext}`);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [...FILE_LIMITS.ALLOWED_IMAGE_TYPES, ...FILE_LIMITS.ALLOWED_DOC_TYPES];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, `File type ${file.mimetype} is not allowed`), false);
  }
};

// Image filter (only images)
const imageFilter = (req, file, cb) => {
  if (FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only image files are allowed'), false);
  }
};

// Create multer instances
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 5,
  },
});

const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: FILE_LIMITS.IMAGE_MAX_SIZE,
    files: 5,
  },
});

// Memory storage for image processing
const uploadToMemory = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: {
    fileSize: FILE_LIMITS.IMAGE_MAX_SIZE,
    files: 5,
  },
});

// Specific upload configurations
const uploadNID = uploadImage.fields([
  { name: 'nidFront', maxCount: 1 },
  { name: 'nidBack', maxCount: 1 },
]);

const uploadProfilePhoto = uploadImage.single('profilePhoto');

const uploadShopDocuments = upload.fields([
  { name: 'tinCertificate', maxCount: 1 },
  { name: 'tradeLicense', maxCount: 1 },
  { name: 'shopPhoto', maxCount: 1 },
  { name: 'ownerNid', maxCount: 1 },
]);

const uploadProductImages = uploadImage.array('images', 5);

// Error handler for multer
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(ApiError.badRequest('File size exceeds limit'));
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return next(ApiError.badRequest('Too many files'));
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(ApiError.badRequest('Unexpected file field'));
    }
    return next(ApiError.badRequest(err.message));
  }
  next(err);
};

module.exports = {
  upload,
  uploadImage,
  uploadToMemory,
  uploadNID,
  uploadProfilePhoto,
  uploadShopDocuments,
  uploadProductImages,
  handleUploadError,
};
```

---

### src/middleware/audit.middleware.js

```javascript
/**
 * SHOJOGI - Audit Logging Middleware
 */

const { db } = require('../db');
const helpers = require('../utils/helpers');

/**
 * Log audit trail for sensitive operations
 */
const auditLog = (action, entityType) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override json to capture response
    res.json = (body) => {
      // Log after response is sent
      setImmediate(async () => {
        try {
          await db.audit.create({
            adminId: req.user?.entityType === 'ADMIN' ? req.user.id : null,
            userId: req.user?.entityType === 'USER' ? req.user.id : null,
            shopId: req.user?.entityType === 'SHOP' ? req.user.id : null,
            action,
            entityType,
            entityId: req.params.id || body?.data?.id,
            previousData: req.body._previousData || null,
            newData: helpers.omit(req.body, ['password', 'currentPassword', '_previousData']),
            ipAddress: helpers.getClientIP(req),
            userAgent: req.get('user-agent'),
            success: res.statusCode < 400,
          });
        } catch (error) {
          // Don't fail the request if audit logging fails
          console.error('Audit log failed:', error.message);
        }
      });

      return originalJson(body);
    };

    next();
  };
};

/**
 * Pre-load entity data for audit comparison
 */
const preloadForAudit = (entityType, getEntity) => {
  return async (req, res, next) => {
    try {
      const entityId = req.params.id;
      if (entityId) {
        const previousData = await getEntity(entityId);
        if (previousData) {
          req.body._previousData = helpers.omit(previousData, ['password_hash']);
        }
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  auditLog,
  preloadForAudit,
};
```

---

## Core API Routes

### src/modules/users/users.service.js

```javascript
/**
 * SHOJOGI - Users Service
 */

const { db } = require('../../db');
const ApiError = require('../../utils/ApiError');
const helpers = require('../../utils/helpers');
const Pagination = require('../../utils/pagination');

class UsersService {
  /**
   * Get user profile
   */
  async getProfile(userId) {
    const user = await db.users.getFullProfile(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return helpers.omit(user, ['password_hash']);
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, data) {
    const allowedFields = ['first_name', 'last_name', 'profile_photo'];
    const updateData = helpers.pick(data, allowedFields);

    const updated = await db.users.update(userId, updateData);
    if (!updated) {
      throw ApiError.notFound('User not found');
    }

    return helpers.omit(updated, ['password_hash']);
  }

  /**
   * Get user's credit score details
   */
  async getCreditScore(userId) {
    const [score, history, tierBenefits] = await Promise.all([
      db.creditScores.findByUserId(userId),
      db.creditScores.getHistory(userId, { page: 1, limit: 10 }),
      db.creditScores.getAllTierBenefits(),
    ]);

    if (!score) {
      // Initialize credit score if not exists
      await db.creditScores.getOrCreate(userId);
      return this.getCreditScore(userId);
    }

    const currentTierBenefits = tierBenefits.find(t => t.tier_name === score.credit_tier);

    return {
      currentScore: score.current_score,
      tier: score.credit_tier,
      previousScore: score.previous_score,
      lastChange: score.last_score_change,
      statistics: {
        totalDues: score.total_dues_count,
        ontimePayments: score.ontime_payment_count,
        latePayments: score.late_payment_count,
        defaults: score.default_count,
        averagePaymentDays: score.average_payment_days,
        totalCreditUtilized: score.total_credit_utilized,
      },
      benefits: currentTierBenefits,
      recentHistory: history,
      allTiers: tierBenefits,
    };
  }

  /**
   * Get user's dues
   */
  async getDues(userId, options) {
    return db.dues.findByUser(userId, options);
  }

  /**
   * Get user's due summary
   */
  async getDueSummary(userId) {
    return db.dues.getUserSummary(userId);
  }

  /**
   * Get user's saved shops
   */
  async getSavedShops(userId, { page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    
    const [shops, countResult] = await Promise.all([
      db.manyOrNone(`
        SELECT ss.*, s.shop_name, s.shop_code, s.uuid as shop_uuid, 
               s.shop_logo, s.shop_phone, st.type_name as shop_type
        FROM saved_shops ss
        JOIN shops s ON ss.shop_id = s.shop_id
        LEFT JOIN shop_types st ON s.shop_type_id = st.type_id
        WHERE ss.user_id = $1 AND s.status = 'APPROVED'
        ORDER BY ss.is_favorite DESC, ss.created_at DESC
        LIMIT $2 OFFSET $3
      `, [userId, limit, offset]),
      db.one('SELECT COUNT(*) as count FROM saved_shops WHERE user_id = $1', [userId]),
    ]);

    return {
      data: shops,
      total: parseInt(countResult.count, 10),
      page,
      limit,
    };
  }

  /**
   * Save a shop
   */
  async saveShop(userId, shopId, nickname = null) {
    const shop = await db.shops.findById(shopId);
    if (!shop || shop.status !== 'APPROVED') {
      throw ApiError.notFound('Shop not found');
    }

    await db.none(`
      INSERT INTO saved_shops (user_id, shop_id, nickname)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, shop_id) DO UPDATE SET nickname = $3
    `, [userId, shopId, nickname]);

    return { message: 'Shop saved successfully' };
  }

  /**
   * Remove saved shop
   */
  async removeSavedShop(userId, shopId) {
    await db.none('DELETE FROM saved_shops WHERE user_id = $1 AND shop_id = $2', [userId, shopId]);
    return { message: 'Shop removed from saved' };
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId) {
    const prefs = await db.users.getPreferences(userId);
    if (!prefs) {
      await db.users.upsertPreferences(userId, {});
      return db.users.getPreferences(userId);
    }
    return prefs;
  }

  /**
   * Update preferences
   */
  async updatePreferences(userId, data) {
    return db.users.updatePreferences(userId, data);
  }

  /**
   * Get user's bank accounts
   */
  async getBankAccounts(userId) {
    return db.manyOrNone(`
      SELECT * FROM user_bank_accounts 
      WHERE user_id = $1 AND is_active = TRUE
      ORDER BY is_primary DESC, created_at DESC
    `, [userId]);
  }

  /**
   * Add bank account
   */
  async addBankAccount(userId, data) {
    const { accountType, accountHolderName, accountNumber, bankName, branchName, routingNumber } = data;

    // Check if account already exists
    const existing = await db.oneOrNone(`
      SELECT * FROM user_bank_accounts 
      WHERE user_id = $1 AND account_type = $2 AND account_number = $3
    `, [userId, accountType, accountNumber]);

    if (existing) {
      throw ApiError.conflict('Account already added');
    }

    // If this is the first account or marked as primary, update others
    const isPrimary = data.isPrimary || false;
    if (isPrimary) {
      await db.none(`
        UPDATE user_bank_accounts SET is_primary = FALSE WHERE user_id = $1
      `, [userId]);
    }

    const account = await db.one(`
      INSERT INTO user_bank_accounts (
        user_id, account_type, account_holder_name, account_number,
        bank_name, branch_name, routing_number, is_primary
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [userId, accountType, accountHolderName, accountNumber, bankName, branchName, routingNumber, isPrimary]);

    return account;
  }

  /**
   * Get user's devices
   */
  async getDevices(userId) {
    return db.manyOrNone(`
      SELECT device_id, device_name, device_type, device_os, browser,
             is_trusted, last_active_at, is_active, created_at
      FROM user_devices
      WHERE user_id = $1
      ORDER BY last_active_at DESC NULLS LAST
    `, [userId]);
  }

  /**
   * Get user's active sessions
   */
  async getSessions(userId) {
    return db.manyOrNone(`
      SELECT session_id, device_info, ip_address, user_agent,
             is_active, created_at, last_activity
      FROM user_sessions
      WHERE user_id = $1 AND is_active = TRUE
      ORDER BY last_activity DESC
    `, [userId]);
  }

  /**
   * Terminate session
   */
  async terminateSession(userId, sessionId) {
    await db.none(`
      UPDATE user_sessions SET is_active = FALSE 
      WHERE user_id = $1 AND session_id = $2
    `, [userId, sessionId]);
    return { message: 'Session terminated' };
  }

  /**
   * Terminate all sessions except current
   */
  async terminateAllSessions(userId, currentSessionId) {
    await db.none(`
      UPDATE user_sessions SET is_active = FALSE 
      WHERE user_id = $1 AND session_id != $2
    `, [userId, currentSessionId]);
    return { message: 'All other sessions terminated' };
  }

  /**
   * Deactivate account
   */
  async deactivateAccount(userId, reason = null) {
    await db.tx(async (t) => {
      await t.none(`
        UPDATE users SET status = 'DEACTIVATED', updated_at = NOW()
        WHERE user_id = $1
      `, [userId]);

      await t.none(`
        UPDATE user_sessions SET is_active = FALSE WHERE user_id = $1
      `, [userId]);

      // Log deactivation
      await t.none(`
        INSERT INTO admin_audit_logs (entity_type, entity_id, action, details)
        VALUES ('USER', $1, 'ACCOUNT_DEACTIVATED', $2)
      `, [userId, JSON.stringify({ reason, self_deactivated: true })]);
    });

    return { message: 'Account deactivated successfully' };
  }
}

module.exports = new UsersService();
```

---

### src/modules/users/users.controller.js

```javascript
/**
 * SHOJOGI - Users Controller
 */

const usersService = require('./users.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');

const usersController = {
  /**
   * Get current user profile
   * GET /api/v1/users/profile
   */
  getProfile: asyncHandler(async (req, res) => {
    const profile = await usersService.getProfile(req.user.id);
    ApiResponse.success(res, 'Profile retrieved', profile);
  }),

  /**
   * Update profile
   * PATCH /api/v1/users/profile
   */
  updateProfile: asyncHandler(async (req, res) => {
    const updated = await usersService.updateProfile(req.user.id, req.body);
    ApiResponse.updated(res, 'Profile updated', updated);
  }),

  /**
   * Get credit score
   * GET /api/v1/users/credit-score
   */
  getCreditScore: asyncHandler(async (req, res) => {
    const score = await usersService.getCreditScore(req.user.id);
    ApiResponse.success(res, 'Credit score retrieved', score);
  }),

  /**
   * Get dues list
   * GET /api/v1/users/dues
   */
  getDues: asyncHandler(async (req, res) => {
    const { page, limit, status, shopId } = req.query;
    const result = await usersService.getDues(req.user.id, { page, limit, status, shopId });
    ApiResponse.paginated(res, 'Dues retrieved', result.data, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }),

  /**
   * Get due summary
   * GET /api/v1/users/dues/summary
   */
  getDueSummary: asyncHandler(async (req, res) => {
    const summary = await usersService.getDueSummary(req.user.id);
    ApiResponse.success(res, 'Due summary retrieved', summary);
  }),

  /**
   * Get saved shops
   * GET /api/v1/users/saved-shops
   */
  getSavedShops: asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await usersService.getSavedShops(req.user.id, { page, limit });
    ApiResponse.paginated(res, 'Saved shops retrieved', result.data, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }),

  /**
   * Save a shop
   * POST /api/v1/users/saved-shops
   */
  saveShop: asyncHandler(async (req, res) => {
    const { shopId, nickname } = req.body;
    const result = await usersService.saveShop(req.user.id, shopId, nickname);
    ApiResponse.created(res, result.message);
  }),

  /**
   * Remove saved shop
   * DELETE /api/v1/users/saved-shops/:shopId
   */
  removeSavedShop: asyncHandler(async (req, res) => {
    const result = await usersService.removeSavedShop(req.user.id, req.params.shopId);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Get preferences
   * GET /api/v1/users/preferences
   */
  getPreferences: asyncHandler(async (req, res) => {
    const prefs = await usersService.getPreferences(req.user.id);
    ApiResponse.success(res, 'Preferences retrieved', prefs);
  }),

  /**
   * Update preferences
   * PATCH /api/v1/users/preferences
   */
  updatePreferences: asyncHandler(async (req, res) => {
    const updated = await usersService.updatePreferences(req.user.id, req.body);
    ApiResponse.updated(res, 'Preferences updated', updated);
  }),

  /**
   * Get bank accounts
   * GET /api/v1/users/bank-accounts
   */
  getBankAccounts: asyncHandler(async (req, res) => {
    const accounts = await usersService.getBankAccounts(req.user.id);
    ApiResponse.success(res, 'Bank accounts retrieved', accounts);
  }),

  /**
   * Add bank account
   * POST /api/v1/users/bank-accounts
   */
  addBankAccount: asyncHandler(async (req, res) => {
    const account = await usersService.addBankAccount(req.user.id, req.body);
    ApiResponse.created(res, 'Bank account added', account);
  }),

  /**
   * Get devices
   * GET /api/v1/users/devices
   */
  getDevices: asyncHandler(async (req, res) => {
    const devices = await usersService.getDevices(req.user.id);
    ApiResponse.success(res, 'Devices retrieved', devices);
  }),

  /**
   * Get active sessions
   * GET /api/v1/users/sessions
   */
  getSessions: asyncHandler(async (req, res) => {
    const sessions = await usersService.getSessions(req.user.id);
    ApiResponse.success(res, 'Sessions retrieved', sessions);
  }),

  /**
   * Terminate session
   * DELETE /api/v1/users/sessions/:sessionId
   */
  terminateSession: asyncHandler(async (req, res) => {
    const result = await usersService.terminateSession(req.user.id, req.params.sessionId);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Terminate all sessions
   * DELETE /api/v1/users/sessions
   */
  terminateAllSessions: asyncHandler(async (req, res) => {
    const result = await usersService.terminateAllSessions(req.user.id, req.user.sessionId);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Deactivate account
   * POST /api/v1/users/deactivate
   */
  deactivateAccount: asyncHandler(async (req, res) => {
    const result = await usersService.deactivateAccount(req.user.id, req.body.reason);
    ApiResponse.success(res, result.message);
  }),
};

module.exports = usersController;
```

---

### src/modules/users/users.routes.js

```javascript
/**
 * SHOJOGI - Users Routes
 */

const express = require('express');
const router = express.Router();
const usersController = require('./users.controller');
const { userAuth } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { uploadProfilePhoto, handleUploadError } = require('../../middleware/upload.middleware');

// All routes require user authentication
router.use(userAuth());

// Profile
router.get('/profile', usersController.getProfile);
router.patch('/profile', usersController.updateProfile);

// Profile photo upload
router.post('/profile/photo', uploadProfilePhoto, handleUploadError, usersController.updateProfile);

// Credit Score
router.get('/credit-score', usersController.getCreditScore);

// Dues
router.get('/dues', usersController.getDues);
router.get('/dues/summary', usersController.getDueSummary);

// Saved Shops
router.get('/saved-shops', usersController.getSavedShops);
router.post('/saved-shops', usersController.saveShop);
router.delete('/saved-shops/:shopId', usersController.removeSavedShop);

// Preferences
router.get('/preferences', usersController.getPreferences);
router.patch('/preferences', usersController.updatePreferences);

// Bank Accounts
router.get('/bank-accounts', usersController.getBankAccounts);
router.post('/bank-accounts', usersController.addBankAccount);

// Devices & Sessions
router.get('/devices', usersController.getDevices);
router.get('/sessions', usersController.getSessions);
router.delete('/sessions/:sessionId', usersController.terminateSession);
router.delete('/sessions', usersController.terminateAllSessions);

// Account Management
router.post('/deactivate', usersController.deactivateAccount);

module.exports = router;
```

---

### src/modules/dues/dues.service.js

```javascript
/**
 * SHOJOGI - Dues Service
 * Core business logic for due management
 */

const { db } = require('../../db');
const ApiError = require('../../utils/ApiError');
const helpers = require('../../utils/helpers');
const { DUE_STATUS } = require('../../config/constants');
const creditScoreService = require('../credit-score/credit-score.service');

class DuesService {
  /**
   * Create a new due
   */
  async createDue(shopId, data, createdBy = null) {
    const { userId, amount, dueDays, description } = data;

    // Verify user exists and is active
    const user = await db.users.findById(userId);
    if (!user || user.status !== 'ACTIVE') {
      throw ApiError.notFound('User not found or inactive');
    }

    // Get shop settings
    const shopSettings = await db.shops.getSettings(shopId);

    // Check user's credit score
    const creditScore = await db.creditScores.findByUserId(userId);
    if (creditScore && creditScore.current_score < (shopSettings?.min_credit_score_required || 400)) {
      throw ApiError.lowCreditScore(shopSettings?.min_credit_score_required || 400);
    }

    // Check if amount exceeds shop's max due amount
    if (shopSettings?.max_due_amount && amount > shopSettings.max_due_amount) {
      throw ApiError.badRequest(`Amount exceeds maximum due limit of ${helpers.formatMoney(shopSettings.max_due_amount)}`);
    }

    // Check user's existing dues with this shop
    const customerRelation = await db.oneOrNone(`
      SELECT * FROM shop_customers WHERE shop_id = $1 AND user_id = $2
    `, [shopId, userId]);

    if (customerRelation?.is_blocked) {
      throw ApiError.forbidden('Customer is blocked by this shop');
    }

    // Check credit limit
    const creditLimit = await db.creditScores.getCreditLimit(userId);
    const existingDues = await db.dues.getUserSummary(userId);
    
    if (creditLimit && existingDues.total_outstanding + amount > creditLimit.max_due_limit) {
      throw ApiError.insufficientCredit();
    }

    // Calculate due date
    const dueDate = helpers.calculateDueDate(dueDays || shopSettings?.default_due_days || 7);

    // Create due
    const due = await db.tx(async (t) => {
      const newDue = await t.one(`
        INSERT INTO dues (
          shop_id, user_id, original_amount, remaining_amount,
          due_date, description, created_by_staff_id
        ) VALUES ($1, $2, $3, $3, $4, $5, $6)
        RETURNING *
      `, [shopId, userId, amount, dueDate, description, createdBy]);

      // Create or update customer relationship
      await t.none(`
        INSERT INTO shop_customers (shop_id, user_id, total_due_given, current_due_balance, transaction_count, last_transaction_date)
        VALUES ($1, $2, $3, $3, 1, NOW())
        ON CONFLICT (shop_id, user_id) DO UPDATE SET
          total_due_given = shop_customers.total_due_given + $3,
          current_due_balance = shop_customers.current_due_balance + $3,
          transaction_count = shop_customers.transaction_count + 1,
          last_transaction_date = NOW(),
          updated_at = NOW()
      `, [shopId, userId, amount]);

      // Update credit utilized
      await db.creditScores.updateCreditUtilized(userId, amount, true);

      return newDue;
    });

    // Queue notifications
    // await notificationQueue.add('dueCreated', { dueId: due.due_id, userId, shopId });

    return due;
  }

  /**
   * Get due by ID
   */
  async getDueById(dueId, requesterType, requesterId) {
    const due = await db.dues.findById(dueId);
    
    if (!due) {
      throw ApiError.notFound('Due not found');
    }

    // Authorization check
    if (requesterType === 'USER' && due.user_id !== requesterId) {
      throw ApiError.forbidden('Not authorized to view this due');
    }
    if (requesterType === 'SHOP' && due.shop_id !== requesterId) {
      throw ApiError.forbidden('Not authorized to view this due');
    }

    return due;
  }

  /**
   * Cancel a due
   */
  async cancelDue(dueId, shopId, reason) {
    const due = await db.dues.findById(dueId);

    if (!due) {
      throw ApiError.notFound('Due not found');
    }

    if (due.shop_id !== shopId) {
      throw ApiError.forbidden('Not authorized');
    }

    if (due.status === DUE_STATUS.PAID) {
      throw ApiError.badRequest('Cannot cancel a paid due');
    }

    if (due.paid_amount > 0) {
      throw ApiError.badRequest('Cannot cancel due with partial payments');
    }

    await db.tx(async (t) => {
      await t.none(`
        UPDATE dues SET status = 'CANCELLED', updated_at = NOW()
        WHERE due_id = $1
      `, [dueId]);

      // Update customer balance
      await t.none(`
        UPDATE shop_customers 
        SET current_due_balance = current_due_balance - $1,
            updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3
      `, [due.remaining_amount, shopId, due.user_id]);

      // Update credit utilized
      await db.creditScores.updateCreditUtilized(due.user_id, due.remaining_amount, false);
    });

    return { message: 'Due cancelled successfully' };
  }

  /**
   * Get overdue dues for processing
   */
  async processOverdueDues() {
    const overdueDues = await db.dues.markOverdue();
    
    // Update credit scores for overdue users
    for (const due of overdueDues) {
      await creditScoreService.recordPaymentEvent(
        due.user_id,
        'PAYMENT_LATE',
        due.due_id,
        'DUE'
      );
    }

    return { processed: overdueDues.length };
  }

  /**
   * Get upcoming dues for reminders
   */
  async getUpcomingDues(daysBefore = 1) {
    return db.dues.findUpcoming(daysBefore);
  }

  /**
   * Get shop dues analytics
   */
  async getShopDueAnalytics(shopId, startDate, endDate) {
    const analytics = await db.shops.getAnalytics(shopId, startDate, endDate);
    
    // Get daily breakdown
    const dailyBreakdown = await db.manyOrNone(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as due_count,
        SUM(original_amount) as total_amount
      FROM dues
      WHERE shop_id = $1
      AND created_at >= $2 AND created_at < $3
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `, [shopId, startDate, endDate]);

    return {
      summary: analytics,
      dailyBreakdown,
    };
  }
}

module.exports = new DuesService();
```

---

### src/modules/dues/dues.controller.js

```javascript
/**
 * SHOJOGI - Dues Controller
 */

const duesService = require('./dues.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');
const { ENTITY_TYPES } = require('../../config/constants');

const duesController = {
  /**
   * Create a new due (Shop only)
   * POST /api/v1/dues
   */
  createDue: asyncHandler(async (req, res) => {
    const due = await duesService.createDue(
      req.user.id,
      req.body,
      req.user.entityType === ENTITY_TYPES.SHOP_STAFF ? req.user.id : null
    );
    ApiResponse.created(res, 'Due created successfully', due);
  }),

  /**
   * Get due by ID
   * GET /api/v1/dues/:id
   */
  getDue: asyncHandler(async (req, res) => {
    const due = await duesService.getDueById(
      req.params.id,
      req.user.entityType,
      req.user.id
    );
    ApiResponse.success(res, 'Due retrieved', due);
  }),

  /**
   * Cancel a due (Shop only)
   * POST /api/v1/dues/:id/cancel
   */
  cancelDue: asyncHandler(async (req, res) => {
    const result = await duesService.cancelDue(
      req.params.id,
      req.user.id,
      req.body.reason
    );
    ApiResponse.success(res, result.message);
  }),

  /**
   * Get shop dues
   * GET /api/v1/dues/shop
   */
  getShopDues: asyncHandler(async (req, res) => {
    const { page, limit, status, userId, search } = req.query;
    const result = await require('../../db').db.dues.findByShop(req.user.id, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      status,
      userId,
      search,
    });
    ApiResponse.paginated(res, 'Shop dues retrieved', result.data, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }),

  /**
   * Get shop due summary
   * GET /api/v1/dues/shop/summary
   */
  getShopDueSummary: asyncHandler(async (req, res) => {
    const summary = await require('../../db').db.dues.getShopSummary(req.user.id);
    ApiResponse.success(res, 'Shop due summary retrieved', summary);
  }),

  /**
   * Get shop due analytics
   * GET /api/v1/dues/shop/analytics
   */
  getShopDueAnalytics: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const analytics = await duesService.getShopDueAnalytics(req.user.id, start, end);
    ApiResponse.success(res, 'Analytics retrieved', analytics);
  }),
};

module.exports = duesController;
```

---

### src/modules/dues/dues.routes.js

```javascript
/**
 * SHOJOGI - Dues Routes
 */

const express = require('express');
const router = express.Router();
const duesController = require('./dues.controller');
const auth = require('../../middleware/auth.middleware');
const { shopAuth, shopOrStaffAuth, userAuth } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const duesValidation = require('./dues.validation');
const { ENTITY_TYPES } = require('../../config/constants');

// Shop routes - create and manage dues
router.post('/',
  shopOrStaffAuth(),
  validate(duesValidation.createDue),
  duesController.createDue
);

router.get('/shop',
  shopOrStaffAuth(),
  duesController.getShopDues
);

router.get('/shop/summary',
  shopOrStaffAuth(),
  duesController.getShopDueSummary
);

router.get('/shop/analytics',
  shopAuth(),
  duesController.getShopDueAnalytics
);

// Common routes
router.get('/:id',
  auth([ENTITY_TYPES.USER, ENTITY_TYPES.SHOP, ENTITY_TYPES.SHOP_STAFF]),
  duesController.getDue
);

router.post('/:id/cancel',
  shopOrStaffAuth(),
  validate(duesValidation.cancelDue),
  duesController.cancelDue
);

module.exports = router;
```

---

### src/modules/dues/dues.validation.js

```javascript
/**
 * SHOJOGI - Dues Validation
 */

const Joi = require('joi');

module.exports = {
  createDue: {
    body: Joi.object({
      userId: Joi.number().integer().positive().required(),
      amount: Joi.number().positive().max(100000).required()
        .messages({ 'number.max': 'Due amount cannot exceed ৳100,000' }),
      dueDays: Joi.number().integer().min(1).max(30).default(7),
      description: Joi.string().max(500).allow('', null),
    }),
  },

  cancelDue: {
    params: Joi.object({
      id: Joi.number().integer().positive().required(),
    }),
    body: Joi.object({
      reason: Joi.string().max(500).required(),
    }),
  },
};
```

---

### src/modules/shops/shops.service.js

```javascript
/**
 * SHOJOGI - Shops Service
 */

const { db } = require('../../db');
const ApiError = require('../../utils/ApiError');
const helpers = require('../../utils/helpers');
const { SHOP_STATUS, STAFF_ROLES } = require('../../config/constants');

class ShopsService {
  /**
   * Get shop profile
   */
  async getProfile(shopId) {
    const [shop, settings] = await Promise.all([
      db.shops.findById(shopId),
      db.shops.getSettings(shopId),
    ]);

    if (!shop) {
      throw ApiError.notFound('Shop not found');
    }

    return { ...shop, settings };
  }

  /**
   * Update shop profile
   */
  async updateProfile(shopId, data) {
    const allowedFields = [
      'shop_name', 'shop_description', 'shop_logo', 'shop_banner',
      'shop_phone', 'shop_email', 'shop_address', 'latitude', 'longitude'
    ];
    const updateData = helpers.pick(data, allowedFields);

    const updated = await db.shops.update(shopId, updateData);
    if (!updated) {
      throw ApiError.notFound('Shop not found');
    }

    return updated;
  }

  /**
   * Update shop settings
   */
  async updateSettings(shopId, data) {
    const allowedSettings = [
      'default_due_days', 'max_due_amount', 'min_credit_score_required',
      'late_fee_percentage', 'allow_partial_payment', 'auto_reminder_enabled',
      'reminder_before_days', 'notification_preferences'
    ];
    const settingsData = helpers.pick(data, allowedSettings);

    await db.shops.upsertSettings(shopId, settingsData);
    return db.shops.getSettings(shopId);
  }

  /**
   * Get shop customers
   */
  async getCustomers(shopId, options) {
    const { page = 1, limit = 20, search, status, sortBy } = options;
    const offset = (page - 1) * limit;

    let query = `
      SELECT sc.*, u.first_name, u.last_name, u.phone, u.profile_photo,
             cs.current_score, cs.credit_tier
      FROM shop_customers sc
      JOIN users u ON sc.user_id = u.user_id
      LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
      WHERE sc.shop_id = $1
    `;
    const params = [shopId];
    let paramIndex = 2;

    if (search) {
      query += ` AND (u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex} OR u.phone ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (status === 'blocked') {
      query += ` AND sc.is_blocked = TRUE`;
    } else if (status === 'active') {
      query += ` AND sc.is_blocked = FALSE`;
    }

    // Sorting
    const sortOptions = {
      'recent': 'sc.last_transaction_date DESC NULLS LAST',
      'highest_balance': 'sc.current_due_balance DESC',
      'name': 'u.first_name ASC',
      'transactions': 'sc.transaction_count DESC',
    };
    query += ` ORDER BY ${sortOptions[sortBy] || sortOptions['recent']}`;
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const [customers, countResult] = await Promise.all([
      db.manyOrNone(query, params),
      db.one(`
        SELECT COUNT(*) as count 
        FROM shop_customers sc
        WHERE shop_id = $1 ${status === 'blocked' ? 'AND is_blocked = TRUE' : status === 'active' ? 'AND is_blocked = FALSE' : ''}
      `, [shopId]),
    ]);

    return {
      data: customers,
      total: parseInt(countResult.count, 10),
      page,
      limit,
    };
  }

  /**
   * Get single customer details
   */
  async getCustomerDetails(shopId, customerId) {
    const customer = await db.oneOrNone(`
      SELECT sc.*, u.first_name, u.last_name, u.phone, u.profile_photo,
             cs.current_score, cs.credit_tier
      FROM shop_customers sc
      JOIN users u ON sc.user_id = u.user_id
      LEFT JOIN credit_scores cs ON u.user_id = cs.user_id
      WHERE sc.shop_id = $1 AND sc.customer_id = $2
    `, [shopId, customerId]);

    if (!customer) {
      throw ApiError.notFound('Customer not found');
    }

    // Get customer's dues with this shop
    const dues = await db.dues.findByShopAndUser(shopId, customer.user_id, {
      page: 1,
      limit: 10,
    });

    return { customer, recentDues: dues };
  }

  /**
   * Block customer
   */
  async blockCustomer(shopId, customerId, reason) {
    const result = await db.result(`
      UPDATE shop_customers 
      SET is_blocked = TRUE, blocked_reason = $3, blocked_at = NOW()
      WHERE shop_id = $1 AND customer_id = $2
    `, [shopId, customerId, reason]);

    if (result.rowCount === 0) {
      throw ApiError.notFound('Customer not found');
    }

    return { message: 'Customer blocked' };
  }

  /**
   * Unblock customer
   */
  async unblockCustomer(shopId, customerId) {
    const result = await db.result(`
      UPDATE shop_customers 
      SET is_blocked = FALSE, blocked_reason = NULL, blocked_at = NULL
      WHERE shop_id = $1 AND customer_id = $2
    `, [shopId, customerId]);

    if (result.rowCount === 0) {
      throw ApiError.notFound('Customer not found');
    }

    return { message: 'Customer unblocked' };
  }

  /**
   * Get staff members
   */
  async getStaff(shopId) {
    return db.manyOrNone(`
      SELECT ss.*, sm.role_name as role
      FROM shop_staff ss
      LEFT JOIN shop_staff_roles sm ON ss.role_id = sm.role_id
      WHERE ss.shop_id = $1
      ORDER BY ss.created_at DESC
    `, [shopId]);
  }

  /**
   * Add staff member
   */
  async addStaff(shopId, data) {
    const { name, phone, email, password, roleId, permissions } = data;

    // Check if staff with this phone/email exists
    const existing = await db.oneOrNone(`
      SELECT * FROM shop_staff WHERE shop_id = $1 AND (phone = $2 OR email = $3)
    `, [shopId, phone, email]);

    if (existing) {
      throw ApiError.conflict('Staff with this phone or email already exists');
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 12);

    const staff = await db.one(`
      INSERT INTO shop_staff (shop_id, name, phone, email, password_hash, role_id, permissions)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [shopId, name, phone, email, passwordHash, roleId, JSON.stringify(permissions || [])]);

    return helpers.omit(staff, ['password_hash']);
  }

  /**
   * Update staff
   */
  async updateStaff(shopId, staffId, data) {
    const allowedFields = ['name', 'phone', 'email', 'role_id', 'permissions', 'is_active'];
    const updateData = helpers.pick(data, allowedFields);

    if (Object.keys(updateData).length === 0) {
      throw ApiError.badRequest('No valid fields to update');
    }

    const setClauses = [];
    const params = [shopId, staffId];
    let paramIndex = 3;

    for (const [key, value] of Object.entries(updateData)) {
      setClauses.push(`${key} = $${paramIndex}`);
      params.push(key === 'permissions' ? JSON.stringify(value) : value);
      paramIndex++;
    }

    const staff = await db.oneOrNone(`
      UPDATE shop_staff 
      SET ${setClauses.join(', ')}, updated_at = NOW()
      WHERE shop_id = $1 AND staff_id = $2
      RETURNING *
    `, params);

    if (!staff) {
      throw ApiError.notFound('Staff not found');
    }

    return helpers.omit(staff, ['password_hash']);
  }

  /**
   * Remove staff
   */
  async removeStaff(shopId, staffId) {
    const result = await db.result(`
      DELETE FROM shop_staff WHERE shop_id = $1 AND staff_id = $2
    `, [shopId, staffId]);

    if (result.rowCount === 0) {
      throw ApiError.notFound('Staff not found');
    }

    return { message: 'Staff removed' };
  }

  /**
   * Get shop operating hours
   */
  async getOperatingHours(shopId) {
    return db.manyOrNone(`
      SELECT * FROM shop_operating_hours 
      WHERE shop_id = $1 
      ORDER BY day_of_week
    `, [shopId]);
  }

  /**
   * Update operating hours
   */
  async updateOperatingHours(shopId, hours) {
    await db.tx(async (t) => {
      // Delete existing hours
      await t.none('DELETE FROM shop_operating_hours WHERE shop_id = $1', [shopId]);

      // Insert new hours
      for (const hour of hours) {
        await t.none(`
          INSERT INTO shop_operating_hours (shop_id, day_of_week, open_time, close_time, is_closed)
          VALUES ($1, $2, $3, $4, $5)
        `, [shopId, hour.dayOfWeek, hour.openTime, hour.closeTime, hour.isClosed || false]);
      }
    });

    return this.getOperatingHours(shopId);
  }

  /**
   * Get shop analytics dashboard
   */
  async getDashboard(shopId) {
    const [
      todayStats,
      monthStats,
      recentDues,
      recentPayments,
      topCustomers,
    ] = await Promise.all([
      // Today's stats
      db.one(`
        SELECT 
          COALESCE(SUM(original_amount), 0) as total_dues,
          COUNT(*) as due_count
        FROM dues
        WHERE shop_id = $1 AND DATE(created_at) = CURRENT_DATE
      `, [shopId]),

      // Monthly stats
      db.one(`
        SELECT 
          COALESCE(SUM(original_amount), 0) as total_dues,
          COALESCE(SUM(paid_amount), 0) as total_collected,
          COUNT(*) as due_count,
          COUNT(CASE WHEN status = 'PAID' THEN 1 END) as paid_count,
          COUNT(CASE WHEN status = 'OVERDUE' THEN 1 END) as overdue_count
        FROM dues
        WHERE shop_id = $1 
        AND created_at >= DATE_TRUNC('month', CURRENT_DATE)
      `, [shopId]),

      // Recent dues
      db.manyOrNone(`
        SELECT d.*, u.first_name, u.last_name, u.phone
        FROM dues d
        JOIN users u ON d.user_id = u.user_id
        WHERE d.shop_id = $1
        ORDER BY d.created_at DESC
        LIMIT 5
      `, [shopId]),

      // Recent payments
      db.manyOrNone(`
        SELECT dp.*, u.first_name, u.last_name
        FROM due_payments dp
        JOIN dues d ON dp.due_id = d.due_id
        JOIN users u ON d.user_id = u.user_id
        WHERE d.shop_id = $1
        ORDER BY dp.created_at DESC
        LIMIT 5
      `, [shopId]),

      // Top customers
      db.manyOrNone(`
        SELECT sc.*, u.first_name, u.last_name, u.phone
        FROM shop_customers sc
        JOIN users u ON sc.user_id = u.user_id
        WHERE sc.shop_id = $1
        ORDER BY sc.total_amount_paid DESC
        LIMIT 5
      `, [shopId]),
    ]);

    // Outstanding balance
    const outstanding = await db.one(`
      SELECT COALESCE(SUM(remaining_amount), 0) as total
      FROM dues
      WHERE shop_id = $1 AND status IN ('ACTIVE', 'OVERDUE', 'PARTIALLY_PAID')
    `, [shopId]);

    return {
      today: todayStats,
      thisMonth: monthStats,
      outstandingBalance: outstanding.total,
      recentDues,
      recentPayments,
      topCustomers,
    };
  }
}

module.exports = new ShopsService();
```

---

### src/modules/shops/shops.controller.js

```javascript
/**
 * SHOJOGI - Shops Controller
 */

const shopsService = require('./shops.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');

const shopsController = {
  /**
   * Get shop profile
   */
  getProfile: asyncHandler(async (req, res) => {
    const profile = await shopsService.getProfile(req.user.id);
    ApiResponse.success(res, 'Profile retrieved', profile);
  }),

  /**
   * Update shop profile
   */
  updateProfile: asyncHandler(async (req, res) => {
    const updated = await shopsService.updateProfile(req.user.id, req.body);
    ApiResponse.updated(res, 'Profile updated', updated);
  }),

  /**
   * Update shop settings
   */
  updateSettings: asyncHandler(async (req, res) => {
    const settings = await shopsService.updateSettings(req.user.id, req.body);
    ApiResponse.updated(res, 'Settings updated', settings);
  }),

  /**
   * Get customers list
   */
  getCustomers: asyncHandler(async (req, res) => {
    const { page, limit, search, status, sortBy } = req.query;
    const result = await shopsService.getCustomers(req.user.id, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      search,
      status,
      sortBy,
    });
    ApiResponse.paginated(res, 'Customers retrieved', result.data, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }),

  /**
   * Get customer details
   */
  getCustomerDetails: asyncHandler(async (req, res) => {
    const details = await shopsService.getCustomerDetails(req.user.id, req.params.customerId);
    ApiResponse.success(res, 'Customer details retrieved', details);
  }),

  /**
   * Block customer
   */
  blockCustomer: asyncHandler(async (req, res) => {
    const result = await shopsService.blockCustomer(req.user.id, req.params.customerId, req.body.reason);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Unblock customer
   */
  unblockCustomer: asyncHandler(async (req, res) => {
    const result = await shopsService.unblockCustomer(req.user.id, req.params.customerId);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Get staff
   */
  getStaff: asyncHandler(async (req, res) => {
    const staff = await shopsService.getStaff(req.user.id);
    ApiResponse.success(res, 'Staff retrieved', staff);
  }),

  /**
   * Add staff
   */
  addStaff: asyncHandler(async (req, res) => {
    const staff = await shopsService.addStaff(req.user.id, req.body);
    ApiResponse.created(res, 'Staff added', staff);
  }),

  /**
   * Update staff
   */
  updateStaff: asyncHandler(async (req, res) => {
    const staff = await shopsService.updateStaff(req.user.id, req.params.staffId, req.body);
    ApiResponse.updated(res, 'Staff updated', staff);
  }),

  /**
   * Remove staff
   */
  removeStaff: asyncHandler(async (req, res) => {
    const result = await shopsService.removeStaff(req.user.id, req.params.staffId);
    ApiResponse.success(res, result.message);
  }),

  /**
   * Get operating hours
   */
  getOperatingHours: asyncHandler(async (req, res) => {
    const hours = await shopsService.getOperatingHours(req.user.id);
    ApiResponse.success(res, 'Operating hours retrieved', hours);
  }),

  /**
   * Update operating hours
   */
  updateOperatingHours: asyncHandler(async (req, res) => {
    const hours = await shopsService.updateOperatingHours(req.user.id, req.body.hours);
    ApiResponse.updated(res, 'Operating hours updated', hours);
  }),

  /**
   * Get dashboard
   */
  getDashboard: asyncHandler(async (req, res) => {
    const dashboard = await shopsService.getDashboard(req.user.id);
    ApiResponse.success(res, 'Dashboard retrieved', dashboard);
  }),
};

module.exports = shopsController;
```

---

### src/modules/shops/shops.routes.js

```javascript
/**
 * SHOJOGI - Shops Routes
 */

const express = require('express');
const router = express.Router();
const shopsController = require('./shops.controller');
const { shopAuth, shopOrStaffAuth } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');

// Shop owner only routes
router.use(shopAuth());

// Profile
router.get('/profile', shopsController.getProfile);
router.patch('/profile', shopsController.updateProfile);

// Settings
router.patch('/settings', shopsController.updateSettings);

// Dashboard
router.get('/dashboard', shopsController.getDashboard);

// Customers
router.get('/customers', shopsController.getCustomers);
router.get('/customers/:customerId', shopsController.getCustomerDetails);
router.post('/customers/:customerId/block', shopsController.blockCustomer);
router.post('/customers/:customerId/unblock', shopsController.unblockCustomer);

// Staff Management
router.get('/staff', shopsController.getStaff);
router.post('/staff', shopsController.addStaff);
router.patch('/staff/:staffId', shopsController.updateStaff);
router.delete('/staff/:staffId', shopsController.removeStaff);

// Operating Hours
router.get('/hours', shopsController.getOperatingHours);
router.put('/hours', shopsController.updateOperatingHours);

module.exports = router;
```

---

### src/modules/payments/payments.service.js

```javascript
/**
 * SHOJOGI - Payments Service
 * Handles all payment processing and gateway integrations
 */

const { db } = require('../../db');
const ApiError = require('../../utils/ApiError');
const helpers = require('../../utils/helpers');
const { PAYMENT_STATUS, PAYMENT_METHODS, DUE_STATUS } = require('../../config/constants');
const creditScoreService = require('../credit-score/credit-score.service');

class PaymentsService {
  /**
   * Initialize payment for a due
   */
  async initiateDuePayment(userId, dueId, data) {
    const { amount, paymentMethod } = data;

    // Get due details
    const due = await db.dues.findById(dueId);
    if (!due) {
      throw ApiError.notFound('Due not found');
    }

    if (due.user_id !== userId) {
      throw ApiError.forbidden('Not authorized to pay this due');
    }

    if (due.status === DUE_STATUS.PAID) {
      throw ApiError.badRequest('Due is already paid');
    }

    if (amount > due.remaining_amount) {
      throw ApiError.badRequest(`Payment amount exceeds remaining balance of ${helpers.formatMoney(due.remaining_amount)}`);
    }

    // Check minimum payment
    const shop = await db.shops.findById(due.shop_id);
    const settings = await db.shops.getSettings(due.shop_id);
    
    if (!settings?.allow_partial_payment && amount < due.remaining_amount) {
      throw ApiError.badRequest('Partial payment not allowed for this shop');
    }

    // Create payment record
    const payment = await db.one(`
      INSERT INTO due_payments (
        due_id, amount, payment_method, status, initiated_by
      ) VALUES ($1, $2, $3, $4, 'USER')
      RETURNING *
    `, [dueId, amount, paymentMethod, PAYMENT_STATUS.PENDING]);

    // Initialize gateway based on payment method
    let gatewayResponse;
    
    switch (paymentMethod) {
      case PAYMENT_METHODS.SSLCOMMERZ:
        gatewayResponse = await this.initializeSSLCommerz(payment, due, userId);
        break;
      case PAYMENT_METHODS.BKASH:
        gatewayResponse = await this.initializeBkash(payment, due, userId);
        break;
      case PAYMENT_METHODS.NAGAD:
        gatewayResponse = await this.initializeNagad(payment, due, userId);
        break;
      case PAYMENT_METHODS.CASH:
        // Cash payments are confirmed by shop only
        throw ApiError.badRequest('Cash payments must be recorded by shop');
      default:
        throw ApiError.badRequest('Invalid payment method');
    }

    return {
      paymentId: payment.payment_id,
      gateway: gatewayResponse,
    };
  }

  /**
   * Initialize SSLCommerz payment
   */
  async initializeSSLCommerz(payment, due, userId) {
    const config = require('../../config');
    const SSLCommerz = require('ssl-commerz-node');

    const user = await db.users.findById(userId);
    const shop = await db.shops.findById(due.shop_id);

    const sslcz = new SSLCommerz({
      store_id: config.payment.sslcommerz.storeId,
      store_passwd: config.payment.sslcommerz.storePassword,
      is_live: config.payment.sslcommerz.isLive,
    });

    const data = {
      total_amount: payment.amount,
      currency: 'BDT',
      tran_id: `DUE-${payment.payment_id}-${Date.now()}`,
      success_url: `${config.app.baseUrl}/api/v1/payments/callback/sslcommerz/success`,
      fail_url: `${config.app.baseUrl}/api/v1/payments/callback/sslcommerz/fail`,
      cancel_url: `${config.app.baseUrl}/api/v1/payments/callback/sslcommerz/cancel`,
      ipn_url: `${config.app.baseUrl}/api/v1/payments/webhook/sslcommerz`,
      shipping_method: 'NO',
      product_name: `Due Payment - ${shop.shop_name}`,
      product_category: 'Due',
      product_profile: 'general',
      cus_name: `${user.first_name} ${user.last_name}`,
      cus_email: user.email || 'no-reply@shojogi.com',
      cus_phone: user.phone,
      cus_add1: 'Bangladesh',
      cus_city: 'Dhaka',
      cus_country: 'Bangladesh',
      value_a: payment.payment_id,
      value_b: due.due_id,
      value_c: userId,
    };

    const response = await sslcz.init(data);

    // Update payment with transaction ID
    await db.none(`
      UPDATE due_payments 
      SET gateway_transaction_id = $1, gateway_response = $2
      WHERE payment_id = $3
    `, [data.tran_id, JSON.stringify(response), payment.payment_id]);

    return {
      redirectUrl: response.GatewayPageURL,
      transactionId: data.tran_id,
    };
  }

  /**
   * Initialize bKash payment
   */
  async initializeBkash(payment, due, userId) {
    const config = require('../../config');
    // bKash Tokenized API implementation
    
    const user = await db.users.findById(userId);

    // Get bKash token
    const tokenResponse = await this.getBkashToken();
    
    const createPaymentBody = {
      mode: '0011', // Tokenized
      payerReference: user.phone,
      callbackURL: `${config.app.baseUrl}/api/v1/payments/callback/bkash`,
      amount: payment.amount.toString(),
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: `DUE-${payment.payment_id}`,
    };

    const response = await fetch(`${config.payment.bkash.baseUrl}/checkout/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': tokenResponse.id_token,
        'X-APP-Key': config.payment.bkash.appKey,
      },
      body: JSON.stringify(createPaymentBody),
    });

    const data = await response.json();

    // Update payment record
    await db.none(`
      UPDATE due_payments 
      SET gateway_transaction_id = $1, gateway_response = $2
      WHERE payment_id = $3
    `, [data.paymentID, JSON.stringify(data), payment.payment_id]);

    return {
      paymentID: data.paymentID,
      bkashURL: data.bkashURL,
    };
  }

  /**
   * Get bKash token
   */
  async getBkashToken() {
    const config = require('../../config');
    const { cache } = require('../../config/cache');

    // Check cached token
    const cached = cache.get('bkash:token');
    if (cached) return cached;

    const response = await fetch(`${config.payment.bkash.baseUrl}/checkout/token/grant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'username': config.payment.bkash.username,
        'password': config.payment.bkash.password,
      },
      body: JSON.stringify({
        app_key: config.payment.bkash.appKey,
        app_secret: config.payment.bkash.appSecret,
      }),
    });

    const data = await response.json();
    
    // Cache token (expires in 1 hour, cache for 50 minutes)
    cache.set('bkash:token', data, 3000 * 1000); // TTL in milliseconds

    return data;
  }

  /**
   * Initialize Nagad payment
   */
  async initializeNagad(payment, due, userId) {
    // Nagad payment implementation
    const config = require('../../config');
    // Implementation similar to bKash
    throw ApiError.notImplemented('Nagad integration coming soon');
  }

  /**
   * Process successful payment
   */
  async processSuccessfulPayment(paymentId, gatewayData) {
    const payment = await db.oneOrNone('SELECT * FROM due_payments WHERE payment_id = $1', [paymentId]);
    
    if (!payment) {
      throw ApiError.notFound('Payment not found');
    }

    if (payment.status === PAYMENT_STATUS.COMPLETED) {
      return { message: 'Payment already processed' };
    }

    await db.tx(async (t) => {
      // Update payment status
      await t.none(`
        UPDATE due_payments 
        SET status = $1, gateway_response = $2, completed_at = NOW()
        WHERE payment_id = $3
      `, [PAYMENT_STATUS.COMPLETED, JSON.stringify(gatewayData), paymentId]);

      // Update due
      const due = await t.one(`
        UPDATE dues 
        SET 
          paid_amount = paid_amount + $1,
          remaining_amount = remaining_amount - $1,
          status = CASE 
            WHEN remaining_amount - $1 <= 0 THEN 'PAID'
            ELSE 'PARTIALLY_PAID'
          END,
          fully_paid_at = CASE 
            WHEN remaining_amount - $1 <= 0 THEN NOW()
            ELSE NULL
          END,
          updated_at = NOW()
        WHERE due_id = $2
        RETURNING *
      `, [payment.amount, payment.due_id]);

      // Update shop customer stats
      await t.none(`
        UPDATE shop_customers 
        SET 
          current_due_balance = current_due_balance - $1,
          total_amount_paid = total_amount_paid + $1,
          updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3
      `, [payment.amount, due.shop_id, due.user_id]);

      // Update credit score utilization
      await db.creditScores.updateCreditUtilized(due.user_id, payment.amount, false);

      // Record payment event for credit score
      const isOnTime = due.status !== DUE_STATUS.OVERDUE;
      await creditScoreService.recordPaymentEvent(
        due.user_id,
        isOnTime ? 'PAYMENT_ON_TIME' : 'PAYMENT_LATE',
        due.due_id,
        'DUE'
      );

      // Create notification
      await t.none(`
        INSERT INTO notifications (
          user_id, notification_type, title, message, data
        ) VALUES ($1, 'PAYMENT_SUCCESS', 'Payment Successful', $2, $3)
      `, [
        due.user_id,
        `Your payment of ${helpers.formatMoney(payment.amount)} was successful`,
        JSON.stringify({ dueId: due.due_id, paymentId }),
      ]);
    });

    return { message: 'Payment processed successfully' };
  }

  /**
   * Process failed payment
   */
  async processFailedPayment(paymentId, gatewayData) {
    await db.none(`
      UPDATE due_payments 
      SET status = $1, gateway_response = $2, failed_at = NOW()
      WHERE payment_id = $3
    `, [PAYMENT_STATUS.FAILED, JSON.stringify(gatewayData), paymentId]);

    return { message: 'Payment marked as failed' };
  }

  /**
   * Record cash payment (by shop)
   */
  async recordCashPayment(shopId, dueId, amount, staffId = null) {
    const due = await db.dues.findById(dueId);

    if (!due) {
      throw ApiError.notFound('Due not found');
    }

    if (due.shop_id !== shopId) {
      throw ApiError.forbidden('Not authorized');
    }

    if (amount > due.remaining_amount) {
      throw ApiError.badRequest('Amount exceeds remaining balance');
    }

    const payment = await db.tx(async (t) => {
      // Create payment record
      const newPayment = await t.one(`
        INSERT INTO due_payments (
          due_id, amount, payment_method, status, initiated_by, collected_by_staff_id, completed_at
        ) VALUES ($1, $2, $3, $4, 'SHOP', $5, NOW())
        RETURNING *
      `, [dueId, amount, PAYMENT_METHODS.CASH, PAYMENT_STATUS.COMPLETED, staffId]);

      // Update due
      const updatedDue = await t.one(`
        UPDATE dues 
        SET 
          paid_amount = paid_amount + $1,
          remaining_amount = remaining_amount - $1,
          status = CASE 
            WHEN remaining_amount - $1 <= 0 THEN 'PAID'
            ELSE 'PARTIALLY_PAID'
          END,
          fully_paid_at = CASE 
            WHEN remaining_amount - $1 <= 0 THEN NOW()
            ELSE NULL
          END,
          updated_at = NOW()
        WHERE due_id = $2
        RETURNING *
      `, [amount, dueId]);

      // Update shop customer stats
      await t.none(`
        UPDATE shop_customers 
        SET 
          current_due_balance = current_due_balance - $1,
          total_amount_paid = total_amount_paid + $1,
          updated_at = NOW()
        WHERE shop_id = $2 AND user_id = $3
      `, [amount, shopId, due.user_id]);

      // Update credit utilization
      await db.creditScores.updateCreditUtilized(due.user_id, amount, false);

      // Record credit score event
      const isOnTime = due.status !== DUE_STATUS.OVERDUE;
      await creditScoreService.recordPaymentEvent(
        due.user_id,
        isOnTime ? 'PAYMENT_ON_TIME' : 'PAYMENT_LATE',
        due.due_id,
        'DUE'
      );

      return newPayment;
    });

    return payment;
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(userId, options) {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    const [payments, countResult] = await Promise.all([
      db.manyOrNone(`
        SELECT dp.*, d.original_amount, d.description, s.shop_name
        FROM due_payments dp
        JOIN dues d ON dp.due_id = d.due_id
        JOIN shops s ON d.shop_id = s.shop_id
        WHERE d.user_id = $1 AND dp.status = 'COMPLETED'
        ORDER BY dp.completed_at DESC
        LIMIT $2 OFFSET $3
      `, [userId, limit, offset]),
      db.one(`
        SELECT COUNT(*) as count
        FROM due_payments dp
        JOIN dues d ON dp.due_id = d.due_id
        WHERE d.user_id = $1 AND dp.status = 'COMPLETED'
      `, [userId]),
    ]);

    return {
      data: payments,
      total: parseInt(countResult.count, 10),
      page,
      limit,
    };
  }
}

module.exports = new PaymentsService();
```

---

### src/modules/payments/payments.controller.js

```javascript
/**
 * SHOJOGI - Payments Controller
 */

const paymentsService = require('./payments.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');

const paymentsController = {
  /**
   * Initiate payment
   * POST /api/v1/payments/initiate
   */
  initiatePayment: asyncHandler(async (req, res) => {
    const { dueId, amount, paymentMethod } = req.body;
    const result = await paymentsService.initiateDuePayment(req.user.id, dueId, {
      amount,
      paymentMethod,
    });
    ApiResponse.success(res, 'Payment initiated', result);
  }),

  /**
   * SSLCommerz success callback
   */
  sslcommerzSuccess: asyncHandler(async (req, res) => {
    const paymentId = req.body.value_a;
    await paymentsService.processSuccessfulPayment(paymentId, req.body);
    
    // Redirect to success page
    res.redirect(`${process.env.FRONTEND_URL}/payment/success?id=${paymentId}`);
  }),

  /**
   * SSLCommerz fail callback
   */
  sslcommerzFail: asyncHandler(async (req, res) => {
    const paymentId = req.body.value_a;
    await paymentsService.processFailedPayment(paymentId, req.body);
    
    res.redirect(`${process.env.FRONTEND_URL}/payment/failed?id=${paymentId}`);
  }),

  /**
   * SSLCommerz cancel callback
   */
  sslcommerzCancel: asyncHandler(async (req, res) => {
    const paymentId = req.body.value_a;
    await paymentsService.processFailedPayment(paymentId, { ...req.body, reason: 'cancelled' });
    
    res.redirect(`${process.env.FRONTEND_URL}/payment/cancelled?id=${paymentId}`);
  }),

  /**
   * SSLCommerz IPN webhook
   */
  sslcommerzWebhook: asyncHandler(async (req, res) => {
    const paymentId = req.body.value_a;
    
    if (req.body.status === 'VALID' || req.body.status === 'VALIDATED') {
      await paymentsService.processSuccessfulPayment(paymentId, req.body);
    } else {
      await paymentsService.processFailedPayment(paymentId, req.body);
    }
    
    ApiResponse.success(res, 'Webhook received');
  }),

  /**
   * bKash callback
   */
  bkashCallback: asyncHandler(async (req, res) => {
    const { paymentID, status } = req.query;
    
    // Execute payment to finalize
    if (status === 'success') {
      // Execute bKash payment
      const config = require('../../config');
      const tokenResponse = await paymentsService.getBkashToken();
      
      const executeResponse = await fetch(`${config.payment.bkash.baseUrl}/checkout/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': tokenResponse.id_token,
          'X-APP-Key': config.payment.bkash.appKey,
        },
        body: JSON.stringify({ paymentID }),
      });

      const data = await executeResponse.json();
      
      if (data.statusCode === '0000') {
        // Find payment by gateway transaction ID
        const payment = await require('../../db').db.oneOrNone(
          'SELECT * FROM due_payments WHERE gateway_transaction_id = $1',
          [paymentID]
        );
        
        if (payment) {
          await paymentsService.processSuccessfulPayment(payment.payment_id, data);
        }
        
        res.redirect(`${process.env.FRONTEND_URL}/payment/success?id=${payment?.payment_id}`);
      } else {
        res.redirect(`${process.env.FRONTEND_URL}/payment/failed`);
      }
    } else {
      res.redirect(`${process.env.FRONTEND_URL}/payment/failed`);
    }
  }),

  /**
   * Record cash payment (Shop only)
   * POST /api/v1/payments/cash
   */
  recordCashPayment: asyncHandler(async (req, res) => {
    const { dueId, amount } = req.body;
    const staffId = req.user.entityType === 'SHOP_STAFF' ? req.user.id : null;
    
    const payment = await paymentsService.recordCashPayment(
      req.user.shopId || req.user.id,
      dueId,
      amount,
      staffId
    );
    
    ApiResponse.created(res, 'Cash payment recorded', payment);
  }),

  /**
   * Get payment history (User)
   * GET /api/v1/payments/history
   */
  getHistory: asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await paymentsService.getPaymentHistory(req.user.id, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });
    ApiResponse.paginated(res, 'Payment history retrieved', result.data, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }),
};

module.exports = paymentsController;
```

---

### src/modules/payments/payments.routes.js

```javascript
/**
 * SHOJOGI - Payments Routes
 */

const express = require('express');
const router = express.Router();
const paymentsController = require('./payments.controller');
const { userAuth, shopOrStaffAuth } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const paymentsValidation = require('./payments.validation');

// User payment routes
router.post('/initiate',
  userAuth(),
  validate(paymentsValidation.initiatePayment),
  paymentsController.initiatePayment
);

router.get('/history',
  userAuth(),
  paymentsController.getHistory
);

// Shop cash payment
router.post('/cash',
  shopOrStaffAuth(),
  validate(paymentsValidation.cashPayment),
  paymentsController.recordCashPayment
);

// Payment gateway callbacks (no auth - from gateways)
router.post('/callback/sslcommerz/success', paymentsController.sslcommerzSuccess);
router.post('/callback/sslcommerz/fail', paymentsController.sslcommerzFail);
router.post('/callback/sslcommerz/cancel', paymentsController.sslcommerzCancel);
router.post('/webhook/sslcommerz', paymentsController.sslcommerzWebhook);

router.get('/callback/bkash', paymentsController.bkashCallback);

module.exports = router;
```

---

### src/modules/payments/payments.validation.js

```javascript
/**
 * SHOJOGI - Payments Validation
 */

const Joi = require('joi');
const { PAYMENT_METHODS } = require('../../config/constants');

module.exports = {
  initiatePayment: {
    body: Joi.object({
      dueId: Joi.number().integer().positive().required(),
      amount: Joi.number().positive().required(),
      paymentMethod: Joi.string()
        .valid(PAYMENT_METHODS.SSLCOMMERZ, PAYMENT_METHODS.BKASH, PAYMENT_METHODS.NAGAD)
        .required(),
    }),
  },

  cashPayment: {
    body: Joi.object({
      dueId: Joi.number().integer().positive().required(),
      amount: Joi.number().positive().required(),
    }),
  },
};
```

---

### src/modules/credit-score/credit-score.service.js

```javascript
/**
 * SHOJOGI - Credit Score Service
 * Core credit scoring engine
 */

const { db } = require('../../db');
const { CREDIT_TIERS, CREDIT_SCORE_EVENTS } = require('../../config/constants');

class CreditScoreService {
  /**
   * Score ranges and impact values
   */
  static SCORE_IMPACTS = {
    PAYMENT_ON_TIME: 5,          // Positive
    PAYMENT_LATE: -15,           // Negative
    PAYMENT_VERY_LATE: -25,      // Very negative (>7 days late)
    DUE_DEFAULT: -50,            // Major negative (>30 days)
    ACCOUNT_AGE_BONUS: 2,        // Per month of account age
    CREDIT_UTILIZATION_LOW: 10,  // <30% utilization
    CREDIT_UTILIZATION_MED: 0,   // 30-50% utilization
    CREDIT_UTILIZATION_HIGH: -10, // >50% utilization
    NEW_CREDIT_LINE: -3,         // Small temporary impact
    SHOP_RELATIONSHIP: 3,        // Per established shop relationship
    BANK_LOAN_APPROVED: 20,      // Bank trust signal
    BANK_LOAN_PAID: 30,          // Completed bank loan
    BANK_LOAN_DEFAULT: -100,     // Bank loan default
    SHOP_ENDORSE: 5,             // Shop endorsement
    DISPUTE_WON: 10,             // User won dispute
    DISPUTE_LOST: -20,           // User lost dispute
  };

  /**
   * Get or create credit score for user
   */
  async getOrCreateScore(userId) {
    let score = await db.creditScores.findByUserId(userId);
    
    if (!score) {
      score = await db.creditScores.create(userId);
    }
    
    return score;
  }

  /**
   * Record a payment event and update score
   */
  async recordPaymentEvent(userId, eventType, referenceId, referenceType) {
    const score = await this.getOrCreateScore(userId);
    const impact = CreditScoreService.SCORE_IMPACTS[eventType] || 0;

    // Calculate new score (bounded 300-850)
    const newScore = Math.max(300, Math.min(850, score.current_score + impact));
    const newTier = this.calculateTier(newScore);

    await db.tx(async (t) => {
      // Update credit score
      await t.none(`
        UPDATE credit_scores
        SET 
          previous_score = current_score,
          current_score = $1,
          credit_tier = $2,
          last_score_change = $3,
          last_updated = NOW(),
          ontime_payment_count = ontime_payment_count + $4,
          late_payment_count = late_payment_count + $5,
          default_count = default_count + $6
        WHERE user_id = $7
      `, [
        newScore,
        newTier,
        impact,
        eventType === 'PAYMENT_ON_TIME' ? 1 : 0,
        eventType === 'PAYMENT_LATE' || eventType === 'PAYMENT_VERY_LATE' ? 1 : 0,
        eventType === 'DUE_DEFAULT' || eventType === 'BANK_LOAN_DEFAULT' ? 1 : 0,
        userId,
      ]);

      // Log score change
      await t.none(`
        INSERT INTO credit_score_history (
          user_id, previous_score, new_score, change_amount,
          change_reason, reference_type, reference_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        userId,
        score.current_score,
        newScore,
        impact,
        eventType,
        referenceType,
        referenceId,
      ]);

      // Check for tier change notification
      if (newTier !== score.credit_tier) {
        await this.notifyTierChange(t, userId, score.credit_tier, newTier);
      }
    });

    return {
      previousScore: score.current_score,
      newScore,
      change: impact,
      tier: newTier,
    };
  }

  /**
   * Calculate tier from score
   */
  calculateTier(score) {
    if (score >= 800) return CREDIT_TIERS.EXCELLENT;
    if (score >= 740) return CREDIT_TIERS.VERY_GOOD;
    if (score >= 670) return CREDIT_TIERS.GOOD;
    if (score >= 580) return CREDIT_TIERS.FAIR;
    return CREDIT_TIERS.POOR;
  }

  /**
   * Notify user of tier change
   */
  async notifyTierChange(transaction, userId, oldTier, newTier) {
    const isImprovement = this.getTierRank(newTier) > this.getTierRank(oldTier);
    
    await transaction.none(`
      INSERT INTO notifications (
        user_id, notification_type, title, message, data, priority
      ) VALUES ($1, 'CREDIT_TIER_CHANGE', $2, $3, $4, $5)
    `, [
      userId,
      isImprovement ? 'Credit Score Improved! 🎉' : 'Credit Score Update',
      isImprovement
        ? `Congratulations! Your credit tier has improved to ${newTier}.`
        : `Your credit tier has changed to ${newTier}. Make timely payments to improve your score.`,
      JSON.stringify({ oldTier, newTier, isImprovement }),
      isImprovement ? 'NORMAL' : 'HIGH',
    ]);
  }

  /**
   * Get tier rank for comparison
   */
  getTierRank(tier) {
    const ranks = {
      [CREDIT_TIERS.POOR]: 1,
      [CREDIT_TIERS.FAIR]: 2,
      [CREDIT_TIERS.GOOD]: 3,
      [CREDIT_TIERS.VERY_GOOD]: 4,
      [CREDIT_TIERS.EXCELLENT]: 5,
    };
    return ranks[tier] || 0;
  }

  /**
   * Recalculate full credit score (heavy operation)
   */
  async recalculateFullScore(userId) {
    const user = await db.users.findById(userId);
    if (!user) throw new Error('User not found');

    // Gather all factors
    const [
      dueStats,
      accountAge,
      shopRelations,
      loanHistory,
    ] = await Promise.all([
      this.getDueStatistics(userId),
      this.getAccountAgeFactor(userId),
      this.getShopRelationshipFactor(userId),
      this.getLoanHistoryFactor(userId),
    ]);

    // Base score starts at 600
    let baseScore = 600;

    // Payment history (35% weight)
    const paymentScore = this.calculatePaymentHistoryScore(dueStats);
    baseScore += paymentScore * 0.35;

    // Credit utilization (30% weight)
    const utilizationScore = this.calculateUtilizationScore(dueStats.utilizationRatio);
    baseScore += utilizationScore * 0.30;

    // Account age (15% weight)
    baseScore += accountAge * 0.15;

    // Shop relationships (10% weight)
    baseScore += shopRelations * 0.10;

    // Loan history (10% weight)
    baseScore += loanHistory * 0.10;

    const finalScore = Math.max(300, Math.min(850, Math.round(baseScore)));
    const tier = this.calculateTier(finalScore);

    // Update score
    await db.none(`
      UPDATE credit_scores
      SET 
        previous_score = current_score,
        current_score = $1,
        credit_tier = $2,
        last_updated = NOW()
      WHERE user_id = $3
    `, [finalScore, tier, userId]);

    return { score: finalScore, tier };
  }

  /**
   * Get due statistics
   */
  async getDueStatistics(userId) {
    const stats = await db.oneOrNone(`
      SELECT 
        COUNT(*) as total_dues,
        COUNT(CASE WHEN status = 'PAID' THEN 1 END) as paid_dues,
        COUNT(CASE WHEN status = 'OVERDUE' THEN 1 END) as overdue_dues,
        COUNT(CASE WHEN status = 'DEFAULTED' THEN 1 END) as defaulted_dues,
        COALESCE(SUM(remaining_amount), 0) as outstanding_amount,
        COALESCE(AVG(
          CASE WHEN fully_paid_at IS NOT NULL 
          THEN EXTRACT(EPOCH FROM (fully_paid_at - due_date)) / 86400
          END
        ), 0) as avg_days_to_pay
      FROM dues
      WHERE user_id = $1
    `, [userId]);

    // Get credit limit
    const creditLimit = await db.creditScores.getCreditLimit(userId);
    const maxLimit = creditLimit?.max_due_limit || 50000;

    return {
      ...stats,
      utilizationRatio: stats.outstanding_amount / maxLimit,
    };
  }

  /**
   * Calculate payment history score (0-100)
   */
  calculatePaymentHistoryScore(stats) {
    if (stats.total_dues === 0) return 50; // Neutral for no history

    const paidRatio = stats.paid_dues / stats.total_dues;
    const overdueRatio = stats.overdue_dues / stats.total_dues;
    const defaultRatio = stats.defaulted_dues / stats.total_dues;

    let score = 100;
    score -= overdueRatio * 30;
    score -= defaultRatio * 50;
    score -= (1 - paidRatio) * 20;

    // Bonus for avg payment time
    if (stats.avg_days_to_pay < 0) {
      score += 10; // Paid early
    } else if (stats.avg_days_to_pay <= 3) {
      score += 5; // Paid on time
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate utilization score (0-100)
   */
  calculateUtilizationScore(ratio) {
    if (ratio <= 0.1) return 100;
    if (ratio <= 0.3) return 80;
    if (ratio <= 0.5) return 60;
    if (ratio <= 0.7) return 40;
    if (ratio <= 0.9) return 20;
    return 0;
  }

  /**
   * Get account age factor (0-100)
   */
  async getAccountAgeFactor(userId) {
    const result = await db.one(`
      SELECT EXTRACT(EPOCH FROM (NOW() - created_at)) / 2592000 as months
      FROM users WHERE user_id = $1
    `, [userId]);

    const months = Math.floor(result.months);
    // Max bonus at 24 months
    return Math.min(100, months * 4);
  }

  /**
   * Get shop relationship factor (0-100)
   */
  async getShopRelationshipFactor(userId) {
    const result = await db.one(`
      SELECT COUNT(DISTINCT shop_id) as shop_count
      FROM shop_customers
      WHERE user_id = $1 AND is_blocked = FALSE
    `, [userId]);

    // Max bonus at 10 shops
    return Math.min(100, result.shop_count * 10);
  }

  /**
   * Get loan history factor (0-100)
   */
  async getLoanHistoryFactor(userId) {
    const loans = await db.oneOrNone(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'DEFAULTED' THEN 1 END) as defaulted
      FROM bank_loans
      WHERE user_id = $1
    `, [userId]);

    if (!loans || loans.total === 0) return 50; // Neutral

    const completedRatio = loans.completed / loans.total;
    const defaultedRatio = loans.defaulted / loans.total;

    return Math.max(0, Math.min(100, completedRatio * 100 - defaultedRatio * 50));
  }

  /**
   * Get credit score breakdown for user
   */
  async getScoreBreakdown(userId) {
    const [score, stats, factors] = await Promise.all([
      db.creditScores.findByUserId(userId),
      this.getDueStatistics(userId),
      Promise.all([
        this.getAccountAgeFactor(userId),
        this.getShopRelationshipFactor(userId),
        this.getLoanHistoryFactor(userId),
      ]),
    ]);

    return {
      currentScore: score?.current_score || 600,
      tier: score?.credit_tier || CREDIT_TIERS.FAIR,
      factors: {
        paymentHistory: {
          weight: '35%',
          score: this.calculatePaymentHistoryScore(stats),
          details: {
            totalDues: parseInt(stats.total_dues),
            paidDues: parseInt(stats.paid_dues),
            overdueDues: parseInt(stats.overdue_dues),
            defaultedDues: parseInt(stats.defaulted_dues),
          },
        },
        creditUtilization: {
          weight: '30%',
          score: this.calculateUtilizationScore(stats.utilizationRatio),
          details: {
            utilizationRatio: Math.round(stats.utilizationRatio * 100),
            outstandingAmount: parseFloat(stats.outstanding_amount),
          },
        },
        accountAge: {
          weight: '15%',
          score: factors[0],
        },
        shopRelationships: {
          weight: '10%',
          score: factors[1],
        },
        loanHistory: {
          weight: '10%',
          score: factors[2],
        },
      },
      tips: this.getImprovementTips(score?.current_score || 600, stats),
    };
  }

  /**
   * Get personalized tips to improve score
   */
  getImprovementTips(score, stats) {
    const tips = [];

    if (stats.overdue_dues > 0) {
      tips.push({
        priority: 'HIGH',
        tip: 'Pay off your overdue dues to prevent further score damage',
        impact: '+15-25 points per due',
      });
    }

    if (stats.utilizationRatio > 0.5) {
      tips.push({
        priority: 'MEDIUM',
        tip: 'Reduce your credit utilization below 50%',
        impact: '+10-20 points',
      });
    }

    if (score < 670) {
      tips.push({
        priority: 'MEDIUM',
        tip: 'Make all payments before due date',
        impact: '+5 points per on-time payment',
      });
    }

    tips.push({
      priority: 'LOW',
      tip: 'Build relationships with more shops',
      impact: '+3 points per shop',
    });

    return tips;
  }
}

module.exports = new CreditScoreService();
```

---

## Main Application Files

### src/app.js

```javascript
/**
 * SHOJOGI - Express Application Setup
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const config = require('./config');
const logger = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const { securityMiddleware } = require('./middleware/security.middleware');
const { rateLimiter, authRateLimiter } = require('./middleware/rateLimiter.middleware');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/users.routes');
const shopRoutes = require('./modules/shops/shops.routes');
const dueRoutes = require('./modules/dues/dues.routes');
const paymentRoutes = require('./modules/payments/payments.routes');
// const bankRoutes = require('./modules/banks/banks.routes');
// const adminRoutes = require('./modules/admin/admin.routes');
// const notificationRoutes = require('./modules/notifications/notifications.routes');

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
app.use(securityMiddleware);

// CORS
app.use(cors({
  origin: config.cors.origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Device-Id'],
}));

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// HTTP logging
const morganFormat = config.env === 'development' ? 'dev' : 'combined';
app.use(morgan(morganFormat, {
  stream: {
    write: (message) => logger.http(message.trim()),
  },
  skip: (req) => req.url === '/health',
}));

// Rate limiting
app.use('/api', rateLimiter);
app.use('/api/v1/auth', authRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API version prefix
const API_PREFIX = '/api/v1';

// Routes
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/shops`, shopRoutes);
app.use(`${API_PREFIX}/dues`, dueRoutes);
app.use(`${API_PREFIX}/payments`, paymentRoutes);
// app.use(`${API_PREFIX}/banks`, bankRoutes);
// app.use(`${API_PREFIX}/admin`, adminRoutes);
// app.use(`${API_PREFIX}/notifications`, notificationRoutes);

// Static files (uploads)
app.use('/uploads', express.static(config.upload.directory));

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
```

---

### src/server.js

```javascript
/**
 * SHOJOGI - Server Entry Point
 */

require('dotenv').config();

const http = require('http');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { db } = require('./db');
const { cache } = require('./config/cache');

const server = http.createServer(app);

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  // Stop accepting new connections
  server.close(async () => {
    logger.info('HTTP server closed');

    try {
      // Close database connections
      await db.$pool.end();
      logger.info('Database connections closed');

      // Clear cache
      cache.clear();
      logger.info('Cache cleared');

      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after 30 seconds
  setTimeout(() => {
    logger.error('Forced shutdown due to timeout');
    process.exit(1);
  }, 30000);
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await db.connect();
    logger.info('✅ Database connected');

    // Start scheduled jobs
    const scheduler = require('./jobs/schedulers/due-reminder.scheduler');
    scheduler.startAll();
    logger.info('✅ Scheduled jobs started');

    // Start listening
    server.listen(config.port, () => {
      logger.info(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🚀 SHOJOGI Backend Server                              ║
║                                                          ║
║   Environment: ${config.env.padEnd(40)}║
║   Port: ${String(config.port).padEnd(48)}║
║   API: http://localhost:${config.port}/api/v1${' '.repeat(25)}║
║   Health: http://localhost:${config.port}/health${' '.repeat(22)}║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
```

---

### src/db/index.js

```javascript
/**
 * SHOJOGI - Database Instance Export
 */

const pgp = require('pg-promise');
const config = require('../config');
const logger = require('../utils/logger');

// Import repositories
const UsersRepository = require('./repos/users.repo');
const ShopsRepository = require('./repos/shops.repo');
const DuesRepository = require('./repos/dues.repo');
const CreditScoresRepository = require('./repos/credit-scores.repo');
// const PaymentsRepository = require('./repos/payments.repo');
// const LoansRepository = require('./repos/loans.repo');
// const NotificationsRepository = require('./repos/notifications.repo');

// pg-promise initialization options
const initOptions = {
  // Extend database protocol
  extend(obj, dc) {
    obj.users = new UsersRepository(obj, pgp);
    obj.shops = new ShopsRepository(obj, pgp);
    obj.dues = new DuesRepository(obj, pgp);
    obj.creditScores = new CreditScoresRepository(obj, pgp);
    // obj.payments = new PaymentsRepository(obj, pgp);
    // obj.loans = new LoansRepository(obj, pgp);
    // obj.notifications = new NotificationsRepository(obj, pgp);
  },

  // Query logging in development
  query(e) {
    if (config.env === 'development') {
      logger.debug(`QUERY: ${e.query}`);
    }
  },

  // Error logging
  error(err, e) {
    logger.error('Database Error:', {
      error: err.message,
      query: e.query,
      params: e.params,
    });
  },

  // Connection events
  connect(client, dc, useCount) {
    logger.debug(`Connected to database. Use count: ${useCount}`);
  },

  disconnect(client, dc) {
    logger.debug('Disconnected from database');
  },
};

// Initialize pg-promise
const pgpInstance = pgp(initOptions);

// Database connection configuration
const connectionConfig = {
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  max: config.database.poolMax || 30,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: config.database.ssl ? { rejectUnauthorized: false } : false,
};

// Create database instance
const db = pgpInstance(connectionConfig);

// Test connection method
db.connect = async () => {
  const connection = await db.connect();
  connection.done(); // Release connection back to pool
  return true;
};

module.exports = {
  db,
  pgp: pgpInstance,
};
```

---

### src/modules/index.js

```javascript
/**
 * SHOJOGI - Routes Index
 */

const express = require('express');
const router = express.Router();

const authRoutes = require('./auth/auth.routes');
const userRoutes = require('./users/users.routes');
const shopRoutes = require('./shops/shops.routes');
const dueRoutes = require('./dues/dues.routes');
const paymentRoutes = require('./payments/payments.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/shops', shopRoutes);
router.use('/dues', dueRoutes);
router.use('/payments', paymentRoutes);

module.exports = router;
```

---

## Background Jobs

### src/jobs/index.js

```javascript
/**
 * SHOJOGI - Background Jobs Setup
 * Using node-cron for scheduled tasks (no Redis required)
 */

const cron = require('node-cron');
const logger = require('../utils/logger');

// Job registry
const jobs = new Map();

/**
 * Register a scheduled job
 */
const registerJob = (name, schedule, handler) => {
  if (jobs.has(name)) {
    logger.warn(`Job ${name} already registered, skipping...`);
    return;
  }

  const task = cron.schedule(schedule, async () => {
    logger.info(`[${name}] Starting job...`);
    const startTime = Date.now();
    
    try {
      await handler();
      logger.info(`[${name}] Job completed in ${Date.now() - startTime}ms`);
    } catch (error) {
      logger.error(`[${name}] Job failed:`, error);
    }
  }, {
    scheduled: false, // Don't start automatically
  });

  jobs.set(name, task);
  logger.debug(`[${name}] Job registered with schedule: ${schedule}`);
};

/**
 * Start all registered jobs
 */
const startAll = () => {
  for (const [name, task] of jobs.entries()) {
    task.start();
    logger.info(`[${name}] Job started`);
  }
};

/**
 * Stop all jobs
 */
const stopAll = () => {
  for (const [name, task] of jobs.entries()) {
    task.stop();
    logger.info(`[${name}] Job stopped`);
  }
};

/**
 * Run a job immediately (for testing)
 */
const runNow = async (name) => {
  const task = jobs.get(name);
  if (!task) {
    throw new Error(`Job ${name} not found`);
  }
  // Trigger the job manually
  await task.options.task();
};

module.exports = {
  registerJob,
  startAll,
  stopAll,
  runNow,
  jobs,
};
```

---

### src/jobs/processors/notification.processor.js

```javascript
/**
 * SHOJOGI - Notification Processor
 * Direct notification handling (no queue)
 */

const { db } = require('../../db');
const logger = require('../../utils/logger');
const pushService = require('../../services/push.service');
const emailService = require('../../services/email.service');

const notificationProcessor = {
  /**
   * Process due created notification
   */
  async handleDueCreated({ dueId, userId, shopId }) {
    try {
      const [due, user, shop] = await Promise.all([
        db.dues.findById(dueId),
        db.users.findById(userId),
        db.shops.findById(shopId),
      ]);

      // Create in-app notification
      await db.none(`
        INSERT INTO notifications (user_id, notification_type, title, message, data)
        VALUES ($1, 'DUE_CREATED', $2, $3, $4)
      `, [
        userId,
        'New Due Added',
        `${shop.shop_name} added a due of ৳${due.original_amount}. Due date: ${new Date(due.due_date).toLocaleDateString()}`,
        JSON.stringify({ dueId, shopId }),
      ]);

      // Send push notification
      await pushService.sendToUser(userId, {
        title: 'New Due Added',
        body: `${shop.shop_name} added ৳${due.original_amount} due`,
        data: { type: 'DUE_CREATED', dueId: String(dueId) },
      });

      // Send email if user has email
      if (user.email) {
        await emailService.send({
          to: user.email,
          subject: 'New Due Added - SHOJOGI',
          template: 'due-created',
          data: {
            name: user.first_name,
            shopName: shop.shop_name,
            amount: due.original_amount,
            dueDate: new Date(due.due_date).toLocaleDateString(),
          },
        });
      }

      logger.info(`Due created notification sent for due ${dueId}`);
    } catch (error) {
      logger.error('handleDueCreated error:', error);
    }
  },

  /**
   * Process payment received notification
   */
  async handlePaymentReceived({ paymentId, dueId, amount }) {
    try {
      const due = await db.dues.findById(dueId);
      const [user, shop] = await Promise.all([
        db.users.findById(due.user_id),
        db.shops.findById(due.shop_id),
      ]);

      // Notify user
      await db.none(`
        INSERT INTO notifications (user_id, notification_type, title, message, data)
        VALUES ($1, 'PAYMENT_SUCCESS', $2, $3, $4)
      `, [
        due.user_id,
        'Payment Successful',
        `Your payment of ৳${amount} to ${shop.shop_name} was successful`,
        JSON.stringify({ paymentId, dueId }),
      ]);

      // Send push
      await pushService.sendToUser(due.user_id, {
        title: 'Payment Successful ✓',
        body: `৳${amount} paid to ${shop.shop_name}`,
        data: { type: 'PAYMENT_SUCCESS', paymentId: String(paymentId) },
      });

      logger.info(`Payment notification sent for payment ${paymentId}`);
    } catch (error) {
      logger.error('handlePaymentReceived error:', error);
    }
  },

  /**
   * Process due reminder
   */
  async handleDueReminder({ dueId }) {
    try {
      const due = await db.dues.findById(dueId);
      if (due.status !== 'ACTIVE' && due.status !== 'PARTIALLY_PAID') return;

      const [user, shop] = await Promise.all([
        db.users.findById(due.user_id),
        db.shops.findById(due.shop_id),
      ]);

      const daysUntilDue = Math.ceil((new Date(due.due_date) - new Date()) / (1000 * 60 * 60 * 24));

      await db.none(`
        INSERT INTO notifications (user_id, notification_type, title, message, data, priority)
        VALUES ($1, 'DUE_REMINDER', $2, $3, $4, 'HIGH')
      `, [
        due.user_id,
        'Payment Reminder',
        `Your due of ৳${due.remaining_amount} to ${shop.shop_name} is due in ${daysUntilDue} day(s)`,
        JSON.stringify({ dueId }),
      ]);

      await pushService.sendToUser(due.user_id, {
        title: 'Payment Reminder ⏰',
        body: `৳${due.remaining_amount} due to ${shop.shop_name} in ${daysUntilDue} day(s)`,
        data: { type: 'DUE_REMINDER', dueId: String(dueId) },
      });

      logger.info(`Reminder sent for due ${dueId}`);
    } catch (error) {
      logger.error('handleDueReminder error:', error);
    }
  },
};

module.exports = notificationProcessor;
```

---

### src/jobs/schedulers/due-reminder.scheduler.js

```javascript
/**
 * SHOJOGI - Due Reminder Scheduler
 * Using node-cron for scheduled tasks
 */

const cron = require('node-cron');
const { db } = require('../../db');
const logger = require('../../utils/logger');
const notificationProcessor = require('../processors/notification.processor');
const creditScoreService = require('../../modules/credit-score/credit-score.service');

/**
 * Schedule due reminders
 * Runs every day at 9:00 AM Bangladesh time
 */
const scheduleDueReminders = () => {
  cron.schedule('0 9 * * *', async () => {
    logger.info('Running due reminder scheduler...');

    try {
      // Get dues that are due in 1, 3, or 7 days
      const upcomingDues = await db.manyOrNone(`
        SELECT d.due_id, d.user_id, d.shop_id, d.remaining_amount, d.due_date
        FROM dues d
        JOIN users u ON d.user_id = u.user_id
        LEFT JOIN user_preferences up ON u.user_id = up.user_id
        WHERE d.status IN ('ACTIVE', 'PARTIALLY_PAID')
        AND d.due_date::date IN (
          CURRENT_DATE + INTERVAL '1 day',
          CURRENT_DATE + INTERVAL '3 days',
          CURRENT_DATE + INTERVAL '7 days'
        )
        AND (up.notifications_enabled IS NULL OR up.notifications_enabled = TRUE)
      `);

      for (const due of upcomingDues) {
        await notificationProcessor.handleDueReminder({ dueId: due.due_id });
      }

      logger.info(`Sent ${upcomingDues.length} due reminders`);
    } catch (error) {
      logger.error('Due reminder scheduler error:', error);
    }
  }, {
    timezone: 'Asia/Dhaka',
  });
};

/**
 * Schedule overdue alerts
 * Runs every day at 10:00 AM
 */
const scheduleOverdueAlerts = () => {
  cron.schedule('0 10 * * *', async () => {
    logger.info('Running overdue alert scheduler...');

    try {
      // Mark overdue dues
      await db.none(`
        UPDATE dues 
        SET status = 'OVERDUE', updated_at = NOW()
        WHERE status IN ('ACTIVE', 'PARTIALLY_PAID')
        AND due_date < CURRENT_DATE
      `);

      // Get overdue dues for alerts (1, 7, 14, 30 days overdue)
      const overdueDues = await db.manyOrNone(`
        SELECT due_id, user_id
        FROM dues
        WHERE status = 'OVERDUE'
        AND DATE(due_date) IN (
          CURRENT_DATE - INTERVAL '1 day',
          CURRENT_DATE - INTERVAL '7 days',
          CURRENT_DATE - INTERVAL '14 days',
          CURRENT_DATE - INTERVAL '30 days'
        )
      `);

      for (const due of overdueDues) {
        // Send overdue notification
        const dueDetails = await db.dues.findById(due.due_id);
        const shop = await db.shops.findById(dueDetails.shop_id);
        const daysOverdue = Math.ceil((new Date() - new Date(dueDetails.due_date)) / (1000 * 60 * 60 * 24));

        await db.none(`
          INSERT INTO notifications (user_id, notification_type, title, message, data, priority)
          VALUES ($1, 'DUE_OVERDUE', $2, $3, $4, 'URGENT')
        `, [
          due.user_id,
          'Overdue Payment Alert',
          `Your due of ৳${dueDetails.remaining_amount} to ${shop.shop_name} is ${daysOverdue} day(s) overdue.`,
          JSON.stringify({ dueId: due.due_id, daysOverdue }),
        ]);

        // Update credit score for late payment
        if (daysOverdue === 1 || daysOverdue === 7) {
          await creditScoreService.recordPaymentEvent(
            due.user_id,
            daysOverdue > 7 ? 'PAYMENT_VERY_LATE' : 'PAYMENT_LATE',
            due.due_id,
            'DUE'
          );
        }
      }

      logger.info(`Processed ${overdueDues.length} overdue alerts`);
    } catch (error) {
      logger.error('Overdue alert scheduler error:', error);
    }
  }, {
    timezone: 'Asia/Dhaka',
  });
};

/**
 * Schedule credit score recalculation
 * Runs every Sunday at 2:00 AM
 */
const scheduleCreditScoreRecalc = () => {
  cron.schedule('0 2 * * 0', async () => {
    logger.info('Running weekly credit score recalculation...');

    try {
      const users = await db.manyOrNone(`
        SELECT user_id FROM credit_scores
        WHERE last_updated < NOW() - INTERVAL '7 days'
      `);

      for (const user of users) {
        await creditScoreService.recalculateFullScore(user.user_id);
      }

      logger.info(`Recalculated credit scores for ${users.length} users`);
    } catch (error) {
      logger.error('Credit score recalc error:', error);
    }
  }, {
    timezone: 'Asia/Dhaka',
  });
};

/**
 * Mark defaulted dues (30+ days overdue)
 * Runs daily at 1:00 AM
 */
const scheduleDefaultCheck = () => {
  cron.schedule('0 1 * * *', async () => {
    logger.info('Running default check scheduler...');

    try {
      const defaultedDues = await db.manyOrNone(`
        UPDATE dues 
        SET status = 'DEFAULTED', updated_at = NOW()
        WHERE status = 'OVERDUE'
        AND due_date < CURRENT_DATE - INTERVAL '30 days'
        RETURNING due_id, user_id
      `);

      for (const due of defaultedDues) {
        await creditScoreService.recordPaymentEvent(
          due.user_id,
          'DUE_DEFAULT',
          due.due_id,
          'DUE'
        );
      }

      logger.info(`Marked ${defaultedDues.length} dues as defaulted`);
    } catch (error) {
      logger.error('Default check error:', error);
    }
  }, {
    timezone: 'Asia/Dhaka',
  });
};

module.exports = {
  scheduleDueReminders,
  scheduleOverdueAlerts,
  scheduleCreditScoreRecalc,
  scheduleDefaultCheck,
  
  // Start all schedulers
  startAll() {
    scheduleDueReminders();
    scheduleOverdueAlerts();
    scheduleCreditScoreRecalc();
    scheduleDefaultCheck();
    logger.info('All schedulers started');
  },
};
        AND d.due_date::date IN (
---

## External Services

### src/services/push.service.js

```javascript
/**
 * SHOJOGI - Push Notification Service
 * Firebase Cloud Messaging (FCM) integration
 */

const admin = require('firebase-admin');
const config = require('../config');
const { db } = require('../db');
const logger = require('../utils/logger');

// Initialize Firebase Admin
let firebaseInitialized = false;

const initializeFirebase = () => {
  if (!firebaseInitialized && config.firebase.credentials) {
    admin.initializeApp({
      credential: admin.credential.cert(config.firebase.credentials),
    });
    firebaseInitialized = true;
  }
};

class PushService {
  constructor() {
    initializeFirebase();
  }

  /**
   * Send push notification to a user
   */
  async sendToUser(userId, notification) {
    try {
      // Get user's FCM tokens
      const tokens = await db.manyOrNone(`
        SELECT fcm_token FROM user_devices
        WHERE user_id = $1 AND fcm_token IS NOT NULL AND is_active = TRUE
      `, [userId]);

      if (tokens.length === 0) {
        logger.debug(`No FCM tokens for user ${userId}`);
        return { sent: 0 };
      }

      const fcmTokens = tokens.map(t => t.fcm_token);
      return this.sendToTokens(fcmTokens, notification);
    } catch (error) {
      logger.error('Push notification error:', error);
      return { sent: 0, error: error.message };
    }
  }

  /**
   * Send to multiple tokens
   */
  async sendToTokens(tokens, notification) {
    if (!firebaseInitialized) {
      logger.warn('Firebase not initialized');
      return { sent: 0 };
    }

    const { title, body, data = {}, imageUrl } = notification;

    const message = {
      notification: {
        title,
        body,
        ...(imageUrl && { imageUrl }),
      },
      data: {
        ...data,
        click_action: 'FLUTTER_NOTIFICATION_CLICK',
      },
      android: {
        notification: {
          channelId: 'shojogi_default',
          priority: 'high',
          defaultSound: true,
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
      tokens,
    };

    try {
      const response = await admin.messaging().sendEachForMulticast(message);
      
      // Handle failed tokens
      if (response.failureCount > 0) {
        const failedTokens = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            failedTokens.push(tokens[idx]);
            logger.debug(`FCM token failed: ${resp.error?.message}`);
          }
        });

        // Remove invalid tokens
        if (failedTokens.length > 0) {
          await db.none(`
            UPDATE user_devices SET fcm_token = NULL
            WHERE fcm_token = ANY($1)
          `, [failedTokens]);
        }
      }

      return {
        sent: response.successCount,
        failed: response.failureCount,
      };
    } catch (error) {
      logger.error('FCM send error:', error);
      throw error;
    }
  }

  /**
   * Send to topic
   */
  async sendToTopic(topic, notification) {
    if (!firebaseInitialized) return { sent: 0 };

    const message = {
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: notification.data || {},
      topic,
    };

    try {
      await admin.messaging().send(message);
      return { sent: 1 };
    } catch (error) {
      logger.error('FCM topic send error:', error);
      throw error;
    }
  }

  /**
   * Subscribe user to topic
   */
  async subscribeToTopic(userId, topic) {
    const tokens = await db.manyOrNone(`
      SELECT fcm_token FROM user_devices
      WHERE user_id = $1 AND fcm_token IS NOT NULL
    `, [userId]);

    if (tokens.length === 0) return;

    await admin.messaging().subscribeToTopic(
      tokens.map(t => t.fcm_token),
      topic
    );
  }
}

module.exports = new PushService();
```

---

### src/services/email.service.js

```javascript
/**
 * SHOJOGI - Email Service
 */

const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs').promises;
const handlebars = require('handlebars');
const config = require('../config');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.password,
      },
    });

    this.templatesDir = path.join(__dirname, '../templates/email');
    this.templateCache = new Map();
  }

  /**
   * Load and compile email template
   */
  async getTemplate(templateName) {
    if (this.templateCache.has(templateName)) {
      return this.templateCache.get(templateName);
    }

    const templatePath = path.join(this.templatesDir, `${templateName}.hbs`);
    const templateContent = await fs.readFile(templatePath, 'utf-8');
    const template = handlebars.compile(templateContent);
    
    this.templateCache.set(templateName, template);
    return template;
  }

  /**
   * Send email
   */
  async send(options) {
    const { to, subject, template, data, attachments } = options;

    if (config.env === 'development' && !config.email.enableInDev) {
      logger.info(`[DEV EMAIL] To: ${to}, Subject: ${subject}`);
      return { success: true, messageId: 'dev-' + Date.now() };
    }

    try {
      let html;
      
      if (template) {
        const compiledTemplate = await this.getTemplate(template);
        html = compiledTemplate({ ...data, appName: 'SHOJOGI', year: new Date().getFullYear() });
      } else {
        html = data.html;
      }

      const mailOptions = {
        from: `"SHOJOGI" <${config.email.from}>`,
        to,
        subject,
        html,
        ...(attachments && { attachments }),
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info(`Email sent to ${to}: ${result.messageId}`);
      
      return {
        success: true,
        messageId: result.messageId,
      };
    } catch (error) {
      logger.error('Email send error:', error);
      throw error;
    }
  }

  /**
   * Send OTP email
   */
  async sendOTP(email, otp, name) {
    return this.send({
      to: email,
      subject: 'Your SHOJOGI Verification Code',
      template: 'otp',
      data: {
        name: name || 'User',
        otp,
        expiryMinutes: 5,
      },
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcome(email, name) {
    return this.send({
      to: email,
      subject: 'Welcome to SHOJOGI! 🎉',
      template: 'welcome',
      data: {
        name,
        loginUrl: `${config.app.frontendUrl}/login`,
      },
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(email, name, resetToken) {
    const resetUrl = `${config.app.frontendUrl}/reset-password?token=${resetToken}`;
    
    return this.send({
      to: email,
      subject: 'Reset Your SHOJOGI Password',
      template: 'password-reset',
      data: {
        name,
        resetUrl,
        expiryHours: 1,
      },
    });
  }

  /**
   * Send shop approval notification
   */
  async sendShopApproved(email, shopName) {
    return this.send({
      to: email,
      subject: 'Your Shop is Approved! 🎊',
      template: 'shop-approved',
      data: {
        shopName,
        dashboardUrl: `${config.app.frontendUrl}/shop/dashboard`,
      },
    });
  }

  /**
   * Send loan status update
   */
  async sendLoanStatusUpdate(email, name, loanId, status, amount) {
    const statusMessages = {
      APPROVED: `Great news! Your loan of ৳${amount} has been approved.`,
      REJECTED: `We're sorry, your loan application could not be approved at this time.`,
      DISBURSED: `৳${amount} has been disbursed to your account.`,
    };

    return this.send({
      to: email,
      subject: `Loan Application Update - ${status}`,
      template: 'loan-status',
      data: {
        name,
        loanId,
        status,
        message: statusMessages[status],
        amount,
      },
    });
  }
}

module.exports = new EmailService();
```

---

## Testing Setup

### jest.config.js

```javascript
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/config/*.js',
    '!src/db/migrations/**',
  ],
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFilesAfterEnv: ['./tests/setup.js'],
  testTimeout: 30000,
  verbose: true,
};
```

---

### tests/setup.js

```javascript
/**
 * Jest Test Setup
 */

require('dotenv').config({ path: '.env.test' });

// Mock logger to reduce noise
jest.mock('../src/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
  http: jest.fn(),
}));

// Global test database setup
beforeAll(async () => {
  // Setup test database
});

afterAll(async () => {
  // Cleanup
});
```

---

### tests/__tests__/auth.test.js

```javascript
/**
 * Authentication Tests
 */

const request = require('supertest');
const app = require('../../src/app');
const { db } = require('../../src/db');

describe('Auth API', () => {
  const testUser = {
    phone: '01712345678',
    firstName: 'Test',
    lastName: 'User',
    password: 'Test@123',
    pin: '1234',
  };

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('userId');
    });

    it('should reject duplicate phone', async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(409);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ phone: '01712345678' })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.errors).toBeDefined();
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          phone: testUser.phone,
          password: testUser.password,
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
    });

    it('should reject invalid password', async () => {
      await request(app)
        .post('/api/v1/auth/login')
        .send({
          phone: testUser.phone,
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    let refreshToken;

    beforeAll(async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ phone: testUser.phone, password: testUser.password });
      refreshToken = res.body.data.refreshToken;
    });

    it('should refresh tokens', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
    });
  });
});
```

---

### tests/__tests__/dues.test.js

```javascript
/**
 * Dues API Tests
 */

const request = require('supertest');
const app = require('../../src/app');

describe('Dues API', () => {
  let shopToken;
  let userToken;
  let testDueId;

  beforeAll(async () => {
    // Get shop auth token
    const shopRes = await request(app)
      .post('/api/v1/auth/shop/login')
      .send({ phone: '01800000001', password: 'Shop@123' });
    shopToken = shopRes.body.data.accessToken;

    // Get user auth token
    const userRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ phone: '01712345678', password: 'Test@123' });
    userToken = userRes.body.data.accessToken;
  });

  describe('POST /api/v1/dues', () => {
    it('should create a new due (shop)', async () => {
      const res = await request(app)
        .post('/api/v1/dues')
        .set('Authorization', `Bearer ${shopToken}`)
        .send({
          userId: 1,
          amount: 500,
          dueDays: 7,
          description: 'Test purchase',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('due_id');
      testDueId = res.body.data.due_id;
    });

    it('should reject user creating due', async () => {
      await request(app)
        .post('/api/v1/dues')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          userId: 1,
          amount: 500,
        })
        .expect(403);
    });
  });

  describe('GET /api/v1/users/dues', () => {
    it('should get user dues', async () => {
      const res = await request(app)
        .get('/api/v1/users/dues')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/v1/dues/:id/cancel', () => {
    it('should cancel a due (shop)', async () => {
      const res = await request(app)
        .post(`/api/v1/dues/${testDueId}/cancel`)
        .set('Authorization', `Bearer ${shopToken}`)
        .send({ reason: 'Customer returned item' })
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });
});
```

---

## Docker Setup

### Dockerfile

```dockerfile
# SHOJOGI Backend Dockerfile

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source
COPY . .

# Production stage
FROM node:20-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S shojogi -u 1001

# Copy from builder
COPY --from=builder --chown=shojogi:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=shojogi:nodejs /app/src ./src
COPY --from=builder --chown=shojogi:nodejs /app/package.json ./

# Set environment
ENV NODE_ENV=production

# Switch to non-root user
USER shojogi

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start application
CMD ["node", "src/server.js"]
```

---

### docker-compose.yml

```yaml
version: '3.8'

services:
  api:
    build: .
    container_name: shojogi-api
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@db:5432/shojogi
    depends_on:
      db:
        condition: service_healthy
    networks:
      - shojogi-network
    volumes:
      - ./uploads:/app/uploads

  db:
    image: postgres:16-alpine
    container_name: shojogi-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: shojogi
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    networks:
      - shojogi-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

networks:
  shojogi-network:
    driver: bridge

volumes:
  postgres-data:
```

---

## API Documentation Summary

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | - |
| POST | `/auth/login` | User login | - |
| POST | `/auth/login/pin` | Login with PIN | - |
| POST | `/auth/refresh` | Refresh tokens | - |
| POST | `/auth/logout` | Logout | ✓ |
| POST | `/auth/otp/send` | Send OTP | - |
| POST | `/auth/otp/verify` | Verify OTP | - |
| POST | `/auth/password/forgot` | Request reset | - |
| POST | `/auth/password/reset` | Reset password | - |
| PATCH | `/auth/password/change` | Change password | ✓ |
| POST | `/auth/shop/register` | Register shop | - |
| POST | `/auth/shop/login` | Shop login | - |

### User Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users/profile` | Get profile | User |
| PATCH | `/users/profile` | Update profile | User |
| GET | `/users/credit-score` | Get credit score | User |
| GET | `/users/dues` | Get dues list | User |
| GET | `/users/dues/summary` | Due summary | User |
| GET | `/users/saved-shops` | Saved shops | User |
| POST | `/users/saved-shops` | Save a shop | User |
| GET | `/users/preferences` | Get preferences | User |
| PATCH | `/users/preferences` | Update preferences | User |
| GET | `/users/sessions` | Active sessions | User |

### Shop Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/shops/profile` | Get shop profile | Shop |
| PATCH | `/shops/profile` | Update profile | Shop |
| PATCH | `/shops/settings` | Update settings | Shop |
| GET | `/shops/dashboard` | Dashboard data | Shop |
| GET | `/shops/customers` | Customer list | Shop |
| POST | `/shops/customers/:id/block` | Block customer | Shop |
| GET | `/shops/staff` | Staff list | Shop |
| POST | `/shops/staff` | Add staff | Shop |

### Due Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/dues` | Create due | Shop |
| GET | `/dues/:id` | Get due | User/Shop |
| POST | `/dues/:id/cancel` | Cancel due | Shop |
| GET | `/dues/shop` | Shop's dues | Shop |
| GET | `/dues/shop/summary` | Shop summary | Shop |
| GET | `/dues/shop/analytics` | Analytics | Shop |

### Payment Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/payments/initiate` | Start payment | User |
| GET | `/payments/history` | Payment history | User |
| POST | `/payments/cash` | Record cash | Shop |

---

## Environment Variables Reference

```env
# Application
NODE_ENV=development
PORT=3000
APP_NAME=SHOJOGI
API_VERSION=v1
FRONTEND_URL=http://localhost:3001

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shojogi
DB_USER=postgres
DB_PASSWORD=your_password
DB_SSL=false
DB_POOL_MAX=30

# JWT
JWT_ACCESS_SECRET=your-256-bit-secret
JWT_REFRESH_SECRET=your-256-bit-refresh-secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Encryption
ENCRYPTION_KEY=32-character-encryption-key-here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@email.com
EMAIL_PASSWORD=your_password
EMAIL_FROM=noreply@shojogi.com

# Payment Gateways
SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_password
SSLCOMMERZ_IS_LIVE=false

BKASH_APP_KEY=your_app_key
BKASH_APP_SECRET=your_app_secret
BKASH_USERNAME=your_username
BKASH_PASSWORD=your_password
BKASH_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Logging
LOG_LEVEL=info
LOG_FILE_PATH=./logs
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] Update environment variables
- [ ] Run database migrations
- [ ] Test all API endpoints
- [ ] Configure SSL/TLS certificates
- [ ] Set up monitoring (PM2, New Relic, etc.)
- [ ] Configure backup strategy

### Security Checklist

- [ ] Enable HTTPS only
- [ ] Configure CORS properly
- [ ] Set secure cookie options
- [ ] Enable rate limiting
- [ ] Configure firewall rules
- [ ] Set up intrusion detection

### Performance Checklist

- [ ] Enable gzip compression
- [ ] Configure database connection pooling
- [ ] Optimize database queries
- [ ] Enable CDN for static files
- [ ] Configure in-memory cache TTL settings

---

## Conclusion

This backend architecture provides a robust, scalable foundation for the SHOJOGI platform with:

- __Multi-entity Authentication__: Support for Users, Shops, Banks, and Admins
- __Credit Score System__: Real-time scoring with tier-based benefits
- __Due Management__: Complete lifecycle from creation to payment
- __Payment Integration__: SSLCommerz, bKash, Nagad support
- __Background Jobs__: Scheduled reminders, notifications, score calculations via node-cron
- __Security__: Rate limiting, encryption, audit logging
- __Scalability__: Docker support, connection pooling, in-memory caching

The modular architecture allows for easy extension and maintenance as the platform grows.
