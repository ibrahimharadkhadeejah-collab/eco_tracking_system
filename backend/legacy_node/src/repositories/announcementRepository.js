const db = require("../config/db");

async function getAllAnnouncements(targetZone = null) {
  let query = "SELECT a.*, u.full_name as created_by_name FROM announcements a JOIN users u ON a.created_by = u.id WHERE a.is_active = TRUE AND (a.ends_at IS NULL OR a.ends_at > NOW())";
  const params = [];
  
  if (targetZone) {
    query += " AND (a.target_zone IS NULL OR a.target_zone = $1)";
    params.push(targetZone);
  }
  
  query += " ORDER BY a.created_at DESC";
  
  const { rows } = await db.query(query, params);
  return rows;
}

async function getAnnouncementById(id) {
  const { rows } = await db.query(
    "SELECT a.*, u.full_name as created_by_name FROM announcements a JOIN users u ON a.created_by = u.id WHERE a.id = $1",
    [id]
  );
  return rows[0];
}

async function createAnnouncement(announcementData) {
  const { title, message, type, target_zone, is_active, starts_at, ends_at, created_by } = announcementData;
  const { rows } = await db.query(
    "INSERT INTO announcements (title, message, type, target_zone, is_active, starts_at, ends_at, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
    [title, message, type, target_zone, is_active, starts_at, ends_at, created_by]
  );
  return rows[0];
}

async function updateAnnouncement(id, announcementData) {
  const { title, message, type, target_zone, is_active, starts_at, ends_at } = announcementData;
  const { rows } = await db.query(
    "UPDATE announcements SET title = $1, message = $2, type = $3, target_zone = $4, is_active = $5, starts_at = $6, ends_at = $7, updated_at = NOW() WHERE id = $8 RETURNING *",
    [title, message, type, target_zone, is_active, starts_at, ends_at, id]
  );
  return rows[0];
}

async function deleteAnnouncement(id) {
  const { rowCount } = await db.query("DELETE FROM announcements WHERE id = $1", [id]);
  return rowCount > 0;
}

module.exports = {
  getAllAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
};