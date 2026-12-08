const express = require("express");
const cors = require("cors");
require("dotenv").config();

const prisma = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Satveda Backend is running!");
});

app.get("/db-test", async (req, res) => {
    try {
        const users = await prisma.user.findMany();

        res.json({
            message: "Database connected successfully!",
            users: users,
        });
    } catch (error) {
        res.status(500).json({
            message: "Database query failed",
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});