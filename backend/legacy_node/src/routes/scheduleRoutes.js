const express = require("express");
const {
  createSchedule,
  deleteSchedule,
  getSchedules,
  updateSchedule,
} = require("../controllers/scheduleController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getSchedules);
router.post("/", requireAdmin, createSchedule);
router.patch("/:id", requireAdmin, updateSchedule);
router.delete("/:id", requireAdmin, deleteSchedule);

module.exports = router;
