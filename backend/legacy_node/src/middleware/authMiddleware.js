const userRepository = require("../repositories/userRepository");
const { parseCookies } = require("../utils/cookieUtils");
const {
  sessionCookieName,
  verifySessionToken,
} = require("../services/sessionService");

async function attachAuthUser(request, response, next) {
  try {
    const cookies = parseCookies(request.headers.cookie);
    const token = cookies[sessionCookieName];

    request.authUser = null;

    if (!token) {
      next();
      return;
    }

    const payload = verifySessionToken(token);

    if (!payload) {
      next();
      return;
    }

    request.authUser = await userRepository.findUserById(payload.sub);
    next();
  } catch (error) {
    next(error);
  }
}

function requireAuth(request, response, next) {
  if (!request.authUser) {
    response.status(401).json({
      message: "You must be logged in to continue.",
    });
    return;
  }

  next();
}

function requireAdmin(request, response, next) {
  if (!request.authUser || request.authUser.role !== "admin") {
    response.status(403).json({
      message: "Admin access is required for this action.",
    });
    return;
  }

  next();
}

module.exports = {
  attachAuthUser,
  requireAdmin,
  requireAuth,
};
