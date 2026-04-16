import { useState } from "react";
import Sidebar from "./Sidebar";

export default function AdminPassword({ setUser }) {
  const [form, setForm] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 p-8">
        <h1 className="text-2xl font-semibold mb-6">Change Password</h1>

        <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <input
            type="password"
            placeholder="Current Password"
            className="w-full border p-2 rounded"
          />

          <input
            type="password"
            placeholder="New Password"
            className="w-full border p-2 rounded"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full border p-2 rounded"
          />

          <div className="flex gap-3">
            <button className="px-4 py-2 bg-orange-500 text-white rounded">
              Save
            </button>
            <button className="px-4 py-2 bg-gray-300 rounded">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}