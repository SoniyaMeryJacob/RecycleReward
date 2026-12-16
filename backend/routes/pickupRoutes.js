const express = require("express");

const {
  getPickups,
  getPickupById,
  createPickup,
  updatePickup,
  cancelPickup,
  acceptPickup,
} = require("../controllers/pickupController");

const { completePickup } = require("../controllers/verificationController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// View pickups
router.get("/", getPickups);

router.get("/:id", getPickupById);

// Resident routes
router.post("/", authorize("resident"), createPickup);

router.put("/:id", authorize("resident"), updatePickup);

router.patch("/:id/cancel", authorize("resident"), cancelPickup);

// Recycling partner routes
router.patch("/:id/accept", authorize("partner"), acceptPickup);

router.patch("/:id/complete", authorize("partner"), completePickup);

module.exports = router;
