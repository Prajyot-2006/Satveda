
const express = require("express");
const router = express.Router();

const {
    addMeasurement,
    getMeasurements,
    deleteMeasurement,
} = require("../controllers/measurementController");

const isLoggedIn = require("../middleware/authMiddleware");

router.post("/", isLoggedIn, addMeasurement);
router.get("/", isLoggedIn, getMeasurements);
router.delete("/:id", isLoggedIn, deleteMeasurement);

module.exports = router;
