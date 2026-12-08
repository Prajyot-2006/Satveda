
function Features() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">

        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need for a Healthier Life
          </h2>

          <p className="text-gray-600">
            Take control of your fitness journey with Satveda.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Workout Tracking */}
          <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
            <h3 className="text-xl font-bold text-green-700 mb-4">
              Workout Tracking
            </h3>

            <p className="text-gray-600">
              Record your workouts, track exercises, and monitor your
              fitness progress.
            </p>
          </div>

          {/* Nutrition Tracking */}
          <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
            <h3 className="text-xl font-bold text-green-700 mb-4">
              Nutrition Tracking
            </h3>

            <p className="text-gray-600">
              Track your daily meals, calories, protein, carbohydrates,
              and fats.
            </p>
          </div>

          {/* Progress Tracking */}
          <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
            <h3 className="text-xl font-bold text-green-700 mb-4">
              Progress Tracking
            </h3>

            <p className="text-gray-600">
              Monitor your weight, body measurements, and overall
              fitness progress.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Features;
