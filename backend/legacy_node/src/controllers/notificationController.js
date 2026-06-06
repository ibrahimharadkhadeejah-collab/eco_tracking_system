const asyncHandler = require("../utils/asyncHandler");
const requestRepository = require("../repositories/requestRepository");
const scheduleRepository = require("../repositories/scheduleRepository");
const weatherAlertRepository = require("../repositories/weatherAlertRepository");
const { buildNotifications, formatWeatherAlert } = require("../services/notificationService");

const getNotifications = asyncHandler(async (request, response) => {
  const schedules = await scheduleRepository.getSchedules();
  let requests = [];

  if (request.authUser?.role === "admin") {
    requests = await requestRepository.getAllRequests();
  } else if (request.authUser?.role === "resident") {
    requests = await requestRepository.getRequestsForUser(request.authUser.id);
  }

  const userZone = request.query.zone || request.authUser?.zone;
  const notifications = buildNotifications({
    schedules,
    requests,
    zone: userZone,
  });

  const weatherAlerts = await weatherAlertRepository.getActiveWeatherAlerts();
  const formattedWeatherAlerts = weatherAlerts
    .filter((alert) => !alert.zone || alert.zone === userZone)
    .map(formatWeatherAlert);

  response.json([...formattedWeatherAlerts, ...notifications]);
});

module.exports = {
  getNotifications,
};
