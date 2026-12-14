const mongoose = require("mongoose");

const redemptionSchema = new mongoose.Schema(
  {
    residentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reward",
      required: true,
    },

    pointsSpent: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },

    voucherCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    requestKey: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
    collection: "redemptions",
  },
);

// Prevent duplicate redemption requests
redemptionSchema.index({ residentId: 1, requestKey: 1 }, { unique: true });

module.exports = mongoose.model("Redemption", redemptionSchema);
