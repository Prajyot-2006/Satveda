
function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="max-w-7xl mx-auto px-6 text-center">

        <h2 className="text-2xl font-bold text-green-400 mb-3">
          Satveda
        </h2>

        <p className="text-gray-400 mb-4">
          Your journey towards a healthier lifestyle starts here.
        </p>

        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} Satveda. All rights reserved.
        </p>

      </div>
    </footer>
  );
}

export default Footer;
