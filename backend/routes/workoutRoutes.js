
const express = require("express");
const router = express.Router();

const {
    createWorkout,
    getWorkouts,
    getWorkoutById,
    updateWorkout,
    deleteWorkout,
} = require("../controllers/workoutController");

const isLoggedIn = require("../middleware/authMiddleware");

router.post("/", isLoggedIn, createWorkout);
router.get("/", isLoggedIn, getWorkouts);
router.get("/:id", isLoggedIn, getWorkoutById);
router.put("/:id", isLoggedIn, updateWorkout);
router.delete("/:id", isLoggedIn, deleteWorkout);

module.exports = router;
