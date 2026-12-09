
import { Link } from "react-router-dom";

function Features() {
    const features = [
        {
            title: "Workout Tracking",
            description:
                "Record your workouts, track exercises, and monitor your fitness progress.",
            path: "/workouts",
        },
        {
            title: "Nutrition Tracking",
            description:
                "Track your daily meals, calories, protein, carbohydrates, and fats.",
            path: "/nutrition",
        },
        {
            title: "Progress Tracking",
            description:
                "Monitor your weight, body measurements, and overall fitness progress.",
            path: "/weight-tracking",
        },
    ];

    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Everything You Need for a Healthier Life
                    </h2>

                    <p className="text-gray-600">
                        Take control of your fitness journey with Satveda.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature) => (
                        <Link
                            key={feature.title}
                            to={feature.path}
                            className="block p-8 rounded-xl border border-gray-200 hover:shadow-lg hover:border-green-600 hover:-translate-y-1 transition duration-300 cursor-pointer"
                        >
                            <h3 className="text-xl font-bold text-green-700 mb-4">
                                {feature.title}
                            </h3>

                            <p className="text-gray-600">
                                {feature.description}
                            </p>

                            <p className="text-green-700 font-medium mt-5">
                                Explore →
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Features;
