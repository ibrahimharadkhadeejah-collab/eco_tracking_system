const db = require("../config/db");

async function getWeatherAlerts(zone = null, activeOnly = true) {
  let query = "SELECT * FROM weather_alerts";
  const params = [];
  const conditions = [];

  if (zone) {
    conditions.push("(zone = $1 OR zone IS NULL)");
    params.push(zone);
  }

  if (activeOnly) {
    conditions.push("is_active = true");
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY alert_start DESC";

  const result = await db.query(query, params);
  return result.rows;
}

async function getWeatherAlertById(id) {
  const result = await db.query("SELECT * FROM weather_alerts WHERE id = $1", [id]);
  return result.rows[0];
}

async function createWeatherAlert(alertData) {
  const { title, description, severity, zone, alert_start, alert_end, source, external_alert_id } = alertData;
  const result = await db.query(
    `INSERT INTO weather_alerts (title, description, severity, zone, alert_start, alert_end, source, external_alert_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [title, description, severity, zone, alert_start, alert_end, source, external_alert_id]
  );
  return result.rows[0];
}

async function updateWeatherAlert(id, alertData) {
  const { title, description, severity, zone, alert_start, alert_end, is_active, is_dismissed } = alertData;
  const result = await db.query(
    `UPDATE weather_alerts 
     SET title = COALESCE($2, title), 
         description = COALESCE($3, description),
         severity = COALESCE($4, severity),
         zone = COALESCE($5, zone),
         alert_start = COALESCE($6, alert_start),
         alert_end = COALESCE($7, alert_end),
         is_active = COALESCE($8, is_active),
         is_dismissed = COALESCE($9, is_dismissed),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, title, description, severity, zone, alert_start, alert_end, is_active, is_dismissed]
  );
  return result.rows[0];
}

async function deleteWeatherAlert(id) {
  const result = await db.query("DELETE FROM weather_alerts WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}

async function dismissWeatherAlert(id) {
  const result = await db.query(
    "UPDATE weather_alerts SET is_dismissed = true, updated_at = NOW() WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
}

async function getActiveWeatherAlerts() {
  const result = await db.query(
    `SELECT * FROM weather_alerts 
     WHERE is_active = true 
     AND alert_end >= NOW() 
     AND is_dismissed = false
     ORDER BY 
       CASE severity 
         WHEN 'Extreme' THEN 1 
         WHEN 'Severe' THEN 2 
         WHEN 'Warning' THEN 3 
         ELSE 4 
       END,
       alert_start DESC`
  );
  return result.rows;
}

module.exports = {
  getWeatherAlerts,
  getWeatherAlertById,
  createWeatherAlert,
  updateWeatherAlert,
  deleteWeatherAlert,
  dismissWeatherAlert,
  getActiveWeatherAlerts,
};