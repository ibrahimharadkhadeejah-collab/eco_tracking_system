const fs = require("fs/promises");
const path = require("path");

const dataDirectory = path.join(__dirname, "..", "..", "data");

async function ensureDataDirectory() {
  await fs.mkdir(dataDirectory, { recursive: true });
}

async function readJsonFile(fileName) {
  await ensureDataDirectory();
  const filePath = path.join(dataDirectory, fileName);

  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function writeJsonFile(fileName, payload) {
  await ensureDataDirectory();
  const filePath = path.join(dataDirectory, fileName);
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

module.exports = {
  createId,
  readJsonFile,
  writeJsonFile,
};
