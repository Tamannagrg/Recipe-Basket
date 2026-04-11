import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "/src/assets/logo.png";

export default function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Users", path: "/admin/users" },
    { name: "Recipes", path: "/admin/recipes" },
    { name: "Products", path: "/admin/products" },
    { name: "Orders", path: "/admin/orders" },
    { name: "Inventory", path: "/admin/inventory" },
    { name: "Purchases", path: "/admin/purchases" },
    { name: "Analytics", path: "/admin/analytics" },
    { name: "Settings", path: "/admin/settings" },
  ];

  return (
    <div className="fixed left-0 top-0 w-64 h-screen bg-white shadow-md border-r border-slate-200 z-40">
      <div className="p-6">
        <img
          src={logo}
          alt="Recipe Basket Logo"
          className="h-12 object-contain"
        />
      </div>

      <nav className="mt-4">
        <ul className="space-y-2 px-3">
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
        </ul>
      </nav>
    </div>
  );
}