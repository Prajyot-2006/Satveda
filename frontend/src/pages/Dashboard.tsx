
import { useState, useEffect } from "react";
import axios from "axios";

interface DashboardData {
  calories: number;
  protein: number;
  carbohydrates: number;
  fats: number;
  workouts: number;
  currentWeight: number | null;
}

interface ProfileData {
  heightCm: number | null;
  latestWeight: number | null;
  bmi: number | null;
}

interface DailyData {
  date: string;
  day: string;
  calories: number;
  workouts: number;
  workoutMinutes: number;
}

interface WeightData {
  date: string;
  weight: number;
}

interface TrendsData {
  dailyData: DailyData[];
  streaks: {
    meal: number;
    workout: number;
  };
  weightData: WeightData[];
}

function Dashboard() {
  const [dashboard, setDashboard] = useState<DashboardData>({
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fats: 0,
    workouts: 0,
    currentWeight: null,
  });

  const [profile, setProfile] = useState<ProfileData>({
    heightCm: null,
    latestWeight: null,
    bmi: null,
  });

  const [trends, setTrends] = useState<TrendsData>({
    dailyData: [],
    streaks: {
      meal: 0,
      workout: 0,
    },
    weightData: [],
  });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [summaryResponse, trendsResponse, profileResponse] =
          await Promise.all([
            axios.get("https://satveda.onrender.com/api/dashboard/summary", {
              withCredentials: true,
            }),
            axios.get("https://satveda.onrender.com/api/dashboard/trends", {
              withCredentials: true,
            }),
            axios.get<ProfileData>("https://satveda.onrender.com/api/profile", {
              withCredentials: true,
            }),
          ]);

        setDashboard(summaryResponse.data.dashboard);
        setTrends(trendsResponse.data.trends);
        setProfile(profileResponse.data);
      } catch (error: unknown) {
        if (axios.isAxiosError<{ message?: string }>(error)) {
          setMessage(
            error.response?.data?.message || "Failed to load dashboard."
          );
        } else {
          setMessage("Failed to load dashboard.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Daily Calories",
      value: `${dashboard.calories.toFixed(1)} kcal`,
    },
    {
      title: "Workouts Today",
      value: dashboard.workouts,
    },
    {
      title: "Current Weight",
      value:
        dashboard.currentWeight !== null
          ? `${dashboard.currentWeight} kg`
          : "-- kg",
    },
    {
      title: "Current BMI",
      value: profile.bmi !== null ? profile.bmi : "--",
    },
  ];

  const macros = [
    { title: "Protein", value: dashboard.protein, unit: "g" },
    { title: "Carbohydrates", value: dashboard.carbohydrates, unit: "g" },
    { title: "Fats", value: dashboard.fats, unit: "g" },
  ];

  const maxCalories = Math.max(
    ...trends.dailyData.map((day) => day.calories),
    1
  );

  const maxWorkouts = Math.max(
    ...trends.dailyData.map((day) => day.workouts),
    1
  );

  return (
    <main className="min-h-screen w-full bg-[#080808] px-5 py-12 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">

        {/* Page Heading */}
        <div className="mb-12">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Your fitness overview
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            Dashboard<span className="text-orange-500">.</span>
          </h1>

          <p className="mt-4 text-lg text-gray-400">
            Welcome to your Satveda fitness dashboard. Track your progress and
            stay consistent.
          </p>
        </div>

        {message && (
          <p className="mb-6 border border-red-500/30 bg-red-500/10 p-4 text-base text-red-400">
            {message}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-xl text-gray-300">
            Loading dashboard...
          </p>
        ) : (
          <>
            {/* Summary Cards */}
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Today's Overview
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                  <div
                    key={card.title}
                    className="border border-white/10 bg-[#111111] p-7 transition duration-300 hover:border-orange-500/50"
                  >
                    <p className="text-base font-semibold uppercase tracking-wider text-gray-400">
                      {card.title}
                    </p>

                    <p className="mt-5 text-3xl font-extrabold text-orange-500 sm:text-4xl">
                      {card.value}
                    </p>

                    {card.title === "Current BMI" && profile.bmi === null && (
                      <p className="mt-3 text-sm leading-6 text-gray-500">
                        Add height and weight in Profile to calculate BMI.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Nutrition Summary */}
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Today's Nutrition
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {macros.map((macro) => (
                  <div
                    key={macro.title}
                    className="border border-white/10 bg-[#111111] p-7 transition duration-300 hover:border-orange-500/50"
                  >
                    <h3 className="text-lg font-semibold text-gray-300">
                      {macro.title}
                    </h3>

                    <p className="mt-4 text-3xl font-extrabold text-orange-500">
                      {macro.value.toFixed(1)} {macro.unit}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Activity Streaks */}
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Activity Streaks
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="border border-white/10 bg-[#111111] p-8">
                  <p className="text-lg font-semibold uppercase tracking-wider text-gray-400">
                    Meal Streak
                  </p>

                  <p className="mt-4 text-4xl font-extrabold text-orange-500 sm:text-5xl">
                    {trends.streaks.meal}
                    <span className="ml-2 text-xl font-semibold text-gray-400">
                      days
                    </span>
                  </p>
                </div>

                <div className="border border-white/10 bg-[#111111] p-8">
                  <p className="text-lg font-semibold uppercase tracking-wider text-gray-400">
                    Workout Streak
                  </p>

                  <p className="mt-4 text-4xl font-extrabold text-orange-500 sm:text-5xl">
                    {trends.streaks.workout}
                    <span className="ml-2 text-xl font-semibold text-gray-400">
                      days
                    </span>
                  </p>
                </div>
              </div>
            </section>

            {/* 7-Day Nutrition Trends */}
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  7-Day Calorie Trends
                </h2>
              </div>

              <div className="border border-white/10 bg-[#111111] p-6 sm:p-9">
                {trends.dailyData.map((day) => (
                  <div key={day.date} className="mb-8 last:mb-0">
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <span className="text-lg font-semibold text-white sm:text-xl">
                        {day.day}
                      </span>

                      <span className="text-base font-semibold text-orange-500 sm:text-lg">
                        {day.calories.toFixed(1)} kcal
                      </span>
                    </div>

                    <div className="h-5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-5 rounded-full bg-orange-500 transition-all duration-500"
                        style={{
                          width: `${(day.calories / maxCalories) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 7-Day Workout Trends */}
            <section className="mb-12">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  7-Day Workout Activity
                </h2>
              </div>

              <div className="border border-white/10 bg-[#111111] p-6 sm:p-9">
                {trends.dailyData.map((day) => (
                  <div key={day.date} className="mb-8 last:mb-0">
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <span className="text-lg font-semibold text-white sm:text-xl">
                        {day.day}
                      </span>

                      <span className="text-base font-semibold text-orange-500 sm:text-lg">
                        {day.workouts} workouts ({day.workoutMinutes} min)
                      </span>
                    </div>

                    <div className="h-5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-5 rounded-full bg-orange-500 transition-all duration-500"
                        style={{
                          width: `${(day.workouts / maxWorkouts) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Weight Progress */}
            <section className="mb-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="h-7 w-1 bg-orange-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Weight Progress
                </h2>
              </div>

              <div className="border border-white/10 bg-[#111111] p-6 sm:p-9">
                {trends.weightData.length === 0 ? (
                  <p className="text-lg leading-8 text-gray-400">
                    No weight entries recorded in the last 7 days.
                  </p>
                ) : (
                  trends.weightData.map((entry) => (
                    <div
                      key={entry.date}
                      className="flex items-center justify-between border-b border-white/10 py-5 last:border-0"
                    >
                      <span className="text-lg font-semibold text-gray-300">
                        {new Date(
                          `${entry.date}T00:00:00`
                        ).toLocaleDateString("en-US", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>

                      <span className="text-xl font-bold text-orange-500">
                        {entry.weight} kg
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default Dashboard;
