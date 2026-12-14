const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Import routes
const wasteCategoryRoutes = require("./routes/wasteCategoryRoutes");
const rewardRoutes = require("./routes/rewardRoutes");

// Import error middleware
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();

// Middleware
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

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RecycleRewards backend is working",
  });
});

// API routes
app.use("/api/categories", wasteCategoryRoutes);
app.use("/api/rewards", rewardRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, "localhost", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
