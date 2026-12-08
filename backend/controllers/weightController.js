
const prisma = require("../config/db");

// Add weight entry
const addWeight = async (req, res) => {
    try {
        const { weight, entryDate } = req.body;

        if (!weight || weight <= 0) {
            return res.status(400).json({
                message: "Please provide a valid weight",
            });
        }

        const weightEntry = await prisma.weightEntry.create({
            data: {
                userId: req.user.userId,
                weight: Number(weight),
                ...(entryDate && { entryDate: new Date(entryDate) }),
            },
        });

        res.status(201).json({
            message: "Weight added successfully",
            weightEntry,
        });
    } catch (error) {
        console.error("Add weight error:", error);
        res.status(500).json({ message: "Failed to add weight" });
    }
};

// Get all weight entries
const getWeights = async (req, res) => {
    try {
        const weights = await prisma.weightEntry.findMany({
            where: { userId: req.user.userId },
            orderBy: { entryDate: "desc" },
        });

        res.status(200).json({
            message: "Weight entries fetched successfully",
            weights,
        });
    } catch (error) {
        console.error("Get weights error:", error);
        res.status(500).json({ message: "Failed to fetch weights" });
    }
};

// Update weight entry
const updateWeight = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { weight } = req.body;

        if (!Number.isInteger(id) || id <= 0 || !weight || weight <= 0) {
            return res.status(400).json({
                message: "Please provide valid weight and ID",
            });
        }

        const existingWeight = await prisma.weightEntry.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingWeight) {
            return res.status(404).json({
                message: "Weight entry not found",
            });
        }

        const updatedWeight = await prisma.weightEntry.update({
            where: { id },
            data: { weight: Number(weight) },
        });

        res.status(200).json({
            message: "Weight updated successfully",
            weightEntry: updatedWeight,
        });
    } catch (error) {
        console.error("Update weight error:", error);
        res.status(500).json({ message: "Failed to update weight" });
    }
};

// Delete weight entry
const deleteWeight = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid ID" });
        }

        const existingWeight = await prisma.weightEntry.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!existingWeight) {
            return res.status(404).json({
                message: "Weight entry not found",
            });
        }

        await prisma.weightEntry.delete({
            where: { id },
        });

        res.status(200).json({
            message: "Weight deleted successfully",
        });
    } catch (error) {
        console.error("Delete weight error:", error);
        res.status(500).json({ message: "Failed to delete weight" });
    }
};

module.exports = {
    addWeight,
    getWeights,
    updateWeight,
    deleteWeight,
};
