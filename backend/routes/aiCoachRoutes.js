
const express = require("express");
const router = express.Router();

const { chatWithCoach } = require("../controllers/aiCoachController");
const isLoggedIn = require("../middleware/authMiddleware");

router.post("/chat", isLoggedIn, chatWithCoach);

module.exports = router;
