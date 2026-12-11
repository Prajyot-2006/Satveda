
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import axios from "axios";

const API = "https://satveda.onrender.com/api";

interface WeightEntry {
  id: number;
  weight: number;
  entryDate: string;
}

interface BodyMeasurement {
  id: number;
  chest: number | null;
  waist: number | null;
  hips: number | null;
  arms: number | null;
  thighs: number | null;
  entryDate: string;
}

interface BodyForm {
  chest: string;
  waist: string;
  hips: string;
  arms: string;
  thighs: string;
}

interface ProfileResponse {
  heightCm?: number | null;
  latestWeight?: number | null;
  bmi?: number | null;
}

function WeightTracking() {
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);

  const [weight, setWeight] = useState("");
  const [weightDate, setWeightDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [body, setBody] = useState<BodyForm>({
    chest: "",
    waist: "",
    hips: "",
    arms: "",
    thighs: "",
  });

  const [measurementDate, setMeasurementDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = async (): Promise<void> => {
    try {
      const [weightRes, measurementRes, profileRes] = await Promise.all([
        axios.get(`${API}/weight`, { withCredentials: true }),
        axios.get(`${API}/measurements`, { withCredentials: true }),
        axios.get<ProfileResponse>(`${API}/profile`, {
          withCredentials: true,
        }),
      ]);

      setWeights(
        weightRes.data.weightEntries ||
          weightRes.data.entries ||
          weightRes.data.weights ||
          []
      );

      setMeasurements(measurementRes.data.measurements || []);
      setProfile(profileRes.data);
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Failed to load tracking data."
          : "Failed to load tracking data."
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleWeightSubmit = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      await axios.post(
        `${API}/weight`,
        {
          weight: Number(weight),
          entryDate: new Date(weightDate).toISOString(),
        },
        { withCredentials: true }
      );

      setWeight("");
      setMessage("Weight added successfully.");
      await fetchData();
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Failed to add weight."
          : "Failed to add weight."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMeasurementSubmit = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    const data = Object.fromEntries(
      Object.entries(body)
        .filter(([, value]) => value !== "")
        .map(([key, value]) => [key, Number(value)])
    );

    if (Object.keys(data).length === 0) {
      setMessage("Enter at least one body measurement.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await axios.post(
        `${API}/measurements`,
        {
          ...data,
          entryDate: new Date(measurementDate).toISOString(),
        },
        { withCredentials: true }
      );

      setBody({
        chest: "",
        waist: "",
        hips: "",
        arms: "",
        thighs: "",
      });

      setMessage("Body measurements saved successfully.");
      await fetchData();
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || "Failed to save measurements."
          : "Failed to save measurements."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBodyChange = (
    field: keyof BodyForm,
    e: ChangeEvent<HTMLInputElement>
  ): void => {
    setBody({ ...body, [field]: e.target.value });
  };

  const currentWeight = weights[0]?.weight;

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5] px-4 py-6 text-black sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
          Fitness Progress
        </p>

        <h1 className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
          Weight & Body Tracking
        </h1>

        <p className="mt-2 text-sm text-gray-600 sm:text-base">
          Monitor your weight and track your body measurements.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
            Current Weight
          </h2>

          <p className="mt-3 text-2xl font-extrabold text-orange-600">
            {currentWeight != null ? `${currentWeight} kg` : "-- kg"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
            BMI
          </h2>

          <p className="mt-3 text-2xl font-extrabold text-orange-600">
            {profile?.bmi != null ? profile.bmi : "--"}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {profile?.bmi != null
              ? "Based on your height and latest weight."
              : "Height is required to calculate BMI."}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-600">
            Body Measurements
          </h2>

          <p className="mt-3 text-2xl font-extrabold text-orange-600">
            {measurements.length}
          </p>
        </div>
      </div>

      {/* Add Weight */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
          Track Your Progress
        </p>

        <h2 className="mb-5 text-xl font-extrabold uppercase tracking-wide">
          Add Weight
        </h2>

        <form onSubmit={handleWeightSubmit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              placeholder="Weight (kg)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />

            <input
              type="date"
              required
              value={weightDate}
              onChange={(e) => setWeightDate(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-md bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Weight"}
          </button>
        </form>
      </div>

      {/* Add Body Measurements */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
          Body Progress
        </p>

        <h2 className="mb-5 text-xl font-extrabold uppercase tracking-wide">
          Add Body Measurements (cm)
        </h2>

        <form onSubmit={handleMeasurementSubmit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(Object.keys(body) as Array<keyof BodyForm>).map((field) => (
              <input
                key={field}
                type="number"
                step="0.1"
                min="0.1"
                placeholder={`${field.charAt(0).toUpperCase()}${field.slice(1)} (cm)`}
                value={body[field]}
                onChange={(e) => handleBodyChange(field, e)}
                className="w-full rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            ))}

            <input
              type="date"
              required
              value={measurementDate}
              onChange={(e) => setMeasurementDate(e.target.value)}
              className="w-full rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-md bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Measurements"}
          </button>
        </form>
      </div>

      {message && (
        <p className="mt-4 rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-gray-800">
          {message}
        </p>
      )}

      {/* Weight History */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
          Your Records
        </p>

        <h2 className="mb-5 text-xl font-extrabold uppercase tracking-wide">
          Weight History
        </h2>

        {weights.length === 0 ? (
          <p className="text-sm text-gray-500">
            No weight records available yet.
          </p>
        ) : (
          weights.map((entry) => (
            <div
              key={entry.id}
              className="mb-3 flex justify-between rounded-md border border-gray-200 p-4 text-sm"
            >
              <span className="text-gray-600">
                {new Date(entry.entryDate).toLocaleDateString()}
              </span>

              <strong className="text-orange-600">
                {entry.weight} kg
              </strong>
            </div>
          ))
        )}
      </div>

      {/* Body Measurement History */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-xl font-extrabold uppercase tracking-wide">
          Body Measurement History
        </h2>

        {measurements.length === 0 ? (
          <p className="text-sm text-gray-500">
            No body measurements available yet.
          </p>
        ) : (
          measurements.map((entry) => (
            <div
              key={entry.id}
              className="mb-3 rounded-md border border-gray-200 p-4"
            >
              <p className="mb-3 text-sm font-bold text-black">
                {new Date(entry.entryDate).toLocaleDateString()}
              </p>

              <div className="grid grid-cols-2 gap-3 text-sm text-gray-700 md:grid-cols-5">
                {(["chest", "waist", "hips", "arms", "thighs"] as const).map(
                  (field) =>
                    entry[field] != null ? (
                      <p key={field}>
                        <span className="font-semibold capitalize">
                          {field}:
                        </span>{" "}
                        {entry[field]} cm
                      </p>
                    ) : null
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default WeightTracking;
