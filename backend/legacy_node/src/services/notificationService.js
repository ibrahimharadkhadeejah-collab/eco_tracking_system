const { enrichSchedules, filterSchedulesByZone } = require("./scheduleService");
const weatherAlertRepository = require("../repositories/weatherAlertRepository");

async function attachWeatherAlerts(zone) {
  const alerts = await weatherAlertRepository.getActiveWeatherAlerts();
  return alerts.filter((alert) => {
    if (!alert.zone) return true;
    return alert.zone === zone;
  });
}

function buildNotifications({ schedules, requests, zone }) {
  const filteredSchedules = enrichSchedules(filterSchedulesByZone(schedules, zone));
  const filteredRequests = zone
    ? requests.filter((request) => request.zone.toLowerCase() === zone.toLowerCase())
    : requests;

  const scheduleNotifications = filteredSchedules
    .filter((schedule) => schedule.daysUntilCollection <= 2)
    .map((schedule) => {
      const leadText =
        schedule.daysUntilCollection === 0
          ? "Today"
          : schedule.daysUntilCollection === 1
            ? "Tomorrow"
            : `In ${schedule.daysUntilCollection} days`;

      return {
        id: `notify-${schedule.id}`,
        type: "schedule",
        title: `${leadText}: ${schedule.zone} collection`,
        message: `${schedule.wasteTypes.join(", ")} pickup starts at ${
          schedule.startTime
        }. ${schedule.notes}`,
      };
    });

  const requestNotifications = filteredRequests
    .slice()
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 4)
    .map((request) => ({
      id: `status-${request.id}`,
      type: "request",
      title: `Request ${request.status}`,
      message: `${request.name}'s ${request.wasteType} pickup for ${request.pickupDate} is currently ${request.status}.`,
    }));

  return [...scheduleNotifications, ...requestNotifications];
}

function formatWeatherAlert(alert) {
  const severityIcons = {
    Info: "\u2139",
    Warning: "\u26A0",
    Severe: "\u26A0",
    Extreme: "\u2716",
  };
  return {
    id: `weather-${alert.id}`,
    type: "weather",
    severity: alert.severity,
    title: `${severityIcons[alert.severity] || ""} ${alert.title}`,
    message: alert.description,
    zone: alert.zone,
  };
}

module.exports = {
  buildNotifications,
  attachWeatherAlerts,
  formatWeatherAlert,
};
