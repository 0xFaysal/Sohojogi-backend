/**
 * Admin Content & App Management Validation
 * ==========================================
 * Request validation schemas for content and app management
 */

const Joi = require("joi");

// Common constants
const APPLICABLE_TO = ["USER", "SHOP", "BANK", "ALL"];
const BANNER_PLACEMENTS = [
    "HOME",
    "SHOP_LIST",
    "DASHBOARD",
    "CHECKOUT",
    "PROFILE",
    "SPLASH",
];
const TARGET_AUDIENCES = [
    "ALL",
    "USER",
    "SHOP",
    "BANK",
    "NEW_USERS",
    "PREMIUM",
];
const PLATFORMS = ["ANDROID", "IOS", "WEB"];
const APP_TYPES = ["USER_APP", "SHOP_APP", "BANK_APP"];
const THANA_TYPES = ["UPAZILA", "THANA", "CITY_CORPORATION", "MUNICIPALITY"];
const DOCUMENT_TYPES = [
    "terms_conditions",
    "privacy_policy",
    "refund_policy",
    "about_us",
];

/**
 * ==========================================
 * FAQ VALIDATION SCHEMAS
 * ==========================================
 */

const getFAQsSchema = Joi.object({
    category_id: Joi.number().integer().positive(),
    applicable_to: Joi.string().valid(...APPLICABLE_TO),
    is_active: Joi.boolean(),
    search: Joi.string().max(200),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sort_by: Joi.string().valid(
        "sort_order",
        "created_at",
        "view_count",
        "helpful_count",
        "question",
    ),
    sort_order: Joi.string().valid("ASC", "DESC").default("ASC"),
});

const createFAQSchema = Joi.object({
    question: Joi.string().min(10).max(500).required(),
    answer: Joi.string().min(10).max(5000).required(),
    applicable_to: Joi.string()
        .valid(...APPLICABLE_TO)
        .default("ALL"),
    sort_order: Joi.number().integer().min(0).default(0),
    is_active: Joi.boolean().default(true),
});

const updateFAQSchema = Joi.object({
    question: Joi.string().min(10).max(500),
    answer: Joi.string().min(10).max(5000),
    applicable_to: Joi.string().valid(...APPLICABLE_TO),
    sort_order: Joi.number().integer().min(0),
    is_active: Joi.boolean(),
}).min(1);

const reorderFAQsSchema = Joi.object({
    faq_orders: Joi.array()
        .items(
            Joi.object({
                id: Joi.number().integer().positive().required(),
                sort_order: Joi.number().integer().min(0).required(),
            }),
        )
        .min(1)
        .required(),
});

/**
 * ==========================================
 * HELP ARTICLES VALIDATION SCHEMAS
 * ==========================================
 */

const getHelpArticlesSchema = Joi.object({
    category: Joi.string().max(100),
    is_published: Joi.boolean(),
    search: Joi.string().max(200),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
});

const createHelpArticleSchema = Joi.object({
    slug: Joi.string()
        .pattern(/^[a-z0-9-]+$/)
        .min(3)
        .max(100)
        .required(),
    title: Joi.string().min(5).max(200).required(),
    content: Joi.string().min(50).max(50000).required(),
    category: Joi.string().max(100),
    applicable_to: Joi.string()
        .valid(...APPLICABLE_TO)
        .default("ALL"),
    sort_order: Joi.number().integer().min(0).default(0),
    is_published: Joi.boolean().default(true),
});

const updateHelpArticleSchema = Joi.object({
    title: Joi.string().min(5).max(200),
    content: Joi.string().min(50).max(50000),
    category: Joi.string().max(100),
    applicable_to: Joi.string().valid(...APPLICABLE_TO),
    sort_order: Joi.number().integer().min(0),
    is_published: Joi.boolean(),
}).min(1);

/**
 * ==========================================
 * LEGAL DOCUMENTS VALIDATION SCHEMAS
 * ==========================================
 */

