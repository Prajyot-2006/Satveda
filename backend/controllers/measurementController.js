
const prisma = require("../config/db");

// Add body measurements
const addMeasurement = async (req, res) => {
    try {
        const { chest, waist, hips, arms, thighs, entryDate } = req.body;

        const measurements = { chest, waist, hips, arms, thighs };

        const hasMeasurement = Object.values(measurements).some(
            (value) => value !== undefined && value !== null && value !== ""
        );

        if (!hasMeasurement) {
            return res.status(400).json({
                message: "Please provide at least one measurement",
            });
        }

        for (const value of Object.values(measurements)) {
            if (
                value !== undefined &&
                value !== null &&
                value !== "" &&
                (!Number.isFinite(Number(value)) || Number(value) <= 0)
            ) {
                return res.status(400).json({
                    message: "Measurements must be positive numbers",
                });
            }
        }

        const measurement = await prisma.bodyMeasurement.create({
            data: {
                userId: req.user.userId,
                chest: chest ? Number(chest) : null,
                waist: waist ? Number(waist) : null,
                hips: hips ? Number(hips) : null,
                arms: arms ? Number(arms) : null,
                thighs: thighs ? Number(thighs) : null,
                ...(entryDate && { entryDate: new Date(entryDate) }),
            },
        });

        res.status(201).json({
            message: "Measurements added successfully",
            measurement,
        });
    } catch (error) {
        console.error("Add measurement error:", error);
        res.status(500).json({
            message: "Failed to add measurements",
        });
    }
};

// Get all body measurements
const getMeasurements = async (req, res) => {
    try {
        const measurements = await prisma.bodyMeasurement.findMany({
            where: { userId: req.user.userId },
            orderBy: { entryDate: "desc" },
        });

        res.status(200).json({
            message: "Measurements fetched successfully",
            measurements,
        });
    } catch (error) {
        console.error("Get measurements error:", error);
        res.status(500).json({
            message: "Failed to fetch measurements",
        });
    }
};

// Delete body measurement entry
const deleteMeasurement = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid ID",
            });
        }

        const existingMeasurement = await prisma.bodyMeasurement.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingMeasurement) {
            return res.status(404).json({
                message: "Measurement entry not found",
            });
        }

        await prisma.bodyMeasurement.delete({
            where: { id },
        });

        res.status(200).json({
            message: "Measurement entry deleted successfully",
        });
    } catch (error) {
        console.error("Delete measurement error:", error);
        res.status(500).json({
            message: "Failed to delete measurement",
        });
    }
};

module.exports = {
    addMeasurement,
    getMeasurements,
    deleteMeasurement,
};
