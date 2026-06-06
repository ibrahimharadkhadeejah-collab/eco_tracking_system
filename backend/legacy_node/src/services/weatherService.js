const weatherAlertRepository = require("../repositories/weatherAlertRepository");

const SEVERITY_LEVELS = {
  Extreme: 4,
  Severe: 3,
  Warning: 2,
  Info: 1,
};

async function checkAndCreateWeatherAlerts(zone = null) {
  const weatherConditions = await fetchWeatherConditions(zone);
  const alerts = [];

  for (const condition of weatherConditions) {
    if (condition.alerts && condition.alerts.length > 0) {
      for (const alert of condition.alerts) {
        const existing = await weatherAlertRepository.getWeatherAlerts(zone, true);
        const isDuplicate = existing.some(
          (e) => e.external_alert_id === alert.external_id && e.is_active === true
        );

        if (!isDuplicate) {
          const created = await weatherAlertRepository.createWeatherAlert({
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            zone: zone,
            alert_start: alert.start,
            alert_end: alert.end,
            source: "Weather Service",
            external_alert_id: alert.external_id,
          });
          alerts.push(created);
        }
      }
    }
  }

  return alerts;
}

async function fetchWeatherConditions(zone = null) {
  return [
    {
      zone: zone || "all",
      temperature: 32,
      condition: "Sunny",
      alerts: [],
    },
  ];
}

async function generateWeatherAlertsForDemo() {
  const demoAlerts = [
    {
      title: "Heavy Rain Warning",
      description: "Heavy rainfall expected. Road conditions may be hazardous. Consider rescheduling outdoor activities.",
      severity: "Warning",
      zone: null,
      alert_start: new Date(),
      alert_end: new Date(Date.now() + 24 * 60 * 60 * 1000),
      source: "Weather Service",
      external_alert_id: "DEMO-001",
    },
    {
      title: "Heat Advisory",
      description: "High temperatures expected. Stay hydrated and avoid direct sunlight during peak hours.",
      severity: "Info",
      zone: "North Zone",
      alert_start: new Date(),
      alert_end: new Date(Date.now() + 12 * 60 * 60 * 1000),
      source: "Weather Service",
      external_alert_id: "DEMO-002",
    },
  ];

  for (const alert of demoAlerts) {
    await weatherAlertRepository.createWeatherAlert(alert);
  }

  return demoAlerts;
}

function getSeverityLevel(severity) {
  return SEVERITY_LEVELS[severity] || 0;
}

function isAlertActive(alert) {
  const now = new Date();
  const start = new Date(alert.alert_start);
  const end = alert.alert_end ? new Date(alert.alert_end) : null;

  if (!alert.is_active) return false;
  if (alert.is_dismissed) return false;
  if (now < start) return false;
  if (end && now > end) return false;

  return true;
}

module.exports = {
  checkAndCreateWeatherAlerts,
  fetchWeatherConditions,
  generateWeatherAlertsForDemo,
  getSeverityLevel,
  isAlertActive,
  SEVERITY_LEVELS,
};