const { query } = require("../config/db");

const allowedTypes = ["Holiday", "Delayed", "Cancelled", "Special Collection"];

function validateExceptionPayload(payload) {
  if (!payload.zone || !payload.exceptionDate || !payload.exceptionType || !payload.title) {
    const error = new Error(
      "Zone, exception date, exception type, and title are required."
    );
    error.statusCode = 400;
    throw error;
  }

  if (!allowedTypes.includes(payload.exceptionType)) {
    const error = new Error(
      `Exception type must be one of: ${allowedTypes.join(", ")}`
    );
    error.statusCode = 400;
    throw error;
  }
}

async function getExceptions({
  zone,
  upcomingOnly = false,
  includeInactive = false,
} = {}) {
  const filters = [];
  const params = [];

  if (!includeInactive) {
    filters.push(`is_active = TRUE`);
  }

  if (zone) {
    params.push(zone);
    filters.push(`(zone = $${params.length} OR zone = 'All Zones')`);
  }

  if (upcomingOnly) {
    filters.push(`exception_date >= CURRENT_DATE`);
  }

  const whereClause = filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

  const result = await query(
    `
      SELECT
        id,
        zone,
        exception_date::text AS "exceptionDate",
        exception_type AS "exceptionType",
        title,
        COALESCE(notes, '') AS notes,
        TO_CHAR(adjusted_start_time, 'HH24:MI') AS "adjustedStartTime",
        is_active AS "isActive",
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM schedule_exceptions
      ${whereClause}
      ORDER BY exception_date ASC, zone ASC
    `,
    params
  );

  return result.rows;
}

async function createException(payload) {
  validateExceptionPayload(payload);

  const result = await query(
    `
      INSERT INTO schedule_exceptions (
        zone,
        exception_date,
        exception_type,
        title,
        notes,
        adjusted_start_time,
        is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `,
    [
      payload.zone,
      payload.exceptionDate,
      payload.exceptionType,
      payload.title,
      payload.notes || null,
      payload.adjustedStartTime || null,
      payload.isActive !== false,
    ]
  );

  const created = await getExceptionById(result.rows[0].id);
  return created;
}

async function getExceptionById(id) {
  const result = await query(
    `
      SELECT
        id,
        zone,
        exception_date::text AS "exceptionDate",
        exception_type AS "exceptionType",
        title,
        COALESCE(notes, '') AS notes,
        TO_CHAR(adjusted_start_time, 'HH24:MI') AS "adjustedStartTime",
        is_active AS "isActive",
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM schedule_exceptions
      WHERE id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Schedule exception not found.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
}

async function updateException(id, payload) {
  validateExceptionPayload(payload);

  const result = await query(
    `
      UPDATE schedule_exceptions
      SET
        zone = $2,
        exception_date = $3,
        exception_type = $4,
        title = $5,
        notes = $6,
        adjusted_start_time = $7,
        is_active = $8,
        updated_at = NOW()
      WHERE id = $1
      RETURNING id
    `,
    [
      id,
      payload.zone,
      payload.exceptionDate,
      payload.exceptionType,
      payload.title,
      payload.notes || null,
      payload.adjustedStartTime || null,
      payload.isActive !== false,
    ]
  );

  if (result.rows.length === 0) {
    const error = new Error("Schedule exception not found.");
    error.statusCode = 404;
    throw error;
  }

  return getExceptionById(id);
}

async function deleteException(id) {
  const result = await query(
    `DELETE FROM schedule_exceptions WHERE id = $1 RETURNING id`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Schedule exception not found.");
    error.statusCode = 404;
    throw error;
  }
}

module.exports = {
  createException,
  deleteException,
  getExceptions,
  updateException,
};
