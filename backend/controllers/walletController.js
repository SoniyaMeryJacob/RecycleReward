const User = require("../models/User");
const WalletTransaction = require("../models/WalletTransaction");

// GET - Wallet balance and summary
const getWallet = async (req, res, next) => {
  try {
    const resident = await User.findById(req.user._id);

    if (!resident) {
      res.status(404);
      throw new Error("Resident not found");
    }

    const transactions = await WalletTransaction.aggregate([
      {
        $match: {
          residentId: req.user._id,
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$points" },
        },
      },
    ]);

    let totalEarned = 0;
    let totalRedeemed = 0;

    transactions.forEach((transaction) => {
      if (transaction._id === "credit") {
        totalEarned = transaction.total;
      }

      if (transaction._id === "debit") {
        totalRedeemed = transaction.total;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        pointsBalance: resident.pointsBalance,
        totalEarned,
        totalRedeemed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET - Wallet transaction history
const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;

    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      res.status(400);
      throw new Error("Invalid pagination values");
    }

    const filter = {
      residentId: req.user._id,
    };

    if (type) {
      if (!["credit", "debit"].includes(type)) {
        res.status(400);
        throw new Error("Invalid transaction type");
      }

      filter.type = type;
    }

    const total = await WalletTransaction.countDocuments(filter);

    const transactions = await WalletTransaction.find(filter)
      .populate("pickupId", "actualWeight pointsAwarded status")
      .populate("redemptionId", "voucherCode pointsSpent")
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / pageSize),
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWallet,
  getTransactions,
};
