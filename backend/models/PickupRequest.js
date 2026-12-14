const mongoose = require("mongoose");

const pickupRequestSchema = new mongoose.Schema(
  {
    residentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WasteCategory",
      required: true,
    },

    estimatedWeight: {
      type: Number,
      required: true,
      min: 0.01,
    },

    actualWeight: {
      type: Number,
      min: 0.01,
      default: null,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    preferredDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Completed", "Cancelled"],
      default: "Pending",
    },

    rateApplied: {
      type: Number,
      min: 0,
      default: null,
    },

    pointsAwarded: {
      type: Number,
      min: 0,
      default: 0,
      validate: Number.isInteger,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "pickupRequests",
  },
);

module.exports = mongoose.model("PickupRequest", pickupRequestSchema);
