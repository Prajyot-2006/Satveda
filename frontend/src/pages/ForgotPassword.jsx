
import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await axios.post(
                "http://localhost:5000/api/auth/forgot-password",
                { email }
            );

            setMessage(response.data.message);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-sm">

                <h1 className="text-3xl font-bold text-green-700 text-center mb-2">
                    Satveda
                </h1>

                <h2 className="text-xl font-semibold text-center mb-3">
                    Forgot Password?
                </h2>

                <p className="text-gray-600 text-center mb-6">
                    Enter your registered email address. We'll send you a password reset link.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3"
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                    >
                        {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                </form>

                {message && (
                    <p className="text-center text-sm mt-4 text-gray-700">
                        {message}
                    </p>
                )}

                <p className="text-center mt-6">
                    <Link to="/login" className="text-green-700 hover:underline">
                        Back to Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default ForgotPassword;
