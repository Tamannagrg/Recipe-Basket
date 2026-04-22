import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

function CustomModal({
  isOpen,
  title,
  message,
  type = "info",
  onClose,
  confirmText = "OK",
}) {
  if (!isOpen) return null;

  const titleColor =
    type === "error" ? "text-red-600" : "text-green-600";

  const btnColor =
    type === "error"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>
          {type === "error" ? "Error" : "Success"}
        </h2>

        <p className="text-gray-700 mb-6">{message}</p>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className={`${btnColor} text-white px-5 py-2 rounded-lg`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Purchases({ setUser }) {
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

  const [currentPage, setCurrentPage] = useState(1);
  const purchasesPerPage = 11;

  const [modal, setModal] = useState({
    open: false,
    message: "",
    type: "info",
  });

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
  }, []);

  const openModal = (message, type = "info") => {
    setModal({ open: true, message, type });
  };

  const closeModal = () => {
    setModal({ open: false, message: "", type: "info" });
  };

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

      openModal("Purchase updated successfully", "success")
    } catch (err) {
      console.error("Error updating purchase:", err);
      openModal(
        err.response?.data?.error || "Failed to update purchase",
        "error"
      );
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(purchases.length / purchasesPerPage);
  const startIndex = (currentPage - 1) * purchasesPerPage;
  const endIndex = startIndex + purchasesPerPage;
  const currentPurchases = purchases.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    setEditingPurchaseId(null);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      setEditingPurchaseId(null);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      setEditingPurchaseId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen flex flex-col p-6 md:p-8">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h1 className="text-4xl font-bold">Purchase History</h1>

          <button
            onClick={() => navigate("/admin/purchases/add")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            Add Purchase
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100 sticky top-0 z-10">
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
                    <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : purchases.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                      No purchases found
                    </td>
                  </tr>
                ) : (
                  currentPurchases.map((purchase) => (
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
                            className="bg-[#53D769] hover:bg-green-600  text-white px-3 py-1 rounded"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>

                      {editingPurchaseId === purchase.purchase_id && (
                        <tr>
                          <td colSpan="8" className="px-6 py-4 bg-orange-50">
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
                                className="bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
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

        {!loading && purchases.length > 0 && (
          <div className="shrink-0 pt-4 flex items-center justify-end gap-2 bg-white">
            <button
              onClick={handlePrevious}
              disabled={currentPage === 1}
              className="text-sm font-medium text-gray-600 hover:text-orange-500 disabled:opacity-50"
            >
              &lt;
            </button>

            {[...Array(totalPages)].map((_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`text-sm font-medium px-1 ${
                    currentPage === pageNumber
                      ? "text-orange-500"
                      : "text-gray-600 hover:text-orange-500"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className="text-sm font-medium text-gray-600 hover:text-orange-500 disabled:opacity-50"
            >
              &gt;
            </button>
          </div>
        )}
      </div>
      <CustomModal
        isOpen={modal.open}
        message={modal.message}
        type={modal.type}
        onClose={closeModal}
      />
    </div>
  );
}