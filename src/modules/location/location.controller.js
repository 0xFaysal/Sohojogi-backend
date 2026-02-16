/**
 * Location Controller - HTTP Request Handlers
 * Location cascading data (divisions, districts, thanas, post offices) is now
 * served by the frontend using static data (bangladeshGeo.js).
 * These endpoints are deprecated and return a notice to use frontend data instead.
 */

const ApiResponse = require("../../utils/ApiResponse");
const {asyncHandler} = require("../../utils/asyncHandler");

const deprecatedNotice = (dataType) =>
    asyncHandler(async (req, res) => {
        return new ApiResponse(
            410,
            `Location ${dataType} are now handled client-side. Use bangladeshGeo.js static data.`,
            null,
        ).send(res);
    });

module.exports = {
    getDivisions: deprecatedNotice("divisions"),
    getDistricts: deprecatedNotice("districts"),
    getThanas: deprecatedNotice("thanas"),
    getPostOffices: deprecatedNotice("post offices"),
    searchLocations: deprecatedNotice("search"),
};
