import React, {useState} from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "/src/assets/logo.png";

export default function Sidebar() {
    const [width, setWidth] = useState(256);
    
  return (
    <div className="w-64 bg-white shadow-md">
    <div className="p-6 text-xl font-bold text-purple-600">
    <img 
    src={logo} 
    alt="Recipe Basket Logo" 
    className="h-12 object-contain"
    />
    </div>

    <nav className="mt-6">
    <ul className="space-y-2">

        <li>
        <Link 
            to="/admin/dashboard" 
            className="block px-6 py-2 bg-orange-200 font-semibold"
        >
            Dashboard
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/users" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Users
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/recipes" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Recipes
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/ingredients" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Ingredients
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/orders" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Orders
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/inventory" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Inventory
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/payments" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Payments
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/analytics" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Analytics
        </Link>
        </li>

        <li>
        <Link 
            to="/admin/settings" 
            className="block px-6 py-2 hover:bg-orange-100"
        >
            Settings
        </Link>
        </li>

    </ul>
    </nav>
    </div>
  );
}