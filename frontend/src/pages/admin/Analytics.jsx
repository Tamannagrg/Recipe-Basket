import React from "react";
import Sidebar from "./Sidebar";

export default function Analytics() {
  return (
    <div className="flex h-screen bg-yellow-45">
      <Sidebar />
      <div className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-4">Analytics</h1>

        <div className="bg-white p-4 shadow rounded">
          <p>Charts and statistics will be displayed here.</p>
        </div>
      </div>
    </div>
  );
}