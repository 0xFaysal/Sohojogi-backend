/**
 * User Profile Controller
 * Handles HTTP requests for profile management
 *
 * Features:
 * - Profile CRUD operations
 * - Email/Phone change with verification
 * - Address management
 * - Preferences management
 * - Account deactivation/deletion
 * - Login history & device management
 */

const path = require("path");
const ProfileService = require("./profile.service");
const {asyncHandler} = require("../../../utils/asyncHandler");
const ApiResponse = require("../../../utils/ApiResponse");
const profileValidation = require("./profile.validation");
const {
    UploadService,
    UPLOAD_BASE_DIR,
} = require("../../../services/upload.service");

/**
 * Get current user's full profile
 * GET /api/v1/user/profile
 */
const getProfile = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const result = await ProfileService.getFullProfile(userId);

    res.json(ApiResponse.success(result, "Profile retrieved successfully"));
});

/**
 * Get user address
 * GET /api/v1/user/profile/address?type=PRESENT
 */
const getAddress = asyncHandler(async (req, res) => {
    const {type} = req.query;
    const userId = req.user.id;

    if (!type || !["PRESENT", "PERMANENT"].includes(type)) {
        return res
            .status(400)
            .json(
                new ApiResponse(
                    400,
                    "Address type is required and must be either PRESENT or PERMANENT",
                ),
            );
    }

    const result = await ProfileService.getAddress(userId, type);

    if (!result) {
        return res.json(
            ApiResponse.success(null, `${type} address not yet set`),
        );
    }

    res.json(ApiResponse.success(result, "Address retrieved successfully"));
});

/**
 * Update basic profile information
 * PATCH /api/v1/user/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
    const validated = profileValidation.updateProfile.body.validate(req.body);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.updateProfile(userId, validated.value);

    res.json(ApiResponse.success({user: result.user}, result.message));
});

/**
 * Update username (requires password)
 * PATCH /api/v1/user/profile/username
 */
const updateUsername = asyncHandler(async (req, res) => {
    const validated = profileValidation.updateUsername.body.validate(req.body);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.updateUsername(
        userId,
        validated.value.username,
        validated.value.password,
    );

    res.json(ApiResponse.success({username: result.username}, result.message));
});

/**
 * Request email change - sends OTP to new email
 * POST /api/v1/user/profile/email/change
 */
const requestEmailChange = asyncHandler(async (req, res) => {
    const validated = profileValidation.requestEmailChange.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.requestEmailChange(
        userId,
        validated.value.new_email,
        validated.value.password,
    );

    res.json(
        ApiResponse.success(
            {
                new_email: result.new_email,
                expires_in: result.expires_in,
            },
            result.message,
        ),
    );
});

/**
 * Verify email change OTP
 * POST /api/v1/user/profile/email/verify
 */
const verifyEmailChange = asyncHandler(async (req, res) => {
    const validated = profileValidation.verifyEmailChange.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.verifyEmailChange(
        userId,
        validated.value.otp_code,
        validated.value.new_email,
    );

    res.json(
        ApiResponse.success({new_email: result.new_email}, result.message),
    );
});

/**
 * Request phone change - sends OTP to new phone
 * POST /api/v1/user/profile/phone/change
 */
const requestPhoneChange = asyncHandler(async (req, res) => {
    const validated = profileValidation.requestPhoneChange.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.requestPhoneChange(
        userId,
        validated.value.new_phone,
        validated.value.password,
    );

    res.json(
        ApiResponse.success(
            {
                new_phone: result.new_phone,
                expires_in: result.expires_in,
            },
            result.message,
        ),
    );
});

/**
 * Verify phone change OTP
 * POST /api/v1/user/profile/phone/verify
 */
const verifyPhoneChange = asyncHandler(async (req, res) => {
    const validated = profileValidation.verifyPhoneChange.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.verifyPhoneChange(
        userId,
        validated.value.otp_code,
        validated.value.new_phone,
    );

    res.json(
        ApiResponse.success({new_phone: result.new_phone}, result.message),
    );
});

/**
 * Update address (present or permanent)
 * PUT /api/v1/user/profile/address
 */
const updateAddress = asyncHandler(async (req, res) => {
    const validated = profileValidation.updateAddress.body.validate(req.body);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.updateAddress(userId, validated.value);

    res.json(
        ApiResponse.success({address_id: result.address_id}, result.message),
    );
});

/**
 * Get user preferences
 * GET /api/v1/user/profile/preferences
 */
const getPreferences = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const preferences = await ProfileService.getPreferences(userId);

    res.json(
        ApiResponse.success(
            {
                preferences,
            },
            "Preferences retrieved successfully",
        ),
    );
});

/**
 * Update user preferences
 * PATCH /api/v1/user/profile/preferences
 */
const updatePreferences = asyncHandler(async (req, res) => {
    const validated = profileValidation.updatePreferences.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.updatePreferences(
        userId,
        validated.value,
    );

    res.json(
        ApiResponse.success({preferences: result.preferences}, result.message),
    );
});

/**
 * Update profile photo
 * POST /api/v1/user/profile/photo
 */
const updateProfilePhoto = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    if (!req.file) {
        return res.status(400).json(new ApiResponse(400, "No photo uploaded"));
    }

    // Get relative path from upload service
    const relativePath = path
        .relative(UPLOAD_BASE_DIR, req.file.path)
        .replace(/\\/g, "/");

    const result = await ProfileService.updateProfilePhoto(
        userId,
        relativePath,
    );

    res.json(
        ApiResponse.success(
            {
                profile_photo: UploadService.getFileUrl(relativePath),
            },
            result.message,
        ),
    );
});

