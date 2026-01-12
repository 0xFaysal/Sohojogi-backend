/**
 * Location Controller - HTTP Request Handlers
 * Routes requests to LocationService and sends responses
 */

const LocationService = require('./location.service');
const ApiResponse = require('../../utils/ApiResponse');
const { asyncHandler } = require('../../utils/asyncHandler');

/**
 * @route   GET /api/v1/locations/divisions
 * @desc    Get all divisions of Bangladesh
 * @access  Public
 */
const getDivisions = asyncHandler(async (req, res) => {
    const divisions = await LocationService.getDivisions();
    
    return new ApiResponse(200, 'Divisions retrieved successfully', { divisions }).send(res);
});

/**
 * @route   GET /api/v1/locations/districts/:divisionId
 * @desc    Get districts by division ID
 * @access  Public
 */
const getDistricts = asyncHandler(async (req, res) => {
    const { divisionId } = req.params;
    const districts = await LocationService.getDistricts(parseInt(divisionId));
    
    return new ApiResponse(200, 'Districts retrieved successfully', { districts }).send(res);
});

/**
 * @route   GET /api/v1/locations/thanas/:districtId
 * @desc    Get thanas/upazilas by district ID
 * @access  Public
 */
const getThanas = asyncHandler(async (req, res) => {
    const { districtId } = req.params;
    const thanas = await LocationService.getThanas(parseInt(districtId));
    
    return new ApiResponse(200, 'Thanas retrieved successfully', { thanas }).send(res);
});

/**
 * @route   GET /api/v1/locations/post-offices/:thanaId
 * @desc    Get post offices by thana ID
 * @access  Public
 */
const getPostOffices = asyncHandler(async (req, res) => {
    const { thanaId } = req.params;
    const postOffices = await LocationService.getPostOffices(parseInt(thanaId));
    
    return new ApiResponse(200, 'Post offices retrieved successfully', { post_offices: postOffices }).send(res);
});

/**
 * @route   GET /api/v1/locations/search
 * @desc    Search locations by name
 * @access  Public
 */
const searchLocations = asyncHandler(async (req, res) => {
    const { q, type } = req.query;
    
    if (!q || q.length < 2) {
        return new ApiResponse(400, 'Search query must be at least 2 characters', null).send(res);
    }
    
    const results = await LocationService.searchLocations(q, type || 'all');
    
    return new ApiResponse(200, 'Search results', results).send(res);
});

module.exports = {
    getDivisions,
    getDistricts,
    getThanas,
    getPostOffices,
    searchLocations
};
