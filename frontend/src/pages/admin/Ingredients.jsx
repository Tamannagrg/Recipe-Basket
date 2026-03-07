import React from "react";
import Sidebar from "./Sidebar";

export default function Ingredients() {
  return (
    <div className="flex h-screen bg-yellow-45">
      <Sidebar />
        <div className="flex-1 p-8 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-4">Ingredients</h1>

          <button className="bg-green-600 text-white px-4 py-2 rounded mb-4">
            Add Ingredient
          </button>

          <div className="bg-white shadow p-4 rounded">
            <p>Ingredients list will be displayed here.</p>
        </div>
      </div>
    </div>
  );
}