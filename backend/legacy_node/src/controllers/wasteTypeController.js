const asyncHandler = require("../utils/asyncHandler");
const wasteTypeRepository = require("../repositories/wasteTypeRepository");

const getWasteTypes = asyncHandler(async (request, response) => {
  const wasteTypes = await wasteTypeRepository.getWasteTypes();
  response.json(wasteTypes);
});

module.exports = {
  getWasteTypes,
};
