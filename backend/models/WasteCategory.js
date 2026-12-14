const mongoose = require("mongoose");

const wasteCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    pointsPerKg: {
      type: Number,
      required: true,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "wasteCategories",
  },
);

module.exports = mongoose.model("WasteCategory", wasteCategorySchema);
