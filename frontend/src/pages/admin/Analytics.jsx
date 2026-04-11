import React from "react";
import Sidebar from "./Sidebar";

export default function Analytics() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-4">Analytics</h1>

        <div className="bg-white p-4 shadow rounded">
          <p>Charts and statistics will be displayed here.</p>
        </div>
      </div>
    </div>
  );
}