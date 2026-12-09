
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import FoodRecognition from "../components/FoodRecognition";

function Nutrition() {
    const [nutrition, setNutrition] = useState({
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fats: 0,
    });

    const [meals, setMeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchNutritionData = useCallback(async () => {
        try {
            setMessage("");

            const [summaryResponse, mealsResponse] = await Promise.all([
                axios.get(
                    "http://localhost:5000/api/nutrition/daily-summary",
                    { withCredentials: true }
                ),
                axios.get(
                    "http://localhost:5000/api/nutrition/meals",
                    { withCredentials: true }
                ),
            ]);

            setNutrition(summaryResponse.data.nutrition);
            setMeals(mealsResponse.data.meals);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Failed to fetch nutrition data."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNutritionData();
    }, [fetchNutritionData]);

    const summaryCards = [
        {
            title: "Calories",
            value: `${nutrition.calories.toFixed(1)} kcal`,
        },
        {
            title: "Protein",
            value: `${nutrition.protein.toFixed(1)} g`,
        },
        {
            title: "Carbs",
            value: `${nutrition.carbohydrates.toFixed(1)} g`,
        },
        {
            title: "Fats",
            value: `${nutrition.fats.toFixed(1)} g`,
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-8">

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Nutrition Tracking
            </h1>

            <p className="text-gray-600 mb-8">
                Monitor your daily calories and nutritional intake.
            </p>

            {/* Nutrition Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                {summaryCards.map((card) => (
                    <div
                        key={card.title}
                        className="bg-white p-6 rounded-xl shadow-sm"
                    >
                        <h2 className="text-lg font-semibold text-gray-700">
                            {card.title}
                        </h2>

                        <p className="text-3xl font-bold text-green-700 mt-3">
                            {loading ? "..." : card.value}
                        </p>
                    </div>
                ))}

            </div>

            {/* AI Food Recognition */}
            <div className="mt-8">
                <FoodRecognition
                    onMealSaved={fetchNutritionData}
                />
            </div>

            {/* Meal History */}
            <div className="bg-white p-6 rounded-xl shadow-sm mt-8">

                <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Meal History
                </h2>

                {message && (
                    <p className="text-red-600 mb-4">{message}</p>
                )}

                {loading ? (
                    <p className="text-gray-500">
                        Loading meals...
                    </p>
                ) : meals.length === 0 ? (
                    <p className="text-gray-500">
                        No meals recorded yet.
                    </p>
                ) : (
                    <div className="space-y-5">

                        {meals.map((meal) => (
                            <div
                                key={meal.id}
                                className="border border-gray-200 rounded-lg p-4"
                            >
                                <div className="flex justify-between items-center mb-3 flex-wrap gap-2">

                                    <h3 className="text-lg font-semibold capitalize">
                                        {meal.mealType}
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        {new Date(meal.mealDate).toLocaleString()}
                                    </p>

                                </div>

                                {meal.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="border-t border-gray-100 py-3"
                                    >
                                        <h4 className="font-medium text-gray-800">
                                            {item.foodName}
                                        </h4>

                                        <p className="text-sm text-gray-500 mt-1">
                                            Quantity: {item.quantityGrams} g
                                        </p>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-sm">

                                            <p>
                                                Calories: {item.calories.toFixed(1)} kcal
                                            </p>

                                            <p>
                                                Protein: {item.protein.toFixed(1)} g
                                            </p>

                                            <p>
                                                Carbs: {item.carbohydrates.toFixed(1)} g
                                            </p>

                                            <p>
                                                Fats: {item.fats.toFixed(1)} g
                                            </p>

                                        </div>
                                    </div>
                                ))}

                            </div>
                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default Nutrition;
