
function Signup() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">

      <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-sm">

        <h1 className="text-3xl font-bold text-green-700 text-center mb-2">
          Satveda
        </h1>

        <h2 className="text-xl font-semibold text-gray-900 text-center mb-6">
          Create Your Account
        </h2>

        <form className="space-y-5">

          <div>
            <label className="block text-gray-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Confirm Password
            </label>

            <input
              type="password"
              placeholder="Confirm your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800"
          >
            Sign Up
          </button>

        </form>

        <p className="text-center text-gray-600 mt-6">
          Already have an account? Login
        </p>

      </div>

    </div>
  );
}

export default Signup;
