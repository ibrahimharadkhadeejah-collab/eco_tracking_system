function notFound(request, response, next) {
  response.status(404).json({
    message: "Route not found.",
  });
}

module.exports = notFound;
