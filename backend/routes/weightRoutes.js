
const express = require("express");
const router = express.Router();

const {
    addWeight,
    getWeights,
    updateWeight,
    deleteWeight,
} = require("../controllers/weightController");

const isLoggedIn = require("../middleware/authMiddleware");

router.post("/", isLoggedIn, addWeight);
router.get("/", isLoggedIn, getWeights);
router.put("/:id", isLoggedIn, updateWeight);
router.delete("/:id", isLoggedIn, deleteWeight);

module.exports = router;
