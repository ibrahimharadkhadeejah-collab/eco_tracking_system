const { query } = require("../config/db");

async function createResidentUser(payload) {
  const result = await query(
    `
      INSERT INTO users (
        full_name,
        phone,
        email,
        address,
        zone,
        password_hash,
        role
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'resident')
      RETURNING
        id,
        full_name AS "fullName",
        phone,
        email,
        address,
        zone,
        role,
        created_at AS "createdAt"
    `,
    [
      payload.fullName,
      payload.phone,
      payload.email,
      payload.address,
      payload.zone,
      payload.passwordHash,
    ]
  );

  return result.rows[0];
}

async function updateResidentProfile(userId, payload) {
  const result = await query(
    `
      UPDATE users
      SET
        full_name = $2,
        phone = $3,
        address = $4,
        zone = $5,
        updated_at = NOW()
      WHERE id = $1
      RETURNING
        id,
        full_name AS "fullName",
        phone,
        email,
        address,
        zone,
        role,
        created_at AS "createdAt"
    `,
    [userId, payload.fullName, payload.phone, payload.address, payload.zone]
  );

  return result.rows[0];
}

async function findUserByEmail(email) {
  const result = await query(
    `
      SELECT
        id,
        full_name AS "fullName",
        phone,
        email,
        address,
        zone,
        password_hash AS "passwordHash",
        role,
        created_at AS "createdAt"
      FROM users
      WHERE LOWER(email) = LOWER($1)
    `,
    [email]
  );

  return result.rows[0] || null;
}

async function findUserById(id) {
  const result = await query(
    `
      SELECT
        id,
        full_name AS "fullName",
        phone,
        email,
        address,
        zone,
        role,
        created_at AS "createdAt"
      FROM users
      WHERE id = $1
    `,
    [id]
  );

  return result.rows[0] || null;
}

module.exports = {
  createResidentUser,
  findUserByEmail,
  findUserById,
  updateResidentProfile,
};
