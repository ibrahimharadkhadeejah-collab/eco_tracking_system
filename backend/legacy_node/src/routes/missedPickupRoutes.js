const express = require("express");
const {
  createReport,
  getReports,
  updateReportStatus,
} = require("../controllers/missedPickupController");
const { requireAdmin, requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", requireAuth, getReports);
router.post("/", requireAuth, createReport);
router.patch("/:id/status", requireAdmin, updateReportStatus);

module.exports = router;
