
const sharp = require("sharp");

const recognizeFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a food image",
            });
        }

        if (!process.env.GEMINI_API_KEY || !process.env.USDA_API_KEY) {
            return res.status(500).json({
                message: "API keys are not configured",
            });
        }

        // Process uploaded image
        const imageBuffer = await sharp(req.file.buffer)
            .rotate()
            .resize({
                width: 1024,
                withoutEnlargement: true,
            })
            .jpeg({ quality: 80 })
            .toBuffer();

        const imageBase64 = imageBuffer.toString("base64");

        // Identify the main meal using Gemini
        const { GoogleGenAI } = await import("@google/genai");

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
            contents: [
                {
                    inlineData: {
                        mimeType: "image/jpeg",
                        data: imageBase64,
                    },
                },
                {
                    text: `Analyze this food image and identify the main meal.

Rules:
- Identify the complete dish, not individual ingredients.
- Give the dish a clear, specific name.
- Estimate the total weight of the meal in grams.
- Consider sauces and toppings only as parts of the dish.
- Do not identify sauce as the main meal unless it is actually the main food.
- Do not assume ingredients that are not visibly supported.

Return ONLY valid JSON:
{
  "foodName": "Vegetarian cheese sandwich",
  "estimatedGrams": 250
}

Do not provide calories or nutrition values.
Do not include markdown or explanations.`,
                },
            ],
        });

        // Parse Gemini response
        let resultText = response.text.trim();

        resultText = resultText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "");

        const aiResult = JSON.parse(resultText);

        const foodName = aiResult.foodName;
        const grams = Number(aiResult.estimatedGrams);

        if (
            typeof foodName !== "string" ||
            !foodName.trim() ||
            !Number.isFinite(grams) ||
            grams <= 0
        ) {
            return res.status(422).json({
                message: "Food could not be identified correctly",
            });
        }

        // Search USDA for the main meal
        const usdaResponse = await fetch(
            `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${process.env.USDA_API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    query: foodName,
                    pageSize: 8,
                    dataType: ["Foundation", "SR Legacy"],
                }),
            }
        );

        if (!usdaResponse.ok) {
            throw new Error("USDA API request failed");
        }

        const usdaData = await usdaResponse.json();

        // Process USDA nutrition candidates
        const candidates = (usdaData.foods || []).map((match) => {
            const nutrients = match.foodNutrients || [];

            const getNutrient = (ids, numbers, names = []) => {
                const nutrient = nutrients.find((item) => {
                    const idMatches = ids.includes(
                        Number(item.nutrientId)
                    );

                    const numberMatches = numbers.includes(
                        String(item.nutrientNumber)
                    );

                    const nutrientName = (
                        item.nutrientName ||
                        item.name ||
                        ""
                    ).toLowerCase();

                    const nameMatches = names.includes(nutrientName);

                    return idMatches || numberMatches || nameMatches;
                });

                if (
                    !nutrient ||
                    nutrient.value === null ||
                    !Number.isFinite(Number(nutrient.value))
                ) {
                    return null;
                }

                return Number(nutrient.value);
            };

            // USDA nutrient values are generally per 100g
            const multiplier = grams / 100;

            const proteinPer100g = getNutrient(
                [1003],
                ["203"],
                ["protein"]
            );

            const carbsPer100g = getNutrient(
                [1005],
                ["205"],
                ["carbohydrate, by difference"]
            );

            const fatsPer100g = getNutrient(
                [1004],
                ["204"],
                ["total lipid (fat)"]
            );

            const energyPer100g = getNutrient(
                [1008, 2047, 2048],
                ["208"],
                ["energy"]
            );

            // Calculate calories only when USDA energy is unavailable
            const calculatedCalories =
                proteinPer100g !== null &&
                carbsPer100g !== null &&
                fatsPer100g !== null
                    ? (
                        proteinPer100g * 4 +
                        carbsPer100g * 4 +
                        fatsPer100g * 9
                    ) * multiplier
                    : null;

            const calories =
                energyPer100g !== null
                    ? energyPer100g * multiplier
                    : calculatedCalories;

            return {
                fdcId: match.fdcId,
                foodName: match.description,

                nutrition: {
                    calories:
                        calories !== null
                            ? Number(calories.toFixed(2))
                            : null,

                    protein:
                        proteinPer100g !== null
                            ? Number(
                                (proteinPer100g * multiplier).toFixed(2)
                            )
                            : null,

                    carbohydrates:
                        carbsPer100g !== null
                            ? Number(
                                (carbsPer100g * multiplier).toFixed(2)
                            )
                            : null,

                    fats:
                        fatsPer100g !== null
                            ? Number(
                                (fatsPer100g * multiplier).toFixed(2)
                            )
                            : null,
                },

                caloriesSource:
                    energyPer100g !== null
                        ? "USDA"
                        : calculatedCalories !== null
                            ? "Estimated from USDA macros"
                            : "Unavailable",
            };
        });

        // Send final response
        return res.status(200).json({
            message: "Food recognition completed",

            food: {
                name: foodName.trim(),
                estimatedGrams: grams,
                usdaMatchFound: candidates.length > 0,
                usdaCandidates: candidates,
            },

            note: "Review the identified meal, estimated weight, and USDA nutrition match before saving.",
        });

    } catch (error) {
        console.error("Food recognition error:", error);

        return res.status(500).json({
            message: "Food recognition failed",
        });
    }
};


const saveRecognizedMeal = async (req, res) => {
    try {
        const prisma = require("../config/db");

        const { fdcId, estimatedGrams, mealType, mealDate } = req.body;

        const validMealTypes = [
            "breakfast",
            "lunch",
            "dinner",
            "snacks",
        ];

        const grams = Number(estimatedGrams);
        const foodId = Number(fdcId);

        if (
            !Number.isInteger(foodId) ||
            foodId <= 0 ||
            !Number.isFinite(grams) ||
            grams <= 0 ||
            !validMealTypes.includes(mealType)
        ) {
            return res.status(400).json({
                message: "Invalid food, quantity, or meal type",
            });
        }

        if (!process.env.USDA_API_KEY) {
            return res.status(500).json({
                message: "USDA API key is not configured",
            });
        }

        // Fetch the selected food directly from USDA
        const usdaResponse = await fetch(
            `https://api.nal.usda.gov/fdc/v1/food/${foodId}?api_key=${process.env.USDA_API_KEY}`
        );

        if (!usdaResponse.ok) {
            return res.status(404).json({
                message: "Selected USDA food could not be found",
            });
        }

        const usdaFood = await usdaResponse.json();
        const nutrients = usdaFood.foodNutrients || [];

        // Extract nutrients from USDA response
        const getNutrient = (ids, numbers) => {
            const nutrient = nutrients.find((item) => {
                const id = Number(
                    item.nutrient?.id ?? item.nutrientId
                );

                const number = String(
                    item.nutrient?.number ?? item.nutrientNumber ?? ""
                );

                return ids.includes(id) || numbers.includes(number);
            });

            const value = nutrient?.amount ?? nutrient?.value;

            return value !== undefined && value !== null &&
                Number.isFinite(Number(value))
                ? Number(value)
                : null;
        };

        const multiplier = grams / 100;

        const protein = getNutrient([1003], ["203"]);
        const carbohydrates = getNutrient([1005], ["205"]);
        const fats = getNutrient([1004], ["204"]);
        const energy = getNutrient(
            [1008, 2047, 2048],
            ["208"]
        );

        if (
            protein === null ||
            carbohydrates === null ||
            fats === null
        ) {
            return res.status(422).json({
                message: "USDA nutrition information is incomplete for this food",
            });
        }

        // Use USDA energy when available.
        // Otherwise estimate calories from USDA macros.
        const caloriesPer100g =
            energy !== null
                ? energy
                : protein * 4 + carbohydrates * 4 + fats * 9;

        const nutrition = {
            calories: Number(
                (caloriesPer100g * multiplier).toFixed(2)
            ),
            protein: Number(
                (protein * multiplier).toFixed(2)
            ),
            carbohydrates: Number(
                (carbohydrates * multiplier).toFixed(2)
            ),
            fats: Number(
                (fats * multiplier).toFixed(2)
            ),
        };

        const parsedDate = mealDate ? new Date(mealDate) : new Date();

        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid meal date",
            });
        }

        // Create meal and food item together
        const meal = await prisma.meal.create({
            data: {
                userId: req.user.userId,
                mealType,
                mealDate: parsedDate,

                items: {
                    create: {
                        foodName: usdaFood.description,
                        quantityGrams: grams,
                        calories: nutrition.calories,
                        protein: nutrition.protein,
                        carbohydrates: nutrition.carbohydrates,
                        fats: nutrition.fats,
                    },
                },
            },
            include: {
                items: true,
            },
        });

        return res.status(201).json({
            message: "Recognized meal saved successfully",
            meal,
            caloriesSource:
                energy !== null
                    ? "USDA"
                    : "Estimated from USDA macros",
        });

    } catch (error) {
        console.error("Save recognized meal error:", error);

        return res.status(500).json({
            message: "Failed to save recognized meal",
        });
    }
};


module.exports = {
    recognizeFood,
    saveRecognizedMeal
};
