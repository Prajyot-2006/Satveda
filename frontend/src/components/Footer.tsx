
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#09090d] text-gray-400">
      <div className="absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-orange-500/10 blur-[100px]" />
      <div className="absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-orange-600/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex w-fit items-center">
            <img
              src="/images/satveda-logo.png"
              alt="Satveda"
              className="h-14 w-auto object-contain mix-blend-screen"
            />
          </Link>

          <nav className="flex flex-wrap items-center gap-x-8 gap-y-5 text-base font-medium sm:text-lg">
            <Link to="/#features" className="transition hover:text-orange-500">
              Features
            </Link>

            <Link to="/premium" className="transition hover:text-orange-500">
              Pricing
            </Link>

            <Link to="/contact" className="transition hover:text-orange-500">
              Contact
            </Link>

            <Link to="/login" className="transition hover:text-orange-500">
              Log in
            </Link>

            <Link to="/signup" className="transition hover:text-orange-500">
              Sign up
            </Link>

            <Link to="/privacy" className="transition hover:text-orange-500">
              Privacy Policy
            </Link>
          </nav>
        </div>

        <div className="mt-12 border-t border-white/10 pt-7 text-center text-sm text-gray-500 sm:text-base">
          © {new Date().getFullYear()} Satveda. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
