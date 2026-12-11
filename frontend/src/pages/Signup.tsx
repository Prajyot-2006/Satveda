
import { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

interface AuthResponse {
  message?: string;
}

interface ErrorResponse {
  message?: string;
}

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post<AuthResponse>(
        "https://satveda.onrender.com/api/auth/signup",
        {
          name,
          email,
          password,
        },
        {
          withCredentials: true,
        }
      );

      setMessage(response.data.message || "Signup successful!");

      navigate("/login");
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Signup failed."
          : "Signup failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#f5f5f5] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white px-7 py-10 shadow-sm sm:px-12 sm:py-12">

        {/* Heading */}
        <div className="mb-9 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-orange-600">
            Get Started
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-black sm:text-5xl">
            Satveda
          </h1>

          <h2 className="mt-3 text-2xl font-bold uppercase tracking-wide text-gray-900">
            Create Your Account
          </h2>

          <p className="mt-3 text-base text-gray-500">
            Start tracking your fitness and nutrition journey.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSignup} className="space-y-6">

          <div>
            <label className="mb-2 block text-base font-semibold text-gray-800">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setName(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-base font-semibold text-gray-800">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setEmail(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-base font-semibold text-gray-800">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setPassword(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-base font-semibold text-gray-800">
              Confirm Password
            </label>

            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setConfirmPassword(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-4 text-base text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-orange-600 px-6 py-4 text-lg font-bold uppercase tracking-wide text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p className="mt-5 text-center text-base text-red-600">
            {message}
          </p>
        )}

        {/* Login Link */}
        <p className="mt-8 border-t border-gray-200 pt-6 text-center text-base text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
