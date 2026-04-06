import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Purchases() {
  const navigate = useNavigate();

  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingPurchaseId, setEditingPurchaseId] = useState(null);
  const [editForm, setEditForm] = useState({
    supplier_id: "",
    purchase_date: "",
    quantity: "",
    purchase_price: "",
    selling_price: "",
  });

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/purchases");
      setPurchases(res.data || []);
    } catch (err) {
      console.error("Error fetching purchases:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/admin/purchase-form-data");
      setSuppliers(res.data.suppliers || []);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    }
  };

  const handleEditClick = (purchase) => {
    setEditingPurchaseId(purchase.purchase_id);
    setEditForm({
      supplier_id: purchase.supplier_id,
      purchase_date: purchase.purchase_date
        ? new Date(purchase.purchase_date).toISOString().split("T")[0]
        : "",
      quantity: purchase.quantity,
      purchase_price: purchase.purchase_price,
      selling_price: purchase.selling_price,
    });
  };

  const handleCancelEdit = () => {
    setEditingPurchaseId(null);
    setEditForm({
      supplier_id: "",
      purchase_date: "",
      quantity: "",
      purchase_price: "",
      selling_price: "",
    });
  };

  const handleSaveEdit = async (purchaseId) => {
    try {
      await axios.put(
        `http://localhost:8000/api/admin/purchases/${purchaseId}`,
        editForm
      );

      await fetchPurchases();
      handleCancelEdit();
      alert("Purchase updated successfully");
    } catch (err) {
      console.error("Error updating purchase:", err);
      alert(err.response?.data?.error || "Failed to update purchase");
    }
  };

  return (
    <div className="flex min-h-screen bg-orange-50">
      <Sidebar />

      <div className="flex-1 p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Purchase History</h1>

          <button
            onClick={() => navigate("/admin/purchases/add")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            Add Purchase
          </button>
        </div>

        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-orange-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Ingredient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Brand
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Weight
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Purchase Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Purchase Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                    No purchases found
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <React.Fragment key={purchase.purchase_id}>
                    <tr className="hover:bg-orange-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {purchase.ingredient_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {purchase.brand_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {purchase.weight}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {purchase.supplier_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(purchase.purchase_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {purchase.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        Rs. {purchase.purchase_price}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <button
                          onClick={() => handleEditClick(purchase)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>

                    {editingPurchaseId === purchase.purchase_id && (
                      <tr>
                        <td colSpan="9" className="px-6 py-4 bg-orange-50">
                          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Supplier
                              </label>
                              <select
                                value={editForm.supplier_id}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    supplier_id: e.target.value,
                                  }))
                                }
                                className="border rounded-lg px-3 py-2 w-full"
                              >
                                <option value="">Select Supplier</option>
                                {suppliers.map((supplier) => (
                                  <option
                                    key={supplier.supplier_id}
                                    value={supplier.supplier_id}
                                  >
                                    {supplier.supplier_name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Purchase Date
                              </label>
                              <input
                                type="date"
                                value={editForm.purchase_date}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    purchase_date: e.target.value,
                                  }))
                                }
                                className="border rounded-lg px-3 py-2 w-full"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Quantity
                              </label>
                              <input
                                type="number"
                                value={editForm.quantity}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    quantity: e.target.value,
                                  }))
                                }
                                className="border rounded-lg px-3 py-2 w-full"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Purchase Price
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={editForm.purchase_price}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    purchase_price: e.target.value,
                                  }))
                                }
                                className="border rounded-lg px-3 py-2 w-full"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-1">
                                Selling Price
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={editForm.selling_price}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    selling_price: e.target.value,
                                  }))
                                }
                                className="border rounded-lg px-3 py-2 w-full"
                              />
                            </div>
                          </div>

                          <div className="flex gap-3 mt-4">
                            <button
                              onClick={() => handleSaveEdit(purchase.purchase_id)}
                              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                            >
                              Save
                            </button>

                            <button
                              onClick={handleCancelEdit}
                              className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-lg"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}