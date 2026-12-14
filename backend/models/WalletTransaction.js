const mongoose = require("mongoose");

const walletTransactionSchema = new mongoose.Schema(
  {
    residentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },

    points: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    pickupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PickupRequest",
      default: null,
    },

    redemptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Redemption",
      default: null,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
    collection: "walletTransactions",
  },
);

// Prevent duplicate credit transactions
walletTransactionSchema.index(
  { pickupId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "credit",
      pickupId: { $type: "objectId" },
    },
  },
);

// Prevent duplicate debit transactions
walletTransactionSchema.index(
  { redemptionId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "debit",
      redemptionId: { $type: "objectId" },
    },
  },
);

module.exports = mongoose.model("WalletTransaction", walletTransactionSchema);
