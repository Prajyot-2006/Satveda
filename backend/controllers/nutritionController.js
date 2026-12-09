const prisma = require("../config/db");

// Create a meal
const createMeal = async (req, res) => {
    try {
        const { mealType, mealDate, notes } = req.body;

        const validMealTypes = ["breakfast", "lunch", "dinner", "snacks"];

        if (!mealType || !validMealTypes.includes(mealType.toLowerCase())) {
            return res.status(400).json({
                message: "Please provide a valid meal type",
            });
        }

        const meal = await prisma.meal.create({
            data: {
                userId: req.user.userId,
                mealType: mealType.toLowerCase(),
                ...(mealDate && { mealDate: new Date(mealDate) }),
                notes,
            },
        });

        res.status(201).json({
            message: "Meal created successfully",
            meal,
        });

    } catch (error) {
        console.error("Create meal error:", error);

        res.status(500).json({
            message: "Failed to create meal",
        });
    }
};


// Add food item to a meal
const addFoodItem = async (req, res) => {
    try {
        const mealId = Number(req.params.mealId);

        const {
            foodName,
            quantityGrams,
            calories,
            protein,
            carbohydrates,
            fats,
        } = req.body;

        if (!Number.isInteger(mealId) || mealId <= 0) {
            return res.status(400).json({
                message: "Invalid meal ID",
            });
        }

        if (
            !foodName?.trim() ||
            !Number.isFinite(Number(quantityGrams)) ||
            Number(quantityGrams) <= 0 ||
            ![calories, protein, carbohydrates, fats].every(
                (value) => value !== undefined &&
                    value !== null &&
                    Number.isFinite(Number(value)) &&
                    Number(value) >= 0
            )
        ) {
            return res.status(400).json({
                message: "Please provide valid food and nutrition details",
            });
        }

        const meal = await prisma.meal.findFirst({
            where: {
                id: mealId,
                userId: req.user.userId,
            },
        });

        if (!meal) {
            return res.status(404).json({
                message: "Meal not found",
            });
        }

        const foodItem = await prisma.mealItem.create({
            data: {
                mealId,
                foodName: foodName.trim(),
                quantityGrams: Number(quantityGrams),
                calories: Number(calories),
                protein: Number(protein),
                carbohydrates: Number(carbohydrates),
                fats: Number(fats),
            },
        });

        res.status(201).json({
            message: "Food item added successfully",
            foodItem,
        });

    } catch (error) {
        console.error("Add food item error:", error);

        res.status(500).json({
            message: "Failed to add food item",
        });
    }
};


const getMeals = async (req, res) => {
    try {
        const meals = await prisma.meal.findMany({
            where: {
                userId: req.user.userId,
            },
            include: {
                items: true,
            },
            orderBy: {
                mealDate: "desc",
            },
        });

        res.status(200).json({
            message: "Meals fetched successfully",
            meals,
        });

    } catch (error) {
        console.error("Get meals error:", error);

        res.status(500).json({
            message: "Failed to fetch meals",
        });
    }
};


const updateFoodItem = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            foodName,
            quantityGrams,
            calories,
            protein,
            carbohydrates,
            fats,
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "Invalid food item ID" });
        }

        const existingItem = await prisma.mealItem.findFirst({
            where: {
                id,
                meal: {
                    userId: req.user.userId,
                },
            },
        });

        if (!existingItem) {
            return res.status(404).json({
                message: "Food item not found",
            });
        }

        const data = {};

        if (foodName !== undefined) {
            if (typeof foodName !== "string" || !foodName.trim()) {
                return res.status(400).json({ message: "Invalid food name" });
            }
            data.foodName = foodName.trim();
        }

        const numericFields = [
            "quantityGrams",
            "calories",
            "protein",
            "carbohydrates",
            "fats",
        ];

        for (const field of numericFields) {
            if (req.body[field] !== undefined) {
                const value = Number(req.body[field]);

                if (!Number.isFinite(value) ||
                    (field === "quantityGrams" ? value <= 0 : value < 0)) {
                    return res.status(400).json({
                        message: `Invalid ${field}`,
                    });
                }

                data[field] = value;
            }
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update",
            });
        }

        const updatedItem = await prisma.mealItem.update({
            where: { id },
            data,
        });

        res.status(200).json({
            message: "Food item updated successfully",
            foodItem: updatedItem,
        });

    } catch (error) {
        console.error("Update food item error:", error);
        res.status(500).json({
            message: "Failed to update food item",
        });
    }
};



const deleteFoodItem = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid food item ID",
            });
        }

        const existingItem = await prisma.mealItem.findFirst({
            where: {
                id,
                meal: {
                    userId: req.user.userId,
                },
            },
        });

        if (!existingItem) {
            return res.status(404).json({
                message: "Food item not found",
            });
        }

        // Delete the selected food item
        await prisma.mealItem.delete({
            where: { id },
        });

        // Check whether the parent meal has any remaining food items
        const remainingItems = await prisma.mealItem.count({
            where: {
                mealId: existingItem.mealId,
            },
        });

        // Delete the meal if it is now empty
        if (remainingItems === 0) {
            await prisma.meal.delete({
                where: {
                    id: existingItem.mealId,
                },
            });

            return res.status(200).json({
                message: "Food item and empty meal deleted successfully",
            });
        }

        res.status(200).json({
            message: "Food item deleted successfully",
        });

    } catch (error) {
        console.error("Delete food item error:", error);

        res.status(500).json({
            message: "Failed to delete food item",
        });
    }
};


const getDailyNutrition = async (req, res) => {
    try {
        const date = req.query.date
            ? new Date(req.query.date)
            : new Date();

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({
                message: "Invalid date",
            });
        }

        const startOfDay = new Date(date);
        startOfDay.setUTCHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setUTCHours(23, 59, 59, 999);

        const result = await prisma.mealItem.aggregate({
            where: {
                meal: {
                    userId: req.user.userId,
                    mealDate: {
                        gte: startOfDay,
                        lte: endOfDay,
                    },
                },
            },
            _sum: {
                calories: true,
                protein: true,
                carbohydrates: true,
                fats: true,
            },
        });

        res.status(200).json({
            message: "Daily nutrition fetched successfully",
            date: startOfDay.toISOString().split("T")[0],
            nutrition: {
                calories: result._sum.calories || 0,
                protein: result._sum.protein || 0,
                carbohydrates: result._sum.carbohydrates || 0,
                fats: result._sum.fats || 0,
            },
        });

    } catch (error) {
        console.error("Daily nutrition error:", error);

        res.status(500).json({
            message: "Failed to fetch daily nutrition",
        });
    }
};


module.exports = {
    createMeal,
    addFoodItem,
    getMeals,
    updateFoodItem,
    deleteFoodItem,
    getDailyNutrition
};