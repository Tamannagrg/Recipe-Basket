import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function PurchaseReport({ setUser }) {
  const today = new Date().toISOString().split("T")[0];

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: today,
  });

  const [report, setReport] = useState({
    summary: {
      totalPurchaseCost: 0,
      totalPurchases: 0,
      totalQuantityPurchased: 0,
      averagePurchaseValue: 0,
    },
    purchases: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPurchaseReport();
  }, []);

  const fetchPurchaseReport = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        "http://localhost:8000/api/admin/reports/purchase",
        {
          params: {
            startDate: filters.startDate,
            endDate: filters.endDate,
          },
        }
      );

      setReport({
        summary: res.data.summary || {
          totalPurchaseCost: 0,
          totalPurchases: 0,
          totalQuantityPurchased: 0,
          averagePurchaseValue: 0,
        },
        purchases: res.data.purchases || [],
      });
    } catch (err) {
      console.error("Error fetching purchase report:", err);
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

  const handleSearch = () => {
    fetchPurchaseReport();
  };

  const exportCSV = () => {
    const headers = [
      "Purchase ID",
      "Ingredient",
      "Brand",
      "Weight",
      "Supplier",
      "Quantity",
      "Unit Cost",
      "Total Cost",
      "Date",
    ];
  
    const rows = report.purchases.map((purchase) => [
      purchase.purchase_id || "",
      purchase.ingredient_name || "",
      purchase.brand_name || "",
      purchase.weight || "",
      purchase.supplier_name || "",
      purchase.quantity || 0,
      Number(purchase.unit_cost || 0).toFixed(2),
      Number(purchase.total_cost || 0).toFixed(2),
      purchase.purchase_date
        ? new Date(purchase.purchase_date).toLocaleDateString()
        : "",
    ]);
  
    const csvContent = [headers, ...rows]
      .map((row) => row.join(","))
      .join("\n");
  
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
  
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, "-");
  
    const a = document.createElement("a");
    a.href = url;
    a.download = `purchase_report_${timestamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <h1 className="text-4xl font-bold mb-6">Purchase Report</h1>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Filter by Date</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm text-gray-600 mb-2">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">
                End Date
              </label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <button
              onClick={handleSearch}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
            >
              Search
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-orange-400">
            <p className="text-sm text-gray-500 mb-1">Total Purchase Cost</p>
            <h3 className="text-2xl font-bold text-gray-900">
              Rs. {Number(report.summary.totalPurchaseCost || 0).toFixed(2)}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-orange-400">
            <p className="text-sm text-gray-500 mb-1">Total Purchases</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {report.summary.totalPurchases || 0}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-orange-400">
            <p className="text-sm text-gray-500 mb-1">Total Quantity Purchased</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {report.summary.totalQuantityPurchased || 0}
            </h3>
          </div>

          <div className="bg-white rounded-xl shadow p-5 border-l-4 border-orange-400">
            <p className="text-sm text-gray-500 mb-1">Average Purchase Value</p>
            <h3 className="text-2xl font-bold text-gray-900">
              Rs. {Number(report.summary.averagePurchaseValue || 0).toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Purchase Table */}
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Purchase Details</h2>
            <button
              onClick={exportCSV}
              disabled={report.purchases.length === 0}
              className={`px-4 py-2 rounded-lg text-white shadow-sm ${
                report.purchases.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#53D769] hover:bg-green-600"
              }`}
            >
              Export CSV
            </button>
          </div>

          {loading ? (
            <p className="text-gray-500">Loading purchase report...</p>
          ) : report.purchases.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-orange-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Purchase ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Ingredient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Brand
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Weight
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Unit Cost
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Total Cost
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {report.purchases.map((purchase) => (
                    <tr key={purchase.purchase_id} className="hover:bg-orange-50">
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.purchase_id}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.ingredient_name || "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.brand_name || "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.weight || "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.supplier_name || "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.quantity || 0}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        Rs. {Number(purchase.unit_cost || 0).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                        Rs. {Number(purchase.total_cost || 0).toFixed(2)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {purchase.purchase_date
                          ? new Date(purchase.purchase_date).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">
              No purchases found for the selected period.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}