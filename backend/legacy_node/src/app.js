const express = require("express");
const path = require("path");
const apiRoutes = require("./routes");
const { attachAuthUser } = require("./middleware/authMiddleware");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const publicDirectory = path.join(__dirname, "..", "public");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(attachAuthUser);
app.use(express.static(publicDirectory));

app.use("/api", apiRoutes);

app.get("/", (request, response) => {
  response.sendFile(path.join(publicDirectory, "index.html"));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
