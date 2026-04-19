import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "/src/assets/logo.png";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

export default function Sidebar({ setUser }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [openSettings, setOpenSettings] = useState(
    location.pathname.startsWith("/admin/settings")
  );

  const [openReports, setOpenReports] = useState(
    location.pathname.startsWith("/admin/reports")
  );

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Users", path: "/admin/users" },
    { name: "Recipes", path: "/admin/recipes" },
    { name: "Products", path: "/admin/products" },
    { name: "Orders", path: "/admin/orders" },
    { name: "Inventory", path: "/admin/inventory" },
    { name: "Purchases", path: "/admin/purchases" },
    { name: "Suppliers", path: "/admin/suppliers" },
    { name: "Support Requests", path: "/admin/contact-messages" },
  ];

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://localhost:8000/api/auth/logout",
        {},
        { withCredentials: true }
      );

      if (setUser) {
        setUser(null);
      }

      localStorage.removeItem("user");
      sessionStorage.removeItem("user");

      navigate("/", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="fixed left-0 top-0 w-64 h-screen bg-white shadow-md border-r border-slate-200 z-40">
      {/* LOGO */}
      <div className="p-6">
        <img
          src={logo}
          alt="Recipe Basket Logo"
          className="h-12 object-contain"
        />
      </div>

      <nav className="mt-4">
        <ul className="space-y-2 px-3">
          {/* NORMAL MENU */}
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`block px-4 py-2 rounded-lg font-medium transition ${
                    isActive
                      ? "bg-orange-200 text-orange-900"
                      : "text-gray-700 hover:bg-orange-100"
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}

          {/* REPORTS DROPDOWN */}
          <li>
            <div
              onClick={() => setOpenReports(!openReports)}
              className={`flex justify-between items-center px-4 py-2 rounded-lg font-medium cursor-pointer transition ${
                location.pathname.startsWith("/admin/reports")
                  ? "bg-orange-50 text-orange-900"
                  : "text-gray-700 hover:bg-orange-100"
              }`}
            >
              <span>Reports</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenReports(!openReports);
                }}
                className="cursor-pointer text-sm"
              >
                {openReports ? <FaChevronUp size={13} /> : <FaChevronDown size={13} />}
              </span>
            </div>

            <div
              className={`ml-4 overflow-hidden transition-all duration-300 ${
                openReports ? "max-h-40" : "max-h-0"
              }`}
            >
              <Link
                to="/admin/reports/sales"
                className={`block px-4 py-2 text-sm rounded-lg ${
                  location.pathname === "/admin/reports/sales"
                    ? "bg-orange-200 text-orange-900"
                    : "hover:bg-orange-100 text-gray-700"
                }`}
              >
                Sales Report
              </Link>

              <Link
                to="/admin/reports/purchase"
                className={`block px-4 py-2 text-sm rounded-lg ${
                  location.pathname === "/admin/reports/purchase"
                    ? "bg-orange-200 text-orange-900"
                    : "hover:bg-orange-100 text-gray-700"
                }`}
              >
                Purchase Report
              </Link>
            </div>
          </li>

          {/* SETTINGS DROPDOWN */}
          <li>
            <div
              onClick={() => setOpenSettings(!openSettings)}
              className={`flex justify-between items-center px-4 py-2 rounded-lg font-medium cursor-pointer transition ${
                location.pathname.startsWith("/admin/settings")
                  ? "bg-orange-50 text-orange-900"
                  : "text-gray-700 hover:bg-orange-100"
              }`}
            >
              <span>Settings</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenSettings(!openSettings);
                }}
                className="cursor-pointer text-sm"
              >
                {openSettings ? <FaChevronUp size={13} /> : <FaChevronDown size={13} />}
              </span>
            </div>

            <div
              className={`ml-4 overflow-hidden transition-all duration-300 ${
                openSettings ? "max-h-40" : "max-h-0"
              }`}
            >
              <Link
                to="/admin/settings/account"
                className={`block px-4 py-2 text-sm rounded-lg ${
                  location.pathname === "/admin/settings/account"
                    ? "bg-orange-200 text-orange-900"
                    : "hover:bg-orange-100 text-gray-700"
                }`}
              >
                Account
              </Link>

              <Link
                to="/admin/settings/password"
                className={`block px-4 py-2 text-sm rounded-lg ${
                  location.pathname === "/admin/settings/password"
                    ? "bg-orange-200 text-orange-900"
                    : "hover:bg-orange-100 text-gray-700"
                }`}
              >
                Password
              </Link>

              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-sm rounded-lg hover:bg-orange-100 text-gray-700"
              >
                Logout
              </button>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  );
}