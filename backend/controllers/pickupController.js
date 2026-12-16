const PickupRequest = require("../models/PickupRequest");
const WasteCategory = require("../models/WasteCategory");
const mongoose = require("mongoose");

// GET - List pickups based on user role
const getPickups = async (req, res, next) => {
  try {
    const { status, date, search, page = 1, limit = 10 } = req.query;

    const filter = {};

    // Residents can view only their own pickups
    if (req.user.role === "resident") {
      filter.residentId = req.user._id;
    }

    // Partners can view available and assigned pickups
    if (req.user.role === "partner") {
      filter.$or = [{ status: "Pending" }, { partnerId: req.user._id }];
    }

    // Filter by status
    if (status) {
      const validStatuses = ["Pending", "Accepted", "Completed", "Cancelled"];

      if (!validStatuses.includes(status)) {
        res.status(400);
        throw new Error("Invalid pickup status");
      }

      filter.status = status;
    }

    // Filter by preferred pickup date
    if (date) {
      const startDate = new Date(date);

      if (Number.isNaN(startDate.getTime())) {
        res.status(400);
        throw new Error("Invalid date");
      }

      startDate.setUTCHours(0, 0, 0, 0);

      const endDate = new Date(startDate);
      endDate.setUTCDate(endDate.getUTCDate() + 1);

      filter.preferredDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    // Search by pickup address
    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.address = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    // Pagination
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

    const skip = (currentPage - 1) * pageSize;

    const total = await PickupRequest.countDocuments(filter);

    const pickups = await PickupRequest.find(filter)
      .populate("residentId", "name")
      .populate("partnerId", "name")
      .populate("categoryId", "name pointsPerKg")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      count: pickups.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / pageSize),
      data: pickups,
    });
  } catch (error) {
    next(error);
  }
};

// GET - Get a single pickup
const getPickupById = async (req, res, next) => {
  try {
    const filter = {
      _id: req.params.id,
    };

    if (req.user.role === "resident") {
      filter.residentId = req.user._id;
    }

    if (req.user.role === "partner") {
      filter.$or = [{ status: "Pending" }, { partnerId: req.user._id }];
    }

    const pickup = await PickupRequest.findOne(filter)
      .populate("residentId", "name")
      .populate("partnerId", "name")
      .populate("categoryId", "name pointsPerKg");

    if (!pickup) {
      res.status(404);
      throw new Error("Pickup request not found");
    }

    res.status(200).json({
      success: true,
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

// POST - Create pickup request
const createPickup = async (req, res, next) => {
  try {
    const { categoryId, estimatedWeight, address, preferredDate } = req.body;

    if (
      !mongoose.isObjectIdOrHexString(categoryId) ||
      typeof estimatedWeight !== "number" ||
      !Number.isFinite(estimatedWeight) ||
      estimatedWeight < 0.01 ||
      typeof address !== "string" ||
      !address.trim() ||
      !preferredDate
    ) {
      res.status(400);
      throw new Error("Enter valid pickup details");
    }

    const pickupDate = new Date(preferredDate);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (Number.isNaN(pickupDate.getTime()) || pickupDate < today) {
      res.status(400);
      throw new Error("Enter a valid pickup date");
    }

    const category = await WasteCategory.findOne({
      _id: categoryId,
      isActive: true,
    });

    if (!category) {
      res.status(404);
      throw new Error("Active waste category not found");
    }

    const pickup = await PickupRequest.create({
      residentId: req.user._id,
      categoryId,
      estimatedWeight,
      address: address.trim(),
      preferredDate: pickupDate,
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Pickup request created successfully",
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

// PUT - Update own pending pickup
const updatePickup = async (req, res, next) => {
  try {
    const { categoryId, estimatedWeight, address, preferredDate } = req.body;

    const updates = {};

    if (categoryId !== undefined) {
      if (!mongoose.isObjectIdOrHexString(categoryId)) {
        res.status(400);
        throw new Error("Invalid category ID");
      }

      const category = await WasteCategory.findOne({
        _id: categoryId,
        isActive: true,
      });

      if (!category) {
        res.status(404);
        throw new Error("Active waste category not found");
      }

      updates.categoryId = categoryId;
    }

    if (estimatedWeight !== undefined) {
      if (
        typeof estimatedWeight !== "number" ||
        !Number.isFinite(estimatedWeight) ||
        estimatedWeight < 0.01
      ) {
        res.status(400);
        throw new Error("Enter a valid waste weight");
      }

      updates.estimatedWeight = estimatedWeight;
    }

    if (address !== undefined) {
      if (typeof address !== "string" || !address.trim()) {
        res.status(400);
        throw new Error("Enter a valid address");
      }

      updates.address = address.trim();
    }

    if (preferredDate !== undefined) {
      const pickupDate = new Date(preferredDate);
      const today = new Date();

      today.setUTCHours(0, 0, 0, 0);

      if (
        !preferredDate ||
        Number.isNaN(pickupDate.getTime()) ||
        pickupDate < today
      ) {
        res.status(400);
        throw new Error("Enter a valid pickup date");
      }

      updates.preferredDate = pickupDate;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400);
      throw new Error("No valid fields to update");
    }

    const pickup = await PickupRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        residentId: req.user._id,
        status: "Pending",
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!pickup) {
      res.status(404);
      throw new Error("Editable pending pickup not found");
    }

    res.status(200).json({
      success: true,
      message: "Pickup updated successfully",
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH - Cancel own pending pickup
const cancelPickup = async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        residentId: req.user._id,
        status: "Pending",
      },
      {
        status: "Cancelled",
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!pickup) {
      res.status(404);
      throw new Error("Cancellable pending pickup not found");
    }

    res.status(200).json({
      success: true,
      message: "Pickup cancelled successfully",
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH - Accept pickup as recycling partner
const acceptPickup = async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "Pending",
        partnerId: null,
      },
      {
        partnerId: req.user._id,
        status: "Accepted",
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!pickup) {
      res.status(409);
      throw new Error("Pickup is unavailable or already accepted");
    }

    res.status(200).json({
      success: true,
      message: "Pickup accepted successfully",
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPickups,
  getPickupById,
  createPickup,
  updatePickup,
  cancelPickup,
  acceptPickup,
};
