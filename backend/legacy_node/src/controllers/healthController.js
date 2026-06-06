const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");

const getHealth = asyncHandler(async (request, response) => {
  await query("SELECT 1");
  response.json({
    status: "ok",
    database: "connected",
  });
});

module.exports = {
  getHealth,
};
