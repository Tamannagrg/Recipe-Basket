import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Settings({ setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8000/api/auth/logout");
    } catch (err) {
      // ignore
    }
    setUser(null);
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-yellow-45">
      <Sidebar />

      <div className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-4">Admin Settings</h1>

        <div className="bg-white p-6 shadow rounded-xl max-w-xl">
          <p className="mb-6 text-gray-700">
            Admin profile and system settings.
          </p>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}