/**
 * Update cover photo
 * POST /api/v1/user/profile/cover
 */
const updateCoverPhoto = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    if (!req.file) {
        return res.status(400).json(new ApiResponse(400, "No photo uploaded"));
    }

    // Get relative path from upload service
    const relativePath = path
        .relative(UPLOAD_BASE_DIR, req.file.path)
        .replace(/\\/g, "/");

    const result = await ProfileService.updateCoverPhoto(userId, relativePath);

    res.json(
        ApiResponse.success(
            {
                cover_photo: UploadService.getFileUrl(relativePath),
            },
            result.message,
        ),
    );
});

/**
 * Remove profile photo
 * DELETE /api/v1/user/profile/photo
 */
const removeProfilePhoto = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const result = await ProfileService.removeProfilePhoto(userId);

    res.json(ApiResponse.success({}, result.message));
});

/**
 * Deactivate account
 * POST /api/v1/user/profile/deactivate
 */
const deactivateAccount = asyncHandler(async (req, res) => {
    const validated = profileValidation.deactivateAccount.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.deactivateAccount(
        userId,
        validated.value.password,
        validated.value.reason,
    );

    res.json(ApiResponse.success({}, result.message));
});

/**
 * Request account deletion
 * POST /api/v1/user/profile/delete/request
 */
const requestAccountDeletion = asyncHandler(async (req, res) => {
    const validated = profileValidation.requestDeletion.body.validate(req.body);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.requestAccountDeletion(
        userId,
        validated.value.password,
        validated.value.reason,
    );

    res.json(
        ApiResponse.success(
            {
                warning: result.warning,
                expires_in: result.expires_in,
            },
            result.message,
        ),
    );
});

/**
 * Confirm account deletion with OTP
 * POST /api/v1/user/profile/delete/confirm
 */
const confirmAccountDeletion = asyncHandler(async (req, res) => {
    const validated = profileValidation.confirmDeletion.body.validate(req.body);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.confirmAccountDeletion(
        userId,
        validated.value.otp_code,
    );

    res.json(
        ApiResponse.success(
            {
                deletion_date: result.deletion_date,
                note: result.note,
            },
            result.message,
        ),
    );
});

/**
 * Get login history
 * GET /api/v1/user/profile/login-history
 */
const getLoginHistory = asyncHandler(async (req, res) => {
    const validated = profileValidation.getLoginHistory.query.validate(
        req.query,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.getLoginHistory(
        userId,
        validated.value,
    );

    res.json(
        ApiResponse.success(result, "Login history retrieved successfully"),
    );
});

/**
 * Get user devices
 * GET /api/v1/user/profile/devices
 */
const getDevices = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const result = await ProfileService.getDevices(userId);

    res.json(ApiResponse.success(result, "Devices retrieved successfully"));
});

/**
 * Trust a device
 * PATCH /api/v1/user/profile/devices/:deviceId/trust
 */
const trustDevice = asyncHandler(async (req, res) => {
    const validated = profileValidation.trustDevice.params.validate(req.params);
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.trustDevice(
        userId,
        validated.value.deviceId,
    );

    res.json(ApiResponse.success({}, result.message));
});

/**
 * Remove a device
 * DELETE /api/v1/user/profile/devices/:deviceId
 */
const removeDevice = asyncHandler(async (req, res) => {
    const validated = profileValidation.removeDevice.params.validate(
        req.params,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;

    const result = await ProfileService.removeDevice(
        userId,
        validated.value.deviceId,
    );

    res.json(ApiResponse.success({}, result.message));
});

/**
 * Get active sessions
 * GET /api/v1/user/profile/sessions
 */
const getSessions = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const result = await ProfileService.getSessions(userId);

    res.json(ApiResponse.success(result, "Sessions retrieved successfully"));
});

/**
 * Revoke a specific session
 * DELETE /api/v1/user/profile/sessions/:sessionId
 */
const revokeSession = asyncHandler(async (req, res) => {
    const {sessionId} = req.params;
    const userId = req.user.id;

    const result = await ProfileService.revokeSession(userId, sessionId);

    res.json(ApiResponse.success({}, result.message));
});

/**
 * Revoke all sessions except current
 * POST /api/v1/user/profile/sessions/revoke-all
 */
const revokeAllSessions = asyncHandler(async (req, res) => {
    const validated = profileValidation.revokeAllSessions.body.validate(
        req.body,
    );
    if (validated.error) {
        return res
            .status(400)
            .json(new ApiResponse(400, validated.error.details[0].message));
    }
    const userId = req.user.id;
    const currentSessionId = req.tokenPayload?.sessionId; // From auth middleware

    const result = await ProfileService.revokeAllSessions(
        userId,
        currentSessionId,
        validated.value.password,
        validated.value.keep_current ?? true,
    );

    res.json(
        ApiResponse.success(
            {
                sessions_revoked: result.sessions_revoked,
            },
            result.message,
        ),
    );
});

module.exports = {
    getProfile,
    updateProfile,
    updateUsername,
    requestEmailChange,
    verifyEmailChange,
    requestPhoneChange,
    verifyPhoneChange,
    getAddress,
    updateAddress,
    getPreferences,
    updatePreferences,
    updateProfilePhoto,
    updateCoverPhoto,
    removeProfilePhoto,
    deactivateAccount,
    requestAccountDeletion,
    confirmAccountDeletion,
    getLoginHistory,
    getDevices,
    trustDevice,
    removeDevice,
    getSessions,
    revokeSession,
    revokeAllSessions,
};
