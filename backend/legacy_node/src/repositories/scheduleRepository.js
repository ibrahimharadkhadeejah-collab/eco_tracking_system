const { pool, query } = require("../config/db");
const { enrichSchedules } = require("../services/scheduleService");

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function validateSchedulePayload(payload) {
  if (!payload.zone || !payload.dayOfWeek || !payload.startTime) {
    const error = new Error("Zone, day of week, and start time are required.");
    error.statusCode = 400;
    throw error;
  }

  if (!dayNames.includes(payload.dayOfWeek)) {
    const error = new Error("Day of week must be a valid weekday name.");
    error.statusCode = 400;
    throw error;
  }

  if (!Array.isArray(payload.wasteTypes) || payload.wasteTypes.length === 0) {
    const error = new Error("At least one waste type is required.");
    error.statusCode = 400;
    throw error;
  }
}

async function getSchedules({ includeInactive = false } = {}) {
  const activeFilter = includeInactive ? "" : "WHERE cs.is_active = TRUE";

  const result = await query(
    `
      SELECT
        cs.id,
        cs.zone,
        cs.day_of_week AS "dayOfWeek",
        TO_CHAR(cs.start_time, 'HH24:MI') AS "startTime",
        COALESCE(cs.notes, '') AS notes,
        cs.is_active AS "isActive",
        COALESCE(
          JSON_AGG(wt.name ORDER BY wt.name) FILTER (WHERE wt.id IS NOT NULL),
          '[]'::json
        ) AS "wasteTypes"
      FROM collection_schedules cs
      LEFT JOIN schedule_waste_types swt ON swt.schedule_id = cs.id
      LEFT JOIN waste_types wt ON wt.id = swt.waste_type_id
      ${activeFilter}
      GROUP BY cs.id
      ORDER BY cs.zone, cs.day_of_week, cs.start_time
    `
  );

  return result.rows;
}

async function getEnrichedSchedules() {
  const schedules = await getSchedules();
  return enrichSchedules(schedules);
}

async function getWasteTypeIds(client, wasteTypes) {
  const result = await client.query(
    `SELECT id FROM waste_types WHERE name = ANY($1::text[])`,
    [wasteTypes]
  );

  if (result.rows.length !== wasteTypes.length) {
    const error = new Error("One or more selected waste types do not exist.");
    error.statusCode = 400;
    throw error;
  }

  return result.rows.map((row) => row.id);
}

async function getScheduleById(id) {
  const result = await query(
    `
      SELECT
        cs.id,
        cs.zone,
        cs.day_of_week AS "dayOfWeek",
        TO_CHAR(cs.start_time, 'HH24:MI') AS "startTime",
        COALESCE(cs.notes, '') AS notes,
        cs.is_active AS "isActive",
        COALESCE(
          JSON_AGG(wt.name ORDER BY wt.name) FILTER (WHERE wt.id IS NOT NULL),
          '[]'::json
        ) AS "wasteTypes"
      FROM collection_schedules cs
      LEFT JOIN schedule_waste_types swt ON swt.schedule_id = cs.id
      LEFT JOIN waste_types wt ON wt.id = swt.waste_type_id
      WHERE cs.id = $1
      GROUP BY cs.id
    `,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Schedule not found.");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
}

async function createSchedule(payload) {
  validateSchedulePayload(payload);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const scheduleResult = await client.query(
      `
        INSERT INTO collection_schedules (
          zone,
          day_of_week,
          start_time,
          notes,
          is_active
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `,
      [
        payload.zone,
        payload.dayOfWeek,
        payload.startTime,
        payload.notes || null,
        payload.isActive !== false,
      ]
    );

    const wasteTypeIds = await getWasteTypeIds(client, payload.wasteTypes);

    for (const wasteTypeId of wasteTypeIds) {
      await client.query(
        `INSERT INTO schedule_waste_types (schedule_id, waste_type_id) VALUES ($1, $2)`,
        [scheduleResult.rows[0].id, wasteTypeId]
      );
    }

    await client.query("COMMIT");
    return getScheduleById(scheduleResult.rows[0].id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function updateSchedule(id, payload) {
  validateSchedulePayload(payload);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const scheduleResult = await client.query(
      `
        UPDATE collection_schedules
        SET
          zone = $2,
          day_of_week = $3,
          start_time = $4,
          notes = $5,
          is_active = $6,
          updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `,
      [
        id,
        payload.zone,
        payload.dayOfWeek,
        payload.startTime,
        payload.notes || null,
        payload.isActive !== false,
      ]
    );

    if (scheduleResult.rows.length === 0) {
      const error = new Error("Schedule not found.");
      error.statusCode = 404;
      throw error;
    }

    await client.query(`DELETE FROM schedule_waste_types WHERE schedule_id = $1`, [
      id,
    ]);

    const wasteTypeIds = await getWasteTypeIds(client, payload.wasteTypes);

    for (const wasteTypeId of wasteTypeIds) {
      await client.query(
        `INSERT INTO schedule_waste_types (schedule_id, waste_type_id) VALUES ($1, $2)`,
        [id, wasteTypeId]
      );
    }

    await client.query("COMMIT");
    return getScheduleById(id);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function deleteSchedule(id) {
  const result = await query(
    `DELETE FROM collection_schedules WHERE id = $1 RETURNING id`,
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Schedule not found.");
    error.statusCode = 404;
    throw error;
  }
}

module.exports = {
  createSchedule,
  deleteSchedule,
  getEnrichedSchedules,
  getScheduleById,
  getSchedules,
  updateSchedule,
};
