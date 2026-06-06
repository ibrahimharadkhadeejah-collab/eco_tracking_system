const asyncHandler = require("../utils/asyncHandler");
const weatherAlertRepository = require("../repositories/weatherAlertRepository");
const weatherService = require("../services/weatherService");

const getWeatherAlerts = asyncHandler(async (request, response) => {
  const { zone, active } = request.query;
  const alerts = await weatherAlertRepository.getWeatherAlerts(zone, active !== "false");
  response.json(alerts);
});

const getActiveWeatherAlerts = asyncHandler(async (request, response) => {
  const alerts = await weatherAlertRepository.getActiveWeatherAlerts();
  response.json(alerts);
});

const createWeatherAlert = asyncHandler(async (request, response) => {
  if (request.authUser?.role !== "admin") {
    return response.status(403).json({ error: "Admin access required" });
  }
  const alert = await weatherAlertRepository.createWeatherAlert(request.body);
  response.status(201).json(alert);
});

const updateWeatherAlert = asyncHandler(async (request, response) => {
  if (request.authUser?.role !== "admin") {
    return response.status(403).json({ error: "Admin access required" });
  }
  const alert = await weatherAlertRepository.updateWeatherAlert(
    request.params.id,
    request.body
  );
  if (!alert) {
    return response.status(404).json({ error: "Weather alert not found" });
  }
  response.json(alert);
});

const deleteWeatherAlert = asyncHandler(async (request, response) => {
  if (request.authUser?.role !== "admin") {
    return response.status(403).json({ error: "Admin access required" });
  }
  const alert = await weatherAlertRepository.deleteWeatherAlert(request.params.id);
  if (!alert) {
    return response.status(404).json({ error: "Weather alert not found" });
  }
  response.json({ message: "Weather alert deleted" });
});

const dismissWeatherAlert = asyncHandler(async (request, response) => {
  const alert = await weatherAlertRepository.dismissWeatherAlert(request.params.id);
  if (!alert) {
    return response.status(404).json({ error: "Weather alert not found" });
  }
  response.json(alert);
});

const generateDemoAlerts = asyncHandler(async (request, response) => {
  const alerts = await weatherService.generateWeatherAlertsForDemo();
  response.status(201).json(alerts);
});

const generateWeatherAlerts = asyncHandler(async (request, response) => {
  const { zone } = request.query;
  const alerts = await weatherService.checkAndCreateWeatherAlerts(zone);
  response.json(alerts);
});

module.exports = {
  getWeatherAlerts,
  getActiveWeatherAlerts,
  createWeatherAlert,
  updateWeatherAlert,
  deleteWeatherAlert,
  dismissWeatherAlert,
  generateDemoAlerts,
  generateWeatherAlerts,
};