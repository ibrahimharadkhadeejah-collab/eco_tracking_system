function errorHandler(error, request, response, next) {
  if (error.code === "23505") {
    response.status(409).json({
      message: "A record with the same unique value already exists.",
    });
    return;
  }

  const statusCode = error.statusCode || 500;

  response.status(statusCode).json({
    message: error.message || "Unexpected server error.",
  });
}

module.exports = errorHandler;
