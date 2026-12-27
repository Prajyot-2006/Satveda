
import { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

interface AuthResponse {
  message?: string;
}

interface ErrorResponse {
  message?: string;
}

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post<AuthResponse>(
        "https://satveda.onrender.com/api/auth/login",
        { email, password },
        { withCredentials: true }
      );

      setMessage(response.data.message || "Login successful!");

      window.dispatchEvent(new Event("auth-change"));

      navigate("/");
    } catch (error: unknown) {
      setMessage(
        axios.isAxiosError<ErrorResponse>(error)
          ? error.response?.data?.message || "Login failed."
          : "Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f5f5f5] px-5 py-10 sm:px-8">

      <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white p-8 shadow-md sm:p-12">

        {/* Heading */}
        <div className="mb-9 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-orange-600">
            Welcome to
          </p>

          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-black sm:text-5xl">
            Satveda
          </h1>

          <div className="mx-auto mt-3 h-1 w-16 bg-orange-600" />

          <h2 className="mt-5 text-2xl font-extrabold uppercase tracking-wide text-black sm:text-3xl">
            Welcome Back
          </h2>

          <p className="mt-2 text-base text-gray-500">
            Login to continue your fitness journey.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">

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
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-4 text-base text-black outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-base font-semibold text-gray-800">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setPassword(e.target.value)
              }
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-4 text-base text-black outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              required
            />

            <div className="mt-3 text-right">
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-orange-600 transition hover:text-orange-700 hover:underline sm:text-base"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition duration-200 hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-lg"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Message */}
        {message && (
          <p className="mt-5 text-center text-sm font-medium text-red-600">
            {message}
          </p>
        )}

        {/* Signup Link */}
        <div className="mt-8 border-t border-gray-200 pt-6 text-center">
          <p className="text-base text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;
