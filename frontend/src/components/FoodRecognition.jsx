
import { useState } from "react";
import axios from "axios";

const FoodRecognition = ({ onMealSaved }) => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [food, setFood] = useState(null);
    const [selectedFood, setSelectedFood] = useState(null);
    const [mealType, setMealType] = useState("lunch");
    const [grams, setGrams] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));
        setFood(null);
        setSelectedFood(null);
        setMessage("");
    };

    const recognizeFood = async () => {
        if (!image) {
            setMessage("Please select a food image.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const formData = new FormData();
            formData.append("image", image);

            const response = await axios.post(
                "http://localhost:5000/api/nutrition/recognize",
                formData,
                { withCredentials: true }
            );

            setFood(response.data.food);
            setGrams(response.data.food.estimatedGrams);
            setSelectedFood(null);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Food recognition failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const saveMeal = async () => {
        if (!selectedFood) {
            setMessage("Please select a USDA food match.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const response = await axios.post(
                "http://localhost:5000/api/nutrition/save-recognized",
                {
                    fdcId: selectedFood.fdcId,
                    estimatedGrams: Number(grams),
                    mealType,
                },
                { withCredentials: true }
            );

            setMessage(response.data.message);
            await onMealSaved?.();
            setFood(null);
            setSelectedFood(null);
            setImage(null);
            setPreview("");
            setGrams("");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Could not save meal."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow">
            <h2 className="text-2xl font-bold mb-4">
                AI Food Recognition
            </h2>

            <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="mb-4"
            />

            {preview && (
                <img
                    src={preview}
                    alt="Selected food"
                    className="w-full max-h-64 object-contain rounded-lg mb-4"
                />
            )}

            <button
                onClick={recognizeFood}
                disabled={loading || !image}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg disabled:opacity-50"
            >
                {loading ? "Processing..." : "Recognize Food"}
            </button>

            {food && (
                <div className="mt-6 space-y-4">
                    <h3 className="text-lg font-semibold">
                        Identified Meal: {food.name}
                    </h3>

                    <div>
                        <label className="block mb-1">
                            Quantity (grams)
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={grams}
                            onChange={(e) => setGrams(e.target.value)}
                            className="border rounded-lg p-2 w-full"
                        />
                    </div>

                    <div>
                        <label className="block mb-1">
                            Meal Type
                        </label>
                        <select
                            value={mealType}
                            onChange={(e) => setMealType(e.target.value)}
                            className="border rounded-lg p-2 w-full"
                        >
                            <option value="breakfast">Breakfast</option>
                            <option value="lunch">Lunch</option>
                            <option value="dinner">Dinner</option>
                            <option value="snacks">Snacks</option>
                        </select>
                    </div>

                    <h3 className="font-semibold">
                        Choose USDA Nutrition Match
                    </h3>

                    {food.usdaCandidates.map((candidate) => (
                        <label
                            key={candidate.fdcId}
                            className={`block border rounded-lg p-3 cursor-pointer ${
                                selectedFood?.fdcId === candidate.fdcId
                                    ? "border-blue-600 bg-blue-50"
                                    : "border-gray-200"
                            }`}
                        >
                            <input
                                type="radio"
                                name="usdaFood"
                                checked={selectedFood?.fdcId === candidate.fdcId}
                                onChange={() => setSelectedFood(candidate)}
                                className="mr-2"
                            />

                            <strong>{candidate.foodName}</strong>

                            <p className="text-sm text-gray-600 mt-1">
                                Calories: {candidate.nutrition.calories ?? "Unavailable"} kcal
                                <br />
                                Protein: {candidate.nutrition.protein ?? "Unavailable"} g
                                <br />
                                Carbs: {candidate.nutrition.carbohydrates ?? "Unavailable"} g
                                <br />
                                Fats: {candidate.nutrition.fats ?? "Unavailable"} g
                            </p>
                        </label>
                    ))}

                    <button
                        onClick={saveMeal}
                        disabled={loading || !selectedFood || !grams || Number(grams) <= 0}
                        className="bg-green-600 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Confirm & Save Meal"}
                    </button>
                </div>
            )}

            {message && (
                <p className="mt-4 text-sm font-medium">
                    {message}
                </p>
            )}
        </div>
    );
};

export default FoodRecognition;