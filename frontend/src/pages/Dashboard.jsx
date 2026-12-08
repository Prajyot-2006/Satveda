
function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Dashboard
      </h1>

      <p className="text-gray-600 mb-8">
        Welcome to your Satveda fitness dashboard.
      </p>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Daily Calories
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 kcal
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Workouts
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Current Weight
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            -- kg
          </p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
