
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:5000";

function Profile() {
    const [profile, setProfile] = useState(null);
    const [name, setName] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await axios.get(`${API}/api/profile`, {
                withCredentials: true,
            });

            setProfile(response.data);
            setName(response.data.name);
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to load profile.");
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.put(
                `${API}/api/profile`,
                { name },
                { withCredentials: true }
            );

            setProfile(response.data);
            setName(response.data.name);
            setMessage(response.data.message || "Profile updated successfully.");
        } catch (error) {
            setMessage(error.response?.data?.message || "Profile update failed.");
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.put(
                `${API}/api/auth/change-password`,
                { currentPassword, newPassword },
                { withCredentials: true }
            );

            setPasswordMessage(response.data.message);
            setCurrentPassword("");
            setNewPassword("");
        } catch (error) {
            setPasswordMessage(
                error.response?.data?.message || "Password change failed."
            );
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading profile...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-3xl mx-auto space-y-8">

                <h1 className="text-3xl font-bold text-green-700">
                    Profile & Settings
                </h1>

                {!profile ? (
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                        <p>{message || "Please log in to view your profile."}</p>
                        <Link to="/login" className="text-green-700 underline">
                            Go to Login
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Profile Information */}
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h2 className="text-xl font-semibold mb-5">
                                Profile Information
                            </h2>

                            <p className="text-gray-600 mb-2">
                                Email: {profile.email}
                            </p>

                            <p className="text-gray-600 mb-5">
                                Account: {profile.isPremium ? "Premium" : "Free"}
                            </p>

                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                <div>
                                    <label className="block mb-2">Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full border rounded-lg px-4 py-3"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="bg-green-700 text-white px-5 py-3 rounded-lg hover:bg-green-800"
                                >
                                    Update Profile
                                </button>
                            </form>

                            {message && (
                                <p className="mt-4 text-sm text-gray-700">{message}</p>
                            )}
                        </div>

                        {/* Change Password */}
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h2 className="text-xl font-semibold mb-5">
                                Change Password
                            </h2>

                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <input
                                    type="password"
                                    placeholder="Current password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full border rounded-lg px-4 py-3"
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder="New password (minimum 8 characters)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full border rounded-lg px-4 py-3"
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="submit"
                                    className="bg-green-700 text-white px-5 py-3 rounded-lg hover:bg-green-800"
                                >
                                    Change Password
                                </button>
                            </form>

                            {passwordMessage && (
                                <p className="mt-4 text-sm text-gray-700">
                                    {passwordMessage}
                                </p>
                            )}
                        </div>
                    </>
                )}

            </div>
        </div>
    );
}

export default Profile;
