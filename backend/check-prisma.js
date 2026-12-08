require("dotenv").config();

const prisma = require("./config/db");

console.log(
    "Available models:",
    Object.keys(prisma._runtimeDataModel.models)
);

console.log("Workout delegate:", prisma.workout);

prisma.$disconnect();