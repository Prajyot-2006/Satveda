
import { useState, useEffect, useCallback, type FormEvent, type ChangeEvent } from "react";
import axios from "axios";
import FoodRecognition from "../components/FoodRecognition";
import {
  Flame,
  Beef,
  Wheat,
  Droplet,
  Plus,
  Trash2,
  Pencil,
  Utensils,
  CalendarDays,
  Save,
  X,
} from "lucide-react";

const API_URL = "https://satveda.onrender.com/api/nutrition";

interface FoodForm {
  foodName: string;
  quantityGrams: string;
  calories: string;
  protein: string;
  carbohydrates: string;
  fats: string;
}

type FoodField = keyof FoodForm;
type MealType = "breakfast" | "lunch" | "dinner" | "snacks";

interface NutritionSummary {
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
}

interface FoodItem {
  id: number;
  foodName: string;
  quantityGrams: number;
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
}

interface Meal {
  id: number;
  mealType: string;
  mealDate: string;
  items: FoodItem[];
}

const emptyFood: FoodForm = {
  foodName: "",
  quantityGrams: "",
  calories: "",
  protein: "",
  carbohydrates: "",
  fats: "",
};

const editableFields: {
  name: FoodField;
  label: string;
  type: "text" | "number";
}[] = [
  { name: "foodName", label: "Food name", type: "text" },
  { name: "quantityGrams", label: "Quantity (grams)", type: "number" },
  { name: "calories", label: "Calories (kcal)", type: "number" },
  { name: "protein", label: "Protein (g)", type: "number" },
  { name: "carbohydrates", label: "Carbohydrates (g)", type: "number" },
  { name: "fats", label: "Fats (g)", type: "number" },
];

