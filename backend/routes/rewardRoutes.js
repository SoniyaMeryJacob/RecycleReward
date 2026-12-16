const express = require("express");

const {
  getRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward,
} = require("../controllers/rewardController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Authenticated users
router.get("/", protect, getRewards);

router.get("/:id", protect, getRewardById);

// Administrator only
router.post(
  "/",
  protect,
  authorize("admin"),
  createReward
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  updateReward
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteReward
);

module.exports = router;