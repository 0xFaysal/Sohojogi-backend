require('dotenv').config();

const config ={
    app:{
            name: process.env.APP_NAME || 'SHOJOGI',
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT, 10) || 5000,
    apiVersion: process.env.API_VERSION || 'v1',
    url: process.env.APP_URL,
    frontendUrl: process.env.FRONTEND_URL,
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development'
    },
    db:{
    uri: process.env.DATABASE_URL || process.env.URI
},
    jwt:{
        accessSecret: process.env.JWT_ACCESS_SECRET,
        refreshSecret: process.env.JWT_REFRESH_SECRET,
        accessExpiry: process.env.JWT_ACCESS_EXPIRY,
        refreshExpiry: process.env.JWT_REFRESH_EXPIRY
    },

    bcrypt:{
        saltRounds: process.env.BCRYPT_SALT_ROUNDS || 10
    } ,
    logging:{
        level: process.env.LOG_LEVEL || 'info',
        filePath: process.env.LOG_FILE_PATH || './log'
    }

}

module.exports = config;