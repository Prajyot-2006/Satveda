
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Navbar() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        await axios.get("http://localhost:5000/api/auth/me", {
          withCredentials: true,
        });
        setIsLoggedIn(true);
      } catch (error) {
        setIsLoggedIn(false);
      }
    };

    checkLogin();
  }, []);

  const handleLogout = async (): Promise<void> => {
    try {
      await axios.post(
        "http://localhost:5000/api/auth/logout",
        {},
        { withCredentials: true }
      );

      setIsLoggedIn(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="w-full bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-green-700">
          Satveda
        </Link>

        <div className="hidden md:flex items-center gap-8 text-gray-600">
          <Link to="/" className="hover:text-green-700">Home</Link>
          <Link to="/dashboard" className="hover:text-green-700">Dashboard</Link>
          <Link to="/workouts" className="hover:text-green-700">Workouts</Link>
          <Link to="/nutrition" className="hover:text-green-700">Nutrition</Link>
          <Link to="/weight-tracking">Weight Tracking</Link>
          <Link to="/ai-coach" className="hover:text-green-700">AI Coach</Link>
        </div>

        {isLoggedIn ? (
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        ) : (
          <Link
            to="/login"
            className="bg-green-700 text-white px-5 py-2 rounded-lg hover:bg-green-800"
          >
            Get Started
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
