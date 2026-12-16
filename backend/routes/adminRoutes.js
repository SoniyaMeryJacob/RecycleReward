const express = require("express");

const {
  getUsers,
  createPartner,
  updatePartner,
  deactivatePartner,
  getDashboard,
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All routes are restricted to administrators
router.use(protect, authorize("admin"));

router.get("/users", getUsers);

router.post("/partners", createPartner);

router.put("/partners/:id", updatePartner);

router.delete("/partners/:id", deactivatePartner);

router.get("/dashboard", getDashboard);

module.exports = router;
