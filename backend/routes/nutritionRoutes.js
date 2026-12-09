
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

const {
    recognizeFood,
    saveRecognizedMeal,
} = require("../controllers/foodRecognitionController");

const upload = require("../middleware/uploadMiddleware");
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

// AI food recognition
router.post(
    "/recognize",
    isLoggedIn,
    upload.single("image"),
    recognizeFood
);

// Save recognized meal
router.post(
    "/save-recognized",
    isLoggedIn,
    saveRecognizedMeal
);

module.exports = router;
