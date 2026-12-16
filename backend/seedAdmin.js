const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

const User = require("./models/User");

dotenv.config();

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (
      !email ||
      !password ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw new Error("Configure a valid admin email and password");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const existingAdmin = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingAdmin) {
      if (existingAdmin.role !== "admin") {
        throw new Error("Email already belongs to a non-admin account");
      }

      console.log("Admin already exists");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await User.create({
      name: "Administrator",
      email: email.trim().toLowerCase(),
      passwordHash,
      role: "admin",
      pointsBalance: 0,
      isActive: true,
    });

    console.log("Admin created successfully");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
