
function Nutrition() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Nutrition Tracking
      </h1>

      <p className="text-gray-600 mb-8">
        Monitor your daily calories and nutritional intake.
      </p>

      {/* Nutrition Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Calories
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 kcal
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Protein
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 g
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Carbs
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 g
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Fats
          </h2>
          <p className="text-3xl font-bold text-green-700 mt-3">
            0 g
          </p>
        </div>

      </div>

      {/* Meal History */}
      <div className="bg-white p-6 rounded-xl shadow-sm mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Meal History
        </h2>

        <p className="text-gray-500">
          No meals recorded yet.
        </p>
      </div>

    </div>
  );
}

export default Nutrition;
