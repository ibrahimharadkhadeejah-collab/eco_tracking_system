const { query } = require("../config/db");

const allowedStatuses = ["Open", "In Review", "Resolved"];

function baseSelect() {
  return `
    SELECT
      mr.id,
      u.id AS "userId",
      u.full_name AS "residentName",
      u.phone,
      u.email,
      u.zone,
      mr.pickup_request_id AS "pickupRequestId",
      wt.name AS "wasteType",
      pr.preferred_pickup_date::text AS "pickupDate",
      mr.issue_type AS "issueType",
      mr.description,
      mr.report_date::text AS "reportDate",
      mr.status,
      mr.created_at AS "createdAt",
      mr.updated_at AS "updatedAt"
    FROM missed_pickup_reports mr
    JOIN users u ON u.id = mr.user_id
    LEFT JOIN pickup_requests pr ON pr.id = mr.pickup_request_id
    LEFT JOIN waste_types wt ON wt.id = pr.waste_type_id
  `;
}

async function getAllReports() {
  const result = await query(
    `${baseSelect()} ORDER BY mr.created_at DESC`
  );

  return result.rows;
}

async function getReportsForUser(userId) {
  const result = await query(
    `${baseSelect()} WHERE mr.user_id = $1 ORDER BY mr.created_at DESC`,
    [userId]
  );

  return result.rows;
}

async function getReportById(id) {
  const result = await query(
    `${baseSelect()} WHERE mr.id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

async function createReport(payload, actor) {
  if (!actor) {
    const error = new Error("Login is required before reporting a missed pickup.");
    error.statusCode = 401;
    throw error;
  }

  if (actor.role !== "resident") {
    const error = new Error("Only resident accounts can file missed pickup reports.");
    error.statusCode = 403;
    throw error;
  }

  if (!payload.issueType || !payload.description) {
    const error = new Error("Issue type and description are required.");
    error.statusCode = 400;
    throw error;
  }

  const result = await query(
    `
      INSERT INTO missed_pickup_reports (
        user_id,
        pickup_request_id,
        issue_type,
        description,
        report_date,
        status
      )
      VALUES ($1, $2, $3, $4, $5, 'Open')
      RETURNING id
    `,
    [
      actor.id,
      payload.pickupRequestId || null,
      payload.issueType,
      payload.description,
      payload.reportDate || new Date().toISOString().slice(0, 10),
    ]
  );

  return getReportById(result.rows[0].id);
}

async function updateReportStatus(id, status) {
  if (!allowedStatuses.includes(status)) {
    const error = new Error(
      `Report status must be one of: ${allowedStatuses.join(", ")}`
    );
    error.statusCode = 400;
    throw error;
  }

  const result = await query(
    `
      UPDATE missed_pickup_reports
      SET status = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING id
    `,
    [id, status]
  );

  if (result.rows.length === 0) {
    const error = new Error("Missed pickup report not found.");
    error.statusCode = 404;
    throw error;
  }

  return getReportById(id);
}

module.exports = {
  createReport,
  getAllReports,
  getReportsForUser,
  updateReportStatus,
};
