const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Add it to your .env file.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function query(text, params = []) {
  const result = await pool.query(text, params);
  return result;
}

module.exports = {
  pool,
  query,
};
