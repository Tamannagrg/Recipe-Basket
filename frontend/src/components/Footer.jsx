import { Link } from "react-router-dom";
import logo from "/src/assets/logo.png";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-orange-100 text-gray-800 mt-16 border-t">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-4 gap-10">

        {/* LOGO + DESCRIPTION */}
        <div>
          <img src={logo} alt="Recipe Basket Logo" className="h-12 mb-4" />
          <p className="text-gray-500 text-sm mb-6">
            Recipe Basket helps you discover recipes and get ingredients delivered
            easily at your doorstep.
          </p>

          {/* SOCIAL ICONS */}
          <div className="flex gap-4">
            <div className="p-3 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white rounded-full transition">
              <FaFacebookF />
            </div>
            <div className="p-3 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white rounded-full transition">
              <FaTwitter />
            </div>
            <div className="p-3 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white rounded-full transition">
              <FaInstagram />
            </div>
            <div className="p-3 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white rounded-full transition">
              <FaYoutube />
            </div>
          </div>
        </div>

        {/* COMPANY */}
        <div>
          <h3 className="font-semibold mb-4 text-gray-900">Company</h3>
          <div className="flex flex-col gap-2 text-sm text-orange-500 hover:text-orange-600">
            <Link to="/about" className="hover:underline">About Us</Link>
            <Link to="/careers" className="hover:underline">Careers</Link>
            <Link to="/values" className="hover:underline">Our Values</Link>
          </div>
        </div>

        {/* SUPPORT */}
        <div>
          <h3 className="font-semibold mb-4 text-gray-900">Support</h3>
          <div className="flex flex-col gap-2 text-sm text-orange-500 hover:text-orange-600">
            <Link to="/contact" className="hover:underline">Contact Us</Link>
            <Link to="/help" className="hover:underline">Help Center</Link>
            <Link to="/faq" className="hover:underline">FAQs</Link>
          </div>
        </div>

        {/* LEGAL */}
        <div>
          <h3 className="font-semibold mb-4">Legal</h3>
          <div className="flex flex-col gap-2 text-sm text-orange-500 hover:text-orange-600">
            <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:underline">Terms of Service</Link>
            <Link to="/accessibility" className="hover:underline">Accessibility</Link>
          </div>
        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-gray-200 text-center py-4 text-gray-500 text-sm">
        © {new Date().getFullYear()} Recipe Basket. All rights reserved.
      </div>
    </footer>
  );
}