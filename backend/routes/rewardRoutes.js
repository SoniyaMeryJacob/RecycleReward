const express = require("express");

const {
  getRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward,
} = require("../controllers/rewardController");

const router = express.Router();

// Get all rewards
router.get("/", getRewards);

// Get a single reward
router.get("/:id", getRewardById);

// Create a reward
router.post("/", createReward);

// Update a reward
router.put("/:id", updateReward);

// Deactivate a reward
router.delete("/:id", deleteReward);

module.exports = router;
