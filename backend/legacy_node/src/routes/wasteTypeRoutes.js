const express = require("express");
const { getWasteTypes } = require("../controllers/wasteTypeController");

const router = express.Router();

router.get("/", getWasteTypes);

module.exports = router;
