/**
 * Location Routes
 * Defines all location-related endpoints for Bangladesh divisions, districts, thanas, post offices
 */

const express = require('express');
const router = express.Router();
const locationController = require('./location.controller');

/**
 * @route   GET /api/v1/locations/divisions
 * @desc    Get all divisions of Bangladesh
 */
router.get('/divisions', locationController.getDivisions);

/**
 * @route   GET /api/v1/locations/districts/:divisionId
 * @desc    Get districts by division ID
 */
router.get('/districts/:divisionId', locationController.getDistricts);

/**
 * @route   GET /api/v1/locations/thanas/:districtId
 * @desc    Get thanas/upazilas by district ID
 */
router.get('/thanas/:districtId', locationController.getThanas);

/**
 * @route   GET /api/v1/locations/post-offices/:thanaId
 * @desc    Get post offices by thana ID
 */
router.get('/post-offices/:thanaId', locationController.getPostOffices);

/**
 * @route   GET /api/v1/locations/search
 * @desc    Search locations by name
 */
router.get('/search', locationController.searchLocations);

module.exports = router;
