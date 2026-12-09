
const prisma = require("../config/db");

const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user.userId;

        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setUTCHours(23, 59, 59, 999);

        const nutrition = await prisma.mealItem.aggregate({
            where: {
                meal: {
                    userId,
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

        const workoutCount = await prisma.workout.count({
            where: {
                userId,
                workoutDate: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });

        const latestWeight = await prisma.weightEntry.findFirst({
            where: { userId },
            orderBy: { entryDate: "desc" },
        });

        res.status(200).json({
            message: "Dashboard summary fetched successfully",
            dashboard: {
                calories: nutrition._sum.calories || 0,
                protein: nutrition._sum.protein || 0,
                carbohydrates: nutrition._sum.carbohydrates || 0,
                fats: nutrition._sum.fats || 0,
                workouts: workoutCount,
                currentWeight: latestWeight?.weight || null,
            },
        });
    } catch (error) {
        console.error("Dashboard summary error:", error);
        res.status(500).json({
            message: "Failed to fetch dashboard summary",
        });
    }
};

// Calculate consecutive active days.
// If today has no activity, yesterday can still count as the current streak.
const calculateStreak = (dates) => {
    const activeDays = new Set(
        dates.map((date) => date.toISOString().slice(0, 10))
    );

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    let currentDate = new Date(today);
    let todayKey = currentDate.toISOString().slice(0, 10);

    if (!activeDays.has(todayKey)) {
        currentDate.setUTCDate(currentDate.getUTCDate() - 1);
        todayKey = currentDate.toISOString().slice(0, 10);

        if (!activeDays.has(todayKey)) {
            return 0;
        }
    }

    let streak = 0;

    while (activeDays.has(currentDate.toISOString().slice(0, 10))) {
        streak++;
        currentDate.setUTCDate(currentDate.getUTCDate() - 1);
    }

    return streak;
};

const getDashboardTrends = async (req, res) => {
    try {
        const userId = req.user.userId;

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

        // Fetch nutrition items from the last 7 days.
        const mealItems = await prisma.mealItem.findMany({
            where: {
                meal: {
                    userId,
                    mealDate: {
                        gte: sevenDaysAgo,
                    },
                },
            },
            include: {
                meal: {
                    select: {
                        mealDate: true,
                    },
                },
            },
        });

        // Fetch workouts from the last 7 days.
        const recentWorkouts = await prisma.workout.findMany({
            where: {
                userId,
                workoutDate: {
                    gte: sevenDaysAgo,
                },
            },
            select: {
                workoutDate: true,
                duration: true,
            },
        });

        // Prepare one entry for each of the last 7 days.
        const dailyData = [];

        for (let i = 0; i < 7; i++) {
            const date = new Date(sevenDaysAgo);
            date.setUTCDate(date.getUTCDate() + i);

            const dateKey = date.toISOString().slice(0, 10);

            dailyData.push({
                date: dateKey,
                day: date.toLocaleDateString("en-US", {
                    weekday: "short",
                    timeZone: "UTC",
                }),
                calories: 0,
                protein: 0,
                carbohydrates: 0,
                fats: 0,
                workouts: 0,
                workoutMinutes: 0,
            });
        }

        const dailyMap = new Map(
            dailyData.map((day) => [day.date, day])
        );

        // Add daily nutrition totals.
        mealItems.forEach((item) => {
            const dateKey = item.meal.mealDate
                .toISOString()
                .slice(0, 10);

            const day = dailyMap.get(dateKey);

            if (day) {
                day.calories += item.calories;
                day.protein += item.protein;
                day.carbohydrates += item.carbohydrates;
                day.fats += item.fats;
            }
        });

        // Add daily workout totals.
        recentWorkouts.forEach((workout) => {
            const dateKey = workout.workoutDate
                .toISOString()
                .slice(0, 10);

            const day = dailyMap.get(dateKey);

            if (day) {
                day.workouts++;
                day.workoutMinutes += workout.duration;
            }
        });

        const weightEntries = await prisma.weightEntry.findMany({
            where: {
                userId,
                entryDate: {
                    gte: sevenDaysAgo,
                },
            },
            select: {
                weight: true,
                entryDate: true,
            },
            orderBy: {
                entryDate: "asc",
            },
        });


        // Fetch all activity dates to calculate current streaks.
        const allMeals = await prisma.meal.findMany({
            where: { userId },
            select: { mealDate: true },
        });

        const allWorkouts = await prisma.workout.findMany({
            where: { userId },
            select: { workoutDate: true },
        });

        const mealStreak = calculateStreak(
            allMeals.map((meal) => meal.mealDate)
        );

        const workoutStreak = calculateStreak(
            allWorkouts.map((workout) => workout.workoutDate)
        );

        res.status(200).json({
            message: "Dashboard trends fetched successfully",
            trends: {
                dailyData,
                streaks: {
                    meal: mealStreak,
                    workout: workoutStreak,
                },
                weightData: weightEntries.map((entry) => ({
                    date: entry.entryDate.toISOString().slice(0, 10),
                    weight: entry.weight,
                })),
            },
        });
    } catch (error) {
        console.error("Dashboard trends error:", error);

        res.status(500).json({
            message: "Failed to fetch dashboard trends",
        });
    }
};

module.exports = {
    getDashboardSummary,
    getDashboardTrends,
};
