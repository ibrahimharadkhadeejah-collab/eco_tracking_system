const express = require("express");
const {
  getTrucks,
  getTruck,
  createTruck,
  updateTruck,
  deleteTruck,
  getTruckAssignments,
  assignTruck,
  unassignTruck
} = require("../controllers/truckController");
const { requireAdmin, requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Truck management routes (admin only)
router.get("/", requireAuth, getTrucks);
router.get("/:id", requireAuth, getTruck);
router.post("/", requireAdmin, createTruck);
router.patch("/:id", requireAdmin, updateTruck);
router.delete("/:id", requireAdmin, deleteTruck);

// Truck assignment routes
router.get("/:truckId/assignments", requireAuth, getTruckAssignments);
router.post("/assign", requireAdmin, assignTruck);
router.delete("/assignments/:id", requireAdmin, unassignTruck);

module.exports = router;