
function WeightTracking() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Weight & Body Tracking
      </h1>

      <p className="text-gray-600 mb-8">
        Monitor your weight and track your body measurements.
      </p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Current Weight
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            -- kg
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            BMI
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            --
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Body Measurements
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0
          </p>
        </div>

      </div>

      {/* Weight History */}
      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Weight History
        </h2>

        <p className="text-gray-500">
          No weight records available yet.
        </p>
      </div>

    </div>
  );
}

export default WeightTracking;
