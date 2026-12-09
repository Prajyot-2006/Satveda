
import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const plans = [
    {
        id: "monthly",
        name: "Monthly",
        price: 89,
        duration: "1 month",
        description: "Perfect for trying out AI Coach",
    },
    {
        id: "quarterly",
        name: "Quarterly",
        price: 249,
        duration: "3 months",
        savings: "Save 7%",
    },
    {
        id: "annual",
        name: "Annual",
        price: 799,
        duration: "1 year",
        savings: "Save 25%",
        bestValue: true,
    },
];

const features = [
    "AI-powered daily nutrition recap",
    "Unlimited coaching chat",
    "7-day nutrition trends & insights",
    "Personalized recommendations",
];

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

function Premium() {
    const [loadingPlan, setLoadingPlan] = useState(null);
    const [message, setMessage] = useState("");

    const handlePayment = async (plan) => {
        try {
            setLoadingPlan(plan.id);
            setMessage("");

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                setMessage("Unable to load Razorpay. Please try again.");
                return;
            }

            // Send selected plan to backend
            const orderResponse = await axios.post(
                `${API_URL}/payments/create-order`,
                { plan: plan.id },
                { withCredentials: true }
            );

            const { order, keyId } = orderResponse.data;

            const options = {
                key: keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Satveda",
                description: `Premium Subscription - ${plan.name}`,
                order_id: order.id,

                handler: async function (response) {
                    try {
                        const verifyResponse = await axios.post(
                            `${API_URL}/payments/verify`,
                            {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            },
                            { withCredentials: true }
                        );

                        setMessage(
                            verifyResponse.data.message ||
                            "Payment successful! Premium activated."
                        );
                    } catch (error) {
                        setMessage(
                            error.response?.data?.message ||
                            "Payment verification failed."
                        );
                    }
                },

                modal: {
                    ondismiss: () => {
                        setMessage("Payment window closed.");
                    },
                },

                theme: {
                    color: "#6366f1",
                },
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", () => {
                setMessage("Payment failed. Please try again.");
            });

            razorpay.open();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to start payment. Please try again."
            );
        } finally {
            setLoadingPlan(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#0b0b14] text-white px-6 py-16">

            <div className="max-w-7xl mx-auto">

                <div className="text-center mb-14">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        Unlock AI Coach
                    </h1>

                    <p className="text-gray-400 text-lg">
                        Get personalized nutrition insights and coaching powered by AI
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`relative rounded-3xl border p-8 flex flex-col transition duration-300 hover:-translate-y-2 ${
                                plan.bestValue
                                    ? "border-indigo-400 bg-gradient-to-br from-[#17152d] to-[#251b38]"
                                    : "border-gray-700 bg-gradient-to-br from-[#171727] to-[#202b48]"
                            }`}
                        >

                            {plan.bestValue && (
                                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 px-5 py-2 rounded-full text-sm font-semibold">
                                    ♛ Best Value
                                </span>
                            )}

                            <h2 className="text-2xl font-bold mb-4">
                                {plan.name}
                            </h2>

                            <div className="flex items-baseline gap-2 mb-4">
                                <span className="text-4xl md:text-5xl font-bold">
                                    ₹{plan.price}
                                </span>

                                <span className="text-gray-400">
                                    for {plan.duration}
                                </span>
                            </div>

                            {plan.savings ? (
                                <p className="text-indigo-400 font-medium mb-3">
                                    {plan.savings}
                                </p>
                            ) : (
                                <p className="text-gray-400 mb-3">
                                    {plan.description}
                                </p>
                            )}

                            {plan.savings && (
                                <p className="text-gray-400 mb-3">
                                    {plan.id === "quarterly"
                                        ? "Save 7% vs monthly"
                                        : "Best value — save 25%"}
                                </p>
                            )}

                            <ul className="space-y-5 my-6 flex-grow">
                                {features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-start gap-3"
                                    >
                                        <span className="text-indigo-400">✓</span>
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => handlePayment(plan)}
                                disabled={loadingPlan !== null}
                                className={`w-full py-4 rounded-xl font-semibold transition disabled:opacity-50 ${
                                    plan.bestValue
                                        ? "bg-indigo-500 hover:bg-indigo-600"
                                        : "bg-gray-300 text-white hover:bg-gray-400"
                                }`}
                            >
                                {loadingPlan === plan.id
                                    ? "Processing..."
                                    : "Get started"}
                            </button>

                        </div>
                    ))}

                </div>

                {message && (
                    <p className="text-center mt-8 text-sm" role="status">
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}

export default Premium;
