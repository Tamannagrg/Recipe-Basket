import React from "react";
import Sidebar from "./Sidebar";

export default function Inventory() {
  return (
    <div className="flex h-screen bg-yellow-45">
      <Sidebar />
        <div className="flex-1 p-8 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-4">Inventory</h1>

          <div className="bg-white p-4 shadow rounded">
            <p>Ingredient stock information will appear here.</p>
          </div>
        </div>
    </div>
  );
}