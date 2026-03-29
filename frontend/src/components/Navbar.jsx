import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import logo from "../assets/logo.png";
import axios from "axios";

export default function Navbar({ user, setUser, cartRefreshTrigger }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    try {
      const user_id = user?.user_id || 1;

      // Get cart for user
      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id,
      });
      const cart_id = cartRes.data.cart_id;

      const res = await axios.get(`http://localhost:8000/api/cart/${cart_id}`);

      // Count ONLY active items
      const count = res.data.items
        .filter((item) => item.is_active && item.quantity>0).length;
      setCartCount(count);
    } catch (err) {
      // Cart might not exist yet — that's fine
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
  }, [user, cartRefreshTrigger]);

  const categories = [
    "Most Popular",
    "Pasta",
    "Noodles",
    "Vegetarian",
    "Meat Lovers",
    "Sweet",
    "Healthy",
    "Seafood",
  ];

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8000/api/auth/logout");
    } catch (err) {
      // ignore
    }
    setUser(null);
    setShowDropdown(false);
    navigate("/");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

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
        <Link
          to="/"
          className="text-gray-800 no-underline hover:font-semibold"
        >
          Home
        </Link>
        <Link
          to="/recipes"
          className="text-gray-800 no-underline hover:font-semibold"
        >
          Recipes
        </Link>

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

        <Link
          to="/about"
          className="text-gray-800 no-underline hover:font-semibold"
        >
          About Us
        </Link>
      </div>

      {/* Right Side Icons */}
      <div className="flex items-center gap-6">
        {/* Cart with badge */}
        <div
          className="cursor-pointer text-xl hover:text-orange-500 relative"
          onClick={() => navigate("/cart")}
        >
          <FaShoppingCart />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </div>

        {/* User */}
        <div className="relative" ref={dropdownRef}>
          <div
            className="cursor-pointer text-xl hover:text-orange-500 flex items-center gap-2"
            onClick={(e) => {
              e.stopPropagation();
              if (!user) {
                navigate("/login");
              } else {
                setShowDropdown((prev) => !prev);
              }
            }}
          >
            <FaUser />
            {user && (
              <span className="text-sm font-delius">{user.full_name}</span>
            )}
          </div>

          {/* Dropdown only if logged in */}
          {showDropdown && user && (
            <div className="absolute right-0 font-delius mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 flex flex-col">
              <Link
                to="/profile"
                className="px-4 py-2 hover:bg-orange-100"
                onClick={() => setShowDropdown(false)}
              >
                My Profile
              </Link>
              <Link
                to="/orders"
                className="px-4 py-2 hover:bg-orange-100"
                onClick={() => setShowDropdown(false)}
              >
                My Orders
              </Link>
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