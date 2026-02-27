const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const cookieParser = require("cookie-parser");
const config = require("./config");
const logger = require("./utils/logger");
const {sanitizeInput} = require("./middlewares/sanitize.middleware");

// Import routes
const {authRoutes} = require("./modules/auth/common");
const {userRoutes} = require("./modules/auth/user");
const {profileRoutes} = require("./modules/user/profile");
const {routes: creditScoreRoutes} = require("./modules/user/credit-score");
const {routes: shopDiscoveryRoutes} = require("./modules/user/shop-discovery");
const {routes: transactionsRoutes} = require("./modules/user/transactions");
const {routes: loansRoutes} = require("./modules/user/loans");
const {routes: securityRoutes} = require("./modules/user/security");
const {chatRoutes} = require("./modules/common/chat");
const {feedbackRoutes} = require("./modules/common/feedback");
const {
    createUserNotificationRoutes,
    createShopNotificationRoutes,
    createBankNotificationRoutes,
    createAdminNotificationRoutes,
} = require("./modules/common/notifications");
const {authenticate: authenticateUser} = require("./middlewares/auth");
const {authenticateShop} = require("./middlewares/shopAuth");
const {authenticateBank} = require("./middlewares/bankAuth");
const {authenticateAdmin} = require("./middlewares/adminAuth");
const {locationRoutes} = require("./modules/location");
const {shopRoutes} = require("./modules/auth/shop");
const {bankRoutes} = require("./modules/auth/bank");
const {adminRoutes} = require("./modules/auth/admin");
const {creditScoreAdminRoutes} = require("./modules/admin");

// Shop Module routes (profile, customers, dues, etc.)
const {profileRoutes: shopProfileRoutes} = require("./modules/shop/profile");
const {tierRoutes: shopTierRoutes} = require("./modules/shop/profile/tier");
const {
    customersRoutes: shopCustomersRoutes,
} = require("./modules/shop/customers");
const {dueRoutes: shopDueRoutes} = require("./modules/shop/due");
const {productsRoutes: shopProductsRoutes} = require("./modules/shop/products");
const {reportsRoutes: shopReportsRoutes} = require("./modules/shop/reports");
const {paymentsRoutes: shopPaymentsRoutes} = require("./modules/shop/payments");
const {posRoutes: shopPosRoutes} = require("./modules/shop/pos");
const {
    communicationRoutes: shopCommunicationRoutes,
} = require("./modules/shop/communication");
const {reviewsRoutes: shopReviewsRoutes} = require("./modules/shop/reviews");
const sslCallbackRoutes = require("./modules/common/ssl-callback.routes");

// Bank Module routes (dashboard, applications, reports, loan-products, campaigns)
const {dashboardRoutes: bankDashboardRoutes} = require("./modules/bank/dashboard");
const {applicationsRoutes: bankApplicationsRoutes} = require("./modules/bank/applications");
const {reportsRoutes: bankReportsRoutes} = require("./modules/bank/reports");
const {loanProductsRoutes: bankLoanProductsRoutes} = require("./modules/bank/loan-products");
const {campaignsRoutes: bankCampaignsRoutes} = require("./modules/bank/campaigns");
const {loanProductsController: publicLoanProductsController} = require("./modules/bank/loan-products");

// Import services
const CleanupService = require("./services/cleanup.service");

// Create Express app
const app = express();

app.set("trust proxy", 1);

//=====================
// Middleware Setup
//=====================
app.use(helmet()); // Security headers
app.use(
    cors({
        origin: config.app.corsOrigin,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization"],
    }),
); // Enable CORS

app.use(
    morgan(config.app.isDevelopment ? "dev" : "combined", {
        stream: logger.stream,
    }),
); // HTTP request logging

app.use(express.json({limit: "10mb"})); // Body parser
app.use(express.urlencoded({extended: true, limit: "10mb"})); // URL-encoded parser
app.use(cookieParser()); // Cookie parser for refresh tokens
app.use(sanitizeInput); // Sanitize all inputs

