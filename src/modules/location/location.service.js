/**
 * Location Service - Bangladesh Location Data
 * Handles divisions, districts, thanas, and post offices
 */

const { db } = require('../../config/database');
const ApiError = require('../../utils/ApiError');
const logger = require('../../utils/logger');

class LocationService {
    /**
     * Get all divisions
     */
    static async getDivisions() {
        const divisions = await db.manyOrNone(
            `SELECT id, division_name, division_name_bn, division_code
             FROM divisions
             WHERE is_active = TRUE
             ORDER BY division_name`
        );
        return divisions;
    }

    /**
     * Get districts by division ID
     */
    static async getDistricts(divisionId) {
        if (!divisionId) {
            throw ApiError.badRequest('Division ID is required');
        }

        const districts = await db.manyOrNone(
            `SELECT id, district_name, district_name_bn, district_code
             FROM districts
             WHERE division_id = $1 AND is_active = TRUE
             ORDER BY district_name`,
            [divisionId]
        );
        return districts;
    }

    /**
     * Get thanas/upazilas by district ID
     */
    static async getThanas(districtId) {
        if (!districtId) {
            throw ApiError.badRequest('District ID is required');
        }

        const thanas = await db.manyOrNone(
            `SELECT id, thana_name, thana_name_bn, thana_code, thana_type
             FROM thanas
             WHERE district_id = $1 AND is_active = TRUE
             ORDER BY thana_name`,
            [districtId]
        );
        return thanas;
    }

    /**
     * Get post offices by thana ID
     */
    static async getPostOffices(thanaId) {
        if (!thanaId) {
            throw ApiError.badRequest('Thana ID is required');
        }

        const postOffices = await db.manyOrNone(
            `SELECT id, post_office_name, post_office_name_bn, postal_code, post_office_type
             FROM post_offices
             WHERE thana_id = $1 AND is_active = TRUE
             ORDER BY post_office_name`,
            [thanaId]
        );
        return postOffices;
    }

    /**
     * Validate location IDs (ensure they form a valid hierarchy)
     */
    static async validateLocationHierarchy(divisionId, districtId, thanaId, postOfficeId = null) {
        // Check district belongs to division
        const district = await db.oneOrNone(
            'SELECT id FROM districts WHERE id = $1 AND division_id = $2 AND is_active = TRUE',
            [districtId, divisionId]
        );
        if (!district) {
            throw ApiError.badRequest('Invalid district selection for this division');
        }

        // Check thana belongs to district
        const thana = await db.oneOrNone(
            'SELECT id FROM thanas WHERE id = $1 AND district_id = $2 AND is_active = TRUE',
            [thanaId, districtId]
        );
        if (!thana) {
            throw ApiError.badRequest('Invalid thana/upazila selection for this district');
        }

        // Check post office belongs to thana (if provided)
        if (postOfficeId) {
            const postOffice = await db.oneOrNone(
                'SELECT id FROM post_offices WHERE id = $1 AND thana_id = $2 AND is_active = TRUE',
                [postOfficeId, thanaId]
            );
            if (!postOffice) {
                throw ApiError.badRequest('Invalid post office selection for this thana');
            }
        }

        return true;
    }

    /**
     * Create an address record
     */
    static async createAddress(entityType, entityId, addressData) {
        const { division_id, district_id, thana_id, post_office_id, detailed_address, latitude, longitude } = addressData;

        // Validate location hierarchy
        await this.validateLocationHierarchy(division_id, district_id, thana_id, post_office_id);

        const address = await db.one(
            `INSERT INTO addresses (
                entity_type, entity_id, division_id, district_id, thana_id,
                post_office_id, detailed_address, latitude, longitude
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING id, entity_type, entity_id, division_id, district_id, thana_id,
                      post_office_id, detailed_address, latitude, longitude, created_at`,
            [
                entityType,
                entityId,
                division_id,
                district_id,
                thana_id,
                post_office_id || null,
                detailed_address,
                latitude || null,
                longitude || null
            ]
        );

        logger.info(`Address created: ${address.id} for ${entityType} ${entityId}`);
        return address;
    }