const getLegalDocumentSchema = Joi.object({
    documentType: Joi.string()
        .valid(...DOCUMENT_TYPES)
        .required(),
});

const updateLegalDocumentSchema = Joi.object({
    content: Joi.string().min(100).max(100000).required(),
    version: Joi.string()
        .pattern(/^\d+\.\d+(\.\d+)?$/)
        .default("1.0"),
});

/**
 * ==========================================
 * BANNER VALIDATION SCHEMAS
 * ==========================================
 */

const getBannersSchema = Joi.object({
    placement: Joi.string().valid(...BANNER_PLACEMENTS),
    is_active: Joi.boolean(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
});

const createBannerSchema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    image_url: Joi.string().uri().max(500).required(),
    link_url: Joi.string().uri().max(500).allow("", null),
    placement: Joi.string()
        .valid(...BANNER_PLACEMENTS)
        .default("HOME"),
    target_audience: Joi.string()
        .valid(...TARGET_AUDIENCES)
        .default("ALL"),
    start_date: Joi.date().iso(),
    end_date: Joi.date().iso().greater(Joi.ref("start_date")),
    sort_order: Joi.number().integer().min(0).default(0),
    is_active: Joi.boolean().default(true),
});

const updateBannerSchema = Joi.object({
    name: Joi.string().min(3).max(100),
    image_url: Joi.string().uri().max(500),
    link_url: Joi.string().uri().max(500).allow("", null),
    placement: Joi.string().valid(...BANNER_PLACEMENTS),
    target_audience: Joi.string().valid(...TARGET_AUDIENCES),
    start_date: Joi.date().iso(),
    end_date: Joi.date().iso(),
    sort_order: Joi.number().integer().min(0),
    is_active: Joi.boolean(),
}).min(1);

/**
 * ==========================================
 * SHOP TYPES VALIDATION SCHEMAS
 * ==========================================
 */

const getShopTypesSchema = Joi.object({
    is_active: Joi.boolean(),
    search: Joi.string().max(100),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(50),
});

const createShopTypeSchema = Joi.object({
    type_name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(500).allow("", null),
    icon: Joi.string().max(200).allow("", null),
    is_active: Joi.boolean().default(true),
});

const updateShopTypeSchema = Joi.object({
    type_name: Joi.string().min(2).max(100),
    description: Joi.string().max(500).allow("", null),
    icon: Joi.string().max(200).allow("", null),
    is_active: Joi.boolean(),
}).min(1);

/**
 * ==========================================
 * LOCATION DATA VALIDATION SCHEMAS
 * ==========================================
 */

const getDivisionsSchema = Joi.object({
    is_active: Joi.boolean(),
    search: Joi.string().max(100),
});

const getDistrictsSchema = Joi.object({
    division_id: Joi.number().integer().positive(),
    is_active: Joi.boolean(),
    search: Joi.string().max(100),
});

const getThanasSchema = Joi.object({
    district_id: Joi.number().integer().positive(),
    is_active: Joi.boolean(),
    search: Joi.string().max(100),
});

const createDivisionSchema = Joi.object({
    division_name: Joi.string().min(2).max(100).required(),
    division_name_bn: Joi.string().min(2).max(100).required(),
    division_code: Joi.string().min(1).max(10).required(),
    is_active: Joi.boolean().default(true),
});

const createDistrictSchema = Joi.object({
    division_id: Joi.number().integer().positive().required(),
    district_name: Joi.string().min(2).max(100).required(),
    district_name_bn: Joi.string().min(2).max(100).required(),
    district_code: Joi.string().min(1).max(10).required(),
    is_active: Joi.boolean().default(true),
});

const createThanaSchema = Joi.object({
    district_id: Joi.number().integer().positive().required(),
    thana_name: Joi.string().min(2).max(100).required(),
    thana_name_bn: Joi.string().min(2).max(100).required(),
    thana_code: Joi.string().min(1).max(10).required(),
    thana_type: Joi.string()
        .valid(...THANA_TYPES)
        .default("UPAZILA"),
    is_active: Joi.boolean().default(true),
});

