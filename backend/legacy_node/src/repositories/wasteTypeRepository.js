const { query } = require("../config/db");

async function getWasteTypes() {
  const result = await query(
    `
      SELECT
        id,
        name,
        description,
        preparation_notes AS "preparationNotes"
      FROM waste_types
      ORDER BY name ASC
    `
  );

  return result.rows;
}

module.exports = {
  getWasteTypes,
};
