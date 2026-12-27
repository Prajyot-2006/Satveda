
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dumbbell, Menu, X } from "lucide-react";
import axios from "axios";

function Navbar() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        await axios.get("https://satveda.onrender.com/api/auth/me", {
          withCredentials: true,
        });

        setIsLoggedIn(true);
      } catch {
        setIsLoggedIn(false);
      }
    };

    checkLogin();

    window.addEventListener("auth-change", checkLogin);

    return () => {
      window.removeEventListener("auth-change", checkLogin);
    };
  }, []);

  const handleLogout = async (): Promise<void> => {
    try {
      await axios.post(
        "https://satveda.onrender.com/api/auth/logout",
        {},
        { withCredentials: true }
      );

      setIsLoggedIn(false);
      setMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  const linkClass =
    "!text-xl font-medium uppercase tracking-wide text-gray-300 transition-colors duration-200 hover:text-red-500";

  const navStyle = {
    fontFamily: "'Oswald', 'Arial Narrow', sans-serif",
  };

  return (
    <nav
      className="sticky top-0 z-50 w-full border-b border-white/10 bg-black text-white"
      style={navStyle}
    >
      <div className="mx-auto flex min-h-28 w-full max-w-[1400px] items-center justify-between px-6 py-5 sm:px-8 lg:px-10">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center -translate-x-24 "
        >
          <img
            src="/images/satveda-logo.png"
            alt="Satveda"
            className="h-24 w-auto max-w-none object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div
          className="ml-auto hidden items-center gap-8 lg:flex lg:translate-x-18 "
          style={{ fontSize: "19x" }}
        >
          {isLoggedIn ? (
            <>
              <Link to="/" className={`${linkClass} !text-orange-600`}>
                Home
              </Link>

              <Link to="/dashboard" className={linkClass}>Dashboard</Link>
              <Link to="/workouts" className={linkClass}>Workouts</Link>
              <Link to="/nutrition" className={linkClass}>Nutrition</Link>

              <Link to="/weight-tracking" className={linkClass}>
                Weight Tracking
              </Link>

              <Link to="/ai-coach" className={linkClass}>AI Coach</Link>

              {/* Account Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="bg-orange-600 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-orange-700"
                >
                  Account ▼
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-40 border border-white/10 bg-[#111111] shadow-lg">
                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="block px-4 py-3 text-sm font-bold uppercase tracking-wide text-orange-500 hover:bg-white/10"
                    >
                      Profile
                    </Link>

                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        handleLogout();
                      }}
                      className="block w-full px-4 py-3 text-left text-sm font-bold uppercase text-orange-500 hover:bg-white/10"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/#features" className={linkClass}>Features</Link>
              <Link to="/contact" className={linkClass}>Contact</Link>
              <Link to="/login" className={linkClass}>Log in</Link>

              <Link
                to="/signup"
                className="bg-red-600 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-red-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-white transition-colors hover:text-red-500 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="flex flex-col gap-5 border-t border-white/10 bg-[#080808] px-7 py-6 lg:hidden">
          {isLoggedIn ? (
            <>
              <Link to="/" onClick={closeMenu} className={linkClass}>Home</Link>
              <Link to="/dashboard" onClick={closeMenu} className={linkClass}>Dashboard</Link>
              <Link to="/workouts" onClick={closeMenu} className={linkClass}>Workouts</Link>
              <Link to="/nutrition" onClick={closeMenu} className={linkClass}>Nutrition</Link>
              <Link to="/weight-tracking" onClick={closeMenu} className={linkClass}>Weight Tracking</Link>
              <Link to="/ai-coach" onClick={closeMenu} className={linkClass}>AI Coach</Link>

              {/* Mobile Account Options */}
              <Link
                to="/profile"
                onClick={closeMenu}
                className="w-full bg-orange-600 px-5 py-3 text-left text-base font-bold uppercase tracking-wide text-white transition hover:bg-orange-700"
              >
                PROFILE
              </Link>

              <button
                onClick={handleLogout}
                className="w-full bg-orange-600 px-5 py-3 text-left text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/#features" onClick={closeMenu} className={linkClass}>Features</Link>
              <Link to="/contact" onClick={closeMenu} className={linkClass}>Contact</Link>
              <Link to="/login" onClick={closeMenu} className={linkClass}>Log in</Link>

              <Link
                to="/signup"
                onClick={closeMenu}
                className="bg-red-600 px-5 py-3 text-center text-sm font-bold uppercase tracking-wide text-white transition hover:bg-red-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
