
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                { email, password },
                { withCredentials: true }
            );

            setMessage(response.data.message || "Login successful!");
            navigate("/nutrition");

        } catch (error) {
            setMessage(error.response?.data?.message || "Login failed.");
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

                <h2 className="text-xl font-semibold text-gray-900 text-center mb-6">
                    Welcome Back
                </h2>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="block text-gray-700 mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                            required
                        />

                        <div className="text-right mt-2">
                            <Link
                                to="/forgot-password"
                                className="text-sm text-green-700 hover:underline"
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                {message && (
                    <p className="text-center text-sm mt-4 text-red-600">
                        {message}
                    </p>
                )}

                <p className="text-center text-gray-600 mt-6">
                    Don't have an account?{" "}
                    <Link
                        to="/signup"
                        className="text-green-700 font-semibold hover:underline"
                    >
                        Sign up
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
