/**
 * Vercel Serverless Entry Point
 * Exports the Express app as a serverless function
 * Vercel handles the HTTP layer — no server.listen() needed
 */

const app = require("../src/app");

// Export the Express app as the default handler
module.exports = app;