// Static files for uploads — only needed for legacy local files (not used on Vercel)
// On Vercel, all new uploads go to Cloudinary and are served via Cloudinary URLs
if (!config.app.isProduction) {
    app.use(
        "/uploads",
        (req, res, next) => {
            res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
            next();
        },
        express.static(path.join(__dirname, "../uploads")),
    );
}

//=====================
// Health Check Endpoint
//=====================
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SHOJOGI API is running",
        timestamp: new Date().toISOString(),
        environment: config.app.env,
    });
});

//=====================
//API Routes
//=====================

// Common Auth routes (shared across all user types: USER, SHOP, BANK, ADMIN)
app.use(`/api/${config.app.apiVersion}/auth`, authRoutes);

// User Auth routes
app.use(`/api/${config.app.apiVersion}/user`, userRoutes);

// User Profile routes (profile management, preferences, devices, sessions)
app.use(`/api/${config.app.apiVersion}/user/profile`, profileRoutes);

// User Credit Score routes (credit score, disputes, tier benefits)
app.use(`/api/${config.app.apiVersion}/user/credit`, creditScoreRoutes);

// User Shop Discovery routes (browse, search, favorites, reviews)
app.use(`/api/${config.app.apiVersion}/user/shops`, shopDiscoveryRoutes);

// User Transactions routes (dues, payments, disputes)
app.use(`/api/${config.app.apiVersion}/user/transactions`, transactionsRoutes);

// User Notifications routes (alerts, preferences, reminders) - Using common module
app.use(
    `/api/${config.app.apiVersion}/user/notifications`,
    createUserNotificationRoutes(authenticateUser),
);

// User Bank Loans routes (eligibility, offers, applications, repayment)
app.use(`/api/${config.app.apiVersion}/user/loans`, loansRoutes);

// User Security routes (2FA, biometric, PIN, devices, privacy, activity)
app.use(`/api/${config.app.apiVersion}/user/security`, securityRoutes);

// =====================
// COMMON ROUTES (All User Types)
// =====================

// Chat routes (real-time messaging for USER, SHOP, BANK, ADMIN)
app.use(`/api/${config.app.apiVersion}/chat`, chatRoutes);

// Feedback routes (submit feedback - USER, SHOP, BANK | manage - ADMIN)
app.use(`/api/${config.app.apiVersion}/feedback`, feedbackRoutes);

// Shop routes (registration, login, staff management)
app.use(`/api/${config.app.apiVersion}/shop`, shopRoutes);

// Shop Profile routes (profile, settings, bank accounts, working hours)
app.use(`/api/${config.app.apiVersion}/shop/profile`, shopProfileRoutes);

// Shop Subscription/Tier routes (plans, upgrades, trials, billing)
app.use(`/api/${config.app.apiVersion}/shop/subscription`, shopTierRoutes);

// Shop Customer routes (customers, credit verification, transactions)
app.use(`/api/${config.app.apiVersion}/shop/customers`, shopCustomersRoutes);

// Shop Due routes (dues, payments, reminders, overdue management)
app.use(`/api/${config.app.apiVersion}/shop/dues`, shopDueRoutes);

// Shop Products routes (products, categories, inventory management)
app.use(`/api/${config.app.apiVersion}/shop/products`, shopProductsRoutes);

// Shop Reports routes (analytics, daily/weekly/monthly reports)
app.use(`/api/${config.app.apiVersion}/shop/reports`, shopReportsRoutes);

// Shop Payments routes (SSL payments, settlements, receipts, disbursements)
app.use(`/api/${config.app.apiVersion}/shop/payments`, shopPaymentsRoutes);

// Shop POS routes (point of sale, cart, checkout, hold/resume, receipts)
app.use(`/api/${config.app.apiVersion}/shop/pos`, shopPosRoutes);

// Shop Communication routes (bulk SMS, templates, reminders)
app.use(
    `/api/${config.app.apiVersion}/shop/communication`,
    shopCommunicationRoutes,
);

// Shop Reviews routes (ratings, reviews, responses, analytics)
app.use(`/api/${config.app.apiVersion}/shop/reviews`, shopReviewsRoutes);

