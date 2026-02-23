import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { FaShoppingCart, FaUser } from "react-icons/fa";

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const [categoryDropdown, setCategoryDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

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

  return (
    <nav className="sticky top-0 w-full bg-white flex justify-between items-center px-[60px] h-20 border-b border-gray-200 z-50">
      
      {/* Logo */}
      <div className="text-[22px] font-bold text-orange-500">
        🍳 <span>RecipeCart</span>
      </div>

      {/* Nav Links */}
      <div className="flex gap-[30px] items-center">
        <Link to="/" className="text-gray-800 no-underline hover:font-semibold">Home</Link>
        <Link to="/recipes" className="text-gray-800 no-underline hover:font-semibold">Recipes</Link>
        
      {/* Categories Dropdown */}
      <div className="relative group">
        <span className="cursor-pointer">Categories ▾</span>

        <div className="absolute left-0 top-full w-48 bg-white border border-gray-200 rounded-lg shadow-lg hidden group-hover:block z-50">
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
      <div className="cursor-pointer text-xl hover:text-orange-500">
        <FaShoppingCart />
      </div>

      {/* Person Dropdown */}
      <div className="relative group">
        <div className="cursor-pointer text-xl hover:text-orange-500 flex items-center gap-2">
          <FaUser />
          <span className="text-sm font-medium">
            {user ? user.name : ""}
          </span>
        </div>

        {/* Dropdown */}
        <div className="absolute right-0 top-full w-44 bg-white border border-gray-200 rounded-lg shadow-lg hidden group-hover:block z-50">
          {!user && (
            <div
              onClick={() => login("Tamanna")}
              className="px-4 py-2 hover:bg-orange-100 cursor-pointer"
            >
              Login
            </div>
          )}

          {user && (
            <>
              <div className="px-4 py-2 hover:bg-orange-100 cursor-pointer">
                My Profile
              </div>
              <div className="px-4 py-2 hover:bg-orange-100 cursor-pointer">
                My Orders
              </div>
              <div
                onClick={logout}
                className="px-4 py-2 hover:bg-orange-100 cursor-pointer"
              >
                Logout
              </div>
            </>
          )}
        </div>
      </div>
    </div>
    {/* Profile Dropdown */}
    {/* <div className="relative group">
      <span className="cursor-pointer">👤 {user ? user.name : ""}</span>

      <div className="absolute right-0 mt-2 hidden w-48 bg-white border border-gray-200 rounded-lg shadow-lg group-hover:block z-50">
        {!user && <div onClick={() => login("Tamanna")} className="px-4 py-2 hover:bg-orange-100 cursor-pointer">Login</div>}
        {user && (
          <>
            <div className="px-4 py-2 hover:bg-orange-100 cursor-pointer">My Profile</div>
            <div className="px-4 py-2 hover:bg-orange-100 cursor-pointer">My Orders</div>
            <div onClick={logout} className="px-4 py-2 hover:bg-orange-100 cursor-pointer">Logout</div>
          </>
        )}
      </div>
    </div> */}
    </nav>
  );
}