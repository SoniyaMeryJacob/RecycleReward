const express = require("express");

const { getResidentDashboard } = require("../controllers/residentController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("resident"));

router.get("/dashboard", getResidentDashboard);

module.exports = router;
