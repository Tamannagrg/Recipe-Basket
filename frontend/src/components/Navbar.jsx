import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import logo from "../assets/logo.png";

export default function Navbar({ user, setUser }) {
  const [showDropdown, setShowDropdown] = useState(false);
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

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setShowDropdown(false);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 w-full bg-white flex justify-between items-center px-[60px] h-20 border-b border-gray-200 z-50">

      {/* Logo */}
      <div className="cursor-pointer" onClick={() => navigate("/")}>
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

      {/* Right Side Icons */}
      <div className="flex items-center gap-6">

        {/* Cart */}
        <div
          className="cursor-pointer text-xl hover:text-orange-500"
          onClick={() => navigate("/cart")}
        >
          <FaShoppingCart />
        </div>

        {/* User */}
        <div className="relative">
          <div
            className="cursor-pointer text-xl hover:text-orange-500 flex items-center gap-2"
            onClick={() => {
              if (!user) {
                navigate("/login"); // 🔥 THIS is what you wanted
              } else {
                setShowDropdown(!showDropdown);
              }
            }}
          >
            <FaUser />
            {user && (
              <span className="text-sm font-delius">{user.name}</span>
            )}
          </div>

          {/* Dropdown only if logged in */}
          {showDropdown && user && (
            <div className="absolute right-0 font-delius mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col">
              <button
                onClick={() => {
                  navigate("/profile");
                  setShowDropdown(false);
                }}
                className="px-4 py-2 hover:bg-orange-100 text-left"
              >
                My Profile
              </button>

              <button
                onClick={() => {
                  navigate("/orders");
                  setShowDropdown(false);
                }}
                className="px-4 py-2 hover:bg-orange-100 text-left"
              >
                My Orders
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 hover:bg-orange-100 text-left"
              >
                Logout
              </button>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}