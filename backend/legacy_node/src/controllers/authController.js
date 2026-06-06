const asyncHandler = require("../utils/asyncHandler");
const userRepository = require("../repositories/userRepository");
const { hashPassword, verifyPassword } = require("../services/passwordService");
const {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} = require("../services/sessionService");

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function serializeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    phone: user.phone,
    email: user.email,
    address: user.address,
    zone: user.zone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function validateRegistration(payload) {
  const requiredFields = [
    "fullName",
    "phone",
    "email",
    "address",
    "zone",
    "password",
  ];

  const missingFields = requiredFields.filter(
    (field) => !normalizeText(payload[field])
  );

  if (missingFields.length > 0) {
    const error = new Error(
      `Missing required fields: ${missingFields.join(", ")}`
    );
    error.statusCode = 400;
    throw error;
  }

  if (normalizeText(payload.password).length < 8) {
    const error = new Error("Password must be at least 8 characters long.");
    error.statusCode = 400;
    throw error;
  }
}

const register = asyncHandler(async (request, response) => {
  validateRegistration(request.body);

  const existingUser = await userRepository.findUserByEmail(
    normalizeText(request.body.email)
  );

  if (existingUser) {
    const error = new Error("An account with that email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const user = await userRepository.createResidentUser({
    fullName: normalizeText(request.body.fullName),
    phone: normalizeText(request.body.phone),
    email: normalizeText(request.body.email),
    address: normalizeText(request.body.address),
    zone: normalizeText(request.body.zone),
    passwordHash: hashPassword(normalizeText(request.body.password)),
  });

  setSessionCookie(response, createSessionToken(user));

  response.status(201).json({
    message: "Resident account created successfully.",
    user: serializeUser(user),
  });
});

const login = asyncHandler(async (request, response) => {
  const email = normalizeText(request.body.email);
  const password = normalizeText(request.body.password);

  if (!email || !password) {
    const error = new Error("Email and password are required.");
    error.statusCode = 400;
    throw error;
  }

  const user = await userRepository.findUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  setSessionCookie(response, createSessionToken(user));

  response.json({
    message: "Login successful.",
    user: serializeUser(user),
  });
});

const logout = asyncHandler(async (request, response) => {
  clearSessionCookie(response);
  response.json({
    message: "You have been logged out.",
  });
});

const getCurrentUser = asyncHandler(async (request, response) => {
  response.json({
    user: request.authUser ? serializeUser(request.authUser) : null,
  });
});

module.exports = {
  getCurrentUser,
  login,
  logout,
  register,
};
