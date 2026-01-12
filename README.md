# SOHOJOGI Backend API

The backend for the Sohojogi financial ecosystem, built with Node.js, Express, and PostgreSQL. It provides a robust API for Shop Management (POS, Inventory, Digital Khata), User Banking Services (Loans, Wallets), and Bank Integrations.

## 🛠 Technology Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| **Runtime** | Node.js 20 LTS | Server runtime |
| **Framework** | Express.js 4.x | Web framework |
| **Database** | PostgreSQL 16+ | Relational Data Store |
| **DB Client** | pg-promise | PostgreSQL client & query builder |
| **Auth** | JWT + bcrypt | Authentication & Security |
| **Validation** | Joi | Input validation |
| **Logging** | Winston + Morgan | System & Request logging |
| **Storage** | Multer | Local file handling (uploads) |

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [PostgreSQL](https://www.postgresql.org/) (v14 or higher)

### Installation

1. **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd Sohojogi/backend
    ```

2. **Install dependencies:**

    ```bash
    npm install
    ```

3. **Environment Configuration:**
    Create a `.env` file in the root of the backend directory. You can copy the structure from a `.env.example` file (if available) or use the variables below:

    ```env
    # App Config
    NODE_ENV=development
    PORT=5000
    API_VERSION=v1
    
    # Database Config
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=sohojogi_db
    DB_USER=postgres
    DB_PASSWORD=your_password
    
    # JWT Secrets
    JWT_ACCESS_SECRET=your_super_secret_access_key
    JWT_REFRESH_SECRET=your_super_secret_refresh_key
    JWT_ACCESS_EXPIRY=15m
    JWT_REFRESH_EXPIRY=7d
    
    # Security
    BCRYPT_SALT_ROUNDS=12
    CORS_ORIGIN=http://localhost:3000
    ```

4. **Database Setup:**

    Ensure your PostgreSQL server is running and create the database:

    ```sql
    CREATE DATABASE sohojogi_db;
    ```

    Run the migrations to set up the schema:

    ```bash
    npm run migrate
    ```

5. **Run the Server:**

    ```bash
    npm run dev
    ```

    The API will be available at `http://localhost:5000`.

## 📂 Project Structure

```
backend/
├── src/
│   ├── app.js               # App entry point
│   ├── server.js            # Server startup
│   ├── config/              # Configuration files
│   ├── modules/             # Feature-based folder structure
│   │   ├── auth/            # Authentication (User, Shop, Bank, Admin)
│   │   ├── location/        # Geolocation data (Divisions, Districts, etc.)
│   │   ├── shop/            # Shop management features
│   │   └── ...
│   ├── middlewares/         # Global middlewares (Auth, Error, RateLimit)
│   ├── utils/               # Helper utilities (Logger, ApiResponse, etc.)
│   └── services/            # Shared services (Email, Upload)
├── scripts/                 # Maintenance scripts
├── logs/                    # Application logs
└── uploads/                 # File storage
```

## 📜 Database Schema

The database uses PostgreSQL with a focus on data integrity using extensive foreign keys and check constraints.

- **Core Data Types**: `UUID` for public IDs, `TIMESTAMPTZ` for dates, `DECIMAL` for financials.
- **Tables**: Users, Shops, Products, Sales, Dues (Khata), Banks, Loans, Transactions.

See `schema.md` for the full database documentation.

## 🧪 NPM Scripts

- `npm start`: Run the server in production mode.
- `npm run dev`: Run the server in development mode with Nodemon.
- `npm run migrate`: Run database migrations.
- `npm run simple_migration`: Run the custom migration tool.
- `npm test`: Run tests (Jest).

## 🔒 Security Features

- **Helmet**: secure HTTP headers.
- **Rate Limiting**: protects against brute-force attacks.
- **Input Sanitization**: prevents XSS and Injection attacks.
- **Role-Based Access Control (RBAC)**: granular permission management.
