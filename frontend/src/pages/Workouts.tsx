
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Dumbbell, Flame, CalendarDays, Clock, Zap, Pencil, Trash2 } from "lucide-react";

const API = "https://satveda.onrender.com/api/workouts";

interface Workout {
  id: number;
  name: string;
  category: string;
  duration: number;
  calories: number;
  notes?: string | null;
  workoutDate: string;
}

interface WorkoutForm {
  name: string;
  category: string;
  duration: string;
  calories: string;
  notes: string;
  workoutDate: string;
}

function Workouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const getToday = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };

  const initialForm: WorkoutForm = {
    name: "",
    category: "",
    duration: "",
    calories: "",
    notes: "",
    workoutDate: getToday(),
  };

  const [form, setForm] = useState<WorkoutForm>(initialForm);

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
        Array.isArray(data) ? data : data.workouts || []
      );
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setMessage(
          error.response?.data?.message || "Failed to load workouts."
        );
      } else {
        setMessage("Failed to load workouts.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setMessage(
          error.response?.data?.message || "Something went wrong."
        );
      } else {
        setMessage("Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (workout: Workout) => {
    setEditingId(workout.id);

    setForm({
      name: workout.name || "",
      category: workout.category || "",
      duration: String(workout.duration ?? ""),
      calories: String(workout.calories ?? ""),
      notes: workout.notes || "",
      workoutDate: workout.workoutDate
        ? new Date(workout.workoutDate).toISOString().slice(0, 10)
        : getToday(),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this workout?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`, {
        withCredentials: true,
      });

      setMessage("Workout deleted successfully.");
      await fetchWorkouts();
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setMessage(
          error.response?.data?.message || "Failed to delete workout."
        );
      } else {
        setMessage("Failed to delete workout.");
      }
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
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808]">
        <p className="text-xl font-semibold text-orange-500">
          Loading workouts...
        </p>
      </main>
    );
  }

  const inputClass =
    "w-full border border-white/15 bg-[#090909] px-5 py-4 text-base text-white outline-none transition placeholder:text-gray-500 focus:border-orange-500";

  return (
    <main className="min-h-screen w-full bg-[#080808] px-5 py-12 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">

        {/* Page Heading */}
        <div className="mb-12">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Build consistency
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            Workout <span className="text-orange-500">Tracking.</span>
          </h1>

          <p className="mt-4 text-lg text-gray-400">
            Track your workouts and monitor your exercise activity.
          </p>
        </div>

        {/* Workout Summary */}
        <section className="mb-12">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />
            <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
              Your Activity
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="border border-white/10 bg-[#111111] p-8 transition hover:border-orange-500/50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold uppercase tracking-wider text-gray-400">
                  Total Workouts
                </h3>
                <Dumbbell size={25} className="text-orange-500" />
              </div>

              <p className="mt-5 text-4xl font-extrabold text-orange-500 sm:text-5xl">
                {workouts.length}
              </p>
            </div>

            <div className="border border-white/10 bg-[#111111] p-8 transition hover:border-orange-500/50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold uppercase tracking-wider text-gray-400">
                  Workout Streak
                </h3>
                <Flame size={25} className="text-orange-500" />
              </div>

              <p className="mt-5 text-4xl font-extrabold text-orange-500 sm:text-5xl">
                {getStreak()}
                <span className="ml-2 text-xl font-semibold text-gray-400">
                  Days
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Add / Edit Workout */}
        <section className="mb-12 border border-white/10 bg-[#111111] p-6 sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />

            <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
              {editingId ? "Edit Workout" : "Add Workout"}
            </h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <input
              type="text"
              name="name"
              placeholder="Workout name"
              value={form.name}
              onChange={handleChange}
              className={inputClass}
              required
            />

            <input
              type="text"
              name="category"
              placeholder="Category (Cardio, Strength, etc.)"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
              required
            />

            <input
              type="number"
              name="duration"
              placeholder="Duration (minutes)"
              value={form.duration}
              onChange={handleChange}
              className={inputClass}
              min="1"
              required
            />

            <input
              type="number"
              name="calories"
              placeholder="Calories burned"
              value={form.calories}
              onChange={handleChange}
              className={inputClass}
              min="0"
              required
            />

            <input
              type="date"
              name="workoutDate"
              value={form.workoutDate}
              onChange={handleChange}
              className={inputClass}
              required
            />

            <input
              type="text"
              name="notes"
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={handleChange}
              className={inputClass}
            />

            <div className="flex flex-wrap gap-4 pt-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-orange-600 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition hover:bg-orange-500 disabled:opacity-50"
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
                  className="border border-white/20 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition hover:border-orange-500 hover:text-orange-500"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {message && (
            <p className="mt-6 border-l-2 border-orange-500 bg-orange-500/10 px-5 py-4 text-base text-orange-400">
              {message}
            </p>
          )}
        </section>

        {/* Workout History */}
        <section className="mb-10 border border-white/10 bg-[#111111] p-6 sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-7 w-1 bg-orange-500" />

            <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
              Workout History
            </h2>
          </div>

          {workouts.length === 0 ? (
            <p className="py-8 text-lg text-gray-400">
              No workouts recorded yet.
            </p>
          ) : (
            <div className="space-y-5">
              {workouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex flex-col justify-between gap-6 border border-white/10 bg-[#090909] p-6 transition hover:border-orange-500/40 md:flex-row md:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold text-white sm:text-2xl">
                      {workout.name}
                    </h3>

                    <p className="mt-3 text-base font-medium text-gray-400 sm:text-lg">
                      {workout.category} <span className="text-orange-500">•</span>{" "}
                      {workout.duration} minutes
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-base text-gray-400">
                      <span className="flex items-center gap-2">
                        <Zap size={18} className="text-orange-500" />
                        {workout.calories} calories
                      </span>

                      <span className="flex items-center gap-2">
                        <CalendarDays size={18} className="text-orange-500" />
                        {new Date(workout.workoutDate).toLocaleDateString()}
                      </span>
                    </div>

                    {workout.notes && (
                      <p className="mt-4 text-base leading-7 text-gray-500">
                        {workout.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-3">
                    <button
                      onClick={() => handleEdit(workout)}
                      className="flex items-center gap-2 border border-orange-500/50 px-5 py-3 text-sm font-bold uppercase tracking-wider text-orange-500 transition hover:bg-orange-500 hover:text-white"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(workout.id)}
                      className="flex items-center gap-2 border border-white/20 px-5 py-3 text-sm font-bold uppercase tracking-wider text-gray-300 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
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

export default Workouts;
