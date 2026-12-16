const express = require("express");

const {
  getWallet,
  getTransactions,
} = require("../controllers/walletController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("resident"));

router.get("/", getWallet);

router.get("/transactions", getTransactions);

module.exports = router;
