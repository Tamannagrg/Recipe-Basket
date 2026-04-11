import React from "react";
import Sidebar from "./Sidebar"

export default function AdminDashboard() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      {/* Main Content */}
      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">

        {/* Header */}
        <h1 className="text-2xl font-bold mb-6">
          Dashboard
        </h1>


        {/* Top Cards */}
        <div className="grid grid-cols-3 gap-6 mb-6">

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Page Views</p>
            <h2 className="text-2xl font-bold">12,450</h2>
            <span className="text-green-500 text-sm">+15.8%</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Total Revenue</p>
            <h2 className="text-2xl font-bold">363.95</h2>
            <span className="text-red-500 text-sm">-34%</span>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Bounce Rate</p>
            <h2 className="text-2xl font-bold">86.5%</h2>
            <span className="text-green-500 text-sm">+24%</span>
          </div>

        </div>


        {/* Charts Section */}
        <div className="grid grid-cols-3 gap-6 mb-6">

          <div className="col-span-2 bg-white p-6 rounded-xl shadow">
            <h2 className="font-semibold mb-4">Sales Overview</h2>

            <div className="h-60 flex items-center justify-center text-gray-400">
              Chart
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="font-semibold mb-4">Total Subscribers</h2>

            <div className="h-60 flex items-center justify-center text-gray-400">
              Chart
            </div>
          </div>

        </div>


        {/* Bottom Section */}
        <div className="grid grid-cols-2 gap-6">

          {/* Sales Distribution */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="font-semibold mb-4">Sales Distribution</h2>

            <div className="h-60 flex items-center justify-center text-gray-400">
              Pie Chart
            </div>
          </div>


          {/* Table */}
          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="font-semibold mb-4">
              Integrations
            </h2>

            <table className="w-full text-left">

              <thead>
                <tr className="border-b">
                  <th className="py-2">Application</th>
                  <th>Type</th>
                  <th>Rate</th>
                  <th>Profit</th>
                </tr>
              </thead>

              <tbody>

                <tr className="border-b">
                  <td className="py-2">Stripe</td>
                  <td>Finance</td>
                  <td>40%</td>
                  <td>650</td>
                </tr>

                <tr className="border-b">
                  <td className="py-2">Zapier</td>
                  <td>CRM</td>
                  <td>80%</td>
                  <td>720</td>
                </tr>

                <tr>
                  <td className="py-2">Shopify</td>
                  <td>Marketplace</td>
                  <td>20%</td>
                  <td>432</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}