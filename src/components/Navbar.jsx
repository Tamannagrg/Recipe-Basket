import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const [dropdown, setDropdown] = useState(false);

  return (
    <nav className="navbar">
      <div className="logo">
        🍳 <span>RecipeCart</span>
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/recipes">Recipes</Link>
        <div className="dropdown">
          <span>Categories ▾</span>
        </div>
        <Link to="/about">About Us</Link>
      </div>

      <div className="nav-right">
        <Link to="/cart">🛒</Link>

        <div
          className="profile"
          onClick={() => setDropdown(!dropdown)}
        >
          👤 {user ? user.name : ""}
          {dropdown && (
            <div className="dropdown-menu">
              {!user && (
                <div onClick={() => login("Tamanna")}>Login</div>
              )}
              {user && (
                <>
                  <div>My Profile</div>
                  <div>My Orders</div>
                  <div onClick={logout}>Logout</div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}