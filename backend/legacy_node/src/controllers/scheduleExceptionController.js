const asyncHandler = require("../utils/asyncHandler");
const scheduleExceptionRepository = require("../repositories/scheduleExceptionRepository");

const getExceptions = asyncHandler(async (request, response) => {
  const exceptions = await scheduleExceptionRepository.getExceptions({
    zone: request.query.zone,
    upcomingOnly: request.query.upcoming === "true",
    includeInactive: request.query.includeInactive === "true",
  });

  response.json(exceptions);
});

const createException = asyncHandler(async (request, response) => {
  const exception = await scheduleExceptionRepository.createException(request.body);
  response.status(201).json({
    message: "Schedule exception created successfully.",
    exception,
  });
});

const updateException = asyncHandler(async (request, response) => {
  const exception = await scheduleExceptionRepository.updateException(
    Number(request.params.id),
    request.body
  );
  response.json({
    message: "Schedule exception updated successfully.",
    exception,
  });
});

const deleteException = asyncHandler(async (request, response) => {
  await scheduleExceptionRepository.deleteException(Number(request.params.id));
  response.status(204).end();
});

module.exports = {
  createException,
  deleteException,
  getExceptions,
  updateException,
};
