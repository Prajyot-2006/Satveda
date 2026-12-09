
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/workouts";

function Workouts() {
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const getToday = () => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    };

    const initialForm = {
        name: "",
        category: "",
        duration: "",
        calories: "",
        notes: "",
        workoutDate: getToday(),
    };

    const [form, setForm] = useState(initialForm);

    useEffect(() => {
        fetchWorkouts();
    }, []);

    const fetchWorkouts = async () => {
        try {
            const response = await axios.get(API, {
                withCredentials: true,
            });

            const data = response.data;
            setWorkouts(
                Array.isArray(data)
                    ? data
                    : data.workouts || []
            );
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to load workouts.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setMessage("");

            const payload = {
                ...form,
                duration: Number(form.duration),
                calories: Number(form.calories),
            };

            if (editingId) {
                await axios.put(`${API}/${editingId}`, payload, {
                    withCredentials: true,
                });
                setMessage("Workout updated successfully.");
            } else {
                await axios.post(API, payload, {
                    withCredentials: true,
                });
                setMessage("Workout added successfully.");
            }

            setForm(initialForm);
            setEditingId(null);
            await fetchWorkouts();

        } catch (error) {
            setMessage(error.response?.data?.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (workout) => {
        setEditingId(workout.id);

        setForm({
            name: workout.name || "",
            category: workout.category || "",
            duration: workout.duration ?? "",
            calories: workout.calories ?? "",
            notes: workout.notes || "",
            workoutDate: workout.workoutDate
                ? new Date(workout.workoutDate).toISOString().slice(0, 10)
                : getToday(),
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this workout?")) {
            return;
        }

        try {
            await axios.delete(`${API}/${id}`, {
                withCredentials: true,
            });

            setMessage("Workout deleted successfully.");
            await fetchWorkouts();
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to delete workout.");
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage("");
    };

    const getStreak = () => {
        const dates = new Set(
            workouts.map((workout) =>
                new Date(workout.workoutDate).toISOString().slice(0, 10)
            )
        );

        let streak = 0;
        const date = new Date();

        while (dates.has(date.toISOString().slice(0, 10))) {
            streak++;
            date.setDate(date.getDate() - 1);
        }

        return streak;
    };

    if (loading) {
        return <p className="text-center mt-10">Loading workouts...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Workout Tracking
            </h1>

            <p className="text-gray-600 mb-8">
                Track your workouts and monitor your exercise activity.
            </p>

            {/* Workout Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-700">
                        Total Workouts
                    </h2>
                    <p className="text-3xl font-bold text-green-700 mt-3">
                        {workouts.length}
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-700">
                        Workout Streak
                    </h2>
                    <p className="text-3xl font-bold text-green-700 mt-3">
                        {getStreak()} Days
                    </p>
                </div>

            </div>

            {/* Add / Edit Workout */}
            <div className="bg-white p-6 rounded-xl shadow-sm mb-8">

                <h2 className="text-xl font-bold mb-5">
                    {editingId ? "Edit Workout" : "Add Workout"}
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <input
                        type="text"
                        name="name"
                        placeholder="Workout name"
                        value={form.name}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                        required
                    />

                    <input
                        type="text"
                        name="category"
                        placeholder="Category (Cardio, Strength, etc.)"
                        value={form.category}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                        required
                    />

                    <input
                        type="number"
                        name="duration"
                        placeholder="Duration (minutes)"
                        value={form.duration}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                        min="1"
                        required
                    />

                    <input
                        type="number"
                        name="calories"
                        placeholder="Calories burned"
                        value={form.calories}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                        min="0"
                        required
                    />

                    <input
                        type="date"
                        name="workoutDate"
                        value={form.workoutDate}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                        required
                    />

                    <input
                        type="text"
                        name="notes"
                        placeholder="Notes (optional)"
                        value={form.notes}
                        onChange={handleChange}
                        className="border rounded-lg px-4 py-3"
                    />

                    <div className="md:col-span-2 flex gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Workout"
                                    : "Add Workout"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="bg-gray-500 text-white px-6 py-3 rounded-lg"
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                </form>

                {message && (
                    <p className="mt-4 text-sm text-gray-700">{message}</p>
                )}

            </div>

            {/* Workout History */}
            <div className="bg-white p-6 rounded-xl shadow-sm">

                <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Workout History
                </h2>

                {workouts.length === 0 ? (
                    <p className="text-gray-500">No workouts recorded yet.</p>
                ) : (
                    <div className="space-y-4">
                        {workouts.map((workout) => (
                            <div
                                key={workout.id}
                                className="border rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                                <div>
                                    <h3 className="font-semibold text-lg">
                                        {workout.name}
                                    </h3>
                                    <p className="text-gray-600">
                                        {workout.category} • {workout.duration} minutes
                                    </p>
                                    <p className="text-gray-600">
                                        {workout.calories} calories •{" "}
                                        {new Date(workout.workoutDate).toLocaleDateString()}
                                    </p>
                                    {workout.notes && (
                                        <p className="text-gray-500 mt-1">
                                            {workout.notes}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleEdit(workout)}
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(workout.id)}
                                        className="bg-red-600 text-white px-4 py-2 rounded-lg"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

        </div>
    );
}

export default Workouts;
