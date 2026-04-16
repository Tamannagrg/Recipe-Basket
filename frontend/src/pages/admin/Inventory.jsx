import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Inventory({ setUser }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/low-stock-alerts");
      setAlerts(res.data || []);
    } catch (err) {
      console.error("Error fetching low stock alerts:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <h1 className="text-4xl font-bold mb-6">Inventory Alerts</h1>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-6 text-gray-500">Loading alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="p-6 text-green-600 font-medium">
              No low stock or out of stock products.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100">
                <tr>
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
                    Remaining Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {alerts.map((item) => (
                  <tr key={item.product_id} className="hover:bg-orange-50">
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {item.ingredient_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {item.brand_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {item.weight}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                      {item.stock_quantity}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {item.stock_status === "out_of_stock" ? (
                        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
                          Out of Stock
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">
                          Low Stock
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}