/**
 * Location Middleware
 *
 * Validates that:
 *   1. `location` is present in the request body
 *   2. `location.latitude` and `location.longitude` are valid numbers
 *   3. The coordinates are within Bangladesh's bounding box
 *
 * Bangladesh bounding box (tight):
 *   Latitude:  20.74°N – 26.63°N
 *   Longitude: 88.01°E – 92.67°E
 *
 * Returns standardised error codes for frontend to handle:
 *   LOCATION_REQUIRED   → GPS not provided (frontend should gate this)
 *   OUTSIDE_BANGLADESH  → Coordinates outside Bangladesh bounds
 */

const {ApiResponse} = require("../utils/ApiResponse");

// Bangladesh bounding box
const BD_LAT_MIN = 20.74;
const BD_LAT_MAX = 26.63;
const BD_LON_MIN = 88.01;
const BD_LON_MAX = 92.67;

/**
 * Check if coordinates are within Bangladesh bounding box
 */
function isInsideBangladesh(latitude, longitude) {
    return (
        latitude >= BD_LAT_MIN &&
        latitude <= BD_LAT_MAX &&
        longitude >= BD_LON_MIN &&
        longitude <= BD_LON_MAX
    );
}

/**
 * Middleware: require valid Bangladesh GPS coordinates
 * Expects req.body.location = { latitude, longitude, accuracy? }
 */
function requireBangladeshLocation(req, res, next) {
    let {location} = req.body;

    // Parse JSON string (multipart/form-data sends objects as JSON strings)
    if (typeof location === "string") {
        try {
            location = JSON.parse(location);
        } catch {
            return res.status(403).json({
                success: false,
                error: "LOCATION_REQUIRED",
                message:
                    "Invalid location format. Please provide valid GPS coordinates.",
            });
        }
    }

    if (
        !location ||
        location.latitude === undefined ||
        location.longitude === undefined
    ) {
        return res.status(403).json({
            success: false,
            error: "LOCATION_REQUIRED",
            message:
                "GPS location is required to access this service. Please enable location services.",
        });
    }

    const lat = parseFloat(location.latitude);
    const lon = parseFloat(location.longitude);

    if (isNaN(lat) || isNaN(lon)) {
        return res.status(403).json({
            success: false,
            error: "LOCATION_REQUIRED",
            message: "Invalid GPS coordinates provided.",
        });
    }

    if (!isInsideBangladesh(lat, lon)) {
        return res.status(403).json({
            success: false,
            error: "OUTSIDE_BANGLADESH",
            message: "This service is only available within Bangladesh.",
        });
    }

    // Normalise and attach to req for downstream use
    req.userLocation = {
        latitude: lat,
        longitude: lon,
        accuracy: location.accuracy ? parseFloat(location.accuracy) : null,
    };

    // Replace string form-data location with parsed object so Joi validation succeeds
    req.body.location = req.userLocation;

    next();
}

module.exports = {requireBangladeshLocation, isInsideBangladesh};
