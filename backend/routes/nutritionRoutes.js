
const express = require("express");
const router = express.Router();

const {
    createMeal,
    addFoodItem,
    getMeals,
    updateFoodItem,
    deleteFoodItem,
    getDailyNutrition,
} = require("../controllers/nutritionController");

const isLoggedIn = require("../middleware/authMiddleware");

// Meal routes
router.post("/meals", isLoggedIn, createMeal);
router.get("/meals", isLoggedIn, getMeals);

// Daily nutrition summary
router.get("/daily-summary", isLoggedIn, getDailyNutrition);

// Food item routes
router.post("/meals/:mealId/items", isLoggedIn, addFoodItem);
router.put("/items/:id", isLoggedIn, updateFoodItem);
router.delete("/items/:id", isLoggedIn, deleteFoodItem);

module.exports = router;
