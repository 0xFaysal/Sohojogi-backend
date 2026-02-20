require("dotenv").config();

const config = {
    app: {
        name: process.env.APP_NAME || "SHOJOGI",
        env: process.env.NODE_ENV || "development",
        port: parseInt(process.env.PORT, 10) || 5000,
        apiVersion: process.env.API_VERSION || "v1",
        corsOrigin: process.env.CORS_ORIGIN
            ? process.env.CORS_ORIGIN.split(",")
            : ["*"],
        url: process.env.APP_URL,
        frontendUrl: process.env.FRONTEND_URL,
        isProduction: process.env.NODE_ENV === "production",
        isDevelopment: process.env.NODE_ENV === "development",
    },
    db: {
        uri: process.env.DATABASE_URL || process.env.URI,
    },
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET,
        refreshSecret: process.env.JWT_REFRESH_SECRET,
        accessExpiry: process.env.JWT_ACCESS_EXPIRY,
        refreshExpiry: process.env.JWT_REFRESH_EXPIRY,
    },

    bcrypt: {
        saltRounds: process.env.BCRYPT_SALT_ROUNDS || 10,
    },

    email: {
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT, 10) || 587,
        secure: process.env.EMAIL_SECURE === "true",
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
        from: process.env.EMAIL_FROM || `"SHOJOGI" <noreply@shojogi.com>`,
    },

    logging: {
        level: process.env.LOG_LEVEL || "info",
        filePath: process.env.LOG_FILE_PATH || "./log",
    },

    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    },

    sslcommerz: {
        storeId: process.env.SSLCZ_STORE_ID || "",
        storePassword: process.env.SSLCZ_STORE_PASSWORD || "",
        isLive: process.env.SSLCZ_IS_LIVE === "true",
        // Callback URLs (override with env vars in production)
        successUrl:
            process.env.SSLCZ_SUCCESS_URL ||
            `${process.env.APP_URL || "http://localhost:5000"}/api/v1/payments/ssl/success`,
        failUrl:
            process.env.SSLCZ_FAIL_URL ||
            `${process.env.APP_URL || "http://localhost:5000"}/api/v1/payments/ssl/fail`,
        cancelUrl:
            process.env.SSLCZ_CANCEL_URL ||
            `${process.env.APP_URL || "http://localhost:5000"}/api/v1/payments/ssl/cancel`,
        ipnUrl:
            process.env.SSLCZ_IPN_URL ||
            `${process.env.APP_URL || "http://localhost:5000"}/api/v1/payments/ssl/ipn`,
        frontendRedirect: process.env.FRONTEND_URL || "http://localhost:3000",
    },
};

module.exports = config;
