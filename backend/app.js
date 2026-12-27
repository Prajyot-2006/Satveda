
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const weightRoutes = require("./routes/weightRoutes");
const measurementRoutes = require("./routes/measurementRoutes");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const prisma = require("./config/db");
const isLoggedIn = require("./middleware/authMiddleware");
const workoutRoutes = require("./routes/workoutRoutes");
const nutritionRoutes = require("./routes/nutritionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const aiCoachRoutes = require("./routes/aiCoachRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const profileRoutes = require("./routes/profileRoutes");
const adminRoutes = require("./routes/adminRoutes");
const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://satveda-woad.vercel.app"
  ],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/weight", weightRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/nutrition", nutritionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai-coach", aiCoachRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Satveda Backend is running!");
});

// Database test route
app.get("/db-test", async (req, res) => {
    try {
        const users = await prisma.user.findMany();

        res.json({
            message: "Database connected successfully!",
            users: users,
        });
    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            message: "Database query failed",
        });
    }
});

// Protected route - Get logged-in user
app.get("/api/auth/me", isLoggedIn, (req, res) => {
    res.status(200).json({
        message: "User authenticated successfully",
        user: req.user,
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
