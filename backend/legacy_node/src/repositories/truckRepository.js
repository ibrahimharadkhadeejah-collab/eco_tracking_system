const db = require("../config/db");

async function getAllTrucks() {
  const { rows } = await db.query("SELECT * FROM trucks ORDER BY created_at DESC");
  return rows;
}

async function getTruckById(id) {
  const { rows } = await db.query("SELECT * FROM trucks WHERE id = $1", [id]);
  return rows[0];
}

async function createTruck(truckData) {
  const { license_plate, vehicle_type, capacity_kg, is_active, assigned_zone } = truckData;
  const { rows } = await db.query(
    "INSERT INTO trucks (license_plate, vehicle_type, capacity_kg, is_active, assigned_zone) VALUES ($1, $2, $3, $4, $5) RETURNING *",
    [license_plate, vehicle_type, capacity_kg, is_active, assigned_zone]
  );
  return rows[0];
}

async function updateTruck(id, truckData) {
  const { license_plate, vehicle_type, capacity_kg, is_active, assigned_zone } = truckData;
  const { rows } = await db.query(
    "UPDATE trucks SET license_plate = $1, vehicle_type = $2, capacity_kg = $3, is_active = $4, assigned_zone = $5, updated_at = NOW() WHERE id = $6 RETURNING *",
    [license_plate, vehicle_type, capacity_kg, is_active, assigned_zone, id]
  );
  return rows[0];
}

async function deleteTruck(id) {
  const { rowCount } = await db.query("DELETE FROM trucks WHERE id = $1", [id]);
  return rowCount > 0;
}

module.exports = {
  getAllTrucks,
  getTruckById,
  createTruck,
  updateTruck,
  deleteTruck
};