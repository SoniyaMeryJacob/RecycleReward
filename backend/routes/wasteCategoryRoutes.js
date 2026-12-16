const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/wasteCategoryController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Authenticated users
router.get("/", protect, getCategories);

router.get("/:id", protect, getCategoryById);

// Administrator only
router.post("/", protect, authorize("admin"), createCategory);

router.put("/:id", protect, authorize("admin"), updateCategory);

router.delete("/:id", protect, authorize("admin"), deleteCategory);

module.exports = router;
