/**
 * Upload Service - Cloudinary-based File Upload Handler
 * Handles file uploads for documents, images, etc.
 * Uses multer memoryStorage + Cloudinary for Vercel serverless compatibility.
 */

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const cloudinary = require("cloudinary").v2;
const {Readable} = require("stream");
const {db} = require("../config/database");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

// ─── Cloudinary Configuration ────────────────────────────────────────────────
if (
    !config.cloudinary.cloudName ||
    !config.cloudinary.apiKey ||
    !config.cloudinary.apiSecret
) {
    logger.warn(
        "Cloudinary credentials missing! Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET env vars.",
    );
}

cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
});

// Allowed file types
const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
];
const ALLOWED_DOC_TYPES = ["application/pdf", ...ALLOWED_IMAGE_TYPES];

// Max file sizes (in bytes)
const MAX_IMAGE_SIZE = 3 * 1024 * 1024; // 3MB
const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10MB

// Kept for backward-compat imports (no longer used for disk writes)
const UPLOAD_BASE_DIR = "uploads";
const UPLOAD_DIRS = {
    nid: "uploads/nid",
    profile: "uploads/profile",
    documents: "uploads/documents",
    temp: "uploads/temp",
    shop: "uploads/shop",
    bank: "uploads/bank",
};

// ─── Memory storage (files stay in RAM buffer) ──────────────────────────────
const storage = multer.memoryStorage();

/**
 * Determine the Cloudinary folder based on multer field name
 */
const getCloudinaryFolder = (fieldname) => {
    if (fieldname === "nid_front" || fieldname === "nid_back")
        return "sohojogi/nid";
    if (fieldname === "profile_photo") return "sohojogi/profile";
    if (fieldname === "cover_photo") return "sohojogi/covers";
    if (
        fieldname.includes("document") ||
        fieldname === "trade_license_doc" ||
        fieldname === "tin_certificate_doc" ||
        fieldname === "owner_nid_doc"
    )
        return "sohojogi/documents";
    if (fieldname === "shop_logo") return "sohojogi/shop";
    if (fieldname.includes("bank_")) return "sohojogi/bank";
    return "sohojogi/temp";
};

/**
 * Upload a buffer to Cloudinary and return the result
 * @param {Buffer} buffer - The file buffer from multer memoryStorage
 * @param {string} folder - Cloudinary folder path
 * @param {string} publicId - Optional public ID for the file
 * @param {string} resourceType - 'image' | 'raw' | 'auto'
 * @returns {Promise<object>} Cloudinary upload result
 */
const uploadToCloudinary = (
    buffer,
    folder,
    publicId = null,
    resourceType = "auto",
) => {
    return new Promise((resolve, reject) => {
        const opts = {
            folder,
            resource_type: resourceType,
            ...(publicId && {public_id: publicId}),
        };
        const uploadStream = cloudinary.uploader.upload_stream(
            opts,
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            },
        );
        const readable = Readable.from(buffer);
        readable.pipe(uploadStream);
    });
};

/**
 * Delete a file from Cloudinary
 */
const deleteFromCloudinary = async (publicIdOrUrl) => {
    try {
        // If it's a full URL, extract public_id
        let publicId = publicIdOrUrl;
        if (publicIdOrUrl && publicIdOrUrl.startsWith("http")) {
            // Extract public_id from URL:  .../upload/v123/sohojogi/nid/filename
            const match = publicIdOrUrl.match(
                /\/upload\/(?:v\d+\/)?(.+?)(?:\.\w+)?$/,
            );
            if (match) publicId = match[1];
        }
        if (publicId) {
            await cloudinary.uploader.destroy(publicId);
            logger.info(`Deleted from Cloudinary: ${publicId}`);
        }
    } catch (error) {
        logger.warn(
            `Failed to delete from Cloudinary: ${publicIdOrUrl}`,
            error,
        );
    }
};

/**
 * Generate unique public ID
 */
const generatePublicId = (originalName, prefix = "file") => {
    const hash = crypto.randomBytes(16).toString("hex");
    const timestamp = Date.now();
    return `${prefix}_${timestamp}_${hash}`;
};

/**
 * Middleware helper: after multer parses the file into memory,
 * upload each file to Cloudinary and attach the URL back to the file object.
 * This runs AFTER the multer middleware, BEFORE the controller.
 */
const cloudinaryUploadMiddleware = async (req, res, next) => {
    try {
        // Handle single file
        if (req.file) {
            const folder = getCloudinaryFolder(req.file.fieldname);
            const publicId = generatePublicId(
                req.file.originalname,
                req.file.fieldname.replace(/_/g, "-"),
            );
            const result = await uploadToCloudinary(
                req.file.buffer,
                folder,
                publicId,
            );
            // Attach Cloudinary info to the file object
            req.file.path = result.secure_url;
            req.file.cloudinaryUrl = result.secure_url;
            req.file.cloudinaryPublicId = result.public_id;
            req.file.filename = result.public_id;
        }

        // Handle multiple files (fields or array)
        if (req.files) {
            // req.files can be an object (fields) or array
            const fileEntries = Array.isArray(req.files)
                ? req.files
                : Object.values(req.files).flat();

            for (const file of fileEntries) {
                const folder = getCloudinaryFolder(file.fieldname);
                const publicId = generatePublicId(
                    file.originalname,
                    file.fieldname.replace(/_/g, "-"),
                );
                const result = await uploadToCloudinary(
                    file.buffer,
                    folder,
                    publicId,
                );
                file.path = result.secure_url;
                file.cloudinaryUrl = result.secure_url;
                file.cloudinaryPublicId = result.public_id;
                file.filename = result.public_id;
            }
        }

        next();
    } catch (error) {
        logger.error("Cloudinary upload error:", error);
        next(new ApiError(500, "File upload failed. Please try again."));
    }
};

