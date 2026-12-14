const Reward = require("../models/Reward");

// GET - Get all rewards
const getRewards = async (req, res, next) => {
  try {
    const rewards = await Reward.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: rewards.length,
      data: rewards,
    });
  } catch (error) {
    next(error);
  }
};

// GET - Get a single reward
const getRewardById = async (req, res, next) => {
  try {
    const reward = await Reward.findById(req.params.id);

    if (!reward) {
      res.status(404);
      throw new Error("Reward not found");
    }

    res.status(200).json({
      success: true,
      data: reward,
    });
  } catch (error) {
    next(error);
  }
};

// POST - Create a reward
const createReward = async (req, res, next) => {
  try {
    const { name, description, pointsCost, stock, imageUrl } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !Number.isInteger(pointsCost) ||
      pointsCost < 1 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      (imageUrl !== undefined && typeof imageUrl !== "string")
    ) {
      res.status(400);
      throw new Error("Enter valid reward details");
    }

    const reward = await Reward.create({
      name,
      description,
      pointsCost,
      stock,
      imageUrl,
    });

    res.status(201).json({
      success: true,
      message: "Reward created successfully",
      data: reward,
    });
  } catch (error) {
    next(error);
  }
};

// PUT - Update a reward
const updateReward = async (req, res, next) => {
  try {
    const { name, description, pointsCost, stock, imageUrl, isActive } =
      req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400);
        throw new Error("Enter a valid reward name");
      }

      updates.name = name;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        res.status(400);
        throw new Error("Enter a valid description");
      }

      updates.description = description;
    }

    if (pointsCost !== undefined) {
      if (!Number.isInteger(pointsCost) || pointsCost < 1) {
        res.status(400);
        throw new Error("Enter a valid points cost");
      }

      updates.pointsCost = pointsCost;
    }

    if (stock !== undefined) {
      if (!Number.isInteger(stock) || stock < 0) {
        res.status(400);
        throw new Error("Enter a valid stock quantity");
      }

      updates.stock = stock;
    }

    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string") {
        res.status(400);
        throw new Error("Image URL must be a string");
      }

      updates.imageUrl = imageUrl;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        res.status(400);
        throw new Error("isActive must be true or false");
      }

      updates.isActive = isActive;
    }

    const reward = await Reward.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!reward) {
      res.status(404);
      throw new Error("Reward not found");
    }

    res.status(200).json({
      success: true,
      message: "Reward updated successfully",
      data: reward,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE - Deactivate a reward
const deleteReward = async (req, res, next) => {
  try {
    const reward = await Reward.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!reward) {
      res.status(404);
      throw new Error("Reward not found");
    }

    res.status(200).json({
      success: true,
      message: "Reward deactivated successfully",
      data: reward,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward,
};
