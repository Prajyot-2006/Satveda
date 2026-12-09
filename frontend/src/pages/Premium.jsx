
import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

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
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handlePayment = async () => {
        try {
            setLoading(true);
            setMessage("");

            // Load Razorpay Checkout
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                setMessage("Unable to load Razorpay. Please try again.");
                return;
            }

            // Create order through backend
            const orderResponse = await axios.post(
                `${API_URL}/payments/create-order`,
                {},
                { withCredentials: true }
            );

            const { order, keyId } = orderResponse.data;

            // Razorpay Checkout options
            const options = {
                key: keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Satveda",
                description: "Premium Subscription - 30 Days",
                order_id: order.id,

                handler: async function (response) {
                    try {
                        // Verify payment through backend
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
                    ondismiss: function () {
                        setMessage("Payment window closed.");
                    },
                },

                theme: {
                    color: "#16a34a",
                },
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function () {
                setMessage("Payment failed. Please try again.");
            });

            razorpay.open();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to start payment. Please login and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border p-8 shadow-lg text-center">
                <h1 className="text-3xl font-bold mb-3">
                    Satveda Premium
                </h1>

                <p className="text-gray-500 mb-6">
                    Unlock unlimited AI Coach access.
                </p>

                <div className="text-4xl font-bold mb-2">
                    ₹199
                    <span className="text-base font-normal text-gray-500">
                        {" "}/ 30 days
                    </span>
                </div>

                <ul className="text-left space-y-3 my-8">
                    <li>✓ Full AI Coach access</li>
                    <li>✓ Personalized fitness guidance</li>
                    <li>✓ Nutrition and workout insights</li>
                    <li>✓ 30-day premium subscription</li>
                </ul>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full rounded-lg bg-green-600 text-white py-3 font-semibold hover:bg-green-700 disabled:opacity-50"
                >
                    {loading ? "Processing..." : "Buy Premium – ₹199"}
                </button>

                {message && (
                    <p className="mt-5 text-sm" role="status">
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
}

export default Premium;
