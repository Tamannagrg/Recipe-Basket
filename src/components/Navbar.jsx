import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const [dropdown, setDropdown] = useState(false);

  return (
    <nav className="sticky top-0 w-full bg-white flex justify-between items-center px-[60px] h-20 border-b border-gray-200 z-50">
      
      {/* Logo */}
      <div className="text-[22px] font-bold text-orange-500">
        🍳 <span>RecipeCart</span>
      </div>

      {/* Nav Links */}
      <div className="flex gap-[30px]">
        <Link to="/" className="text-gray-800 no-underline">Home</Link>
        <Link to="/recipes" className="text-gray-800 no-underline">Recipes</Link>
        <div>
          <span className="text-gray-800 cursor-pointer">Categories ▾</span>
        </div>
        <Link to="/about" className="text-gray-800 no-underline">About Us</Link>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-[20px]">
        <Link to="/cart">🛒</Link>

        <div
          className="cursor-pointer relative"
          onClick={() => setDropdown(!dropdown)}
        >
          👤 {user ? user.name : ""}

          {dropdown && (
            <div className="absolute top-[35px] right-0 bg-white border border-gray-200 p-3 flex flex-col gap-2 w-[140px] shadow-md">
              
              {!user && (
                <div onClick={() => login("Tamanna")} className="cursor-pointer hover:text-orange-500">
                  Login
                </div>
              )}

              {user && (
                <>
                  <div className="cursor-pointer hover:text-orange-500">My Profile</div>
                  <div className="cursor-pointer hover:text-orange-500">My Orders</div>
                  <div onClick={logout} className="cursor-pointer hover:text-orange-500">
                    Logout
                  </div>
                </>
              )}

            </div>
          )}
        </div>
      </div>
    </nav>
  );
}