function Nutrition() {
  const [nutrition, setNutrition] = useState<NutritionSummary>({
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fats: 0,
  });

  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [mealType, setMealType] = useState<MealType>("breakfast");
  const [foodItems, setFoodItems] = useState<FoodForm[]>([{ ...emptyFood }]);

  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<FoodForm>({ ...emptyFood });
  const [updating, setUpdating] = useState(false);

  const fetchNutritionData = useCallback(async (): Promise<void> => {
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
    } catch (err: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message || "Failed to fetch nutrition data."
          : "Failed to fetch nutrition data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNutritionData();
  }, [fetchNutritionData]);

  const handleFoodChange = (
    index: number,
    field: FoodField,
    value: string
  ): void => {
    setFoodItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addFoodField = (): void => {
    setFoodItems((previous) => [...previous, { ...emptyFood }]);
  };

  const removeFoodField = (index: number): void => {
    setFoodItems((previous) => previous.filter((_, i) => i !== index));
  };

  const handleManualMealSubmit = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    setError("");
    setMessage("");

    for (const item of foodItems) {
      if (
        !item.foodName.trim() ||
        !Number.isFinite(Number(item.quantityGrams)) ||
        Number(item.quantityGrams) <= 0 ||
        !(["calories", "protein", "carbohydrates", "fats"] as FoodField[]).every(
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
    } catch (err: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message || "Failed to add meal."
          : "Failed to add meal."
      );
      await fetchNutritionData();
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (item: FoodItem): void => {
    setEditingItemId(item.id);

    setEditForm({
      foodName: item.foodName,
      quantityGrams: String(item.quantityGrams),
      calories: String(item.calories),
      protein: String(item.protein),
      carbohydrates: String(item.carbohydrates),
      fats: String(item.fats),
    });

    setMessage("");
    setError("");
  };

  const handleEditChange = (field: FoodField, value: string): void => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleUpdateFood = async (itemId: number): Promise<void> => {
    setError("");
    setMessage("");

    if (
      !editForm.foodName.trim() ||
      !Number.isFinite(Number(editForm.quantityGrams)) ||
      Number(editForm.quantityGrams) <= 0 ||
      !(["calories", "protein", "carbohydrates", "fats"] as FoodField[]).every(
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
    } catch (err: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message || "Failed to update food item."
          : "Failed to update food item."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelEdit = (): void => {
    setEditingItemId(null);
    setEditForm({ ...emptyFood });
    setError("");
  };

  const handleDeleteFood = async (itemId: number): Promise<void> => {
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
    } catch (err: unknown) {
      setError(
        axios.isAxiosError<{ message?: string }>(err)
          ? err.response?.data?.message || "Failed to delete food item."
          : "Failed to delete food item."
      );
    }
  };

  const summaryCards = [
    {
      title: "Calories",
      value: `${Number(nutrition.calories).toFixed(1)} kcal`,
      icon: Flame,
    },
    {
      title: "Protein",
      value: `${Number(nutrition.protein).toFixed(1)} g`,
      icon: Beef,
    },
    {
      title: "Carbs",
      value: `${Number(nutrition.carbohydrates).toFixed(1)} g`,
      icon: Wheat,
    },
    {
      title: "Fats",
      value: `${Number(nutrition.fats).toFixed(1)} g`,
      icon: Droplet,
    },
  ];

  const inputClass =
    "w-full rounded-lg border border-white/15 bg-[#181818] px-4 py-3.5 text-base text-white outline-none transition placeholder:text-gray-500 focus:border-orange-500";

  return (
    <main className="min-h-screen w-full bg-[#080808] px-5 py-12 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">

        {/* Page Heading */}
        <div className="mb-12">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Fuel your progress
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
            Nutrition <span className="text-orange-500">Tracking.</span>
          </h1>

          <p className="mt-4 text-lg text-gray-400">
            Monitor your daily calories and nutritional intake.
          </p>
        </div>

        {/* Daily Nutrition Summary */}
        <section className="mb-12">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />
            <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
              Today's Nutrition
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="border border-white/10 bg-[#111111] p-6 transition hover:border-orange-500/50 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold uppercase tracking-wider text-gray-400">
                      {card.title}
                    </h3>

                    <Icon size={25} className="text-orange-500" />
                  </div>

                  <p className="mt-5 text-3xl font-extrabold text-orange-500 sm:text-4xl">
                    {loading ? "..." : card.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Manual Meal Form */}
        <section className="mb-12 border border-white/10 bg-[#111111] p-6 sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />

            <div>
              <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                Add Meal Manually
              </h2>
              <p className="mt-2 text-base text-gray-400">
                Enter your food details and nutritional values.
              </p>
            </div>
          </div>

          <form onSubmit={handleManualMealSubmit}>
            <label className="mb-2 block text-base font-semibold text-gray-300">
              Meal Type
            </label>

            <select
              value={mealType}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setMealType(e.target.value as MealType)
              }
              className={`${inputClass} mb-7`}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
            </select>

            {foodItems.map((item, index) => (
              <div
                key={index}
                className="mb-5 border border-white/10 bg-[#090909] p-5 sm:p-6"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold uppercase tracking-wide">
                    <span className="mr-2 text-orange-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    Food Item {index + 1}
                  </h3>

                  {foodItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFoodField(index)}
                      className="flex items-center gap-2 text-sm font-semibold text-orange-500 transition hover:text-orange-400"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {editableFields.map((field) => (
                    <input
                      key={field.name}
                      required
                      type={field.type}
                      min={field.type === "number" ? "0" : undefined}
                      step={field.type === "number" ? "any" : undefined}
                      placeholder={field.label}
                      value={item[field.name]}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleFoodChange(index, field.name, e.target.value)
                      }
                      className={inputClass}
                    />
                  ))}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addFoodField}
              className="mb-5 inline-flex items-center gap-2 border border-orange-500/50 px-5 py-3 text-sm font-bold uppercase tracking-wide text-orange-500 transition hover:bg-orange-500 hover:text-white"
            >
              <Plus size={18} />
              Add Another Food
            </button>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-orange-600 px-8 py-3.5 text-base font-bold uppercase tracking-wide text-white transition hover:bg-orange-500 disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Meal"}
              </button>
            </div>
          </form>
        </section>

        {/* AI Food Recognition */}
        <section className="mb-12">
          <FoodRecognition onMealSaved={fetchNutritionData} />
        </section>

        {/* Meal History */}
        <section className="border border-white/10 bg-[#111111] p-6 sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />

            <div>
              <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                Meal History
              </h2>
              <p className="mt-2 text-base text-gray-400">
                Review and manage your previously recorded meals.
              </p>
            </div>
          </div>

          {message && (
            <p className="mb-5 border-l-2 border-orange-500 bg-orange-500/10 px-5 py-4 text-base text-orange-400">
              {message}
            </p>
          )}

          {error && (
            <p className="mb-5 border-l-2 border-orange-500 bg-orange-500/10 px-5 py-4 text-base text-orange-400">
              {error}
            </p>
          )}

          {loading ? (
            <p className="py-8 text-lg text-orange-500">
              Loading meals...
            </p>
          ) : meals.length === 0 ? (
            <div className="py-12 text-center">
              <Utensils
                size={40}
                className="mx-auto mb-4 text-orange-500"
              />
              <p className="text-lg font-semibold text-white">
                No meals recorded yet.
              </p>
              <p className="mt-2 text-base text-gray-400">
                Add your first meal to start tracking your nutrition.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="border border-white/10 bg-[#090909] p-5 sm:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center bg-orange-500/10 text-orange-500">
                        <Utensils size={20} />
                      </div>

                      <h3 className="text-xl font-bold capitalize text-white sm:text-2xl">
                        {meal.mealType}
                      </h3>
                    </div>

                    <p className="flex items-center gap-2 text-sm text-gray-400 sm:text-base">
                      <CalendarDays size={17} className="text-orange-500" />
                      {new Date(meal.mealDate).toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {meal.items.map((item) => (
                      <div
                        key={item.id}
                        className="border-b border-white/10 py-4 last:border-0"
                      >
                        {editingItemId === item.id ? (
                          <div className="space-y-4">
                            <h4 className="text-lg font-bold text-orange-500">
                              Edit Food Item
                            </h4>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                              {editableFields.map((field) => (
                                <input
                                  key={field.name}
                                  type={field.type}
                                  min={field.type === "number" ? "0" : undefined}
                                  step={field.type === "number" ? "any" : undefined}
                                  placeholder={field.label}
                                  value={editForm[field.name]}
                                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    handleEditChange(field.name, e.target.value)
                                  }
                                  className={inputClass}
                                />
                              ))}
                            </div>

                            <div className="flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() => handleUpdateFood(item.id)}
                                disabled={updating}
                                className="inline-flex items-center gap-2 bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-500 disabled:opacity-50"
                              >
                                <Save size={16} />
                                {updating ? "Saving..." : "Save Changes"}
                              </button>

                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={updating}
                                className="inline-flex items-center gap-2 border border-white/20 px-5 py-3 text-sm font-bold uppercase tracking-wide text-gray-300 transition hover:border-orange-500 hover:text-orange-500"
                              >
                                <X size={16} />
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <h4 className="text-lg font-bold text-white sm:text-xl">
                                {item.foodName}
                              </h4>

                              <span className="text-sm font-medium text-orange-500">
                                {item.quantityGrams} g
                              </span>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                              <div className="bg-[#171717] p-3">
                                <p className="text-xs uppercase tracking-wide text-gray-500">
                                  Calories
                                </p>
                                <p className="mt-1 font-bold text-orange-500">
                                  {Number(item.calories).toFixed(1)} kcal
                                </p>
                              </div>

                              <div className="bg-[#171717] p-3">
                                <p className="text-xs uppercase tracking-wide text-gray-500">
                                  Protein
                                </p>
                                <p className="mt-1 font-bold text-white">
                                  {Number(item.protein).toFixed(1)} g
                                </p>
                              </div>

                              <div className="bg-[#171717] p-3">
                                <p className="text-xs uppercase tracking-wide text-gray-500">
                                  Carbs
                                </p>
                                <p className="mt-1 font-bold text-white">
                                  {Number(item.carbohydrates).toFixed(1)} g
                                </p>
                              </div>

                              <div className="bg-[#171717] p-3">
                                <p className="text-xs uppercase tracking-wide text-gray-500">
                                  Fats
                                </p>
                                <p className="mt-1 font-bold text-white">
                                  {Number(item.fats).toFixed(1)} g
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex gap-5">
                              <button
                                type="button"
                                onClick={() => handleEditClick(item)}
                                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-orange-500 transition hover:text-orange-400"
                              >
                                <Pencil size={15} />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteFood(item.id)}
                                className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-400 transition hover:text-orange-500"
                              >
                                <Trash2 size={15} />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Nutrition;
