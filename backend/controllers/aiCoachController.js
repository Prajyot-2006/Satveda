
const prisma = require("../config/db");

const FREE_MESSAGE_LIMIT = 5;

const chatWithCoach = async (req, res) => {
    let trialMessageReserved = false;
    let userId;

    try {
        userId = req.user.userId;
        const { message } = req.body;

        // Validate user message
        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a message.",
            });
        }

        if (message.length > 2000) {
            return res.status(400).json({
                message: "Message cannot exceed 2000 characters.",
            });
        }

        if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
            return res.status(500).json({
                message: "Gemini configuration is missing.",
            });
        }

        // Check user's subscription
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                isPremium: true,
                premiumUntil: true,
                aiCoachMessagesUsed: true,
            },
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found.",
            });
        }

        const now = new Date();

        const isPremium =
            user.isPremium &&
            user.premiumUntil &&
            user.premiumUntil > now;

        // Free users can use only 5 successful messages
        if (!isPremium) {
            // Reserve one trial message atomically
            const reservation = await prisma.user.updateMany({
                where: {
                    id: userId,
                    aiCoachMessagesUsed: {
                        lt: FREE_MESSAGE_LIMIT,
                    },
                    OR: [
                        { isPremium: false },
                        { premiumUntil: null },
                        { premiumUntil: { lte: now } },
                    ],
                },
                data: {
                    aiCoachMessagesUsed: {
                        increment: 1,
                    },
                },
            });

            if (reservation.count === 0) {
                return res.status(403).json({
                    message: "You have used all 5 free AI Coach messages. Upgrade to Satveda Premium for full access.",
                    upgradeRequired: true,
                });
            }

            trialMessageReserved = true;
        }

        // Last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);

        // Last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

        // Fetch user's recent workouts
        const workouts = await prisma.workout.findMany({
            where: {
                userId,
                workoutDate: {
                    gte: sevenDaysAgo,
                },
            },
            select: {
                name: true,
                category: true,
                duration: true,
                calories: true,
                workoutDate: true,
            },
            orderBy: {
                workoutDate: "desc",
            },
        });

        // Fetch user's recent meals and food items
        const meals = await prisma.meal.findMany({
            where: {
                userId,
                mealDate: {
                    gte: sevenDaysAgo,
                },
            },
            include: {
                items: {
                    select: {
                        foodName: true,
                        quantityGrams: true,
                        calories: true,
                        protein: true,
                        carbohydrates: true,
                        fats: true,
                    },
                },
            },
            orderBy: {
                mealDate: "desc",
            },
        });

        // Fetch user's weight history
        const weights = await prisma.weightEntry.findMany({
            where: {
                userId,
                entryDate: {
                    gte: thirtyDaysAgo,
                },
            },
            select: {
                weight: true,
                entryDate: true,
            },
            orderBy: {
                entryDate: "desc",
            },
        });

        // Prepare user's fitness context
        const userContext = {
            recentWorkouts: workouts,
            recentMeals: meals,
            weightHistory: weights,
        };

        const prompt = `
You are Satveda AI Coach, a helpful fitness and nutrition assistant.

Use the user's actual fitness data below to answer their question.

USER FITNESS DATA:
${JSON.stringify(userContext, null, 2)}

USER QUESTION:
${message.trim()}

INSTRUCTIONS:
1. Give personalized and practical fitness or nutrition guidance.
2. Use the supplied user data when it is relevant.
3. Do not invent workouts, meals, weights, or nutrition values.
4. If information is missing, clearly mention that it is unavailable.
5. Keep your response simple, clear, and easy to understand.
6. Do not diagnose medical conditions or prescribe treatments.
7. Recommend consulting a qualified healthcare professional for medical concerns.
8. Do not claim that estimated food nutrition values are exact.
`;

        // Connect to Gemini
        const { GoogleGenAI } = await import("@google/genai");

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL,
            contents: prompt,
        });

        // Successful response
        const updatedUser = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                aiCoachMessagesUsed: true,
            },
        });

        return res.status(200).json({
            message: "AI Coach response generated successfully",
            reply: response.text,
            isPremium,
            remainingFreeMessages: isPremium
                ? null
                : Math.max(
                    0,
                    FREE_MESSAGE_LIMIT - updatedUser.aiCoachMessagesUsed
                ),
        });

    } catch (error) {
        console.error("AI Coach error:", error);

        // Return reserved trial message if Gemini request fails
        if (trialMessageReserved) {
            await prisma.user.update({
                where: { id: userId },
                data: {
                    aiCoachMessagesUsed: {
                        decrement: 1,
                    },
                },
            }).catch((rollbackError) => {
                console.error("Trial message rollback error:", rollbackError);
            });
        }

        return res.status(500).json({
            message: "Failed to generate AI Coach response.",
        });
    }
};

module.exports = {
    chatWithCoach,
};
