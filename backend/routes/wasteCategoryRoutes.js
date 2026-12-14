const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/wasteCategoryController");

const router = express.Router();

// Get all categories
router.get("/", getCategories);

// Get a single category
router.get("/:id", getCategoryById);

// Create a category
router.post("/", createCategory);

// Update a category
router.put("/:id", updateCategory);

// Deactivate a category
router.delete("/:id", deleteCategory);

module.exports = router;
