
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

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

function WeightTracking() {
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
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
      const [weightRes, measurementRes] = await Promise.all([
        axios.get(`${API}/weight`, { withCredentials: true }),
        axios.get(`${API}/measurements`, { withCredentials: true }),
      ]);

      setWeights(
        weightRes.data.weightEntries ||
          weightRes.data.entries ||
          weightRes.data.weights ||
          []
      );

      setMeasurements(measurementRes.data.measurements || []);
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
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Weight & Body Tracking
      </h1>

      <p className="text-gray-600 mb-8">
        Monitor your weight and track your body measurements.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Current Weight
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            {currentWeight != null ? `${currentWeight} kg` : "-- kg"}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">BMI</h2>
          <p className="text-3xl font-bold text-green-700 mt-3">--</p>
          <p className="text-sm text-gray-500 mt-2">
            Height is required to calculate BMI.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Body Measurements
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            {measurements.length}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold mb-4">Add Weight</h2>

        <form onSubmit={handleWeightSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              placeholder="Weight (kg)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="border rounded-lg p-3"
            />

            <input
              type="date"
              required
              value={weightDate}
              onChange={(e) => setWeightDate(e.target.value)}
              className="border rounded-lg p-3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-700 text-white px-6 py-3 rounded-lg mt-4 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Weight"}
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold mb-4">
          Add Body Measurements (cm)
        </h2>

        <form onSubmit={handleMeasurementSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.keys(body) as Array<keyof BodyForm>).map((field) => (
              <input
                key={field}
                type="number"
                step="0.1"
                min="0.1"
                placeholder={`${field.charAt(0).toUpperCase()}${field.slice(1)} (cm)`}
                value={body[field]}
                onChange={(e) => handleBodyChange(field, e)}
                className="border rounded-lg p-3"
              />
            ))}

            <input
              type="date"
              required
              value={measurementDate}
              onChange={(e) => setMeasurementDate(e.target.value)}
              className="border rounded-lg p-3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-700 text-white px-6 py-3 rounded-lg mt-4 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Measurements"}
          </button>
        </form>
      </div>

      {message && (
        <p className="mt-4 text-sm text-gray-700">{message}</p>
      )}

      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold mb-4">Weight History</h2>

        {weights.length === 0 ? (
          <p className="text-gray-500">No weight records available yet.</p>
        ) : (
          weights.map((entry) => (
            <div
              key={entry.id}
              className="border rounded-lg p-4 mb-3 flex justify-between"
            >
              <span>{new Date(entry.entryDate).toLocaleDateString()}</span>
              <strong>{entry.weight} kg</strong>
            </div>
          ))
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold mb-4">
          Body Measurement History
        </h2>

        {measurements.length === 0 ? (
          <p className="text-gray-500">
            No body measurements available yet.
          </p>
        ) : (
          measurements.map((entry) => (
            <div key={entry.id} className="border rounded-lg p-4 mb-3">
              <p className="font-semibold mb-2">
                {new Date(entry.entryDate).toLocaleDateString()}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                {(["chest", "waist", "hips", "arms", "thighs"] as const).map(
                  (field) =>
                    entry[field] != null ? (
                      <p key={field}>
                        {field}: {entry[field]} cm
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