const updateLocationSchema = Joi.object({
    division_name: Joi.string().min(2).max(100),
    division_name_bn: Joi.string().min(2).max(100),
    division_code: Joi.string().min(1).max(10),
    district_name: Joi.string().min(2).max(100),
    district_name_bn: Joi.string().min(2).max(100),
    district_code: Joi.string().min(1).max(10),
    thana_name: Joi.string().min(2).max(100),
    thana_name_bn: Joi.string().min(2).max(100),
    thana_code: Joi.string().min(1).max(10),
    thana_type: Joi.string().valid(...THANA_TYPES),
    is_active: Joi.boolean(),
}).min(1);

const locationParamsSchema = Joi.object({
    locationType: Joi.string()
        .valid("division", "district", "thana")
        .required(),
    locationId: Joi.number().integer().positive().required(),
});

/**
 * ==========================================
 * PUSH NOTIFICATION CONFIG VALIDATION
 * ==========================================
 */

const updatePushNotificationConfigSchema = Joi.object({
    enabled: Joi.boolean(),
    provider: Joi.string().valid("FIREBASE", "ONESIGNAL", "AWS_SNS"),
    firebase_config: Joi.object({
        project_id: Joi.string(),
        api_key: Joi.string(),
        sender_id: Joi.string(),
    }),
    apns_config: Joi.object({
        key_id: Joi.string(),
        team_id: Joi.string(),
        bundle_id: Joi.string(),
    }),
    default_priority: Joi.string().valid("HIGH", "NORMAL", "LOW"),
    quiet_hours_enabled: Joi.boolean(),
    quiet_hours_start: Joi.string().pattern(/^\d{2}:\d{2}$/),
    quiet_hours_end: Joi.string().pattern(/^\d{2}:\d{2}$/),
    max_retries: Joi.number().integer().min(0).max(10),
    retry_interval: Joi.number().integer().min(1).max(3600),
}).min(1);

/**
 * ==========================================
 * FEATURE FLAGS VALIDATION SCHEMAS
 * ==========================================
 */

const getFeatureFlagsSchema = Joi.object({
    is_enabled: Joi.boolean(),
    search: Joi.string().max(100),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(50),
});

const createFeatureFlagSchema = Joi.object({
    flag_name: Joi.string()
        .pattern(/^[A-Z][A-Z0-9_]*$/)
        .min(3)
        .max(100)
        .required(),
    description: Joi.string().max(500).allow("", null),
    is_enabled: Joi.boolean().default(false),
    rollout_percentage: Joi.number().integer().min(0).max(100).default(100),
    target_audience: Joi.object({
        user_types: Joi.array().items(
            Joi.string().valid("USER", "SHOP", "BANK"),
        ),
        regions: Joi.array().items(Joi.string()),
        min_app_version: Joi.string(),
    }),
    conditions: Joi.object({
        start_date: Joi.date().iso(),
        end_date: Joi.date().iso(),
        min_user_age_days: Joi.number().integer().min(0),
        platforms: Joi.array().items(Joi.string().valid(...PLATFORMS)),
    }),
    expires_at: Joi.date().iso(),
});

const updateFeatureFlagSchema = Joi.object({
    flag_name: Joi.string()
        .pattern(/^[A-Z][A-Z0-9_]*$/)
        .min(3)
        .max(100),
    description: Joi.string().max(500).allow("", null),
    is_enabled: Joi.boolean(),
    rollout_percentage: Joi.number().integer().min(0).max(100),
    target_audience: Joi.object({
        user_types: Joi.array().items(
            Joi.string().valid("USER", "SHOP", "BANK"),
        ),
        regions: Joi.array().items(Joi.string()),
        min_app_version: Joi.string(),
    }),
    conditions: Joi.object({
        start_date: Joi.date().iso(),
        end_date: Joi.date().iso(),
        min_user_age_days: Joi.number().integer().min(0),
        platforms: Joi.array().items(Joi.string().valid(...PLATFORMS)),
    }),
    expires_at: Joi.date().iso().allow(null),
}).min(1);

