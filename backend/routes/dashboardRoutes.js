
const express = require("express");
const router = express.Router();

const {
    getDashboardSummary,
    getDashboardTrends,
} = require("../controllers/dashboardController");

const isLoggedIn = require("../middleware/authMiddleware");

router.get("/summary", isLoggedIn, getDashboardSummary);
router.get("/trends", isLoggedIn, getDashboardTrends);

module.exports = router;
