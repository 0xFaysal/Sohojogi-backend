/**
 * Upload Service - File Upload Handler
 * Handles file uploads for documents, images, etc.
 */

const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const crypto = require("crypto");
const {db} = require("../config/database");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

// Allowed file types
const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];
const ALLOWED_DOC_TYPES = ["application/pdf", ...ALLOWED_IMAGE_TYPES];

// Max file sizes (in bytes)
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10MB

// Upload directories
const UPLOAD_BASE_DIR = path.join(process.cwd(), "uploads");
const UPLOAD_DIRS = {
    nid: path.join(UPLOAD_BASE_DIR, "nid"),
    profile: path.join(UPLOAD_BASE_DIR, "profile"),
    documents: path.join(UPLOAD_BASE_DIR, "documents"),
    temp: path.join(UPLOAD_BASE_DIR, "temp"),
    shop: path.join(UPLOAD_BASE_DIR, "shop"),
    bank: path.join(UPLOAD_BASE_DIR, "bank"),
};

/**
 * Ensure upload directories exist
 */
const ensureUploadDirs = async () => {
    for (const dir of Object.values(UPLOAD_DIRS)) {
        try {
            await fs.access(dir);
        } catch {
            await fs.mkdir(dir, {recursive: true});
            logger.info(`Created upload directory: ${dir}`);
        }
    }
};

// Initialize directories
ensureUploadDirs();

/**
 * Generate unique filename
 */
const generateFilename = (originalName, prefix = "file") => {
    const ext = path.extname(originalName).toLowerCase();
    const hash = crypto.randomBytes(16).toString("hex");
    const timestamp = Date.now();
    return `${prefix}_${timestamp}_${hash}${ext}`;
};

/**
 * Multer storage configuration
 */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Determine destination based on field name
        let destDir = UPLOAD_DIRS.temp;

        if (file.fieldname === "nid_front" || file.fieldname === "nid_back") {
            destDir = UPLOAD_DIRS.nid;
        } else if (file.fieldname === "profile_photo") {
            destDir = UPLOAD_DIRS.profile;
        } else if (file.fieldname.includes("document")) {
            destDir = UPLOAD_DIRS.documents;
        } else if (
            file.fieldname === "trade_license_doc" ||
            file.fieldname === "tin_certificate_doc" ||
            file.fieldname === "owner_nid_doc" ||
            file.fieldname === "shop_logo"
        ) {
            destDir = UPLOAD_DIRS.shop;
        } else if (file.fieldname.includes("bank_")) {
            destDir = UPLOAD_DIRS.bank;
        }

        cb(null, destDir);
    },
    filename: (req, file, cb) => {
        const prefix = file.fieldname.replace(/_/g, "-");
        const filename = generateFilename(file.originalname, prefix);
        cb(null, filename);
    },
});

/**
 * File filter for images
 */
const imageFilter = (req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new ApiError(
                400,
                `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.join(", ")}`,
            ),
            false,
        );
    }
};

/**
 * File filter for documents (images + PDF)
 */
const documentFilter = (req, file, cb) => {
    if (ALLOWED_DOC_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new ApiError(
                400,
                `Invalid file type. Allowed types: ${ALLOWED_DOC_TYPES.join(", ")}`,
            ),
            false,
        );
    }
};

/**
 * Create multer upload middleware for NID documents
 */
const nidUpload = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 2, // nid_front and nid_back
    },
}).fields([
    {name: "nid_front", maxCount: 1},
    {name: "nid_back", maxCount: 1},
]);

/**
 * Create multer upload middleware for profile photo
 */
const profileUpload = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 1,
    },
}).single("profile_photo");

/**
 * Create multer upload middleware for cover photo
 */
const coverPhotoUpload = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 1,
    },
}).single("cover_photo");

/**
 * Create multer upload middleware for general documents
 */
const documentUpload = multer({
    storage,
    fileFilter: documentFilter,
    limits: {
        fileSize: MAX_DOC_SIZE,
        files: 5,
    },
}).array("documents", 5);

/**
 * Create multer upload middleware for shop documents
 * - trade_license_doc (required)
 * - tin_certificate_doc (required)
 * - owner_nid_doc (optional, if owner NID needs re-verification)
 * - shop_logo (optional)
 */
