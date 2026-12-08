
function Navbar() {
  return (
    <nav className="w-full bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <h1 className="text-2xl font-bold text-green-700">
          Satveda
        </h1>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-gray-600">
          <a href="#" className="hover:text-green-700">Home</a>
          <a href="#" className="hover:text-green-700">Features</a>
          <a href="#" className="hover:text-green-700">About</a>
        </div>

        {/* Login Button */}
        <button className="bg-green-700 text-white px-5 py-2 rounded-lg hover:bg-green-800">
          Get Started
        </button>

      </div>
    </nav>
  );
}

export default Navbar;
