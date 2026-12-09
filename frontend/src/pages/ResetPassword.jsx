
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const response = await axios.post(
                "http://localhost:5000/api/auth/reset-password",
                {
                    token,
                    newPassword,
                }
            );

            setMessage(response.data.message);
            setSuccess(true);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Password reset failed."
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

                <h2 className="text-xl font-semibold text-center mb-6">
                    Reset Password
                </h2>

                {!token ? (
                    <p className="text-red-600 text-center">
                        Invalid reset link.
                    </p>
                ) : success ? (
                    <div className="text-center">
                        <p className="text-green-700 mb-5">{message}</p>
                        <Link
                            to="/login"
                            className="text-green-700 font-semibold hover:underline"
                        >
                            Go to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">

                        <input
                            type="password"
                            placeholder="Enter new password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                            minLength={8}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3"
                            minLength={8}
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>

                    </form>
                )}

                {message && !success && (
                    <p className="text-center text-sm mt-4 text-red-600">
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}

export default ResetPassword;
