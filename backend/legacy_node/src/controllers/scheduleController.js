const asyncHandler = require("../utils/asyncHandler");
const scheduleRepository = require("../repositories/scheduleRepository");
const {
  enrichSchedules,
  filterSchedulesByZone,
} = require("../services/scheduleService");

const getSchedules = asyncHandler(async (request, response) => {
  const schedules = await scheduleRepository.getSchedules({
    includeInactive: request.query.includeInactive === "true",
  });
  const filteredSchedules = filterSchedulesByZone(schedules, request.query.zone);
  response.json(enrichSchedules(filteredSchedules));
});

const createSchedule = asyncHandler(async (request, response) => {
  const schedule = await scheduleRepository.createSchedule(request.body);
  response.status(201).json({
    message: "Schedule created successfully.",
    schedule,
  });
});

const updateSchedule = asyncHandler(async (request, response) => {
  const schedule = await scheduleRepository.updateSchedule(
    Number(request.params.id),
    request.body
  );
  response.json({
    message: "Schedule updated successfully.",
    schedule,
  });
});

const deleteSchedule = asyncHandler(async (request, response) => {
  await scheduleRepository.deleteSchedule(Number(request.params.id));
  response.status(204).end();
});

module.exports = {
  createSchedule,
  deleteSchedule,
  getSchedules,
  updateSchedule,
};
