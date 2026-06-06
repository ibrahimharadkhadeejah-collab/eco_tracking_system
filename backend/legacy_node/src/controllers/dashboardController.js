const asyncHandler = require("../utils/asyncHandler");
const dashboardRepository = require("../repositories/dashboardRepository");

const getDashboard = asyncHandler(async (request, response) => {
  const dashboard = await dashboardRepository.getDashboardSummary(request.authUser);
  response.json(dashboard);
});

module.exports = {
  getDashboard,
};
