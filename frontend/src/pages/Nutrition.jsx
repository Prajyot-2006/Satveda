
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import FoodRecognition from "../components/FoodRecognition";

const API_URL = "http://localhost:5000/api/nutrition";

const emptyFood = {
    foodName: "",
    quantityGrams: "",
    calories: "",
    protein: "",
    carbohydrates: "",
    fats: "",
};

const editableFields = [
    { name: "foodName", label: "Food name", type: "text" },
    { name: "quantityGrams", label: "Quantity (grams)", type: "number" },
    { name: "calories", label: "Calories (kcal)", type: "number" },
    { name: "protein", label: "Protein (g)", type: "number" },
    { name: "carbohydrates", label: "Carbohydrates (g)", type: "number" },
    { name: "fats", label: "Fats (g)", type: "number" },
];

function Nutrition() {
    const [nutrition, setNutrition] = useState({
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fats: 0,
    });

    const [meals, setMeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [mealType, setMealType] = useState("breakfast");
    const [foodItems, setFoodItems] = useState([{ ...emptyFood }]);

    // Edit food item state
    const [editingItemId, setEditingItemId] = useState(null);
    const [editForm, setEditForm] = useState({ ...emptyFood });
    const [updating, setUpdating] = useState(false);

    const fetchNutritionData = useCallback(async () => {
        try {
            setError("");

            const [summaryResponse, mealsResponse] = await Promise.all([
                axios.get(`${API_URL}/daily-summary`, {
                    withCredentials: true,
                }),
                axios.get(`${API_URL}/meals`, {
                    withCredentials: true,
                }),
            ]);

            setNutrition(summaryResponse.data.nutrition);
            setMeals(mealsResponse.data.meals);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch nutrition data."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNutritionData();
    }, [fetchNutritionData]);

    const handleFoodChange = (index, field, value) => {
        setFoodItems((previous) =>
            previous.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );
    };

    const addFoodField = () => {
        setFoodItems((previous) => [
            ...previous,
            { ...emptyFood },
        ]);
    };

    const removeFoodField = (index) => {
        setFoodItems((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const handleManualMealSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        for (const item of foodItems) {
            if (
                !item.foodName.trim() ||
                !Number.isFinite(Number(item.quantityGrams)) ||
                Number(item.quantityGrams) <= 0 ||
                !["calories", "protein", "carbohydrates", "fats"].every(
                    (field) =>
                        item[field] !== "" &&
                        Number.isFinite(Number(item[field])) &&
                        Number(item[field]) >= 0
                )
            ) {
                setError("Please enter valid details for every food item.");
                return;
            }
        }

        try {
            setSaving(true);

            const mealResponse = await axios.post(
                `${API_URL}/meals`,
                { mealType },
                { withCredentials: true }
            );

            const mealId = mealResponse.data.meal.id;

            for (const item of foodItems) {
                await axios.post(
                    `${API_URL}/meals/${mealId}/items`,
                    {
                        foodName: item.foodName,
                        quantityGrams: Number(item.quantityGrams),
                        calories: Number(item.calories),
                        protein: Number(item.protein),
                        carbohydrates: Number(item.carbohydrates),
                        fats: Number(item.fats),
                    },
                    { withCredentials: true }
                );
            }

            setMessage("Meal added successfully!");
            setFoodItems([{ ...emptyFood }]);

            await fetchNutritionData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add meal."
            );
            await fetchNutritionData();
        } finally {
            setSaving(false);
        }
    };

    // Start editing a food item
    const handleEditClick = (item) => {
        setEditingItemId(item.id);

        setEditForm({
            foodName: item.foodName,
            quantityGrams: item.quantityGrams,
            calories: item.calories,
            protein: item.protein,
            carbohydrates: item.carbohydrates,
            fats: item.fats,
        });

        setMessage("");
        setError("");
    };

    // Update edit form fields
    const handleEditChange = (field, value) => {
        setEditForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    // Save edited food item
    const handleUpdateFood = async (itemId) => {
        setError("");
        setMessage("");

        if (
            !editForm.foodName.trim() ||
            !Number.isFinite(Number(editForm.quantityGrams)) ||
            Number(editForm.quantityGrams) <= 0 ||
            !["calories", "protein", "carbohydrates", "fats"].every(
                (field) =>
                    editForm[field] !== "" &&
                    Number.isFinite(Number(editForm[field])) &&
                    Number(editForm[field]) >= 0
            )
        ) {
            setError("Please enter valid food item details.");
            return;
        }

        try {
            setUpdating(true);

            await axios.put(
                `${API_URL}/items/${itemId}`,
                {
                    foodName: editForm.foodName.trim(),
                    quantityGrams: Number(editForm.quantityGrams),
                    calories: Number(editForm.calories),
                    protein: Number(editForm.protein),
                    carbohydrates: Number(editForm.carbohydrates),
                    fats: Number(editForm.fats),
                },
                { withCredentials: true }
            );

            setEditingItemId(null);
            setMessage("Food item updated successfully!");

            await fetchNutritionData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update food item."
            );
        } finally {
            setUpdating(false);
        }
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingItemId(null);
        setEditForm({ ...emptyFood });
        setError("");
    };

    // Delete food item
    const handleDeleteFood = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this food item?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await axios.delete(`${API_URL}/items/${itemId}`, {
                withCredentials: true,
            });

            if (editingItemId === itemId) {
                setEditingItemId(null);
            }

            setMessage("Food item deleted successfully!");

            await fetchNutritionData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete food item."
            );
        }
    };

    const summaryCards = [
        {
            title: "Calories",
            value: `${Number(nutrition.calories).toFixed(1)} kcal`,
        },
        {
            title: "Protein",
            value: `${Number(nutrition.protein).toFixed(1)} g`,
        },
        {
            title: "Carbs",
            value: `${Number(nutrition.carbohydrates).toFixed(1)} g`,
        },
        {
            title: "Fats",
            value: `${Number(nutrition.fats).toFixed(1)} g`,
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

            {/* Daily Nutrition Summary */}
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

            {/* Manual Meal Entry */}
            <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
                <h2 className="text-xl font-bold mb-5">
                    Add Meal Manually
                </h2>

                <form onSubmit={handleManualMealSubmit}>
                    <label className="block font-medium mb-2">
                        Meal Type
                    </label>

                    <select
                        value={mealType}
                        onChange={(e) => setMealType(e.target.value)}
                        className="w-full border rounded-lg p-3 mb-6"
                    >
                        <option value="breakfast">Breakfast</option>
                        <option value="lunch">Lunch</option>
                        <option value="dinner">Dinner</option>
                        <option value="snacks">Snacks</option>
                    </select>

                    {foodItems.map((item, index) => (
                        <div
                            key={index}
                            className="border rounded-lg p-4 mb-5"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-semibold">
                                    Food Item {index + 1}
                                </h3>

                                {foodItems.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeFoodField(index)}
                                        className="text-red-600"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {editableFields.map((field) => (
                                    <input
                                        key={field.name}
                                        required
                                        type={field.type}
                                        min={field.type === "number" ? "0" : undefined}
                                        step={field.type === "number" ? "any" : undefined}
                                        placeholder={field.label}
                                        value={item[field.name]}
                                        onChange={(e) =>
                                            handleFoodChange(
                                                index,
                                                field.name,
                                                e.target.value
                                            )
                                        }
                                        className="border rounded-lg p-3"
                                    />
                                ))}
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addFoodField}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg mr-3 mb-4"
                    >
                        + Add Another Food
                    </button>

                    <div>
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-green-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Meal"}
                        </button>
                    </div>
                </form>
            </div>

            {/* AI Food Recognition */}
            <div className="mt-8">
                <FoodRecognition onMealSaved={fetchNutritionData} />
            </div>

            {/* Meal History */}
            <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Meal History
                </h2>

                {message && (
                    <p className="text-green-700 mb-4">{message}</p>
                )}

                {error && (
                    <p className="text-red-600 mb-4">{error}</p>
                )}

                {loading ? (
                    <p className="text-gray-500">Loading meals...</p>
                ) : meals.length === 0 ? (
                    <p className="text-gray-500">No meals recorded yet.</p>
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
                                        {editingItemId === item.id ? (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {editableFields.map((field) => (
                                                        <input
                                                            key={field.name}
                                                            type={field.type}
                                                            min={field.type === "number" ? "0" : undefined}
                                                            step={field.type === "number" ? "any" : undefined}
                                                            placeholder={field.label}
                                                            value={editForm[field.name]}
                                                            onChange={(e) =>
                                                                handleEditChange(
                                                                    field.name,
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="border rounded-lg p-3 w-full"
                                                        />
                                                    ))}
                                                </div>

                                                <div className="flex gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleUpdateFood(item.id)}
                                                        disabled={updating}
                                                        className="bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                                                    >
                                                        {updating ? "Saving..." : "Save Changes"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={handleCancelEdit}
                                                        disabled={updating}
                                                        className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <h4 className="font-medium text-gray-800">
                                                    {item.foodName}
                                                </h4>

                                                <p className="text-sm text-gray-500 mt-1">
                                                    Quantity: {item.quantityGrams} g
                                                </p>

                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-sm">
                                                    <p>Calories: {Number(item.calories).toFixed(1)} kcal</p>
                                                    <p>Protein: {Number(item.protein).toFixed(1)} g</p>
                                                    <p>Carbs: {Number(item.carbohydrates).toFixed(1)} g</p>
                                                    <p>Fats: {Number(item.fats).toFixed(1)} g</p>
                                                </div>

                                                <div className="flex gap-3 mt-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditClick(item)}
                                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteFood(item.id)}
                                                        className="text-red-600 hover:text-red-800 font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </>
                                        )}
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
