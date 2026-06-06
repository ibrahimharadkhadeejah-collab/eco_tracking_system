const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash) {
    return false;
  }

  if (storedHash.startsWith("plain:")) {
    return password === storedHash.replace("plain:", "");
  }

  const [algorithm, salt, expectedKey] = storedHash.split("$");

  if (algorithm !== "scrypt" || !salt || !expectedKey) {
    return false;
  }

  const actualKey = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedKey, "hex");

  if (actualKey.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualKey, expectedBuffer);
}

module.exports = {
  hashPassword,
  verifyPassword,
};
