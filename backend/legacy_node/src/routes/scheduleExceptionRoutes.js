const express = require("express");
const {
  createException,
  deleteException,
  getExceptions,
  updateException,
} = require("../controllers/scheduleExceptionController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getExceptions);
router.post("/", requireAdmin, createException);
router.patch("/:id", requireAdmin, updateException);
router.delete("/:id", requireAdmin, deleteException);

module.exports = router;
