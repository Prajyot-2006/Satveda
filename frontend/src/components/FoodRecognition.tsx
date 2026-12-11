import { useState, type ChangeEvent } from "react";
import axios from "axios";
import { Camera, Upload, Sparkles, Utensils, CheckCircle2 } from "lucide-react";

const API = "https://satveda.onrender.com";

type MealType = "breakfast" | "lunch" | "dinner" | "snacks";

interface NutritionData {
  calories: number | null;
  protein: number | null;
  carbohydrates: number | null;
  fats: number | null;
}

interface USDACandidate {
  fdcId: number;
  foodName: string;
  nutrition: NutritionData;
}

interface RecognizedFood {
  name: string;
  estimatedGrams: number;
  usdaCandidates: USDACandidate[];
}

interface RecognitionResponse {
  food: RecognizedFood;
}

interface SaveMealResponse {
  message: string;
}

interface ErrorResponse {
  message?: string;
}

interface FoodRecognitionProps {
  onMealSaved?: () => void | Promise<void>;
}

function FoodRecognition({ onMealSaved }: FoodRecognitionProps) {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [food, setFood] = useState<RecognizedFood | null>(null);
  const [selectedFood, setSelectedFood] =
    useState<USDACandidate | null>(null);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [grams, setGrams] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleImageChange = (
    e: ChangeEvent<HTMLInputElement>
  ): void => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setFood(null);
    setSelectedFood(null);
    setMessage("");
  };

  const recognizeFood = async (): Promise<void> => {
    if (!image) {
      setMessage("Please select a food image.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("image", image);

      const response = await axios.post<RecognitionResponse>(
        `${API}/api/nutrition/recognize`,
        formData,
        { withCredentials: true }
      );

      setFood(response.data.food);
      setGrams(String(response.data.food.estimatedGrams));
      setSelectedFood(null);
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Food recognition failed."
          : "Food recognition failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const saveMeal = async (): Promise<void> => {
    if (!selectedFood) {
      setMessage("Please select a USDA food match.");
      return;
    }

    if (!grams || !Number.isFinite(Number(grams)) || Number(grams) <= 0) {
      setMessage("Please enter a valid quantity in grams.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post<SaveMealResponse>(
        `${API}/api/nutrition/save-recognized`,
        {
          fdcId: selectedFood.fdcId,
          estimatedGrams: Number(grams),
          mealType,
        },
        { withCredentials: true }
      );

      setMessage(response.data.message || "Meal saved successfully.");

      await onMealSaved?.();

      setFood(null);
      setSelectedFood(null);
      setImage(null);
      setPreview("");
      setGrams("");
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Could not save meal."
          : "Could not save meal."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/15 bg-[#171717] px-4 py-3 text-base text-white outline-none transition focus:border-orange-500";

  return (
    <div className="mx-auto w-full max-w-4xl rounded-2xl border border-white/10 bg-[#111111] p-6 text-white shadow-xl sm:p-8">

      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
          <Sparkles size={25} />
        </div>

        <div>
          <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            AI Food Recognition
          </h2>
          <p className="mt-1 text-sm text-gray-400 sm:text-base">
            Upload your meal photo and discover its nutritional value.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-white/20 bg-[#181818] p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
          <Camera size={28} />
        </div>

        <h3 className="text-lg font-semibold">
          Upload your food image
        </h3>

        <p className="mt-2 text-sm text-gray-400">
          Select a clear photo of your meal for AI recognition.
        </p>

        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-500">
          <Upload size={18} />
          Choose Image
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>

        {image && (
          <p className="mt-3 text-sm text-orange-400">
            {image.name}
          </p>
        )}
      </div>

      {preview && (
        <div className="mt-6">
          <h3 className="mb-3 text-lg font-semibold">Selected Image</h3>
          <div className="rounded-xl border border-white/10 bg-[#181818] p-3">
            <img
              src={preview}
              alt="Selected food"
              className="mx-auto max-h-80 w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={recognizeFood}
        disabled={loading || !image}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3.5 text-base font-bold uppercase tracking-wide text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles size={19} />
        {loading ? "Processing..." : "Recognize Food"}
      </button>

      {food && (
        <div className="mt-8 space-y-6 border-t border-white/10 pt-7">

          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-orange-500">
              Identified Meal
            </p>
            <h3 className="text-2xl font-bold">{food.name}</h3>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Quantity (grams)
              </label>
              <input
                type="number"
                min="1"
                value={grams}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setGrams(e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Meal Type
              </label>
              <select
                value={mealType}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setMealType(e.target.value as MealType)
                }
                className={inputClass}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snacks">Snacks</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-2">
              <Utensils size={20} className="text-orange-500" />
              <h3 className="text-lg font-bold uppercase tracking-wide">
                Choose USDA Nutrition Match
              </h3>
            </div>

            <div className="space-y-3">
              {food.usdaCandidates.map((candidate) => (
                <label
                  key={candidate.fdcId}
                  className={`block cursor-pointer rounded-xl border p-4 transition ${
                    selectedFood?.fdcId === candidate.fdcId
                      ? "border-orange-500 bg-orange-500/10"
                      : "border-white/10 bg-[#181818] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="usdaFood"
                      checked={selectedFood?.fdcId === candidate.fdcId}
                      onChange={() => setSelectedFood(candidate)}
                      className="mt-1 h-4 w-4 accent-orange-500"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <strong className="text-base text-white">
                          {candidate.foodName}
                        </strong>

                        {selectedFood?.fdcId === candidate.fdcId && (
                          <CheckCircle2
                            size={20}
                            className="shrink-0 text-orange-500"
                          />
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-gray-400 sm:grid-cols-4">
                        <p>
                          Calories
                          <span className="mt-1 block font-semibold text-white">
                            {candidate.nutrition.calories ?? "Unavailable"} kcal
                          </span>
                        </p>
                        <p>
                          Protein
                          <span className="mt-1 block font-semibold text-white">
                            {candidate.nutrition.protein ?? "Unavailable"} g
                          </span>
                        </p>
                        <p>
                          Carbs
                          <span className="mt-1 block font-semibold text-white">
                            {candidate.nutrition.carbohydrates ?? "Unavailable"} g
                          </span>
                        </p>
                        <p>
                          Fats
                          <span className="mt-1 block font-semibold text-white">
                            {candidate.nutrition.fats ?? "Unavailable"} g
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={saveMeal}
            disabled={
              loading ||
              !selectedFood ||
              !grams ||
              !Number.isFinite(Number(grams)) ||
              Number(grams) <= 0
            }
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3.5 text-base font-bold uppercase tracking-wide text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 size={19} />
            {loading ? "Saving..." : "Confirm & Save Meal"}
          </button>
        </div>
      )}

      {message && (
        <p className="mt-5 rounded-lg border border-orange-500/20 bg-orange-500/10 p-4 text-sm font-medium text-orange-300">
          {message}
        </p>
      )}
    </div>
  );
}

export default FoodRecognition;