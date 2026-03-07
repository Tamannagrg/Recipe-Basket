import React from "react";
import Sidebar from "./Sidebar";

export default function Orders() {
  return (
    <div className="flex h-screen bg-yellow-45">
        <Sidebar />
        <div className="flex-1 p-8 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-4">Orders</h1>

          <div className="bg-white shadow rounded-lg p-4">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th>Order ID</th>
                  <th>User</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>#1021</td>
                  <td>Sita</td>
                  <td className="text-yellow-500">Pending</td>
                  <td>25</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
    </div>
  );
}