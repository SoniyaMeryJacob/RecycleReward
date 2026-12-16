const mongoose = require("mongoose");
const PickupRequest = require("../models/PickupRequest");
const WasteCategory = require("../models/WasteCategory");
const WalletTransaction = require("../models/WalletTransaction");
const User = require("../models/User");

// PATCH - Verify waste and complete pickup
const completePickup = async (req, res, next) => {
  let session;

  try {
    const { actualWeight, categoryId } = req.body;

    // Validate actual weight
    if (
      typeof actualWeight !== "number" ||
      !Number.isFinite(actualWeight) ||
      actualWeight < 0.01
    ) {
      res.status(400);
      throw new Error("Enter a valid actual waste weight");
    }

    // Validate confirmed category
    if (!mongoose.isObjectIdOrHexString(categoryId)) {
      res.status(400);
      throw new Error("Confirm a valid waste category");
    }

    session = await mongoose.startSession();

    let result;

    await session.withTransaction(async () => {
      // Find pickup assigned to logged-in partner
      const pickup = await PickupRequest.findOne({
        _id: req.params.id,
        partnerId: req.user._id,
        status: "Accepted",
      }).session(session);

      if (!pickup) {
        res.status(409);
        throw new Error("Pickup is unavailable or already completed");
      }

      // Confirm the original waste category
      if (!pickup.categoryId.equals(categoryId)) {
        res.status(400);
        throw new Error("Confirmed category does not match pickup category");
      }

      // Get confirmed waste category
      const category =
        await WasteCategory.findById(categoryId).session(session);

      if (!category) {
        res.status(404);
        throw new Error("Waste category not found");
      }

      // Calculate reward points
      const points = Math.floor(actualWeight * category.pointsPerKg);

      if (!Number.isSafeInteger(points) || points < 0) {
        res.status(400);
        throw new Error("Invalid calculated points");
      }

      // Complete pickup
      pickup.actualWeight = actualWeight;
      pickup.rateApplied = category.pointsPerKg;
      pickup.pointsAwarded = points;
      pickup.status = "Completed";
      pickup.completedAt = new Date();

      await pickup.save({ session });

      // Credit resident wallet
      const resident = await User.findOneAndUpdate(
        {
          _id: pickup.residentId,
          role: "resident",
          pointsBalance: {
            $lte: Number.MAX_SAFE_INTEGER - points,
          },
        },
        {
          $inc: { pointsBalance: points },
        },
        {
          new: true,
          session,
        },
      );

      if (!resident) {
        res.status(409);
        throw new Error("Unable to credit resident wallet");
      }

      // Record wallet transaction
      await WalletTransaction.create(
        [
          {
            residentId: pickup.residentId,
            type: "credit",
            points,
            pickupId: pickup._id,
          },
        ],
        { session },
      );

      result = {
        pickup,
        confirmedCategory: category.name,
        pointsEarned: points,
        pointsBalance: resident.pointsBalance,
      };
    });

    res.status(200).json({
      success: true,
      message: "Waste verified and points credited",
      data: result,
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  completePickup,
};
