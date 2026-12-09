
import { useState, useEffect } from "react";
import axios from "axios";

function Dashboard() {
    const [dashboard, setDashboard] = useState({
        calories: 0,
        protein: 0,
        carbohydrates: 0,
        fats: 0,
        workouts: 0,
        currentWeight: null,
    });

    const [trends, setTrends] = useState({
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
                const [summaryResponse, trendsResponse] = await Promise.all([
                    axios.get(
                        "http://localhost:5000/api/dashboard/summary",
                        { withCredentials: true }
                    ),
                    axios.get(
                        "http://localhost:5000/api/dashboard/trends",
                        { withCredentials: true }
                    ),
                ]);

                setDashboard(summaryResponse.data.dashboard);
                setTrends(trendsResponse.data.trends);

            } catch (error) {
                setMessage(
                    error.response?.data?.message ||
                    "Failed to load dashboard."
                );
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
            value: dashboard.currentWeight !== null
                ? `${dashboard.currentWeight} kg`
                : "-- kg",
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
        <div className="min-h-screen bg-gray-50 p-8">

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Dashboard
            </h1>

            <p className="text-gray-600 mb-8">
                Welcome to your Satveda fitness dashboard.
            </p>

            {message && (
                <p className="text-red-600 mb-4">{message}</p>
            )}

            {loading ? (
                <p>Loading dashboard...</p>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {cards.map((card) => (
                            <div
                                key={card.title}
                                className="bg-white p-6 rounded-xl shadow-sm"
                            >
                                <h2 className="text-lg font-semibold text-gray-700">
                                    {card.title}
                                </h2>

                                <p className="text-3xl font-bold text-green-700 mt-3">
                                    {card.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Nutrition Summary */}
                    <h2 className="text-2xl font-bold mb-4">
                        Today's Nutrition
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {macros.map((macro) => (
                            <div
                                key={macro.title}
                                className="bg-white p-6 rounded-xl shadow-sm"
                            >
                                <h3 className="text-lg font-semibold text-gray-700">
                                    {macro.title}
                                </h3>

                                <p className="text-2xl font-bold text-green-700 mt-3">
                                    {macro.value.toFixed(1)} {macro.unit}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Streaks */}
                    <h2 className="text-2xl font-bold mb-4">
                        Activity Streaks
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-700">
                                Meal Streak
                            </h3>

                            <p className="text-3xl font-bold text-green-700 mt-3">
                                {trends.streaks.meal} days
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-700">
                                Workout Streak
                            </h3>

                            <p className="text-3xl font-bold text-green-700 mt-3">
                                {trends.streaks.workout} days
                            </p>
                        </div>
                    </div>

                    {/* 7-Day Nutrition Trends */}
                    <h2 className="text-2xl font-bold mb-4">
                        7-Day Calorie Trends
                    </h2>

                    <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
                        {trends.dailyData.map((day) => (
                            <div key={day.date} className="mb-5">
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">
                                        {day.day}
                                    </span>

                                    <span className="text-gray-600">
                                        {day.calories.toFixed(1)} kcal
                                    </span>
                                </div>

                                <div className="w-full bg-gray-100 rounded-full h-4">
                                    <div
                                        className="bg-green-600 h-4 rounded-full"
                                        style={{
                                            width: `${(day.calories / maxCalories) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 7-Day Workout Trends */}
                    <h2 className="text-2xl font-bold mb-4">
                        7-Day Workout Activity
                    </h2>

                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        {trends.dailyData.map((day) => (
                            <div key={day.date} className="mb-5">
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium">
                                        {day.day}
                                    </span>

                                    <span className="text-gray-600">
                                        {day.workouts} workouts ({day.workoutMinutes} min)
                                    </span>
                                </div>

                                <div className="w-full bg-gray-100 rounded-full h-4">
                                    <div
                                        className="bg-blue-600 h-4 rounded-full"
                                        style={{
                                            width: `${(day.workouts / maxWorkouts) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                  {/* Weight Progress */}
                  <h2 className="text-2xl font-bold mb-4 mt-8">
                      Weight Progress
                  </h2>

                  <div className="bg-white p-6 rounded-xl shadow-sm">
                      {trends.weightData.length === 0 ? (
                          <p className="text-gray-600">
                              No weight entries recorded in the last 7 days.
                          </p>
                      ) : (
                          trends.weightData.map((entry) => (
                              <div
                                  key={entry.date}
                                  className="flex justify-between border-b py-4"
                              >
                                  <span className="font-medium">
                                      {new Date(`${entry.date}T00:00:00`).toLocaleDateString(
                                          "en-US",
                                          {
                                              day: "numeric",
                                              month: "short",
                                          }
                                      )}
                                  </span>

                                  <span className="font-bold text-green-700">
                                      {entry.weight} kg
                                  </span>
                              </div>
                          ))
                      )}
                  </div>

                </>
            )}

        </div>
    );
}

export default Dashboard;
