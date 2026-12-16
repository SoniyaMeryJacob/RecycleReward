const express = require("express");

const {
  redeemReward,
  getRedemptions,
  getRedemptionById,
} = require("../controllers/redemptionController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Resident access only
router.use(protect, authorize("resident"));

// Redeem reward
router.post("/", redeemReward);

// Redemption history
router.get("/", getRedemptions);

// Single redemption
router.get("/:id", getRedemptionById);

module.exports = router;
