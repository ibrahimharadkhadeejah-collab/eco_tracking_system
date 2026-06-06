const express = require("express");
const {
  createRequest,
  getRequests,
  getMyRequests,
  updateRequestStatus,
  exportRequests,
} = require("../controllers/requestController");
const { requireAdmin, requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", requireAdmin, getRequests);
router.get("/me", requireAuth, getMyRequests);
router.post("/", requireAuth, createRequest);
router.patch("/:id/status", requireAdmin, updateRequestStatus);
router.get("/export", requireAdmin, exportRequests);

module.exports = router;
