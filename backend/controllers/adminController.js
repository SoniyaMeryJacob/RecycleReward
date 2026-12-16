const User = require("../models/User");
const PickupRequest = require("../models/PickupRequest");
const Reward = require("../models/Reward");
const bcrypt = require("bcryptjs");

// GET - Get all users
const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;

    const filter = {};

    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// POST - Create recycling partner
const createPartner = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400);
      throw new Error("Enter valid name, email and password");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      res.status(400);
      throw new Error("Enter a valid email address");
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      res.status(409);
      throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const partner = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "partner",
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: "Recycling partner created successfully",
      data: {
        _id: partner._id,
        name: partner.name,
        email: partner.email,
        role: partner.role,
        isActive: partner.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT - Update recycling partner
const updatePartner = async (req, res, next) => {
  try {
    const { name, email, isActive } = req.body;

    const partner = await User.findOne({
      _id: req.params.id,
      role: "partner",
    });

    if (!partner) {
      res.status(404);
      throw new Error("Recycling partner not found");
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400);
        throw new Error("Enter a valid name");
      }

      partner.name = name.trim();
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (typeof email !== "string" || !emailRegex.test(email.trim())) {
        res.status(400);
        throw new Error("Enter a valid email");
      }

      partner.email = email.trim().toLowerCase();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        res.status(400);
        throw new Error("isActive must be true or false");
      }

      if (!isActive) {
        const pendingPickup = await PickupRequest.exists({
          partnerId: partner._id,
          status: "Accepted",
        });

        if (pendingPickup) {
          res.status(409);
          throw new Error("Partner has an active pickup request");
        }
      }

      partner.isActive = isActive;
    }

    await partner.save();

    res.status(200).json({
      success: true,
      message: "Partner updated successfully",
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE - Deactivate recycling partner
const deactivatePartner = async (req, res, next) => {
  try {
    const partner = await User.findOne({
      _id: req.params.id,
      role: "partner",
    });

    if (!partner) {
      res.status(404);
      throw new Error("Recycling partner not found");
    }

    const activePickup = await PickupRequest.exists({
      partnerId: partner._id,
      status: "Accepted",
    });

    if (activePickup) {
      res.status(409);
      throw new Error("Partner has an active pickup request");
    }

    partner.isActive = false;
    await partner.save();

    res.status(200).json({
      success: true,
      message: "Partner deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET - Admin dashboard statistics
const getDashboard = async (req, res, next) => {
  try {
    const [
      totalResidents,
      totalPartners,
      totalPickups,
      completedPickups,
      pendingPickups,
      activeRewards,
    ] = await Promise.all([
      User.countDocuments({ role: "resident" }),
      User.countDocuments({ role: "partner" }),
      PickupRequest.countDocuments(),
      PickupRequest.countDocuments({
        status: "Completed",
      }),
      PickupRequest.countDocuments({
        status: "Pending",
      }),
      Reward.countDocuments({ isActive: true }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalResidents,
        totalPartners,
        totalPickups,
        completedPickups,
        pendingPickups,
        activeRewards,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createPartner,
  updatePartner,
  deactivatePartner,
  getDashboard,
};