/**
 * ==========================================
 * APP VERSIONS VALIDATION SCHEMAS
 * ==========================================
 */

const getAppVersionsSchema = Joi.object({
    platform: Joi.string().valid(...PLATFORMS),
    app_type: Joi.string().valid(...APP_TYPES),
    is_active: Joi.boolean(),
});

const createAppVersionSchema = Joi.object({
    platform: Joi.string()
        .valid(...PLATFORMS)
        .required(),
    app_type: Joi.string()
        .valid(...APP_TYPES)
        .required(),
    version_number: Joi.string()
        .pattern(/^\d+\.\d+\.\d+$/)
        .required(),
    version_code: Joi.number().integer().positive().required(),
    release_notes: Joi.string().max(5000).allow("", null),
    download_url: Joi.string().uri().max(500).allow("", null),
    min_os_version: Joi.string().max(20).allow("", null),
    is_mandatory: Joi.boolean().default(false),
    is_active: Joi.boolean().default(true),
    release_date: Joi.date().iso(),
});

const updateAppVersionSchema = Joi.object({
    version_number: Joi.string().pattern(/^\d+\.\d+\.\d+$/),
    version_code: Joi.number().integer().positive(),
    release_notes: Joi.string().max(5000).allow("", null),
    download_url: Joi.string().uri().max(500).allow("", null),
    min_os_version: Joi.string().max(20).allow("", null),
    is_mandatory: Joi.boolean(),
    is_active: Joi.boolean(),
    release_date: Joi.date().iso(),
}).min(1);

/**
 * ==========================================
 * ID PARAMETER SCHEMAS
 * ==========================================
 */

const faqIdSchema = Joi.object({
    faqId: Joi.number().integer().positive().required(),
});

const articleIdSchema = Joi.object({
    articleId: Joi.string().min(3).max(100).required(),
});

const bannerIdSchema = Joi.object({
    bannerId: Joi.string().min(1).max(100).required(),
});

const shopTypeIdSchema = Joi.object({
    shopTypeId: Joi.number().integer().positive().required(),
});

const flagIdSchema = Joi.object({
    flagId: Joi.number().integer().positive().required(),
});

const versionIdSchema = Joi.object({
    versionId: Joi.number().integer().positive().required(),
});

module.exports = {
    // FAQ
    getFAQsSchema,
    createFAQSchema,
    updateFAQSchema,
    reorderFAQsSchema,
    faqIdSchema,
    // Help Articles
    getHelpArticlesSchema,
    createHelpArticleSchema,
    updateHelpArticleSchema,
    articleIdSchema,
    // Legal Documents
    getLegalDocumentSchema,
    updateLegalDocumentSchema,
    // Banners
    getBannersSchema,
    createBannerSchema,
    updateBannerSchema,
    bannerIdSchema,
    // Shop Types
    getShopTypesSchema,
    createShopTypeSchema,
    updateShopTypeSchema,
    shopTypeIdSchema,
    // Locations
    getDivisionsSchema,
    getDistrictsSchema,
    getThanasSchema,
    createDivisionSchema,
    createDistrictSchema,
    createThanaSchema,
    updateLocationSchema,
    locationParamsSchema,
    // Push Notification
    updatePushNotificationConfigSchema,
    // Feature Flags
    getFeatureFlagsSchema,
    createFeatureFlagSchema,
    updateFeatureFlagSchema,
    flagIdSchema,
    // App Versions
    getAppVersionsSchema,
    createAppVersionSchema,
    updateAppVersionSchema,
    versionIdSchema,
};
