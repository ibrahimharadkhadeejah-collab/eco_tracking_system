const crypto = require("crypto");

const sessionCookieName = "eco_tracking_session";
const sessionMaxAge = 1000 * 60 * 60 * 24 * 7;
const sessionSecret =
  process.env.SESSION_SECRET || "development-session-secret";

function signPayload(payload) {
  return crypto
    .createHmac("sha256", sessionSecret)
    .update(payload)
    .digest("base64url");
}

function createSessionToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    exp: Date.now() + sessionMaxAge,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encodedPayload}.${signPayload(encodedPayload)}`;
}

function verifySessionToken(token) {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [encodedPayload, signature] = token.split(".");
  const expectedSignature = signPayload(encodedPayload);

  if (
    !signature ||
    signature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return null;
  }

  const payload = JSON.parse(
    Buffer.from(encodedPayload, "base64url").toString("utf8")
  );

  if (!payload.exp || payload.exp < Date.now()) {
    return null;
  }

  return payload;
}

function setSessionCookie(response, token) {
  response.cookie(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: sessionMaxAge,
    path: "/",
  });
}

function clearSessionCookie(response) {
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

module.exports = {
  clearSessionCookie,
  createSessionToken,
  sessionCookieName,
  setSessionCookie,
  verifySessionToken,
};
