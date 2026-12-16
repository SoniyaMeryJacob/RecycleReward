const mongoose = require("mongoose");
const crypto = require("crypto");

const User = require("../models/User");
const Reward = require("../models/Reward");
const Redemption = require("../models/Redemption");
const WalletTransaction = require("../models/WalletTransaction");

// POST - Redeem reward
const redeemReward = async (req, res, next) => {
  let session;

  try {
    const { rewardId, requestKey } = req.body;

    // Validate input
    if (!mongoose.isObjectIdOrHexString(rewardId)) {
      res.status(400);
      throw new Error("Invalid reward ID");
    }

    if (
      typeof requestKey !== "string" ||
      !requestKey.trim() ||
      requestKey.length > 100
    ) {
      res.status(400);
      throw new Error("A valid request key is required");
    }

    const normalizedKey = requestKey.trim();

    session = await mongoose.startSession();

    let result;
    let alreadyRedeemed = false;

    await session.withTransaction(async () => {
      alreadyRedeemed = false;

      // Prevent duplicate redemption
      const existingRedemption = await Redemption.findOne({
        residentId: req.user._id,
        requestKey: normalizedKey,
      }).session(session);

      if (existingRedemption) {
        if (existingRedemption.rewardId.toString() !== rewardId) {
          res.status(409);
          throw new Error("Request key already used for another reward");
        }

        const resident = await User.findById(req.user._id).session(session);

        alreadyRedeemed = true;

        result = {
          redemption: existingRedemption,
          pointsBalance: resident.pointsBalance,
        };

        return;
      }

      // Check reward availability
      const reward = await Reward.findOne({
        _id: rewardId,
        isActive: true,
      }).session(session);

      if (!reward) {
        res.status(404);
        throw new Error("Active reward not found");
      }

      if (reward.stock < 1) {
        res.status(409);
        throw new Error("Reward is out of stock");
      }

      // Check and deduct wallet points
      const resident = await User.findOneAndUpdate(
        {
          _id: req.user._id,
          role: "resident",
          isActive: true,
          pointsBalance: {
            $gte: reward.pointsCost,
          },
        },
        {
          $inc: {
            pointsBalance: -reward.pointsCost,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!resident) {
        res.status(400);
        throw new Error("Insufficient points or inactive resident");
      }

      // Reduce available reward stock
      const updatedReward = await Reward.findOneAndUpdate(
        {
          _id: rewardId,
          isActive: true,
          stock: { $gt: 0 },
          pointsCost: reward.pointsCost,
        },
        {
          $inc: { stock: -1 },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedReward) {
        res.status(409);
        throw new Error("Reward is no longer available");
      }

      // Generate unique simulated voucher
      const voucherCode =
        "RR-" + crypto.randomBytes(8).toString("hex").toUpperCase();

      // Create redemption record
      const [redemption] = await Redemption.create(
        [
          {
            residentId: req.user._id,
            rewardId: reward._id,
            pointsSpent: reward.pointsCost,
            voucherCode,
            requestKey: normalizedKey,
          },
        ],
        { session },
      );

      // Create wallet debit transaction
      await WalletTransaction.create(
        [
          {
            residentId: req.user._id,
            type: "debit",
            points: reward.pointsCost,
            redemptionId: redemption._id,
          },
        ],
        { session },
      );

      result = {
        redemption,
        pointsBalance: resident.pointsBalance,
        remainingStock: updatedReward.stock,
      };
    });

    res.status(alreadyRedeemed ? 200 : 201).json({
      success: true,
      message: alreadyRedeemed
        ? "Reward already redeemed for this request"
        : "Reward redeemed successfully",
      data: result,
    });
  } catch (error) {
    // Handle concurrent duplicate requests
    if (error.code === 11000 && typeof req.body.requestKey === "string") {
      try {
        const existingRedemption = await Redemption.findOne({
          residentId: req.user._id,
          requestKey: req.body.requestKey.trim(),
        });

        if (existingRedemption) {
          if (existingRedemption.rewardId.toString() !== req.body.rewardId) {
            res.status(409);
            return next(
              new Error("Request key already used for another reward"),
            );
          }

          const resident = await User.findById(req.user._id);

          return res.status(200).json({
            success: true,
            message: "Reward already redeemed for this request",
            data: {
              redemption: existingRedemption,
              pointsBalance: resident.pointsBalance,
            },
          });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }

    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET - Redemption history
const getRedemptions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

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

    const total = await Redemption.countDocuments(filter);

    const redemptions = await Redemption.find(filter)
      .populate("rewardId", "name description imageUrl")
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      count: redemptions.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / pageSize),
      data: redemptions,
    });
  } catch (error) {
    next(error);
  }
};

// GET - Single redemption
const getRedemptionById = async (req, res, next) => {
  try {
    const redemption = await Redemption.findOne({
      _id: req.params.id,
      residentId: req.user._id,
    }).populate("rewardId", "name description imageUrl");

    if (!redemption) {
      res.status(404);
      throw new Error("Redemption not found");
    }

    res.status(200).json({
      success: true,
      data: redemption,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  redeemReward,
  getRedemptions,
  getRedemptionById,
};
