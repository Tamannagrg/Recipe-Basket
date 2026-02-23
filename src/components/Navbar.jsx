import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import logo from "../assets/logo.png";

export default function Navbar({ user, setUser }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false); 
  const [authMode, setAuthMode] = useState("login");
  const [formData, setFormData] = useState({ email: "", password: "", name: "" });

  const navigate = useNavigate();
  const categories = [
    "Most Popular",
    "Pasta",
    "Noodles",
    "Veggie",
    "Meat Lovers",
    "Sweet",
    "Healthy",
    "Seafood",
  ];

  const handleLogin = () => {
    setUser({ name: formData.name || "User" });
    setShowAuthModal(false);
    setShowDropdown(false);
    setFormData({ email: "", password: "", name: "" });
    navigate("/");
  };

  const handleRegister = () => {
    setUser({ name: formData.name || "User" });
    setShowAuthModal(false);
    setShowDropdown(false);
    setFormData({ email: "", password: "", name: "" });
    navigate("/");
  };

  const handleLogout = () => {
    setUser(null);
    setShowDropdown(false);
    navigate("/"); // Back to home
  };
  
  return (
    <>
    <nav className="sticky top-0 w-full bg-white flex justify-between items-center px-[60px] h-20 border-b border-gray-200 z-50">
      
      {/* Logo */}
      <div className="cursor-pointer">
        <img
          src={logo}
          alt="RecipeCart Logo"
          className="h-10 w-auto object-contain"
        />
      </div>

      {/* Nav Links */}
      <div className="flex gap-[30px] items-center text-xl font-delius">
        <Link to="/" className="text-gray-800 no-underline hover:font-semibold">Home</Link>
        <Link to="/recipes" className="text-gray-800 no-underline hover:font-semibold">Recipes</Link>
        
      {/* Categories Dropdown */}
      <div className="relative group">
        <span className="cursor-pointer">Categories ▾</span>

        <div className="absolute text-base left-0 top-full w-48 bg-white border border-gray-200 rounded-lg shadow-lg hidden group-hover:block z-50">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              className="px-4 py-2 hover:bg-orange-100 cursor-pointer"
              onClick={() => navigate(`/recipes?category=${cat}`)}
            >
              {cat}
            </div>
          ))}
        </div>
      </div>

        <Link to="/about" className="text-gray-800 no-underline hover:font-semibold">About Us</Link>
      </div>

      <div className="flex items-center gap-6">

      {/* Cart Icon */}
      <div 
        className="relative cursor-pointer text-xl hover:text-orange-500"
        onClick={() => navigate("/cart")} // Redirect to cart page
      >
        <FaShoppingCart />
      </div>

      {/* Person Icon */}
      <div className="relative">
        <div
          className="cursor-pointer text-xl hover:text-orange-500 flex items-center gap-2"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <FaUser />
          <span className="text-sm font-delius">{user ? user.name : ""}</span>
        </div>

        {/* Person Dropdown */}
        {showDropdown && !user && (
            <div className="absolute right-0 w-35 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col gap-2">
              <button
                onClick={() => {
                  setAuthMode("login");
                  setShowAuthModal(true);
                }}
                className="px-4 py-2 bg-white text-base rounded hover:bg-orange-100"
              >
                Login
              </button>
            </div>
          )}

          {showDropdown && user && (
            <div className="absolute right-0 font-delius mt-2 w-35 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col gap-2">
              <button
                onClick={() => {
                  navigate("/profile");
                  setShowDropdown(false);
                }}
                className="px-4 py-2 hover:bg-orange-100 rounded text-left"
              >
                My Profile
              </button>
              <button
                onClick={() => {
                  navigate("/orders");
                  setShowDropdown(false);
                }}
                className="px-4 py-2 hover:bg-orange-100 rounded text-left"
              >
                My Orders
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 hover:bg-orange-100 rounded text-left"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>

    {/* Auth Modal */}
    {showAuthModal && (
      <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-8 w-96">
          {authMode === "login" && (
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold text-center">Login</h2>
              <input
                type="text"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="border px-3 py-2 rounded"
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="border px-3 py-2 rounded"
              />
              <button
                onClick={handleLogin}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Login
              </button>
              <p className="text-center text-sm text-gray-600">
                Don't have an account?{" "}
                <button
                  onClick={() => setAuthMode("register")}
                  className="text-orange-500 hover:underline"
                >
                  Register
                </button>
              </p>
            </div>
          )}

          {authMode === "register" && (
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold text-center">Register</h2>
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="border px-3 py-2 rounded"
              />
              <input
                  type="text"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="border px-3 py-2 rounded"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="border px-3 py-2 rounded"
                />
                <button
                  onClick={handleRegister}
                  className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Register
                </button>
                <p className="text-center text-sm text-gray-600">
                  Already have an account?{" "}
                  <button
                    onClick={() => setAuthMode("login")}
                    className="text-orange-500 hover:underline"
                  >
                    Log in
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
