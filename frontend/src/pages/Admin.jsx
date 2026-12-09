
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

function Admin() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            const [statsResponse, usersResponse] = await Promise.all([
                axios.get(`${API}/api/admin/stats`, {
                    withCredentials: true,
                }),
                axios.get(`${API}/api/admin/users`, {
                    withCredentials: true,
                }),
            ]);

            setStats(statsResponse.data);
            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : usersResponse.data.users || []
            );
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load admin data."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading admin dashboard...</p>;
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 text-center">
                <h1 className="text-2xl font-bold text-red-600">
                    Admin Access Error
                </h1>
                <p className="mt-3 text-gray-700">{error}</p>
            </div>
        );
    }

    const cards = [
        { label: "Total Users", value: stats.totalUsers },
        { label: "Premium Users", value: stats.premiumUsers },
        { label: "Total Workouts", value: stats.totalWorkouts },
        { label: "Total Meals", value: stats.totalMeals },
        { label: "Total Revenue", value: `₹${stats.totalRevenue}` },
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">

                <h1 className="text-3xl font-bold text-green-700 mb-8">
                    Admin Dashboard
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className="bg-white p-6 rounded-xl shadow-sm"
                        >
                            <p className="text-gray-600">{card.label}</p>
                            <h2 className="text-3xl font-bold text-green-700 mt-3">
                                {card.value}
                            </h2>
                        </div>
                    ))}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm overflow-x-auto">
                    <h2 className="text-xl font-semibold mb-5">
                        Registered Users
                    </h2>

                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">ID</th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Account</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="border-b">
                                    <td className="p-3">{user.id}</td>
                                    <td className="p-3">{user.name}</td>
                                    <td className="p-3">{user.email}</td>
                                    <td className="p-3">{user.role}</td>
                                    <td className="p-3">
                                        {user.isPremium ? "Premium" : "Free"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {users.length === 0 && (
                        <p className="text-gray-500 mt-4">No users found.</p>
                    )}
                </div>

            </div>
        </div>
    );
}

export default Admin;
