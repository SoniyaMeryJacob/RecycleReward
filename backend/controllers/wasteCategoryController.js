const WasteCategory = require("../models/WasteCategory");

// GET - Get all waste categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await WasteCategory.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// GET - Get a single waste category
const getCategoryById = async (req, res, next) => {
  try {
    const category = await WasteCategory.findById(req.params.id);

    if (!category) {
      res.status(404);
      throw new Error("Waste category not found");
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// POST - Create a waste category
const createCategory = async (req, res, next) => {
  try {
    const { name, pointsPerKg } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof pointsPerKg !== "number" ||
      !Number.isFinite(pointsPerKg) ||
      pointsPerKg < 0
    ) {
      res.status(400);
      throw new Error("Enter a valid category name and points per kg");
    }

    const category = await WasteCategory.create({
      name,
      pointsPerKg,
    });

    res.status(201).json({
      success: true,
      message: "Waste category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// PUT - Update a waste category
const updateCategory = async (req, res, next) => {
  try {
    const { name, pointsPerKg, isActive } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400);
        throw new Error("Enter a valid category name");
      }

      updates.name = name;
    }

    if (pointsPerKg !== undefined) {
      if (
        typeof pointsPerKg !== "number" ||
        !Number.isFinite(pointsPerKg) ||
        pointsPerKg < 0
      ) {
        res.status(400);
        throw new Error("Enter valid points per kg");
      }

      updates.pointsPerKg = pointsPerKg;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        res.status(400);
        throw new Error("isActive must be true or false");
      }

      updates.isActive = isActive;
    }

    const category = await WasteCategory.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!category) {
      res.status(404);
      throw new Error("Waste category not found");
    }

    res.status(200).json({
      success: true,
      message: "Waste category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE - Deactivate a waste category
const deleteCategory = async (req, res, next) => {
  try {
    const category = await WasteCategory.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!category) {
      res.status(404);
      throw new Error("Waste category not found");
    }

    res.status(200).json({
      success: true,
      message: "Waste category deactivated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
