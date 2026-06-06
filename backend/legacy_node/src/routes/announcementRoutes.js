const express = require("express");
const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
} = require("../controllers/announcementController");
const { requireAdmin, requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Announcement routes
router.get("/", requireAuth, getAnnouncements);
router.get("/:id", requireAuth, getAnnouncement);
router.post("/", requireAdmin, createAnnouncement);
router.patch("/:id", requireAdmin, updateAnnouncement);
router.delete("/:id", requireAdmin, deleteAnnouncement);

module.exports = router;