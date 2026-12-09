
const prisma = require("../config/db");
const { z } = require("zod");

// Create workout
const createWorkout = async (req, res) => {
    try {
        const validation = z.object({
            name: z.string().min(1),
            category: z.string().min(1),
            duration: z.coerce.number().int().positive(),
            calories: z.preprocess(
                (value) => value === "" || value == null ? undefined : Number(value),
                z.number().int().nonnegative().optional()
            ),
            notes: z.string().optional(),
            workoutDate: z.coerce.date().optional(),
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const workout = await prisma.workout.create({
            data: {
                ...validation.data,
                userId: req.user.userId,
                workoutDate: validation.data.workoutDate
                    ? new Date(validation.data.workoutDate)
                    : new Date(),
            },
        });

        return res.status(201).json({
            message: "Workout created successfully",
            workout,
        });

    } catch (error) {
        console.error("Create workout error:", error);
        return res.status(500).json({ message: "Failed to create workout" });
    }
};

// Get all workouts
const getWorkouts = async (req, res) => {
    try {
        const workouts = await prisma.workout.findMany({
            where: { userId: req.user.userId },
            orderBy: { workoutDate: "desc" },
        });

        return res.status(200).json({
            message: "Workouts fetched successfully",
            workouts,
        });

    } catch (error) {
        console.error("Get workouts error:", error);
        return res.status(500).json({ message: "Failed to fetch workouts" });
    }
};

// Get one workout
const getWorkoutById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid workout ID" });
        }

        const workout = await prisma.workout.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if (!workout) {
            return res.status(404).json({ message: "Workout not found" });
        }

        return res.status(200).json({
            message: "Workout fetched successfully",
            workout,
        });

    } catch (error) {
        console.error("Get workout error:", error);
        return res.status(500).json({ message: "Failed to fetch workout" });
    }
};

// Update workout
const updateWorkout = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid workout ID" });
        }

        const validation = z.object({
            name: z.string().min(1).optional(),
            category: z.string().min(1).optional(),
            duration: z.coerce.number().int().positive().optional(),
            calories: z.preprocess(
                (value) => value === "" || value == null ? undefined : Number(value),
                z.number().int().nonnegative().nullable().optional()
            ),
            notes: z.string().nullable().optional(),
            workoutDate: z.coerce.date().optional(),
        }).refine(data => Object.keys(data).length > 0).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Validation failed",
                errors: validation.error.issues,
            });
        }

        const existingWorkout = await prisma.workout.findFirst({
            where: { id, userId: req.user.userId },
        });

        if (!existingWorkout) {
            return res.status(404).json({ message: "Workout not found" });
        }

        const data = { ...validation.data };

        if (data.workoutDate) {
            data.workoutDate = new Date(data.workoutDate);
        }

        const workout = await prisma.workout.update({
            where: { id },
            data,
        });

        return res.status(200).json({
            message: "Workout updated successfully",
            workout,
        });

    } catch (error) {
        console.error("Update workout error:", error);
        return res.status(500).json({ message: "Failed to update workout" });
    }
};

// Delete workout
const deleteWorkout = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid workout ID" });
        }

        const existingWorkout = await prisma.workout.findFirst({
            where: { id, userId: req.user.userId },
        });

        if (!existingWorkout) {
            return res.status(404).json({ message: "Workout not found" });
        }

        await prisma.workout.delete({
            where: { id },
        });

        return res.status(200).json({
            message: "Workout deleted successfully",
        });

    } catch (error) {
        console.error("Delete workout error:", error);
        return res.status(500).json({ message: "Failed to delete workout" });
    }
};

module.exports = {
    createWorkout,
    getWorkouts,
    getWorkoutById,
    updateWorkout,
    deleteWorkout,
};
