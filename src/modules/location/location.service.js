/**
 * Location Service
 * ================
 * Manages address CRUD for users (user_addresses table) and shops
 * (inline columns on shops table), plus GPS location tracking
 * (gps_locations table).
 *
 * The old polymorphic `addresses` table has been dropped (migration 041).
 * User addresses: (user_id, address_type) composite PK in user_addresses.
 * Shop address:   inline columns address_division … address_details on shops.
 * GPS tracking:   append-only gps_locations table.
 */

const {db} = require("../../config/database");
const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/logger");

class LocationService {
    // ─────────────────────────────────────────────────────────
    // USER ADDRESSES
    // ─────────────────────────────────────────────────────────

    /**
     * Upsert a user address (PRESENT or PERMANENT)
     */
    static async upsertUserAddress(userId, addressType, addressData) {
        const {division, district, thana, post_office, detailed_address} =
            addressData;

        await db.none(
            `INSERT INTO user_addresses
                (user_id, address_type, division, district, thana, post_office, detailed_address)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (user_id, address_type) DO UPDATE SET
                division         = EXCLUDED.division,
                district         = EXCLUDED.district,
                thana            = EXCLUDED.thana,
                post_office      = EXCLUDED.post_office,
                detailed_address = EXCLUDED.detailed_address,
                updated_at       = NOW()`,
            [
                userId,
                addressType,
                division,
                district,
                thana,
                post_office || null,
                detailed_address,
            ],
        );

        logger.info(`User address upserted: ${userId} / ${addressType}`);
        return this.getUserAddress(userId, addressType);
    }

    /**
     * Get a single user address by type
     */
    static async getUserAddress(userId, addressType) {
        const addr = await db.oneOrNone(
            `SELECT user_id, address_type,
                    division, district, thana, post_office,
                    detailed_address, is_verified, verified_at,
                    created_at, updated_at
             FROM user_addresses
             WHERE user_id = $1 AND address_type = $2`,
            [userId, addressType],
        );
        return addr; // null if not set
    }

    /**
     * Get all addresses for a user (both PRESENT and PERMANENT)
     */
    static async getUserAddresses(userId) {
        return db.manyOrNone(
            `SELECT address_type, division, district, thana, post_office,
                    detailed_address, is_verified, created_at, updated_at
             FROM user_addresses
             WHERE user_id = $1
             ORDER BY address_type`,
            [userId],
        );
    }

    // ─────────────────────────────────────────────────────────
    // SHOP ADDRESS  (inline on shops table)
    // ─────────────────────────────────────────────────────────

    /**
     * Update a shop's address + optional GPS
     */
    static async updateShopAddress(shopId, addressData) {
        const {
            division,
            district,
            thana,
            post_office,
            detailed_address,
            latitude,
            longitude,
        } = addressData;

        const shop = await db.oneOrNone(
            `UPDATE shops
             SET address_division    = $1,
                 address_district    = $2,
                 address_thana       = $3,
                 address_post_office = $4,
                 address_details     = $5,
                 shop_latitude       = COALESCE($6, shop_latitude),
                 shop_longitude      = COALESCE($7, shop_longitude),
                 updated_at          = NOW()
             WHERE id = $8
             RETURNING
               address_division    AS division,
               address_district    AS district,
               address_thana       AS thana,
               address_post_office AS post_office,
               address_details     AS detailed_address,
               shop_latitude       AS latitude,
               shop_longitude      AS longitude`,
            [
                division,
                district,
                thana,
                post_office || null,
                detailed_address,
                latitude || null,
                longitude || null,
                shopId,
            ],
        );

        if (!shop) throw ApiError.notFound("Shop not found");
        logger.info(`Shop address updated: ${shopId}`);
        return shop;
    }

    /**
     * Get a shop's address (from inline columns)
     */
    static async getShopAddress(shopId) {
        return db.oneOrNone(
            `SELECT address_division  AS division,
                    address_district  AS district,
                    address_thana     AS thana,
                    address_post_office AS post_office,
                    address_details   AS detailed_address,
                    shop_latitude     AS latitude,
                    shop_longitude    AS longitude,
                    address_verified, address_verified_at
             FROM shops
             WHERE id = $1`,
            [shopId],
        );
    }

    // ─────────────────────────────────────────────────────────
    // GPS TRACKING
    // ─────────────────────────────────────────────────────────

    /**
     * Record a GPS ping.
     * @param {object} data
     *   actorType  - 'USER' | 'SHOP' | 'ANONYMOUS'
     *   actorId    - UUID (null for ANONYMOUS)
     *   sessionId  - string (cookie/device fingerprint for ANONYMOUS)
     *   latitude, longitude
     *   accuracy, altitude, speed, heading  (all optional)
     *   source     - 'GPS'|'WIFI'|'CELL'|'IP'|'MANUAL' (default 'GPS')
     *   expiresIn  - seconds until expiry (null = permanent; use ~86400 for anonymous)
     */
    static async recordGps(data) {
        const {
            actorType,
            actorId = null,
            sessionId = null,
            latitude,
            longitude,
            accuracy = null,
            altitude = null,
            speed = null,
            heading = null,
            source = "GPS",
            expiresIn = null,
        } = data;

        const expiresAt = expiresIn
            ? new Date(Date.now() + expiresIn * 1000)
            : null;

        const row = await db.one(
            `INSERT INTO gps_locations
                (actor_type, actor_id, session_id,
                 latitude, longitude, accuracy, altitude, speed, heading,
                 source, captured_at, expires_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),$11)
             RETURNING id, captured_at`,
            [
                actorType,
                actorId,
                sessionId,
                latitude,
                longitude,
                accuracy,
                altitude,
                speed,
                heading,
                source,
                expiresAt,
            ],
        );

        return row;
    }

    /**
     * Get recent GPS history for a user or shop
     */
    static async getGpsHistory(actorId, limit = 50) {
        return db.manyOrNone(
            `SELECT id, actor_type, latitude, longitude, accuracy,
                    speed, heading, source, captured_at
             FROM gps_locations
             WHERE actor_id = $1
             ORDER BY captured_at DESC
             LIMIT $2`,
            [actorId, limit],
        );
    }

    /**
     * Get latest GPS ping for a user or shop
     */
    static async getLatestGps(actorId) {
        return db.oneOrNone(
            `SELECT latitude, longitude, accuracy, source, captured_at
             FROM gps_locations
             WHERE actor_id = $1
             ORDER BY captured_at DESC
             LIMIT 1`,
            [actorId],
        );
    }
}

module.exports = LocationService;