// ─── File Filters ────────────────────────────────────────────────────────────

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

// ─── Multer Middleware Creators (memory storage) ─────────────────────────────

/**
 * Helper: wraps multer middleware + cloudinary upload into one middleware array
 */
const withCloudinary = (multerMiddleware) => [
    multerMiddleware,
    cloudinaryUploadMiddleware,
];

/**
 * NID documents upload (2 files: nid_front, nid_back)
 */
const nidUploadMiddleware = multer({
    storage,
    fileFilter: imageFilter,
    limits: {fileSize: MAX_IMAGE_SIZE, files: 2},
}).fields([
    {name: "nid_front", maxCount: 1},
    {name: "nid_back", maxCount: 1},
]);
const nidUpload = withCloudinary(nidUploadMiddleware);

/**
 * Profile photo upload (single file)
 */
const profileUploadMiddleware = multer({
    storage,
    fileFilter: imageFilter,
    limits: {fileSize: MAX_IMAGE_SIZE, files: 1},
}).single("profile_photo");
const profileUpload = withCloudinary(profileUploadMiddleware);

/**
 * Cover photo upload (single file)
 */
const coverPhotoUploadMiddleware = multer({
    storage,
    fileFilter: imageFilter,
    limits: {fileSize: MAX_IMAGE_SIZE, files: 1},
}).single("cover_photo");
const coverPhotoUpload = withCloudinary(coverPhotoUploadMiddleware);

/**
 * General document upload (up to 5 files)
 */
const documentUploadMiddleware = multer({
    storage,
    fileFilter: documentFilter,
    limits: {fileSize: MAX_DOC_SIZE, files: 5},
}).array("documents", 5);
const documentUpload = withCloudinary(documentUploadMiddleware);

/**
 * Shop document upload (trade_license_doc, tin_certificate_doc, owner_nid_doc, shop_logo)
 */
const shopUploadMiddleware = multer({
    storage,
    fileFilter: documentFilter,
    limits: {fileSize: MAX_DOC_SIZE, files: 4},
}).fields([
    {name: "trade_license_doc", maxCount: 1},
    {name: "tin_certificate_doc", maxCount: 1},
    {name: "owner_nid_doc", maxCount: 1},
    {name: "shop_logo", maxCount: 1},
]);
const shopUpload = withCloudinary(shopUploadMiddleware);

/**
 * Bank logo upload
 */
const bankUploadMiddleware = multer({
    storage,
    fileFilter: documentFilter,
    limits: {fileSize: MAX_DOC_SIZE, files: 1},
}).fields([{name: "bank_logo", maxCount: 1}]);
const bankUpload = withCloudinary(bankUploadMiddleware);

// ─── UploadService Class ─────────────────────────────────────────────────────

class UploadService {
    /**
     * Save user document record to database
     * file.path is now a Cloudinary URL
     */
    static async saveUserDocument(userId, documentType, file) {
        const filePath = file.cloudinaryUrl || file.path;

        const document = await db.one(
            `INSERT INTO documents (
                entity_type, entity_id, document_type, file_path, file_size, mime_type
            ) VALUES ('USER', $1, $2, $3, $4, $5)
            RETURNING id, entity_id, document_type, file_path, verification_status, created_at`,
            [userId, documentType, filePath, file.size, file.mimetype],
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
            FROM documents
            WHERE entity_type = 'USER' AND entity_id = $1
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
            `UPDATE documents SET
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
     * Delete a document (from Cloudinary + DB)
     */
    static async deleteDocument(documentId) {
        const document = await db.oneOrNone(
            "SELECT id, file_path FROM documents WHERE id = $1",
            [documentId],
        );

        if (!document) {
            throw ApiError.notFound("Document not found");
        }

        // Delete from Cloudinary
        await deleteFromCloudinary(document.file_path);

        // Delete database record
        await db.none("DELETE FROM documents WHERE id = $1", [documentId]);

        logger.info(`Document deleted: ${documentId}`);
        return {deleted: true};
    }

    /**
     * Get file URL for serving.
     * If it's already a Cloudinary URL (https://...), return as-is.
     * Otherwise fall back to the old /uploads/ pattern for legacy data.
     */
    static getFileUrl(filePath) {
        if (!filePath) return null;
        if (filePath.startsWith("http")) return filePath;
        // Legacy local path support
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
    uploadToCloudinary,
    deleteFromCloudinary,
    cloudinaryUploadMiddleware,
    cloudinary,
};
