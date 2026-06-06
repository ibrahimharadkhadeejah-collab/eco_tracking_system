const express = require("express");
const weatherAlertController = require("../controllers/weatherAlertController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/weather-alerts", weatherAlertController.getWeatherAlerts);
router.get("/weather-alerts/active", weatherAlertController.getActiveWeatherAlerts);
router.get("/weather-alerts/generate", weatherAlertController.generateWeatherAlerts);
router.get("/weather-alerts/generate-demo", weatherAlertController.generateDemoAlerts);

router.post("/weather-alerts", requireAuth, requireAdmin, weatherAlertController.createWeatherAlert);
router.put("/weather-alerts/:id", requireAuth, requireAdmin, weatherAlertController.updateWeatherAlert);
router.delete("/weather-alerts/:id", requireAuth, requireAdmin, weatherAlertController.deleteWeatherAlert);
router.patch("/weather-alerts/:id/dismiss", weatherAlertController.dismissWeatherAlert);

module.exports = router;