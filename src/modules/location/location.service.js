/**
 * Location Service - Simplified
 * Location data (divisions, districts, thanas, post offices) is now
 * handled by the frontend using static data (bangladeshGeo.js).
 * This service only provides address CRUD with text-based fields.
 */

const {db} = require("../../config/database");
const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/logger");

class LocationService {
    /**
     * Create an address record (text-based fields)
     */
    static async createAddress(entityType, entityId, addressData) {
        const {
            division,
            district,
            thana,
            post_office,
            detailed_address,
            latitude,
            longitude,
        } = addressData;

        const address = await db.one(
            `INSERT INTO addresses (
                entity_type, entity_id, division, district, thana,
                post_office, detailed_address, latitude, longitude
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING id, entity_type, entity_id, division, district, thana,
                      post_office, detailed_address, latitude, longitude, created_at`,
            [
                entityType,
                entityId,
                division,
                district,
                thana,
                post_office || null,
                detailed_address,
                latitude || null,
                longitude || null,
            ],
        );

        logger.info(
            `Address created: ${address.id} for ${entityType} ${entityId}`,
        );
        return address;
    }

    /**
     * Get full address details
     */
    static async getFullAddress(addressId) {
        const address = await db.oneOrNone(
            `SELECT 
                id, entity_type, entity_id, detailed_address,
                latitude, longitude, is_verified, created_at,
                division, district, thana, post_office
             FROM addresses
             WHERE id = $1`,
            [addressId],
        );
        return address;
    }

    /**
     * Get addresses for an entity
     */
    static async getEntityAddresses(entityType, entityId) {
        const addresses = await db.manyOrNone(
            `SELECT 
                id, entity_type, detailed_address,
                latitude, longitude, is_verified, created_at,
                division, district, thana, post_office
             FROM addresses
             WHERE entity_type LIKE $1 AND entity_id = $2
             ORDER BY created_at`,
            [`${entityType}%`, entityId],
        );
        return addresses;
    }

    /**
     * Update an address (text-based fields)
     */
    static async updateAddress(addressId, addressData) {
        const {
            division,
            district,
            thana,
            post_office,
            detailed_address,
            latitude,
            longitude,
        } = addressData;

        const address = await db.oneOrNone(
            `UPDATE addresses SET
                division = $1,
                district = $2,
                thana = $3,
                post_office = $4,
                detailed_address = $5,
                latitude = $6,
                longitude = $7,
                updated_at = NOW()
             WHERE id = $8
             RETURNING *`,
            [
                division,
                district,
                thana,
                post_office || null,
                detailed_address,
                latitude || null,
                longitude || null,
                addressId,
            ],
        );

        if (!address) {
            throw ApiError.notFound("Address not found");
        }

        return address;
    }
}

module.exports = LocationService;
