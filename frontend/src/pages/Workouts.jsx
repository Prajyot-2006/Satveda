
function Workouts() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Workout Tracking
      </h1>

      <p className="text-gray-600 mb-8">
        Track your workouts and monitor your exercise activity.
      </p>

      {/* Workout Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Total Workouts
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Workout Streak
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 Days
          </p>
        </div>

      </div>

      {/* Workout History */}
      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Workout History
        </h2>

        <p className="text-gray-500">
          No workouts recorded yet.
        </p>
      </div>

    </div>
  );
}

export default Workouts;