// Shop Notifications routes (push alerts, approval alerts, payment alerts, etc.)
app.use(
    `/api/${config.app.apiVersion}/shop/notifications`,
    createShopNotificationRoutes(authenticateShop),
);

// Bank routes (login, profile - banks are created by admin)
app.use(`/api/${config.app.apiVersion}/bank`, bankRoutes);

// Bank User Access routes (search users, view profiles, financial data, credit history)
const bankUserAccessRoutes = require("./modules/bank/users/userAccess.routes");
app.use(
    `/api/${config.app.apiVersion}/bank/users`,
    authenticateBank,
    bankUserAccessRoutes,
);

// Bank Notifications routes
app.use(
    `/api/${config.app.apiVersion}/bank/notifications`,
    createBankNotificationRoutes(authenticateBank),
);

// Bank Dashboard routes (overview stats, monthly history, top borrowers)
app.use(
    `/api/${config.app.apiVersion}/bank/dashboard`,
    authenticateBank,
    bankDashboardRoutes,
);

// Bank Applications routes (loan applications, user details, credit history)
app.use(
    `/api/${config.app.apiVersion}/bank/applications`,
    authenticateBank,
    bankApplicationsRoutes,
);

// Bank Reports routes (loan summary, disbursement, repayment reports)
app.use(
    `/api/${config.app.apiVersion}/bank/reports`,
    authenticateBank,
    bankReportsRoutes,
);

// Bank Loan Products routes (loan schemes, products management)
app.use(
    `/api/${config.app.apiVersion}/bank/loan-products`,
    authenticateBank,
    bankLoanProductsRoutes,
);

// Bank Campaigns routes (targeted notifications, email campaigns)
app.use(
    `/api/${config.app.apiVersion}/bank/campaigns`,
    authenticateBank,
    bankCampaignsRoutes,
);

// Public Loan Products route (for users to view available loan products - no auth required)
app.get(
    `/api/${config.app.apiVersion}/loan-products/public`,
    publicLoanProductsController.getPublicLoanProducts,
);

// Admin routes (login, platform management, approvals)
app.use(`/api/${config.app.apiVersion}/admin`, adminRoutes);

// Admin Notifications routes
app.use(
    `/api/${config.app.apiVersion}/admin/notifications`,
    createAdminNotificationRoutes(authenticateAdmin),
);

// Admin Credit Score routes (user scores, disputes, configuration)
app.use(`/api/${config.app.apiVersion}/admin/credit`, creditScoreAdminRoutes);

// Location routes (public - for registration forms)
app.use(`/api/${config.app.apiVersion}/locations`, locationRoutes);

// SSLCommerz payment callback routes (public - no auth, called by SSLCommerz servers)
app.use(`/api/${config.app.apiVersion}/payments/ssl`, sslCallbackRoutes);

// API welcome route
app.get(`/api/${config.app.apiVersion}`, (req, res) => {
    res.json({
        success: true,
        message: `Welcome to SHOJOGI API ${config.app.apiVersion}`,
        documentation: `/api/${config.app.apiVersion}/docs`, // Future: Swagger docs
    });
});

//=====================
// Scheduled Tasks
//=====================
// Start cleanup scheduler (deletes expired OTPs, sessions, etc.)
CleanupService.startScheduledCleanup();

//=====================
// Global Error Handling
//=====================

//404 Not Found handler
app.use((req, res, next) => {
    const ApiError = require("./utils/ApiError");
    next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// Global error handler
app.use((err, req, res, next) => {
    const logger = require("./utils/logger");

    // Log the error
    logger.logError(err, req);

    // Determine status code
    const statusCode = err.statusCode || 500;

    // Prepare error response
    const errorResponse = {
        success: false,
        message: err.message || "Internal Server Error",
        ...(config.app.isDevelopment && {stack: err.stack}),
        ...(err.errors && err.errors.length && {errors: err.errors}),
    };

    res.status(statusCode).json(errorResponse);
});

module.exports = app;
