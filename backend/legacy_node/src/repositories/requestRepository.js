const { query } = require("../config/db");
const userRepository = require("./userRepository");

const allowedStatuses = ["Pending", "Approved", "Completed", "Cancelled"];

async function getAllRequests() {
  const result = await query(
    `
      SELECT
        pr.id,
        u.id AS "userId",
        u.full_name AS name,
        u.phone,
        u.email,
        u.address,
        u.zone,
        wt.name AS "wasteType",
        pr.preferred_pickup_date::text AS "pickupDate",
        COALESCE(pr.notes, '') AS notes,
        pr.photo_name AS "photoName",
        pr.photo_type AS "photoType",
        pr.photo_data_url AS "photoDataUrl",
        pr.status,
        pr.created_at AS "createdAt",
        pr.updated_at AS "updatedAt"
      FROM pickup_requests pr
      JOIN users u ON u.id = pr.user_id
      JOIN waste_types wt ON wt.id = pr.waste_type_id
      ORDER BY pr.created_at DESC
    `
  );

  return result.rows;
}

async function getRequestsForUser(userId) {
  const result = await query(
    `
      SELECT
        pr.id,
        u.id AS "userId",
        u.full_name AS name,
        u.phone,
        u.email,
        u.address,
        u.zone,
        wt.name AS "wasteType",
        pr.preferred_pickup_date::text AS "pickupDate",
        COALESCE(pr.notes, '') AS notes,
        pr.photo_name AS "photoName",
        pr.photo_type AS "photoType",
        pr.photo_data_url AS "photoDataUrl",
        pr.status,
        pr.created_at AS "createdAt",
        pr.updated_at AS "updatedAt"
      FROM pickup_requests pr
      JOIN users u ON u.id = pr.user_id
      JOIN waste_types wt ON wt.id = pr.waste_type_id
      WHERE pr.user_id = $1
      ORDER BY pr.created_at DESC
    `,
    [userId]
  );

  return result.rows;
}

async function getWasteTypeIdByName(wasteTypeName) {
  const result = await query(
    `SELECT id FROM waste_types WHERE LOWER(name) = LOWER($1)`,
    [wasteTypeName]
  );

  if (result.rows.length === 0) {
    const error = new Error("Selected waste type was not found.");
    error.statusCode = 400;
    throw error;
  }

  return result.rows[0].id;
}

async function getRequestById(id) {
  const result = await query(
    `
      SELECT
        pr.id,
        u.id AS "userId",
        u.full_name AS name,
        u.phone,
        u.email,
        u.address,
        u.zone,
        wt.name AS "wasteType",
        pr.preferred_pickup_date::text AS "pickupDate",
        COALESCE(pr.notes, '') AS notes,
        pr.photo_name AS "photoName",
        pr.photo_type AS "photoType",
        pr.photo_data_url AS "photoDataUrl",
        pr.status,
        pr.created_at AS "createdAt",
        pr.updated_at AS "updatedAt"
      FROM pickup_requests pr
      JOIN users u ON u.id = pr.user_id
      JOIN waste_types wt ON wt.id = pr.waste_type_id
      WHERE pr.id = $1
    `,
    [id]
  );

  return result.rows[0] || null;
}

async function createRequest(payload, actor) {
  if (!actor) {
    const error = new Error("Login is required before submitting a request.");
    error.statusCode = 401;
    throw error;
  }

  if (actor.role !== "resident") {
    const error = new Error("Only resident accounts can submit pickup requests.");
    error.statusCode = 403;
    throw error;
  }

  const resident = await userRepository.updateResidentProfile(actor.id, {
    fullName: payload.name,
    phone: payload.phone,
    address: payload.address,
    zone: payload.zone,
  });
  const wasteTypeId = await getWasteTypeIdByName(payload.wasteType);

  const insertResult = await query(
    `
      INSERT INTO pickup_requests (
        user_id,
        waste_type_id,
        preferred_pickup_date,
        notes,
        photo_name,
        photo_type,
        photo_data_url,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending')
      RETURNING id
    `,
    [
      resident.id,
      wasteTypeId,
      payload.pickupDate,
      payload.notes || null,
      payload.photoName || null,
      payload.photoType || null,
      payload.photoDataUrl || null,
    ]
  );

  return getRequestById(insertResult.rows[0].id);
}

async function updateRequestStatus(id, status) {
  if (!allowedStatuses.includes(status)) {
    const error = new Error(
      `Status must be one of: ${allowedStatuses.join(", ")}`
    );
    error.statusCode = 400;
    throw error;
  }

  const result = await query(
    `
      UPDATE pickup_requests
      SET status = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING id
    `,
    [id, status]
  );

  if (result.rows.length === 0) {
    const error = new Error("Pickup request not found.");
    error.statusCode = 404;
    throw error;
  }

  return getRequestById(id);
}

module.exports = {
  createRequest,
  getAllRequests,
  getRequestsForUser,
  updateRequestStatus,
};
