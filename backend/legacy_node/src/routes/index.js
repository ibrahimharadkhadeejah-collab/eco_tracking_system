const express = require("express");
const authRoutes = require("./authRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const missedPickupRoutes = require("./missedPickupRoutes");
const requestRoutes = require("./requestRoutes");
const scheduleExceptionRoutes = require("./scheduleExceptionRoutes");
const scheduleRoutes = require("./scheduleRoutes");
const wasteTypeRoutes = require("./wasteTypeRoutes");
const notificationRoutes = require("./notificationRoutes");
const healthRoutes = require("./healthRoutes");
const truckRoutes = require("./truckRoutes");
const announcementRoutes = require("./announcementRoutes");
const weatherAlertRoutes = require("./weatherAlertRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/health", healthRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/missed-pickups", missedPickupRoutes);
router.use("/requests", requestRoutes);
router.use("/schedule-exceptions", scheduleExceptionRoutes);
router.use("/schedules", scheduleRoutes);
router.use("/waste-types", wasteTypeRoutes);
router.use("/notifications", notificationRoutes);
router.use("/trucks", truckRoutes);
router.use("/announcements", announcementRoutes);
router.use("/weather-alerts", weatherAlertRoutes);

module.exports = router;
