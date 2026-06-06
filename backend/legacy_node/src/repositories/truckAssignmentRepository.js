const db = require("../config/db");

async function getTruckAssignments(truckId) {
  const { rows } = await db.query(
    `SELECT ta.*, cs.zone, cs.day_of_week, cs.start_time 
     FROM truck_assignments ta 
     JOIN collection_schedules cs ON ta.schedule_id = cs.id 
     WHERE ta.truck_id = $1 AND ta.is_active = TRUE
     ORDER BY ta.assigned_date DESC`,
    [truckId]
  );
  return rows;
}

async function assignTruckToSchedule(assignmentData) {
  const { truck_id, schedule_id, assigned_date, is_active } = assignmentData;
  const { rows } = await db.query(
    "INSERT INTO truck_assignments (truck_id, schedule_id, assigned_date, is_active) VALUES ($1, $2, $3, $4) RETURNING *",
    [truck_id, schedule_id, assigned_date, is_active]
  );
  return rows[0];
}

async function unassignTruckFromSchedule(assignmentId) {
  const { rowCount } = await db.query(
    "DELETE FROM truck_assignments WHERE id = $1",
    [assignmentId]
  );
  return rowCount > 0;
}

module.exports = {
  getTruckAssignments,
  assignTruckToSchedule,
  unassignTruckFromSchedule
};