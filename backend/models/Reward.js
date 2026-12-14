const mongoose = require("mongoose");

const rewardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    pointsCost: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "rewards",
  },
);

module.exports = mongoose.model("Reward", rewardSchema);
