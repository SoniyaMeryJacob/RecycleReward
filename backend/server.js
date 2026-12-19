const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const connectDB = require("./config/db");

// Import models
const User = require("./models/User");
const WasteCategory = require("./models/WasteCategory");
const PickupRequest = require("./models/PickupRequest");
const WalletTransaction = require("./models/WalletTransaction");
const Reward = require("./models/Reward");
const Redemption = require("./models/Redemption");

// Import routes
const authRoutes = require("./routes/authRoutes");
const wasteCategoryRoutes = require("./routes/wasteCategoryRoutes");
const rewardRoutes = require("./routes/rewardRoutes");
const adminRoutes = require("./routes/adminRoutes");
const pickupRoutes = require("./routes/pickupRoutes");
const walletRoutes = require("./routes/walletRoutes");
const redemptionRoutes = require("./routes/redemptionRoutes");
const residentRoutes = require("./routes/residentRoutes");

// Error middleware
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "RecycleRewards API is running",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RecycleRewards backend is working",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", wasteCategoryRoutes);
app.use("/api/rewards", rewardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/pickups", pickupRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/redemptions", redemptionRoutes);
app.use("/api/resident", residentRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    await connectDB();

    // Initialize models and database indexes
    await Promise.all([
      User.init(),
      WasteCategory.init(),
      PickupRequest.init(),
      WalletTransaction.init(),
      Reward.init(),
      Redemption.init(),
    ]);

    console.log("All models initialized");

    const HOST = process.env.HOST || "127.0.0.1";

    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

startServer();
