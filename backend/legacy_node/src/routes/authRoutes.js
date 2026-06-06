const express = require("express");
const {
  getCurrentUser,
  login,
  logout,
  register,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", getCurrentUser);

module.exports = router;