const shopUpload = multer({
    storage,
    fileFilter: documentFilter,
    limits: {
        fileSize: MAX_DOC_SIZE,
        files: 4,
    },
}).fields([
    {name: "trade_license_doc", maxCount: 1},
    {name: "tin_certificate_doc", maxCount: 1},
    {name: "owner_nid_doc", maxCount: 1},
    {name: "shop_logo", maxCount: 1},
]);

/**
 * Create multer upload middleware for bank documents
 * - bank_license_doc
 * - bank_logo
 * - authorization_letter
 */
const bankUpload = multer({
    storage,
    fileFilter: documentFilter,
    limits: {
        fileSize: MAX_DOC_SIZE,
        files: 5,
    },
}).fields([
    {name: "bank_license_doc", maxCount: 1},
    {name: "bank_logo", maxCount: 1},
    {name: "authorization_letter", maxCount: 1},
    {name: "bank_documents", maxCount: 5},
]);

class UploadService {
    /**
     * Save user document record to database
     */
    static async saveUserDocument(userId, documentType, file) {
        const relativePath = path
            .relative(UPLOAD_BASE_DIR, file.path)
            .replace(/\\/g, "/");

        const document = await db.one(
            `INSERT INTO user_documents (
                user_id, document_type, file_path, file_size, mime_type
            ) VALUES ($1, $2, $3, $4, $5)
            RETURNING id, user_id, document_type, file_path, verification_status, created_at`,
            [userId, documentType, relativePath, file.size, file.mimetype],
        );

        logger.info(`Document saved: ${document.id} for user ${userId}`);
        return document;
    }

    /**
     * Get user documents
     */
    static async getUserDocuments(userId, documentType = null) {
        let query = `
            SELECT id, document_type, file_path, file_size, mime_type,
                   verification_status, verified_at, rejection_reason, created_at
            FROM user_documents
            WHERE user_id = $1
        `;
        const params = [userId];

        if (documentType) {
            query += " AND document_type = $2";
            params.push(documentType);
        }

        query += " ORDER BY created_at DESC";

        return db.manyOrNone(query, params);
    }

    /**
     * Update document verification status
     */
    static async updateDocumentStatus(
        documentId,
        status,
        verifiedBy = null,
        rejectionReason = null,
    ) {
        const document = await db.oneOrNone(
            `UPDATE user_documents SET
                verification_status = $1,
                verified_by = $2,
                verified_at = CASE WHEN $1 = 'VERIFIED' THEN NOW() ELSE NULL END,
                rejection_reason = $3
             WHERE id = $4
             RETURNING *`,
            [status, verifiedBy, rejectionReason, documentId],
        );

        if (!document) {
            throw ApiError.notFound("Document not found");
        }

        return document;
    }

    /**
     * Delete a document
     */
    static async deleteDocument(documentId) {
        const document = await db.oneOrNone(
            "SELECT id, file_path FROM user_documents WHERE id = $1",
            [documentId],
        );

        if (!document) {
            throw ApiError.notFound("Document not found");
        }

        // Delete file from filesystem
        const fullPath = path.join(UPLOAD_BASE_DIR, document.file_path);
        try {
            await fs.unlink(fullPath);
        } catch (error) {
            logger.warn(`Failed to delete file: ${fullPath}`, error);
        }

        // Delete database record
        await db.none("DELETE FROM user_documents WHERE id = $1", [documentId]);

        logger.info(`Document deleted: ${documentId}`);
        return {deleted: true};
    }

    /**
     * Get file URL for serving
     */
    static getFileUrl(filePath) {
        // In production, this would return a CDN or secure URL
        return `/uploads/${filePath}`;
    }

    /**
     * Validate NID upload (ensure both front and back are provided)
     */
    static validateNidUpload(files) {
        if (!files || !files.nid_front || !files.nid_back) {
            throw ApiError.badRequest(
                "Both NID front and back images are required",
            );
        }

        if (!files.nid_front[0] || !files.nid_back[0]) {
            throw ApiError.badRequest(
                "Both NID front and back images are required",
            );
        }

        return {
            nid_front: files.nid_front[0],
            nid_back: files.nid_back[0],
        };
    }
}

module.exports = {
    UploadService,
    nidUpload,
    profileUpload,
    coverPhotoUpload,
    documentUpload,
    shopUpload,
    bankUpload,
    UPLOAD_DIRS,
    UPLOAD_BASE_DIR,
};
