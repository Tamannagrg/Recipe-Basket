import React from "react";
import Sidebar from "./Sidebar";

export default function Payments() {
  return (
    <div className="flex h-screen bg-yellow-45">
        <Sidebar />
        <div className="flex-1 p-8 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-4">Payments</h1>

          <div className="bg-white p-4 shadow rounded">
            <p>Payment history will appear here.</p>
          </div>
        </div>
    </div>
  );
}