
import { useNavigate } from "react-router-dom";

function Hero() {
    const navigate = useNavigate();

    return (
        <section className="bg-green-50 min-h-[500px] flex items-center">
            <div className="max-w-7xl mx-auto px-6 py-20">
                <div className="max-w-2xl">
                    <p className="text-green-700 font-semibold mb-4">
                        YOUR HEALTH, YOUR JOURNEY
                    </p>

                    <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
                        Build a Healthier You with Satveda
                    </h1>

                    <p className="text-lg text-gray-600 mb-8">
                        Track your workouts, monitor your nutrition, and
                        understand your fitness progress — all in one place.
                    </p>

                    <button
                        onClick={() => navigate("/signup")}
                        className="bg-green-700 text-white px-7 py-3 rounded-lg hover:bg-green-800"
                    >
                        Get Started
                    </button>
                </div>
            </div>
        </section>
    );
}

export default Hero;
