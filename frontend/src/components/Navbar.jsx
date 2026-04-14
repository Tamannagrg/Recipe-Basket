import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaShoppingCart, FaUser } from "react-icons/fa";
import logo from "../assets/logo.png";
import axios from "axios";

import { countGuestCartItems } from "../utils/guestCart";

export default function Navbar({ user, setUser, cartRefreshTrigger }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const location = useLocation();
  const from = location.state?.from || "/";

  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    try {
      if (!user) {
        setCartCount(countGuestCartItems());
        return;
      }
  
      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id: user.user_id,
      });
  
      const cart_id = cartRes.data.cart_id;
      const res = await axios.get(`http://localhost:8000/api/cart/${cart_id}`);
  
      const count = res.data.items.filter(
        (item) => item.is_active && item.quantity > 0
      ).length;
  
      setCartCount(count);
    } catch (err) {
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

  const [cancelNotifications, setCancelNotifications] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [markingSeen, setMarkingSeen] = useState(false);

  const fetchCancelNotifications = async () => {
    if (!user?.user_id) return;
  
    try {
      const res = await axios.get(
        `http://localhost:8000/api/orders/user/${user.user_id}/cancel-notifications`
      );
  
      const notifications = res.data || [];
      setCancelNotifications(notifications);
  
      if (notifications.length > 0) {
        setShowCancelModal(true);
      }
    } catch (err) {
      console.error("Error fetching cancel notifications:", err);
    }
  };

  useEffect(() => {
    if (user?.user_id) {
      fetchCancelNotifications();
    }
  }, [user]);

  const markCancelNotificationsSeen = async () => {
    if (!user?.user_id || cancelNotifications.length === 0) return;
  
    try {
      setMarkingSeen(true);
  
      await axios.put(
        "http://localhost:8000/api/orders/mark-cancel-notifications-seen",
        {
          user_id: user.user_id,
          order_ids: cancelNotifications.map((order) => order.order_id),
        }
      );
    } catch (err) {
      console.error("Error marking cancel notifications as seen:", err);
    } finally {
      setMarkingSeen(false);
    }
  };

  const handleCancelModalOk = async () => {
    await markCancelNotificationsSeen();
    setShowCancelModal(false);
    setCancelNotifications([]);
  };

  const handleCancelModalViewDetails = async () => {
    const orderIds = cancelNotifications.map((order) => order.order_id);
    const firstOrderId = orderIds[0] || null;
  
    await markCancelNotificationsSeen();
  
    setShowCancelModal(false);
  
    navigate("/orders", {
      state: {
        priorityCancelledOrderIds: orderIds,
        autoExpandOrderId: firstOrderId,
      },
    });
  
    setCancelNotifications([]);
  };
  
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
    <>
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
                navigate("/login", { state: { from: window.location.pathname } });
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

    {showCancelModal && cancelNotifications.length > 0 && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] px-4">
        <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-bold text-red-600 mb-3">
            {cancelNotifications.length === 1 ? "Order Cancelled" : "Order Updates"}
          </h2>
    
          {cancelNotifications.length === 1 ? (
            <div className="text-gray-700 space-y-2">
              <p>
                Your order{" "}
                <span className="font-semibold">
                  #{`ORD-${cancelNotifications[0].order_id
                    .toString()
                    .padStart(5, "0")}`}
                </span>{" "}
                has been cancelled.
              </p>
              <p>
                <span className="font-medium">Reason:</span>{" "}
                {cancelNotifications[0].cancel_reason || "No reason provided"}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-gray-700 mb-3">
                The following orders have been cancelled:
              </p>
    
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cancelNotifications.map((order) => (
                  <div
                    key={order.order_id}
                    className="border border-red-100 bg-red-50 rounded-xl p-3"
                  >
                    <p className="font-semibold text-red-700">
                      #{`ORD-${order.order_id.toString().padStart(5, "0")}`}
                    </p>
                    <p className="text-sm text-red-600 mt-1">
                      Reason: {order.cancel_reason || "No reason provided"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
    
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={handleCancelModalOk}
              disabled={markingSeen}
              className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              {markingSeen ? "Please wait..." : "OK"}
            </button>
    
            <button
              onClick={handleCancelModalViewDetails}
              disabled={markingSeen}
              className="px-4 py-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600"
            >
              {markingSeen ? "Please wait..." : "View Details"}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}