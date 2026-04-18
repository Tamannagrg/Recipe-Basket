import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function SalesReport({ setUser }) {
  const today = new Date().toISOString().split("T")[0];

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: today,
  });

  const [report, setReport] = useState({
    summary: {
      totalSales: 0,
      totalOrders: 0,
      paidOrders: 0,
      pendingPayments: 0,
    },
    orders: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesReport();
  }, []);

  const fetchSalesReport = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:8000/api/admin/reports/sales", {
        params: {
          startDate: filters.startDate,
          endDate: filters.endDate,
        },
      });

      setReport({
        summary: res.data.summary || {
          totalSales: 0,
          totalOrders: 0,
          paidOrders: 0,
          pendingPayments: 0,
        },
        orders: res.data.orders || [],
      });
    } catch (err) {
      console.error("Error fetching sales report:", err);
      alert("Failed to load sales report");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFilter = () => {
    fetchSalesReport();
  };

  const handleReset = () => {
    const resetFilters = {
      startDate: "",
      endDate: today,
    };

    setFilters(resetFilters);

    setTimeout(async () => {
      try {
        setLoading(true);

        const res = await axios.get("http://localhost:8000/api/admin/reports/sales", {
          params: resetFilters,
        });

        setReport({
          summary: res.data.summary || {
            totalSales: 0,
            totalOrders: 0,
            paidOrders: 0,
            pendingPayments: 0,
          },
          orders: res.data.orders || [],
        });
      } catch (err) {
        console.error("Error resetting sales report:", err);
        alert("Failed to reset sales report");
      } finally {
        setLoading(false);
      }
    }, 0);
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <h1 className="text-4xl font-bold mb-6">Sales Report</h1>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Filter by Date</h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm text-gray-600 mb-2">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <button
              onClick={handleFilter}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
            >
              Apply Filter
            </button>

            <button
              onClick={handleReset}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-orange-400">
            <p className="text-sm text-gray-500 mb-1">Total Sales</p>
            <h3 className="text-2xl font-bold text-gray-900">
              Rs. {Number(report.summary.totalSales || 0).toFixed(2)}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-blue-400">
            <p className="text-sm text-gray-500 mb-1">Total Orders</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {report.summary.totalOrders || 0}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-green-400">
            <p className="text-sm text-gray-500 mb-1">Paid Orders</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {report.summary.paidOrders || 0}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-red-400">
            <p className="text-sm text-gray-500 mb-1">Pending Payments</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {report.summary.pendingPayments || 0}
            </h3>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Sales Details</h2>

          {loading ? (
            <p className="text-gray-500">Loading sales report...</p>
          ) : report.orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-orange-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Payment Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Order Status
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {report.orders.map((order) => (
                    <tr key={order.order_id} className="hover:bg-orange-50">
                      <td className="px-6 py-4 text-sm text-gray-700">
                        ORD-{String(order.order_id).padStart(5, "0")}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {order.customer_name || order.full_name || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                        Rs. {Number(order.total_amount || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            order.payment_status === "Paid"
                              ? "bg-green-100 text-green-700"
                              : order.payment_status === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {order.payment_status || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                          {order.order_status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No sales found for the selected period.</p>
          )}
        </div>
      </div>
    </div>
  );
}