    /**
     * Get full address details with location names
     */
    static async getFullAddress(addressId) {
        const address = await db.oneOrNone(
            `SELECT 
                a.id,
                a.entity_type,
                a.entity_id,
                a.detailed_address,
                a.latitude,
                a.longitude,
                a.is_verified,
                a.created_at,
                d.division_name,
                d.division_name_bn,
                di.district_name,
                di.district_name_bn,
                t.thana_name,
                t.thana_name_bn,
                t.thana_type,
                p.post_office_name,
                p.post_office_name_bn,
                p.postal_code
             FROM addresses a
             JOIN divisions d ON a.division_id = d.id
             JOIN districts di ON a.district_id = di.id
             JOIN thanas t ON a.thana_id = t.id
             LEFT JOIN post_offices p ON a.post_office_id = p.id
             WHERE a.id = $1`,
            [addressId]
        );
        return address;
    }

    /**
     * Get addresses for an entity
     */
    static async getEntityAddresses(entityType, entityId) {
        const addresses = await db.manyOrNone(
            `SELECT 
                a.id,
                a.entity_type,
                a.detailed_address,
                a.latitude,
                a.longitude,
                a.is_verified,
                a.created_at,
                d.division_name,
                di.district_name,
                t.thana_name,
                p.post_office_name,
                p.postal_code
             FROM addresses a
             JOIN divisions d ON a.division_id = d.id
             JOIN districts di ON a.district_id = di.id
             JOIN thanas t ON a.thana_id = t.id
             LEFT JOIN post_offices p ON a.post_office_id = p.id
             WHERE a.entity_type LIKE $1 AND a.entity_id = $2
             ORDER BY a.created_at`,
            [`${entityType}%`, entityId]
        );
        return addresses;
    }

    /**
     * Update an address
     */
    static async updateAddress(addressId, addressData) {
        const { division_id, district_id, thana_id, post_office_id, detailed_address, latitude, longitude } = addressData;

        // Validate location hierarchy
        await this.validateLocationHierarchy(division_id, district_id, thana_id, post_office_id);

        const address = await db.oneOrNone(
            `UPDATE addresses SET
                division_id = $1,
                district_id = $2,
                thana_id = $3,
                post_office_id = $4,
                detailed_address = $5,
                latitude = $6,
                longitude = $7,
                updated_at = NOW()
             WHERE id = $8
             RETURNING *`,
            [division_id, district_id, thana_id, post_office_id || null, detailed_address, latitude || null, longitude || null, addressId]
        );

        if (!address) {
            throw ApiError.notFound('Address not found');
        }

        return address;
    }

    /**
     * Search locations by name
     */
    static async searchLocations(query, type = 'all') {
        const searchTerm = `%${query}%`;
        const results = {};

        if (type === 'all' || type === 'division') {
            results.divisions = await db.manyOrNone(
                `SELECT id, division_name, division_name_bn, division_code
                 FROM divisions
                 WHERE (division_name ILIKE $1 OR division_name_bn ILIKE $1) AND is_active = TRUE
                 LIMIT 10`,
                [searchTerm]
            );
        }

        if (type === 'all' || type === 'district') {
            results.districts = await db.manyOrNone(
                `SELECT d.id, d.district_name, d.district_name_bn, d.district_code,
                        div.division_name
                 FROM districts d
                 JOIN divisions div ON d.division_id = div.id
                 WHERE (d.district_name ILIKE $1 OR d.district_name_bn ILIKE $1) AND d.is_active = TRUE
                 LIMIT 20`,
                [searchTerm]
            );
        }

        if (type === 'all' || type === 'thana') {
            results.thanas = await db.manyOrNone(
                `SELECT t.id, t.thana_name, t.thana_name_bn, t.thana_type,
                        d.district_name, div.division_name
                 FROM thanas t
                 JOIN districts d ON t.district_id = d.id
                 JOIN divisions div ON d.division_id = div.id
                 WHERE (t.thana_name ILIKE $1 OR t.thana_name_bn ILIKE $1) AND t.is_active = TRUE
                 LIMIT 30`,
                [searchTerm]
            );
        }

        return results;
    }
}

module.exports = LocationService;
