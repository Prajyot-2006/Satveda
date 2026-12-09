
const express = require("express");
const router = express.Router();

const isLoggedIn = require("../middleware/authMiddleware");

const {
    createOrder,
    verifyPayment,
} = require("../controllers/paymentController");

router.post("/create-order", isLoggedIn, createOrder);
router.post("/verify", isLoggedIn, verifyPayment);

module.exports = router;
